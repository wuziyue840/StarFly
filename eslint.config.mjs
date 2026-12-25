// 代码检查配置。规则由 @nuxt/eslint 生成，在 nuxt.config.ts 的 eslint 项里开启。
// 只检查不改文件：pnpm lint；需要统一格式时手动跑 pnpm lint:fix。
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // 组件名与文件名保持一致（Background / GlassCard 等由 Nuxt 自动注册），
    // 单文件名同样是合法用法，不再强制多词
    'vue/multi-word-component-names': 'off',
  },
})
