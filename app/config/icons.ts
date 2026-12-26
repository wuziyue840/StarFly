// 图标清单唯一出处。@nuxt/icon 的 scan 只读 .vue 模板，扫不到 .ts 里的图标名
// （site.ts 的社交图标、types/weather.ts 的天气图标），所以这里集中列出，
// 由 nuxt.config.ts 引用。新增图标时改这一个文件即可。
//
// 按用途分组：分组决定类型归属（如 WeatherIconName 取 weather 组），
// 所以“哪些算天气图标”看你摆在哪一组，不靠名字前缀猜。
export const iconGroups = {
  // 天气（mdi）：数值型天气图标，供 types/weather.ts 的 WeatherIconName 使用
  weather: [
    'mdi:weather-sunny',
    'mdi:weather-night',
    'mdi:weather-partly-cloudy',
    'mdi:weather-night-partly-cloudy',
    'mdi:weather-cloudy-alert',
    'mdi:weather-fog',
    'mdi:weather-partly-rainy',
    'mdi:weather-rainy',
    'mdi:weather-pouring',
    'mdi:weather-snowy',
    'mdi:weather-snowy-rainy',
    'mdi:weather-lightning',
  ],

  // 社交（simple-icons）
  social: [
    'simple-icons:github',
    'simple-icons:bilibili',
    'simple-icons:qq',
    'simple-icons:neteasecloudmusic',
  ],

  // 界面辅助（mdi）：map-marker / refresh / clock-outline 及通用兜底图标
  ui: [
    'mdi:help-circle-outline',
    'mdi:map-marker',
    'mdi:refresh',
    'mdi:clock-outline',
  ],

  // 天气指标格（mdi）
  stats: [
    'mdi:thermometer',
    'mdi:water-percent',
    'mdi:weather-windy',
    'mdi:gauge',
    'mdi:cloud-outline',
    'mdi:water',
    'mdi:white-balance-sunny',
    'mdi:weather-sunset-up',
    'mdi:weather-sunset-down',
  ],
} as const

/** 所有图标名（摊平所有分组），交给 nuxt.config.ts 的 clientBundle.icons */
export const iconNames = Object.values(iconGroups).flat()

/** 所有图标名联合类型 */
export type IconName = (typeof iconGroups)[keyof typeof iconGroups][number]

/**
 * 天气图标联合类型：直接取 weather 组的类型，不再手写清单。
 * help-circle-outline 是天气兜底（UI 组里），这里单独补一个名字。
 */
export type WeatherIconName = (typeof iconGroups.weather)[number] | 'mdi:help-circle-outline'
