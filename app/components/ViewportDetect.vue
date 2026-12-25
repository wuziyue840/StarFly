<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// 屏幕方向：portrait 竖屏 / landscape 横屏
const orientation = ref<'portrait' | 'landscape'>('landscape')

const mql
  = typeof window !== 'undefined'
    ? window.matchMedia('(orientation: portrait)')
    : null

const update = () => {
  if (mql) orientation.value = mql.matches ? 'portrait' : 'landscape'
}

onMounted(() => {
  update()
  mql?.addEventListener('change', update)
})

onUnmounted(() => {
  mql?.removeEventListener('change', update)
})

defineSlots<{
  default: (props: { orientation: 'portrait' | 'landscape' }) => void
}>()
</script>

<template>
  <slot :orientation="orientation" />
</template>
