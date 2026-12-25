// 天气卡配置。默认值就是推荐值，不改也能正常用。

export const weatherConfig = {
  /** 哪个城市的天气：'ip' 自动识别访客，或填城市名如 '香港' 固定显示 */
  city: 'ip' as string,

  /**
   * 主数据源：'open-meteo'（国际，字段全）或 'uapis'（国内，中文原生）。
   * 主源失败会自动换另一个，不用配。
   */
  source: 'open-meteo' as 'open-meteo' | 'uapis',

  /** 天气缓存分钟数。0 = 不缓存 */
  cacheMinutes: 10,

  /** 卡片上显示哪些行 */
  show: {
    /** 天气图标 */
    icon: true,
    /** 大号温度 */
    temperature: true,
    /** 天气描述，如「阴」 */
    weatherText: true,
    /** 高温 / 低温，如「2° / -9°」 */
    tempRange: true,
    /** 城市名 */
    location: true,
    /** 更新时间，如「21:00」 */
    updatedAt: true,
  },

  /** 文案 */
  texts: {
    /** 请求中 */
    loading: '天气信息加载中...',
    /** 全部失败 */
    error: '天气信息获取失败。',
    /** 失败时按钮文字 */
    retry: '点击重试',
    /** 用了备用源时的时间后缀，改成 '' 就不显示 */
    degraded: '（备用数据源）',
  },
}
