import { onMounted, ref, readonly } from 'vue'
import type { CurrentWeather, GeoLocation, WeatherStatus } from '~/types/weather'
import { weatherConfig } from '~/config/weather'
import {
  localizeCityName,
  resolveUapisIcon,
  resolveWmo,
  roundTemp,
  withDayNight,
} from '~/utils/weather'

// 模块级单例：页面多处调用 useWeather() 也只发一次请求
const status = ref<WeatherStatus>('idle')
const location = ref<GeoLocation | null>(null)
const current = ref<CurrentWeather | null>(null)
const degraded = ref(false)
const updatedAt = ref<Date | null>(null)

const CACHE_KEY = 'weather:v2'
const GEO_CACHE_KEY = 'weather:v1:geo'
const TIMEOUT = 6000
/** 地名几乎不变，缓存 7 天 */
const GEO_TTL = 7 * 24 * 60 * 60 * 1000

interface CachedPayload {
  current: CurrentWeather
  degraded: boolean
  timestamp: number
}

const cacheKey = (lat: number, lon: number) => `${CACHE_KEY}:${lat.toFixed(2)},${lon.toFixed(2)}`

function readCache<T>(key: string, ttl: number): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const { data, timestamp } = JSON.parse(raw) as { data: T, timestamp: number }
    if (Date.now() - timestamp > ttl) {
      localStorage.removeItem(key)
      return null
    }
    return data
  }
  catch {
    return null
  }
}

function writeCache<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }))
  }
  catch {
    // 隐私模式或配额满，忽略
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as T
  }
  finally {
    clearTimeout(timer)
  }
}

// ------------------------------------------------------------------
// 定位
// ------------------------------------------------------------------

async function locateByIp(): Promise<GeoLocation | null> {
  try {
    const data = await fetchJson<{
      success?: boolean
      city?: string
      latitude?: number
      longitude?: number
    }>('https://ipwho.is/')
    if (!data.success || !data.city || data.latitude == null || data.longitude == null) return null
    return { city: data.city, latitude: data.latitude, longitude: data.longitude }
  }
  catch {
    // 换备用定位源
  }

  try {
    const data = await fetchJson<{ city?: string, lat?: number, lon?: number }>(
      'https://api.ipapi.is/',
    )
    if (!data.city || data.lat == null || data.lon == null) return null
    return { city: data.city, latitude: data.lat, longitude: data.lon }
  }
  catch {
    return null
  }
}

/** 配置里写了城市名时，用 geocoding 换成坐标 */
async function locateByCityName(name: string): Promise<GeoLocation | null> {
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
    url.searchParams.set('name', name)
    url.searchParams.set('count', '1')
    url.searchParams.set('language', 'zh')
    url.searchParams.set('format', 'json')
    const data = await fetchJson<{ results?: { latitude: number, longitude: number }[] }>(
      url.toString(),
    )
    const hit = data.results?.[0]
    if (!hit) return null
    return { city: name, latitude: hit.latitude, longitude: hit.longitude }
  }
  catch {
    return null
  }
}

async function resolveLocation(): Promise<GeoLocation | null> {
  const { city } = weatherConfig

  // 配置了固定城市：按名字查坐标，查不到就认失败
  if (city !== 'ip') {
    return await locateByCityName(city)
  }

  // 跟随访客 IP：两个源依次尝试，都失败就返回 null，由调用方显示错误
  const hit = await locateByIp()
  if (!hit) return null

  // 英文城市名翻成中文显示
  if (!/[\u4e00-\u9fa5]/.test(hit.city)) {
    const raw = hit.city
    const cached = readCache<string>(`${GEO_CACHE_KEY}:${raw.toLowerCase()}`, GEO_TTL)
    const zh = cached ?? (await localizeCityName(raw))
    if (zh) {
      if (!cached) writeCache(`${GEO_CACHE_KEY}:${raw.toLowerCase()}`, zh)
      hit.city = zh
    }
  }

  return hit
}

// ------------------------------------------------------------------
// 天气：两个源互为主备
// ------------------------------------------------------------------

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number
    weather_code?: number
    is_day?: number
    time?: string
    apparent_temperature?: number
    relative_humidity_2m?: number
    wind_speed_10m?: number
    wind_direction_10m?: number
    surface_pressure?: number
    cloud_cover?: number
  }
  daily?: {
    temperature_2m_max?: number[]
    temperature_2m_min?: number[]
    precipitation_probability_max?: number[]
    precipitation_sum?: number[]
    uv_index_max?: number[]
    sunrise?: string[]
    sunset?: string[]
  }
}

/** 从 ISO 时间串里取 HH:MM，取不到返回 undefined */
function hhmm(value?: string): string | undefined {
  return value?.match(/(\d{2}:\d{2})/)?.[1]
}

async function loadFromOpenMeteo(loc: GeoLocation): Promise<CurrentWeather | null> {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', String(loc.latitude))
  url.searchParams.set('longitude', String(loc.longitude))
  url.searchParams.set(
    'current',
    [
      'temperature_2m',
      'weather_code',
      'is_day',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'wind_direction_10m',
      'surface_pressure',
      'cloud_cover',
    ].join(','),
  )
  url.searchParams.set(
    'daily',
    [
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_probability_max',
      'precipitation_sum',
      'uv_index_max',
      'sunrise',
      'sunset',
    ].join(','),
  )
  url.searchParams.set('timezone', 'auto')
  url.searchParams.set('forecast_days', '1')

  try {
    const data = await fetchJson<OpenMeteoResponse>(url.toString())
    const c = data.current
    if (!c || c.temperature_2m == null || c.weather_code == null) return null

    const resolved = resolveWmo(c.weather_code)
    const d = data.daily

    return {
      temperature: c.temperature_2m,
      weatherText: resolved.text,
      icon: withDayNight(resolved.icon, c.is_day !== 0),
      high: roundTemp(d?.temperature_2m_max?.[0]) ?? undefined,
      low: roundTemp(d?.temperature_2m_min?.[0]) ?? undefined,
      observedAt: c.time,
      feelsLike: roundTemp(c.apparent_temperature) ?? undefined,
      humidity: roundTemp(c.relative_humidity_2m) ?? undefined,
      windSpeed: roundTemp(c.wind_speed_10m) ?? undefined,
      windDirection: c.wind_direction_10m,
      pressure: roundTemp(c.surface_pressure) ?? undefined,
      cloudCover: roundTemp(c.cloud_cover) ?? undefined,
      precipProbability: roundTemp(d?.precipitation_probability_max?.[0]) ?? undefined,
      // 降水量常是 0.3 这类小数，保留一位，别被 roundTemp 抹成 0
      precipitation: d?.precipitation_sum?.[0] == null
        ? undefined
        : Math.round(d.precipitation_sum[0] * 10) / 10,
      uvIndex: roundTemp(d?.uv_index_max?.[0]) ?? undefined,
      sunrise: hhmm(d?.sunrise?.[0]),
      sunset: hhmm(d?.sunset?.[0]),
    }
  }
  catch {
    return null
  }
}

interface UapisResponse {
  city?: string
  weather?: string
  weather_icon?: string | number
  temperature?: number
  temp_max?: number
  temp_min?: number
  report_time?: string
  feels_like?: number
  humidity?: number
  wind_direction?: string
  wind_power?: string
  pressure?: number
  cloud?: number
  uv?: number
  precipitation?: number
  aqi?: number
  forecast?: { sunrise?: string, sunset?: string, pop?: number }[]
}

async function loadFromUapis(loc: GeoLocation): Promise<CurrentWeather | null> {
  const url = new URL('https://uapis.cn/api/v1/misc/weather')
  url.searchParams.set('city', loc.city)
  url.searchParams.set('forecast', 'true')
  url.searchParams.set('extended', 'true')

  try {
    const data = await fetchJson<UapisResponse>(url.toString())
    if (data.temperature == null) return null

    // uapis 的天气码已包含昼夜信息（15x / 35x / 45x 为夜间码），
    // resolveUapisIcon 返回的图标可直接使用，不需要再按昼夜转换
    const resolved = resolveUapisIcon(data.weather_icon ?? '', data.weather)
    const today = data.forecast?.[0]

    return {
      temperature: data.temperature,
      weatherText: resolved.text,
      icon: resolved.icon,
      high: roundTemp(data.temp_max) ?? undefined,
      low: roundTemp(data.temp_min) ?? undefined,
      observedAt: data.report_time,
      feelsLike: roundTemp(data.feels_like) ?? undefined,
      humidity: roundTemp(data.humidity) ?? undefined,
      // uapis 给的是「西南风 3级」这种成品文本，直接显示，比风速更好读
      windText: [data.wind_direction, data.wind_power].filter(Boolean).join(' ') || undefined,
      pressure: roundTemp(data.pressure) ?? undefined,
      cloudCover: roundTemp(data.cloud) ?? undefined,
      precipProbability: roundTemp(today?.pop) ?? undefined,
      precipitation: data.precipitation != null
        ? Math.round(data.precipitation * 10) / 10
        : undefined,
      uvIndex: roundTemp(data.uv) ?? undefined,
      sunrise: today?.sunrise,
      sunset: today?.sunset,
    }
  }
  catch {
    return null
  }
}

async function fetchWeather(loc: GeoLocation) {
  const order
    = weatherConfig.source === 'open-meteo'
      ? [loadFromOpenMeteo, loadFromUapis]
      : [loadFromUapis, loadFromOpenMeteo]

  // 第一个成功即用；第二个成功则标记为备用源
  for (let i = 0; i < order.length; i++) {
    const pick = await order[i]!(loc)
    if (pick) return { weather: pick, degraded: i > 0 }
  }
  return null
}

// ------------------------------------------------------------------
// 主流程
// ------------------------------------------------------------------

async function load(force = false) {
  status.value = 'loading'

  const loc = await resolveLocation()

  // 定位失败：直接报错，不拿别的城市顶替
  if (!loc) {
    location.value = null
    status.value = 'error'
    return
  }

  location.value = loc

  const ttl = weatherConfig.cacheMinutes * 60 * 1000

  if (!force && ttl > 0) {
    const cached = readCache<CachedPayload>(cacheKey(loc.latitude, loc.longitude), ttl)
    if (cached) {
      current.value = cached.current
      degraded.value = cached.degraded
      updatedAt.value = new Date(cached.timestamp)
      status.value = 'success'
      return
    }
  }

  const result = await fetchWeather(loc)

  if (!result) {
    status.value = 'error'
    return
  }

  current.value = result.weather
  degraded.value = result.degraded
  updatedAt.value = new Date()
  status.value = 'success'

  if (ttl > 0) {
    writeCache<CachedPayload>(cacheKey(loc.latitude, loc.longitude), {
      current: result.weather,
      degraded: result.degraded,
      timestamp: Date.now(),
    })
  }
}

async function refresh() {
  if (location.value) {
    try {
      localStorage.removeItem(cacheKey(location.value.latitude, location.value.longitude))
    }
    catch {
      // 忽略
    }
  }
  await load(true)
}

// ------------------------------------------------------------------
// 对外
// ------------------------------------------------------------------

export function useWeather() {
  // 必须客户端拉：SSG 构建时不能把天气写进 HTML
  onMounted(() => {
    if (status.value === 'idle') void load()
  })

  return {
    status: readonly(status),
    location: readonly(location),
    current: readonly(current),
    degraded: readonly(degraded),
    updatedAt: readonly(updatedAt),
    refresh,
  }
}
