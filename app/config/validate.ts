// 配置校验。只在开发期（import.meta.dev）跑，写错配置第一时间在控制台报出来，
// 不把问题留到页面渲染后肉眼才发现。不引第三方依赖，手写几十行即可。
import { siteConfig } from '~/config/site'
import { weatherConfig } from '~/config/weather'

/** 预设配色名（与 site.ts 的 COLORS 保持一致） */
const PRESET_COLORS = ['emerald', 'violet', 'blue', 'rose', 'amber']

/** 校验错误收集：prefix 标识哪个配置文件，message 说明哪项写错了 */
function check(errors: string[], prefix: string, message: string, ok: boolean) {
  if (!ok) errors.push(`[${prefix}] ${message}`)
}

/** 是否为合法色值：预设名或 #RGB / #RRGGBB */
function isValidColor(value: string): boolean {
  return PRESET_COLORS.includes(value) || /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
}

/** 是否为合法 URL */
function isUrl(value: string): boolean {
  try {
    new URL(value)
    return true
  }
  catch {
    return false
  }
}

/** 校验 H5 卡片链接：必须是 URL 且带 aff 参数 */
function isValidH5(value: string): boolean {
  if (!isUrl(value)) return false
  try {
    const url = new URL(value)
    return Boolean(url.searchParams.get('aff'))
  }
  catch {
    return false
  }
}

/** 时区是否被 Intl 接受 */
function isValidTimeZone(value: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: value })
    return true
  }
  catch {
    return false
  }
}

/** 执行全部校验，返回错误列表（空数组表示没问题） */
export function validateConfig(): string[] {
  const errors: string[] = []

  // ---- site.ts ----
  check(errors, 'site.ts', 'color 必须是预设名或 #RGB/#RRGGBB 色值', isValidColor(siteConfig.color))
  check(errors, 'site.ts', 'footer.onlineTime 必须是合法时间', !Number.isNaN(Date.parse(siteConfig.footer.onlineTime)))
  check(errors, 'site.ts', 'welcome.timeZone 必须是合法时区', isValidTimeZone(siteConfig.welcome.timeZone))
  check(errors, 'site.ts', 'sponsorsPerRow 必须 >= 1', siteConfig.sponsorsPerRow >= 1)

  for (const item of siteConfig.sponsors) {
    if (item.kind === 'manual') {
      check(errors, 'site.ts', `sponsor "${item.key}" 的 href 必须是合法 URL`, isUrl(item.href))
    }
    else if (item.kind === 'h5') {
      check(errors, 'site.ts', `sponsor "${item.key}" 的 h5 必须是带 aff 参数的合法 URL`, isValidH5(item.h5))
    }
  }

  // ---- weather.ts ----
  check(errors, 'weather.ts', 'cacheMinutes 必须 >= 0', weatherConfig.cacheMinutes >= 0)

  return errors
}

/** 开发期调用：有错就醒目打印，方便立刻发现配置写错 */
export function runConfigValidation() {
  if (!import.meta.dev) return
  const errors = validateConfig()
  if (errors.length) {
    console.error(
      `\n❌ StarFly 配置有 ${errors.length} 处错误：\n${errors.map(e => `  · ${e}`).join('\n')}\n`,
    )
  }
}
