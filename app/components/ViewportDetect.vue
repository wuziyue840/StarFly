<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// 设备类型：mobile 手机 / desktop 电脑及其他设备
const device = ref<'mobile' | 'desktop'>('desktop')

const mql =
  typeof window !== 'undefined'
    ? window.matchMedia('(max-width: 767px)')
    : null

const update = () => {
  if (mql) device.value = mql.matches ? 'mobile' : 'desktop'
}

onMounted(() => {
  update()
  mql?.addEventListener('change', update)
})

onUnmounted(() => {
  mql?.removeEventListener('change', update)
})

// 把设备类型通过插槽传出去
defineSlots<{ default: (props: { device: 'mobile' | 'desktop' }) => void }>()
</script>

<template>
  <slot :device="device" />
</template>
