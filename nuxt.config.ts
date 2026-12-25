// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // 兼容日期，脚手架生成后保持原样

  // 注册已安装的模块
  modules: [
    '@nuxtjs/seo', // robots / sitemap / Schema.org / OG 图 / 站点配置
    '@nuxt/icon', // 图标组件，图标数据在构建期打包，不走运行时 CDN
    '@nuxt/eslint', // 代码检查，配置在 eslint.config.mjs
  ],

  // 开发期调试工具（生产构建自动关闭）
  devtools: { enabled: true },

  // 全局 head 基础信息
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      meta: [
        { name: 'format-detection', content: 'telephone=no' },
      ],
      // 站点默认标题（浏览器标签页显示）
      title: '倾听风雨の星空',
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  css: [
    '~/assets/css/fonts.css',
    '~/assets/css/main.css',
  ],

  // 站点基础信息：sitemap / canonical / OG 链接都会用到
  // 替换为你的真实域名
  site: {
    url: 'https://qtfyu.top',
    name: '倾听风雨の星空',
    description: '倾听风雨の个人导航',
    defaultLocale: 'zh-CN',
  },

  // 渲染 / 路由规则
  // 默认 SSR；整站静态化用 `pnpm run generate`
  routeRules: {
    // '/blog/**': { prerender: true },
    // '/api/**': { ssr: false },
  },
  compatibilityDate: '2025-07-15',

  nitro: {
    output: {
      // 生产打包总目录（SSR 服务端产物放这里；纯静态站主要用不到）
      dir: 'dist',
      // SSR 服务端产物目录（纯 SSG 可保留默认，这里一并对齐）
      serverDir: 'dist/server',
      // SSG 静态文件输出目录：generate 后可部署的文件直接进 dist/
      publicDir: 'dist',
    },
  },

  // TypeScript 严格模式
  typescript: {
    strict: true,
  },

  // ESLint：只检查，不自动改文件（需要统一格式时手动跑一次 pnpm lint:fix）
  eslint: {
    config: {
      stylistic: true,
    },
  },

  // 图标：只用到的图标会被打进产物
  icon: {
    // 优先用本地已安装的图标集，避免运行时请求 iconify API
    provider: 'server',
    clientBundle: {
      // 扫描 .vue 模板里的图标名。注意：scan 不读 .ts 文件，
      // 配置里（site.ts）与类型里（types/weather.ts）的图标名靠下面的 icons 补齐
      scan: true,
      // 显式列出所有图标，保证静态站部署后客户端也能拿到图标数据。
      // 新增/修改图标名时，这里和源码要一起改
      icons: [
        // 社交（simple-icons）
        'simple-icons:github',
        'simple-icons:bilibili',
        'simple-icons:qq',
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
      ],
    },
  },

  // robots.txt 配置（含于 @nuxtjs/seo）
  // sitemap 由 @nuxtjs/sitemap 自动注册，域名取自上面的 site.url
  robots: {
    // 全站放开收录（robots 模块默认就是 allow '/'，这里显式写出来）
    allow: '/',
  },

  // Sitemap 配置（含于 @nuxtjs/seo）
  sitemap: {
    // 路由自动收录；需要补静态路由时再写 routes
    // routes: ['/', '/about'],
  },
})
