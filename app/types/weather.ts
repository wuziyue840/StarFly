// 天气卡用的数据类型

/** 天气图标名，对应 index.vue 里 SVG 的 symbol id */
export type WeatherIconName =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy-rain'
  | 'snow'
  | 'sleet'
  | 'thunder'
  | 'unknown'

/** 定位结果 */
export interface GeoLocation {
  /** 显示用城市名，优先中文 */
  city: string
  latitude: number
  longitude: number
  /** 坐标来自哪个源 */
  source: 'ipwho' | 'ipapi' | 'fixed'
}

/** 天气卡需要的数据 */
export interface CurrentWeather {
  temperature: number
  /** 上游原始天气码，排查用 */
  weatherCode: number
  weatherText: string
  icon: WeatherIconName
  isDay: boolean
  high?: number
  low?: number
  /** 观测时间，上游原样 */
  observedAt?: string
}

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error'