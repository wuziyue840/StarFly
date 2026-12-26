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
  items: { label: string, href: string }[]
}

/** 手写模式赞助卡：本站样式排版 */
export interface ManualSponsorItem {
  kind: 'manual'
  /** 稳定标识，同时用作列表 key */
  key: string
  /** 赞助方名称，用于 logo 的 alt */
  name: string
  /** 主文案 */
  title: string
  /** 副文案，不填则不显示 */
  desc?: string
  /** 点击跳转链接 */
  href: string
  /** logo 地址，不填则不显示 logo 区 */
  logo?: string
}

/** H5 模式赞助卡：文案与 logo 全由官方脚本提供 */
export interface H5SponsorItem {
  kind: 'h5'
  /** 稳定标识，同时用作列表 key */
  key: string
  /**
   * 官方 H5 卡片脚本链接。把官方给的 <script src="..." data-aff="..."> 里两个属性拼成 URL：
   * `脚本地址?aff=赞助位ID`，例如 https://cloud.lecway.com/yunapi/affcard/index.js?aff=UFNXXEQU
   */
  h5: string
  /**
   * 是否给 iframe 加 sandbox 限制（默认 true）。
   * 加了之后第三方脚本只能执行脚本、同源读写与弹新窗；若对方脚本还需要别的权限导致卡片异常，
   * 把这里改成 false 退回无沙箱（等同改造前的行为）。
   */
  sandbox?: boolean
}

export type SponsorItem = ManualSponsorItem | H5SponsorItem

export const siteConfig = {
  /** 站点基础信息：浏览器标题、SEO 描述、域名（一处维护，nuxt.config / index.vue / default.vue 共用） */
  meta: {
    /** 浏览器标签页标题与结构化数据用的站点名 */
    title: '倾听风雨の星空',
    /** 页脚版权处显示的站点简称 */
    owner: '倾听风雨',
    /** SEO 描述（60~160 字、含核心关键词更佳） */
    description: '倾听风雨の星空 —— 个人主页，分享项目、博客与联系方式。',
    /** 站点域名（不带末尾斜杠），sitemap / canonical / OG 链接都用它 */
    url: 'https://qtfyu.top',
  },

  /**
   * 主色。填预设名（emerald / violet / blue / rose / amber），或直接填色值如 '#8b5cf6'。
   * 链接、标题、天气图标、按钮都用这个色。
   */
  color: 'violet',

  /** 站点页脚信息 */
  footer: {
    /** 版权起始年份（页脚会显示 起始年 或 起始年~当前年） */
    startYear: 2026,
    /** 本站上线时间（ISO 8601 格式，用于页脚在线时长计时） */
    onlineTime: '2026-12-19T22:00:00',
  },

  /** 卡片外观（背景 / 圆角），所有卡片共用；阴影与悬浮放大由 GlassCard 决定 */
  card: {
    /** 底色，想更透就调小后面的 0.9 */
    background: 'rgba(255, 255, 255, 0.9)',
    /** 圆角 */
    radius: '12px',
  },

  // ---------- 左侧头像卡 ----------
  profile: {
    name: '倾听风雨在此！',
    /** 简介，一项一行 */
    bio: ['欢迎来到我的星空！', '只是一个存活于科技边缘的***'],
    /** 社交图标。一行最多 5 个并居中，超过自动换行；
        写几个显示几个，不限制行数，卡片高度随行数增长，宽度不变 */
    social: [
      { key: 'github', icon: 'simple-icons:github', label: 'GitHub', href: 'https://github.com/wuziyue840' },
      { key: 'bilibili', icon: 'simple-icons:bilibili', label: 'Bilibili', href: 'https://space.bilibili.com/3546579122260606' },
      { key: 'netease', icon: 'simple-icons:neteasecloudmusic', label: '网易云音乐', href: 'https://music.163.com/playlist?id=17434341261' },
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
        { label: 'Blog', href: 'https://blog.qtfyu.top' },
        { label: '节点监控', href: 'https://status.qtfyu.top' },
      ],
    },
    {
      title: '友链',
      items: [
        { label: 'TGBUG', href: 'https://tgbug.cn/' },
      ],
    },
  ] as LinkGroup[],

  // ---------- 三栏下方赞助区 ----------
  /**
   * 一行最多显示几张赞助卡（可调）。
   * 卡片宽度按这个值均分整行；窄屏会自动降为更少列数：
   * ≤1080px 三列、≤640px 两列、≤360px 单列。
   */
  sponsorsPerRow: 5,

  /**
   * 赞助方列表。数组为空则不渲染整块赞助区，页面不会留空白。
   * 多个赞助方会自动并排 / 换行，整体始终水平居中。
   *
   * 两种写法（kind 区分，字段互斥，编译期就会报错）：
   * - kind: 'manual'  手写：title / desc / href / logo，用本站样式排版；
   * - kind: 'h5'      只填 h5（官方卡片脚本链接），文案 logo 全由对方脚本提供。
   */
  sponsors: [
    {
      kind: 'manual',
      key: 'lecway',
      name: '联维云',
      title: '本项目由联维云提供支持',
      desc: '为广大创业者及学生提供安全有保障的云服务！',
      href: 'https://cloud.lecway.com/aff/UFNXXEQU',
      logo: '/lecway/logo.png',
    },
    // 想用官方 H5 卡片，改成下面这种写法（删掉 manual 那项）：
    // {
    //   kind: 'h5',
    //   key: 'lecway',
    //   h5: 'https://cloud.lecway.com/yunapi/affcard/index.js?aff=UFNXXEQU',
    // },
  ] as SponsorItem[],
}

/** 把 color 解析成色值。预设名查表，不是预设名就当色值直接用 */
export function resolveColor(color: string): string {
  return COLORS[color as keyof typeof COLORS] ?? color
}
