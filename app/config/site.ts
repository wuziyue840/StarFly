// 站点内容与配色。改这里就够了，不用碰组件。

// 预设配色
const COLORS = {
  emerald: '#1abc9c',
  violet: '#8b5cf6',
  blue: '#3b82f6',
  rose: '#f43f5e',
  amber: '#f59e0b',
} as const

export interface SocialLink {
  /** 稳定标识，同时用作列表 key */
  key: string
  /** @nuxt/icon 图标名，取自 simple-icons 图标集 */
  icon: string
  label: string
  href: string
}

export interface LinkGroup {
  title: string
  items: { label: string; href: string }[]
}

export const siteConfig = {
  /**
   * 主色。填预设名（emerald / violet / blue / rose / amber），或直接填色值如 '#8b5cf6'。
   * 链接、标题、天气图标、按钮都用这个色。
   */
  color: 'violet',

  /** 卡片外观（背景 / 圆角），所有卡片共用；阴影与悬浮放大由 GlassCard 决定 */
  card: {
    /** 底色，想更透就调小后面的 0.9 */
    background: 'rgba(255, 255, 255, 0.9)',
    /** 圆角 */
    radius: '12px',
  },

  // ---------- 左侧头像卡 ----------
  profile: {
    name: '倾听风雨の星空',
    /** 简介，一项一行 */
    bio: ['这里是你的简介第一行', '这里是你的简介第二行'],
    /** 社交图标。一行最多 5 个并居中，超过自动换行；
        写几个显示几个，不限制行数，卡片高度随行数增长，宽度不变 */
    social: [
      { key: 'github', icon: 'simple-icons:github', label: 'GitHub', href: 'https://github.com/TGBUG' },
      { key: 'bilibili', icon: 'simple-icons:bilibili', label: 'Bilibili', href: 'https://space.bilibili.com/3546621197421225' },
      { key: 'qq', icon: 'simple-icons:qq', label: 'QQ', href: 'https://3770955706.qzone.qq.com' },
    ] as SocialLink[],
  },

  // ---------- 中间上方欢迎语卡 ----------
  welcome: {
    /** 第一行大字。{city} 会替换成定位到的城市 */
    template: '欢迎，来自 {city} 的朋友！',
    /** 定位中显示这句 */
    loading: '正在获取位置...',
    /** 定位失败（比如开了 VPN）显示这句 */
    fallback: '欢迎来到我的站点',
    /** 第二行当前时间用的时区 */
    timeZone: 'Asia/Shanghai',
    /** 第三行名言 */
    quote: '勇敢去做，我们不会比今天更年轻',
  },

  // ---------- 中间下方两个链接框 ----------
  links: [
    {
      title: 'My WebSite',
      items: [
        { label: 'OpenList资源站', href: 'https://openlist.tgbug.cn' },
        { label: 'Blog', href: 'https://blog.tgbug.cn' },
        { label: '节点监控', href: 'https://status.tgbug.cn/status/tgbug' },
      ],
    },
    {
      title: '友情链接',
      items: [
        { label: 'MSL', href: 'https://mslx.mslmc.cn' },
        { label: 'MSLX', href: 'https://www.mslmc.cn' },
        { label: 'ChmlFRP', href: 'https://chmlfrp.cn' },
      ],
    },
  ] as LinkGroup[],
}

/** 把 color 解析成色值。预设名查表，不是预设名就当色值直接用 */
export function resolveColor(color: string): string {
  return COLORS[color as keyof typeof COLORS] ?? color
}