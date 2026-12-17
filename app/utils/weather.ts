import type { WeatherIconName } from '~/types/weather'

// 天气码归一化与展示格式化。图标名直接用 @nuxt/icon 的 mdi 图标。

/**
 * WMO 天气码（Open-Meteo 用）→ 语义图标 + 中文描述。
 * 码表来自 WMO 4677 简化集，Open-Meteo 文档有完整列表。
 */
const WMO_MAP: Record<number, { icon: WeatherIconName; text: string }> = {
  0: { icon: 'mdi:weather-sunny', text: '晴' },
  1: { icon: 'mdi:weather-sunny', text: '大部晴朗' },
  2: { icon: 'mdi:weather-partly-cloudy', text: '多云' },
  3: { icon: 'mdi:weather-cloudy-alert', text: '阴' },
  45: { icon: 'mdi:weather-fog', text: '有雾' },
  48: { icon: 'mdi:weather-fog', text: '雾凇' },
  51: { icon: 'mdi:weather-partly-rainy', text: '小毛毛雨' },
  53: { icon: 'mdi:weather-partly-rainy', text: '毛毛雨' },
  55: { icon: 'mdi:weather-partly-rainy', text: '浓毛毛雨' },
  56: { icon: 'mdi:weather-snowy-rainy', text: '冻毛毛雨' },
  57: { icon: 'mdi:weather-snowy-rainy', text: '强冻毛毛雨' },
  61: { icon: 'mdi:weather-rainy', text: '小雨' },
  63: { icon: 'mdi:weather-rainy', text: '中雨' },
  65: { icon: 'mdi:weather-pouring', text: '大雨' },
  66: { icon: 'mdi:weather-snowy-rainy', text: '冻雨' },
  67: { icon: 'mdi:weather-snowy-rainy', text: '强冻雨' },
  71: { icon: 'mdi:weather-snowy', text: '小雪' },
  73: { icon: 'mdi:weather-snowy', text: '中雪' },
  75: { icon: 'mdi:weather-snowy', text: '大雪' },
  77: { icon: 'mdi:weather-snowy', text: '雪粒' },
  80: { icon: 'mdi:weather-rainy', text: '阵雨' },
  81: { icon: 'mdi:weather-rainy', text: '强阵雨' },
  82: { icon: 'mdi:weather-pouring', text: '暴雨' },
  85: { icon: 'mdi:weather-snowy', text: '阵雪' },
  86: { icon: 'mdi:weather-snowy', text: '强阵雪' },
  95: { icon: 'mdi:weather-lightning', text: '雷阵雨' },
  96: { icon: 'mdi:weather-lightning', text: '雷阵雨伴冰雹' },
  99: { icon: 'mdi:weather-lightning', text: '强雷暴伴冰雹' },
}

export function resolveWmo(code: number): { icon: WeatherIconName; text: string } {
  return WMO_MAP[code] ?? { icon: 'mdi:help-circle-outline', text: '未知' }
}

/**
 * uapis 的天气码是另一套（和风天气风格）。这里只保留兜底源实际会返回的范围，
 * 未覆盖的码交给 resolveByText 用中文描述猜。
 */
const UAPIS_MAP: Record<string, { icon: WeatherIconName; text: string }> = {
  '100': { icon: 'mdi:weather-sunny', text: '晴' },
  '101': { icon: 'mdi:weather-partly-cloudy', text: '多云' },
  '102': { icon: 'mdi:weather-partly-cloudy', text: '少云' },
  '103': { icon: 'mdi:weather-partly-cloudy', text: '晴间多云' },
  '104': { icon: 'mdi:weather-cloudy-alert', text: '阴' },
  '150': { icon: 'mdi:weather-night', text: '晴' },
  '151': { icon: 'mdi:weather-night-partly-cloudy', text: '多云' },
  '152': { icon: 'mdi:weather-night-partly-cloudy', text: '少云' },
  '153': { icon: 'mdi:weather-night-partly-cloudy', text: '晴间多云' },
  '300': { icon: 'mdi:weather-rainy', text: '阵雨' },
  '301': { icon: 'mdi:weather-pouring', text: '强阵雨' },
  '302': { icon: 'mdi:weather-lightning', text: '雷阵雨' },
  '303': { icon: 'mdi:weather-lightning', text: '强雷阵雨' },
  '304': { icon: 'mdi:weather-lightning', text: '雷阵雨伴冰雹' },
  '305': { icon: 'mdi:weather-rainy', text: '小雨' },
  '306': { icon: 'mdi:weather-rainy', text: '中雨' },
  '307': { icon: 'mdi:weather-pouring', text: '大雨' },
  '308': { icon: 'mdi:weather-pouring', text: '极端降雨' },
  '309': { icon: 'mdi:weather-partly-rainy', text: '毛毛雨' },
  '310': { icon: 'mdi:weather-pouring', text: '暴雨' },
  '311': { icon: 'mdi:weather-pouring', text: '大暴雨' },
  '312': { icon: 'mdi:weather-pouring', text: '特大暴雨' },
  '313': { icon: 'mdi:weather-snowy-rainy', text: '冻雨' },
  '314': { icon: 'mdi:weather-rainy', text: '小到中雨' },
  '315': { icon: 'mdi:weather-rainy', text: '中到大雨' },
  '316': { icon: 'mdi:weather-pouring', text: '大雨到暴雨' },
  '399': { icon: 'mdi:weather-rainy', text: '雨' },
  '400': { icon: 'mdi:weather-snowy', text: '小雪' },
  '401': { icon: 'mdi:weather-snowy', text: '中雪' },
  '402': { icon: 'mdi:weather-snowy', text: '大雪' },
  '403': { icon: 'mdi:weather-snowy', text: '暴雪' },
  '404': { icon: 'mdi:weather-snowy-rainy', text: '雨夹雪' },
  '405': { icon: 'mdi:weather-snowy-rainy', text: '雨雪天气' },
  '406': { icon: 'mdi:weather-snowy-rainy', text: '阵雨夹雪' },
  '407': { icon: 'mdi:weather-snowy', text: '阵雪' },
  '499': { icon: 'mdi:weather-snowy', text: '雪' },
  '500': { icon: 'mdi:weather-fog', text: '薄雾' },
  '501': { icon: 'mdi:weather-fog', text: '雾' },
  '502': { icon: 'mdi:weather-fog', text: '霾' },
  '503': { icon: 'mdi:weather-fog', text: '扬沙' },
  '504': { icon: 'mdi:weather-fog', text: '浮尘' },
  '507': { icon: 'mdi:weather-fog', text: '沙尘暴' },
  '509': { icon: 'mdi:weather-fog', text: '浓雾' },
  '514': { icon: 'mdi:weather-fog', text: '大雾' },
  '900': { icon: 'mdi:weather-sunny', text: '热' },
  '901': { icon: 'mdi:weather-snowy', text: '冷' },
  '999': { icon: 'mdi:help-circle-outline', text: '未知' },
}

export function resolveUapisIcon(code: string | number, text?: string): { icon: WeatherIconName; text: string } {
  const hit = UAPIS_MAP[String(code)]
  if (hit) return hit
  return { icon: resolveByText(text), text: text || '未知' }
}

/** 没有可用码表时，用中文描述反猜图标，保证永不空白 */
function resolveByText(text?: string): WeatherIconName {
  if (!text) return 'mdi:help-circle-outline'
  if (/雷/.test(text)) return 'mdi:weather-lightning'
  if (/雪/.test(text)) return 'mdi:weather-snowy'
  if (/雨夹雪|冻雨|冰雹/.test(text)) return 'mdi:weather-snowy-rainy'
  if (/暴雨|大雨|极端/.test(text)) return 'mdi:weather-pouring'
  if (/雨/.test(text)) return 'mdi:weather-rainy'
  if (/毛毛/.test(text)) return 'mdi:weather-partly-rainy'
  if (/雾|霾|沙|尘/.test(text)) return 'mdi:weather-fog'
  if (/阴/.test(text)) return 'mdi:weather-cloudy-alert'
  if (/云/.test(text)) return 'mdi:weather-partly-cloudy'
  if (/晴/.test(text)) return 'mdi:weather-sunny'
  return 'mdi:help-circle-outline'
}

/** 夜间把「晴/多云」换成对应的夜间图标 */
export function withDayNight(icon: WeatherIconName, isDay: boolean): WeatherIconName {
  if (isDay) return icon
  if (icon === 'mdi:weather-sunny') return 'mdi:weather-night'
  if (icon === 'mdi:weather-partly-cloudy') return 'mdi:weather-night-partly-cloudy'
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