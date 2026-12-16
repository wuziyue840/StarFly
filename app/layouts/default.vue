<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

// 起始年份：本站从 2026 年开始
const startYear = 2026
const currentYear = new Date().getFullYear()
const yearText = computed(() =>
  currentYear <= startYear ? String(startYear) : `${startYear}~${currentYear}`,
)

// 本站上线时间（改成你自己的实际上线日期）
const startTime = new Date('2026-06-02T12:12:12').getTime()
const uptime = ref('0天 0时 0分 0秒')
let timer: ReturnType<typeof setInterval> | undefined

function updateUptime() {
  const diff = Date.now() - startTime
  if (diff <= 0) {
    uptime.value = '0天 0时 0分 0秒'
    return
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor(diff / (1000 * 60 * 60)) % 24
  const minutes = Math.floor(diff / (1000 * 60)) % 60
  const seconds = Math.floor(diff / 1000) % 60
  uptime.value = `${days}天 ${hours}时 ${minutes}分 ${seconds}秒`
}

onMounted(() => {
  updateUptime()
  timer = setInterval(updateUptime, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="layout">
    <!-- 页面内容出口 -->
    <slot />

    <!-- 页脚：第一行版权 + Powered，第二行在线时长 -->
    <footer class="layout-footer">
      <p class="layout-footer__copyright">
        © {{ yearText }} 倾听风雨 · All Rights Reserved.
        <span class="layout-footer__powered">Powered by StarFly</span>
      </p>
      <p class="layout-footer__uptime">
        <svg class="footer-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 3" />
        </svg>
        本站已在线：{{ uptime }}
      </p>
    </footer>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 半透明白底横条 */
.layout-footer {
  margin-top: auto;
  padding: 2px 24px;
  text-align: center;
  font-size: 0.9em;
  background: rgba(255, 255, 255, 0.8);
  color: #333;
  line-height: 1.8;
}

.layout-footer p {
  margin: 0;
}

.layout-footer__powered {
  margin-left: 8px;
  opacity: 0.8;
  font-size: 0.85em;
}

.layout-footer__uptime {
  opacity: 0.9;
}

.footer-clock {
  width: 14px;
  height: 14px;
  vertical-align: -2px;
  margin-right: 6px;
}

@media (max-width: 640px) {
  .layout-footer {
    padding: 8px 16px;
    font-size: 0.82em;
  }

  .layout-footer__powered {
    display: block;
    margin: 2px 0 0;
  }
}
</style>
