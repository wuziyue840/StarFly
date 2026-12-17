<script setup lang="ts">
import avatar from '~/assets/images/avatar.avif'
import { siteConfig } from '~/config/site'
import { weatherConfig } from '~/config/weather'
import { useWeather } from '~/composables/useWeather'
import { roundTemp } from '~/utils/weather'

// 首页 SEO 信息
useSeoMeta({
  title: '倾听风雨の星空',
  titleTemplate: '%s',
  description: '倾听风雨の星空 —— 个人主页，分享项目、博客与联系方式。',
  ogTitle: '倾听风雨の星空',
  ogDescription: '倾听风雨の星空',
  ogType: 'website',
  ogImage: '/og/cover.png',
  twitterCard: 'summary_large_image',
  robots: 'index, follow',
})

// 站点归属结构化数据
useSchemaOrg([
  {
    '@type': 'Person',
    name: '倾听风雨の星空',
    url: 'https://qtfyu.top',
    sameAs: siteConfig.profile.social.map((s) => s.href),
  },
])

// ---------- 天气 ----------
const { status, location: geo, current, degraded, updatedAt, refresh } = useWeather()

const weatherTexts = weatherConfig.texts
const weatherDisplay = weatherConfig.show

const tempText = computed(() => {
  const t = roundTemp(current.value?.temperature)
  return t == null ? '--' : `${t}°`
})

const highLowText = computed(() => {
  const high = roundTemp(current.value?.high)
  const low = roundTemp(current.value?.low)
  if (high == null && low == null) return ''
  return `${high ?? '--'}° / ${low ?? '--'}°`
})

const isLoading = computed(() => status.value === 'idle' || status.value === 'loading')
const isError = computed(() => status.value === 'error')

// 观测时间优先用上游给的，没有就用本地取到数据的时间
const updatedText = computed(() => {
  const observed = current.value?.observedAt?.match(/(\d{2}:\d{2})/)?.[1]
  if (observed) return observed
  if (!updatedAt.value) return ''
  const d = updatedAt.value
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
})

// ---------- 欢迎语 ----------
const welcomeText = computed(() => {
  const { template, loading, fallback } = siteConfig.welcome
  if (geo.value?.city) {
    return template.replace('{city}', geo.value.city)
  }
  if (isLoading.value) return loading
  return fallback
})

// ---------- 当前时间 ----------
const now = ref(new Date())
let clockTimer: ReturnType<typeof setInterval> | undefined

const timeText = computed(() => {
  return now.value.toLocaleString('zh-CN', {
    timeZone: siteConfig.welcome.timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
})

onMounted(() => {
  clockTimer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
})
</script>

<template>
  <div class="page">
    <!-- 先判断屏幕方向，再把 orientation 传给背景组件 -->
    <ViewportDetect v-slot="{ orientation }">
      <Background :orientation="orientation" />
    </ViewportDetect>


    <main class="main">
      <div class="wrapper">
        <!-- ================= 左：头像卡 ================= -->
        <GlassCard class="profile-card">
          <img :src="avatar" :alt="siteConfig.profile.name" class="profile-card__avatar" />
          <h2 class="profile-card__name">{{ siteConfig.profile.name }}</h2>
          <p class="profile-card__bio">
            <template v-for="(line, i) in siteConfig.profile.bio" :key="i">
              {{ line }}<br v-if="i < siteConfig.profile.bio.length - 1" />
            </template>
          </p>
          <div class="profile-card__social">
            <a
              v-for="item in siteConfig.profile.social"
              :key="item.key"
              :href="item.href"
              :aria-label="item.label"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon :name="item.icon" />
            </a>
          </div>
        </GlassCard>

        <!-- ================= 中：欢迎语 + 链接 ================= -->
        <div class="center">
          <GlassCard class="welcome-card">
            <h3 class="welcome-card__title">{{ welcomeText }}</h3>
            <p class="welcome-card__time">当前时间：{{ timeText }}</p>
            <p class="welcome-card__quote">{{ siteConfig.welcome.quote }}</p>
          </GlassCard>

          <div class="link-row">
            <GlassCard
              v-for="group in siteConfig.links"
              :key="group.title"
              class="link-card"
              :zoom="false"
            >
              <h4 class="link-card__title">{{ group.title }}</h4>
              <ul class="link-card__list">
                <li v-for="item in group.items" :key="item.label">
                  <a :href="item.href" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
                </li>
              </ul>
            </GlassCard>
          </div>
        </div>

        <!-- ================= 右：天气卡（与头像卡等宽） ================= -->
        <GlassCard class="weather-card">
          <!-- 加载 / 错误 -->
          <div v-if="isLoading || isError" class="weather-card__state">
            <template v-if="isLoading">
              <div class="skeleton-icon" />
              <p class="weather-card__state-text">{{ weatherTexts.loading }}</p>
            </template>
            <template v-else>
              <Icon name="mdi:help-circle-outline" class="state-icon" />
              <p class="weather-card__state-text">{{ weatherTexts.error }}</p>
              <button type="button" class="weather-card__retry" @click="refresh">
                {{ weatherTexts.retry }}
              </button>
            </template>
          </div>

          <!-- 正常数据 -->
          <template v-else>
            <div v-if="weatherDisplay.icon" class="weather-card__icon-wrap">
              <Icon :name="current?.icon ?? 'mdi:help-circle-outline'" class="weather-icon" />
            </div>

            <p v-if="weatherDisplay.temperature" class="weather-card__temp">{{ tempText }}</p>
            <p v-if="weatherDisplay.weatherText" class="weather-card__desc">
              {{ current?.weatherText }}
            </p>
            <p v-if="weatherDisplay.tempRange && highLowText" class="weather-card__range">
              {{ highLowText }}
            </p>

            <div class="weather-card__spacer" />

            <div class="weather-card__meta">
              <span v-if="weatherDisplay.location" class="weather-card__city">
                <Icon name="mdi:map-marker" class="pin-icon" />
                {{ geo?.city }}
              </span>
              <span v-if="weatherDisplay.updatedAt" class="weather-card__time">
                {{ updatedText }}<em v-if="degraded" class="weather-card__badge">{{ weatherTexts.degraded }}</em>
              </span>
            </div>

            <button type="button" class="weather-card__refresh" aria-label="刷新天气" @click="refresh">
              <Icon name="mdi:refresh" />
            </button>
          </template>
        </GlassCard>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* ---------- 基础 ---------- */
.page {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  min-width: 320px;
}

.wrapper {
  display: flex;
  align-items: stretch;
  gap: 20px;
  width: 100%;
  max-width: 1120px;
  justify-content: center;
}

/* 卡片外观（背景 / 圆角 / 阴影 / hover）全部由 GlassCard 提供，
   这里只写每张卡的尺寸与内部排版 */

/* ---------- 头像卡 ---------- */
.profile-card {
  width: 260px;
  flex: 0 0 260px;
  padding: 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.profile-card__avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 10px;
}

.profile-card__name {
  margin: 0 0 8px;
  font-size: 1.35em;
  color: #333;
}

.profile-card__bio {
  margin: 0 0 14px;
  font-size: 0.85em;
  line-height: 1.7;
  color: #555;
  flex: 1;
}

.profile-card__social {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  /* 一行最多 5 个：5×22 + 4×14 = 166px，卡片内容宽 220px，留足余量 */
  max-width: 200px;
}

.profile-card__social a {
  color: #333;
  display: inline-flex;
  font-size: 22px;
  transition: color 0.3s;
}

.profile-card__social a:hover {
  color: var(--primary);
}

/* ---------- 中栏 ---------- */
.center {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.welcome-card {
  padding: 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
}

.welcome-card__title {
  margin: 0 0 12px;
  font-size: 1.15em;
  color: #333;
}

.welcome-card__time {
  margin: 0 0 12px;
  font-size: 0.9em;
  color: #555;
  font-variant-numeric: tabular-nums;
}

.welcome-card__quote {
  margin: 0;
  font-size: 0.88em;
  color: #777;
}

.link-row {
  display: flex;
  gap: 20px;
}

.link-card {
  flex: 1;
  min-width: 0;
  padding: 20px;
}

.link-card__title {
  margin: 0 0 12px;
  padding-bottom: 10px;
  font-size: 1.05em;
  color: var(--primary);
  border-bottom: 2px solid #eee;
}

.link-card__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.link-card__list li {
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
  transition: transform 0.2s;
}

.link-card__list li:last-child {
  border-bottom: none;
}

.link-card__list li:hover {
  transform: translateX(5px);
}

.link-card__list a {
  color: #333;
  text-decoration: none;
  font-size: 0.9em;
  display: block;
}

.link-card__list a:hover {
  color: var(--primary);
}

/* ---------- 天气卡 ---------- */
.weather-card {
  width: 260px;
  flex: 0 0 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  position: relative;
  /* 与头像卡等高，内部留白均匀分布 */
  padding: 24px 20px;
}

/* 温度主体稍微向上推，底部地名区贴近下沿 */
.weather-card__spacer {
  flex: 1;
  min-height: 16px;
}

.weather-card__icon-wrap {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.weather-icon {
  font-size: 60px;
  color: var(--primary);
}

/* 加载 / 错误态的图标，尺寸与真实天气图标不同 */
.state-icon {
  font-size: 52px;
  color: #bbb;
}

.weather-card__temp {
  margin: 6px 0 0;
  font-size: 2.6rem;
  font-weight: 700;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
}

.weather-card__desc {
  margin: 2px 0 0;
  font-size: 1.05em;
  color: #444;
}

.weather-card__range {
  margin: 8px 0 0;
  font-size: 0.9em;
  color: #777;
  font-variant-numeric: tabular-nums;
}

.weather-card__meta {
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  font-size: 0.8em;
  color: #777;
  border-top: 1px dashed #eee;
}

.weather-card__city {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #333;
  font-weight: 600;
}

.pin-icon {
  font-size: 14px;
  color: var(--primary);
}

.weather-card__time {
  font-variant-numeric: tabular-nums;
}

.weather-card__badge {
  margin-left: 4px;
  font-size: 0.95em;
  font-style: normal;
  color: #999;
}

/* 加载 / 错误态 */
.weather-card__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex: 1;
}

.weather-card__state-text {
  margin: 0;
  font-size: 0.85em;
  color: #888;
}

/* 骨架：与真实图标同尺寸，避免加载完成跳动 */
.skeleton-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(90deg, #eee 25%, #f7f7f7 37%, #eee 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}

@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}

.weather-card__retry {
  margin-top: 4px;
  padding: 5px 12px;
  font-size: 0.8em;
  color: var(--primary);
  background: transparent;
  border: 1px solid var(--primary);
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.weather-card__retry:hover {
  background: var(--primary);
  color: #fff;
}

/* 刷新按钮：右上角小图标 */
.weather-card__refresh {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px;
  color: #aaa;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 50%;
  line-height: 0;
  font-size: 15px;
  transition: color 0.2s, transform 0.4s;
}

.weather-card__refresh:hover {
  color: var(--primary);
  transform: rotate(180deg);
}

/* ---------- 响应式 ---------- */
/* 中窄屏：中栏换行到下面，头像卡与天气卡并排 */
@media (max-width: 1080px) {
  .wrapper {
    flex-wrap: wrap;
    max-width: 560px;
  }

  .profile-card,
  .weather-card {
    flex: 1 1 calc(50% - 10px);
    width: auto;
    max-width: none;
  }

  .center {
    flex: 1 1 100%;
  }
}

/* 移动端：单列 */
@media (max-width: 640px) {
  .main {
    padding: 20px 15px;
  }

  .wrapper {
    flex-direction: column;
    gap: 15px;
    max-width: 400px;
  }

  .profile-card,
  .weather-card {
    width: 100%;
    flex: 0 0 auto;
  }

  .link-row {
    flex-direction: column;
    gap: 15px;
  }

  .weather-card {
    order: -1; /* 移动端天气提到欢迎语之前 */
  }

  .profile-card {
    order: -2;
  }
}

@media (max-width: 360px) {
  .weather-card__temp {
    font-size: 2.2rem;
  }
}
</style>