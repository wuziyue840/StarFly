// 天气卡用的数据类型

/** 天气图标，直接用 @nuxt/icon 的图标名（mdi 图标集） */
export type WeatherIconName
  = | 'mdi:weather-sunny'
    | 'mdi:weather-night'
    | 'mdi:weather-partly-cloudy'
    | 'mdi:weather-night-partly-cloudy'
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

  // ---- 下方小指标。源不提供时字段为 undefined，卡片自动少显示一格 ----
  /** 体感温度 */
  feelsLike?: number
  /** 相对湿度 % */
  humidity?: number
  /** 风速 km/h */
  windSpeed?: number
  /** 风向角度，0 = 正北 */
  windDirection?: number
  /** 上游已给好的风力文本（如 uapis 的「3级」），有它就优先于风速显示 */
  windText?: string
  /** 气压 hPa */
  pressure?: number
  /** 云量 % */
  cloudCover?: number
  /** 降水概率 % */
  precipProbability?: number
  /** 降水量 mm（当天累计） */
  precipitation?: number
  /** 紫外线指数 */
  uvIndex?: number
  /** 日出 HH:MM */
  sunrise?: string
  /** 日落 HH:MM */
  sunset?: string
}

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error'
