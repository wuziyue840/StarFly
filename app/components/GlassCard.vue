<!--
  卡片组件（仿 tgbug 白底卡片）
  作用：包裹任意内容，白底圆角 + 阴影；可选悬浮放大。

  使用方式：
  1. 默认（悬浮放大）：<GlassCard>内容</GlassCard>
  2. 不放大：<GlassCard :zoom="false">内容</GlassCard>

  属性：zoom，boolean，默认 true；false 时 hover 不缩放
-->
<script setup lang="ts">
withDefaults(defineProps<{ zoom?: boolean }>(), {
  zoom: true,
})
</script>

<template>
  <div class="glass-card" :class="{ 'glass-card--flat': !zoom }">
    <slot />
  </div>
</template>

<style scoped>
.glass-card {
  /* tgbug 同款：近不透明白底 */
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  color: #333;
  transition:
    transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
    box-shadow 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  cursor: pointer;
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
