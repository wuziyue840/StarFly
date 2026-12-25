<!--
  卡片基座
  作用：唯一负责卡片的背景 / 圆角 / 阴影 / 悬浮动画；
        尺寸、排列与卡片内部排版交给调用方（如 index.vue）的 class。

  配色来源：site.ts 的 card → app.vue 写成 --card-bg / --card-radius。
  阴影与放大倍数写死在这里，属于卡片的视觉语言，不对外暴露配置。

  使用方式：
  1. 默认（悬浮放大）：<GlassCard class="w-260">内容</GlassCard>
  2. 不放大：<GlassCard :zoom="false">内容</GlassCard>
-->
<script setup lang="ts">
withDefaults(defineProps<{ zoom?: boolean }>(), {
  zoom: true,
})
</script>

<template>
  <div
    class="glass-card"
    :class="{ 'glass-card--flat': !zoom }"
  >
    <slot />
  </div>
</template>

<style scoped>
.glass-card {
  /* 近不透明白底 + 圆角，来自 site.ts */
  background: var(--card-bg, rgba(255, 255, 255, 0.9));
  border-radius: var(--card-radius, 12px);
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  color: #333;
  transition:
    transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
    box-shadow 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* 默认：悬浮放大 + 阴影加深 */
.glass-card:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  z-index: 1;
}

/* 关闭放大：hover 不缩放，保持原阴影 */
.glass-card--flat:hover {
  transform: none;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}
</style>
