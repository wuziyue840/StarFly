import type { WeatherIconName } from '~/types/weather'

// 天气码归一化与展示格式化。全部是纯函数，方便排查和以后写测试。

/**
 * WMO 天气码（Open-Meteo 用）→ 语义图标 + 中文描述。
 * 码表来自 WMO 4677 简化集，Open-Meteo 文档有完整列表。
 */
const WMO_MAP: Record<number, { icon: WeatherIconName; text: string }> = {
  0: { icon: 'clear-day', text: '晴' },
  1: { icon: 'clear-day', text: '大部晴朗' },
  2: { icon: 'partly-cloudy-day', text: '多云' },
  3: { icon: 'overcast', text: '阴' },
  45: { icon: 'fog', text: '有雾' },
  48: { icon: 'fog', text: '雾凇' },
  51: { icon: 'drizzle', text: '小毛毛雨' },
  53: { icon: 'drizzle', text: '毛毛雨' },
  55: { icon: 'drizzle', text: '浓毛毛雨' },
  56: { icon: 'sleet', text: '冻毛毛雨' },
  57: { icon: 'sleet', text: '强冻毛毛雨' },
  61: { icon: 'rain', text: '小雨' },
  63: { icon: 'rain', text: '中雨' },
  65: { icon: 'heavy-rain', text: '大雨' },
  66: { icon: 'sleet', text: '冻雨' },
  67: { icon: 'sleet', text: '强冻雨' },
  71: { icon: 'snow', text: '小雪' },
  73: { icon: 'snow', text: '中雪' },
  75: { icon: 'snow', text: '大雪' },
  77: { icon: 'snow', text: '雪粒' },
  80: { icon: 'rain', text: '阵雨' },
  81: { icon: 'rain', text: '强阵雨' },
  82: { icon: 'heavy-rain', text: '暴雨' },
  85: { icon: 'snow', text: '阵雪' },
  86: { icon: 'snow', text: '强阵雪' },
  95: { icon: 'thunder', text: '雷阵雨' },
  96: { icon: 'thunder', text: '雷阵雨伴冰雹' },
  99: { icon: 'thunder', text: '强雷暴伴冰雹' },
}

export function resolveWmo(code: number): { icon: WeatherIconName; text: string } {
  return WMO_MAP[code] ?? { icon: 'unknown', text: '未知' }
}

/**
 * uapis 的天气码是另一套（和风天气风格）。这里只保留兜底源实际会返回的范围，
 * 未覆盖的码交给 resolveByText 用中文描述猜。
 */
const UAPIS_MAP: Record<string, { icon: WeatherIconName; text: string }> = {
  '100': { icon: 'clear-day', text: '晴' },
  '101': { icon: 'partly-cloudy-day', text: '多云' },
  '102': { icon: 'partly-cloudy-day', text: '少云' },
  '103': { icon: 'partly-cloudy-day', text: '晴间多云' },
  '104': { icon: 'overcast', text: '阴' },
  '150': { icon: 'clear-night', text: '晴' },
  '151': { icon: 'partly-cloudy-night', text: '多云' },
  '152': { icon: 'partly-cloudy-night', text: '少云' },
  '153': { icon: 'partly-cloudy-night', text: '晴间多云' },
  '300': { icon: 'rain', text: '阵雨' },
  '301': { icon: 'heavy-rain', text: '强阵雨' },
  '302': { icon: 'thunder', text: '雷阵雨' },
  '303': { icon: 'thunder', text: '强雷阵雨' },
  '304': { icon: 'thunder', text: '雷阵雨伴冰雹' },
  '305': { icon: 'rain', text: '小雨' },
  '306': { icon: 'rain', text: '中雨' },
  '307': { icon: 'heavy-rain', text: '大雨' },
  '308': { icon: 'heavy-rain', text: '极端降雨' },
  '309': { icon: 'drizzle', text: '毛毛雨' },
  '310': { icon: 'heavy-rain', text: '暴雨' },
  '311': { icon: 'heavy-rain', text: '大暴雨' },
  '312': { icon: 'heavy-rain', text: '特大暴雨' },
  '313': { icon: 'sleet', text: '冻雨' },
  '314': { icon: 'rain', text: '小到中雨' },
  '315': { icon: 'rain', text: '中到大雨' },
  '316': { icon: 'heavy-rain', text: '大雨到暴雨' },
  '399': { icon: 'rain', text: '雨' },
  '400': { icon: 'snow', text: '小雪' },
  '401': { icon: 'snow', text: '中雪' },
  '402': { icon: 'snow', text: '大雪' },
  '403': { icon: 'snow', text: '暴雪' },
  '404': { icon: 'sleet', text: '雨夹雪' },
  '405': { icon: 'sleet', text: '雨雪天气' },
  '406': { icon: 'sleet', text: '阵雨夹雪' },
  '407': { icon: 'snow', text: '阵雪' },
  '499': { icon: 'snow', text: '雪' },
  '500': { icon: 'fog', text: '薄雾' },
  '501': { icon: 'fog', text: '雾' },
  '502': { icon: 'fog', text: '霾' },
  '503': { icon: 'fog', text: '扬沙' },
  '504': { icon: 'fog', text: '浮尘' },
  '507': { icon: 'fog', text: '沙尘暴' },
  '509': { icon: 'fog', text: '浓雾' },
  '514': { icon: 'fog', text: '大雾' },
  '900': { icon: 'clear-day', text: '热' },
  '901': { icon: 'snow', text: '冷' },
  '999': { icon: 'unknown', text: '未知' },
}

export function resolveUapisIcon(code: string | number, text?: string): { icon: WeatherIconName; text: string } {
  const hit = UAPIS_MAP[String(code)]
  if (hit) return hit
  return { icon: resolveByText(text), text: text || '未知' }
}

/** 没有可用码表时，用中文描述反猜图标，保证永不空白 */
function resolveByText(text?: string): WeatherIconName {
  if (!text) return 'unknown'
  if (/雷/.test(text)) return 'thunder'
  if (/雪/.test(text)) return 'snow'
  if (/雨夹雪|冻雨|冰雹/.test(text)) return 'sleet'
  if (/暴雨|大雨|极端/.test(text)) return 'heavy-rain'
  if (/雨/.test(text)) return 'rain'
  if (/毛毛/.test(text)) return 'drizzle'
  if (/雾|霾|沙|尘/.test(text)) return 'fog'
  if (/阴/.test(text)) return 'overcast'
  if (/云/.test(text)) return 'partly-cloudy-day'
  if (/晴/.test(text)) return 'clear-day'
  return 'unknown'
}

/** 夜间把「晴/多云」换成对应的夜间图标 */
export function withDayNight(icon: WeatherIconName, isDay: boolean): WeatherIconName {
  if (isDay) return icon
  if (icon === 'clear-day') return 'clear-night'
  if (icon === 'partly-cloudy-day') return 'partly-cloudy-night'
  return icon
}

/** 温度取整，缺失时返回 null，交给模板决定占位 */
export function roundTemp(value?: number | null): number | null {
  if (value == null || Number.isNaN(value)) return null
  return Math.round(value)
}

/** 用 Open-Meteo geocoding 把英文城市名翻成中文 */
export async function localizeCityName(name: string, timeoutMs = 5000): Promise<string | null> {
  if (!name) return null
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.searchParams.set('name', name)
  url.searchParams.set('count', '1')
  url.searchParams.set('language', 'zh')
  url.searchParams.set('format', 'json')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url.toString(), { signal: controller.signal })
    if (!res.ok) return null
    const data = (await res.json()) as { results?: { name?: string }[] }
    return data.results?.[0]?.name ?? null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}