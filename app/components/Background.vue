<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { backgroundConfig } from '~/config/background'

// 接收设备参数：mobile / desktop，默认 desktop
const props = defineProps<{ device?: 'mobile' | 'desktop' }>()

// 全部背景图池（排除头像）
const allImages = Object.values(
  import.meta.glob(
    ['../assets/images/**/*.avif', '!../assets/images/avatar.avif'],
    { eager: true, query: '?url', import: 'default' },
  ),
) as string[]

// 按文件夹分成两个池
const desktopPool = allImages.filter(
  (url) => url.includes('DesktopWallpaper') || url.includes('cover.avif'),
)
const mobilePool = allImages.filter((url) => url.includes('MobileWallpaper'))

const current = ref<string>('')

// 按文件名找图（固定模式用）
function resolveByFileName(fileName: string): string {
  return allImages.find((url) => url.includes(fileName)) ?? ''
}

function pickImage() {
  // 先按设备选对应池子，池子为空再回退全部
  const pool = props.device === 'mobile' ? mobilePool : desktopPool
  const source = pool.length ? pool : allImages
  if (!source.length) return

  // 随机模式：从当前设备池抽一张
  if (backgroundConfig.random) {
    current.value = source[Math.floor(Math.random() * source.length)] ?? source[0] ?? ''
    return
  }

  // 固定模式：取 config 里配的默认图
  const fileName =
    props.device === 'mobile'
      ? backgroundConfig.defaultByDevice.mobile
      : backgroundConfig.defaultByDevice.desktop

  current.value = resolveByFileName(fileName) || source[0] || ''
}

onMounted(pickImage)
// 设备切换（如窗口从窄拉宽）时重新选图
watch(() => props.device, pickImage)
</script>

<template>
  <div class="hero-background" aria-hidden="true">
    <img v-if="current" :src="current" alt="" class="hero-background__img" />
    <div class="hero-background__mask" />
  </div>
</template>

<style scoped>
.hero-background {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
}

.hero-background__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-background__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
}
</style>
