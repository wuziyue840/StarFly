<script setup lang="ts">
import { resolveColor, runConfigValidation, siteConfig } from '~/config'

// 开发期校验配置：颜色 / URL / 时间 / 时区写错，控制台立刻报出来
runConfigValidation()

// 把 site.ts 的配色写成 :root 上的 CSS 变量，组件只引用变量
const themeVars = computed(() => {
  const { color, card } = siteConfig
  return {
    '--primary': resolveColor(color),
    '--card-bg': card.background,
    '--card-radius': card.radius,
  }
})

useHead({
  style: [
    {
      // SSR 阶段就写进 HTML，避免首屏闪色
      innerHTML: computed(() => {
        const pairs = Object.entries(themeVars.value)
          .map(([k, v]) => `${k}:${v}`)
          .join(';')
        return `:root{${pairs}}`
      }),
      tagPriority: 'critical' as const,
    },
  ],
})
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <ConfigAlert />
    <LoadingScreen />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
