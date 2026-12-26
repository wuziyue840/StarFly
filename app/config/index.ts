// 配置聚合出口：统一从 ~/config 导入，不用记每个文件叫什么。
// 各配置仍按职责分散在 site / weather / background / loading 里维护。
export { siteConfig, resolveColor } from '~/config/site'
export type {
  LinkGroup,
  ManualSponsorItem,
  H5SponsorItem,
  SocialLink,
  SponsorItem,
} from '~/config/site'
export { weatherConfig } from '~/config/weather'
export { backgroundConfig } from '~/config/background'
export { loadingConfig } from '~/config/loading'
export { iconGroups, iconNames } from '~/config/icons'
export type { IconName, WeatherIconName } from '~/config/icons'
export { runConfigValidation, validateConfig } from '~/config/validate'
