<script setup lang="ts">
import { resolveColor, siteConfig } from '~/config/site'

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
    <LoadingScreen />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
