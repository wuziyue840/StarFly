// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // 兼容日期，脚手架生成后保持原样
  compatibilityDate: '2025-07-15',

  // 开发期调试工具（生产构建自动关闭）
  devtools: { enabled: true },

  // TypeScript 严格模式
  typescript: {
    strict: true,
  },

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

  // 站点基础信息：sitemap / canonical / OG 链接都会用到
  // 替换为你的真实域名
  site: {
    url: 'https://qtfyu.top',
    name: '倾听风雨の星空',
    description: '倾听风雨の个人导航',
    defaultLocale: 'zh-CN',
  },

  // 注册已安装的模块
  modules: [
    '@nuxtjs/seo',   // robots / sitemap / Schema.org / OG 图 / 站点配置
  ],

  // Sitemap 配置（含于 @nuxtjs/seo）
  sitemap: {
    // 路由自动收录；需要补静态路由时再写 routes
    // routes: ['/', '/about'],
  },

  // robots.txt 配置（含于 @nuxtjs/seo）
  robots: {
    rules: {
      UserAgent: '*',
      Allow: '/',
    },
    // 指向你域名下的 sitemap
    sitemap: ['https://qtfyu.top/sitemap.xml'],
  },

  // 渲染 / 路由规则
  // 默认 SSR；整站静态化用 `pnpm run generate`
  routeRules: {
    // '/blog/**': { prerender: true },
    // '/api/**': { ssr: false },
  },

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

  css: [
    '~/assets/css/fonts.css',
    '~/assets/css/main.css',
  ],
})
