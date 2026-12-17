// 天气卡用的数据类型

/** 天气图标，直接用 @nuxt/icon 的图标名（mdi 图标集） */
export type WeatherIconName =
  | 'mdi:weather-sunny'
  | 'mdi:weather-night'
  | 'mdi:weather-partly-cloudy'
  | 'mdi:weather-night-partly-cloudy'
  | 'mdi:weather-cloudy'
  | 'mdi:weather-cloudy-alert'
  | 'mdi:weather-fog'
  | 'mdi:weather-partly-rainy'
  | 'mdi:weather-rainy'
  | 'mdi:weather-pouring'
  | 'mdi:weather-snowy'
  | 'mdi:weather-snowy-rainy'
  | 'mdi:weather-lightning'
  | 'mdi:help-circle-outline'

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
  weatherText: string
  /** 已按昼夜选好的图标 */
  icon: WeatherIconName
  /** 当天最高温 */
  high?: number
  /** 当天最低温 */
  low?: number
  /** 观测时间，上游原样 */
  observedAt?: string
}

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error'