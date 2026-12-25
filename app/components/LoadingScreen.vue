<!--
  全屏审核遮罩（仿 tgbug 原站）
  白底居中粗体文案，页面 load 后按 fadeDuration 淡出。

  文案 / 颜色 / 时长改 app/config/loading.ts，不用动这个文件。
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { loadingConfig } from '~/config/loading'

const { enabled, text, color, background, fadeDuration } = loadingConfig

const visible = ref(enabled)
const leaving = ref(false)

function hide() {
  leaving.value = true
  setTimeout(() => {
    visible.value = false
  }, fadeDuration)
}

onMounted(() => {
  if (!enabled) return
  // 资源已加载完（缓存秒开），直接淡出
  if (document.readyState === 'complete') return hide()
  window.addEventListener('load', hide, { once: true })
})
</script>

<template>
  <div
    v-if="visible"
    class="loading-screen"
    :class="{ 'loading-screen--leave': leaving }"
    :style="{ background, color, '--fade': `${fadeDuration}ms` }"
  >
    {{ text }}
  </div>
</template>

<style scoped>
.loading-screen {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5em;
  font-weight: 700;
  /* 与 tgbug 原站一致：opacity + visibility 同步过渡 */
  transition: opacity var(--fade) ease, visibility var(--fade) ease;
}

.loading-screen--leave {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
</style>
