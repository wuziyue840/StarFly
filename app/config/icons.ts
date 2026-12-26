// 图标清单唯一出处。@nuxt/icon 的 scan 只读 .vue 模板，扫不到 .ts 里的图标名
// （site.ts 的社交图标、types/weather.ts 的天气图标），所以这里集中列出，
// 由 nuxt.config.ts 引用。新增图标时改这一个文件即可。
export const iconNames = [
  // 社交（simple-icons）
  'simple-icons:github',
  'simple-icons:bilibili',
  'simple-icons:qq',
  'simple-icons:neteasecloudmusic',

  // 天气（mdi）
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

  // 界面辅助（mdi）
  'mdi:help-circle-outline',
  'mdi:map-marker',
  'mdi:refresh',
  'mdi:clock-outline',

  // 天气指标格（mdi）
  'mdi:thermometer',
  'mdi:water-percent',
  'mdi:weather-windy',
  'mdi:gauge',
  'mdi:cloud-outline',
  'mdi:water',
  'mdi:white-balance-sunny',
  'mdi:weather-sunset-up',
  'mdi:weather-sunset-down',
] as const

export type IconName = (typeof iconNames)[number]
