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

    <!-- ================= SVG sprite：天气图标 + 社交图标 ================= -->
    <!-- 全部为内联矢量，不使用 emoji，也不引图标库 -->
    <svg class="sprite" aria-hidden="true" focusable="false">
      <defs>
        <!-- 晴（日） -->
        <symbol id="wx-clear-day" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <g stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
            <path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2" />
            <path d="M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
          </g>
        </symbol>

        <!-- 晴（夜） -->
        <symbol id="wx-clear-night" viewBox="0 0 24 24">
          <path
            d="M20.4 14.6a8.6 8.6 0 0 1-10.9-10.9 8.7 8.7 0 1 0 10.9 10.9z"
            fill="currentColor"
          />
        </symbol>

        <!-- 多云（日） -->
        <symbol id="wx-partly-cloudy-day" viewBox="0 0 24 24">
          <circle cx="8.6" cy="8" r="3.1" fill="currentColor" opacity="0.95" />
          <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.95">
            <path d="M8.6 1.6v1.9M1.6 8h1.9M3.6 3.6l1.3 1.3" />
          </g>
          <path
            d="M8.4 19.2h8.9a3.4 3.4 0 0 0 .4-6.8 4.9 4.9 0 0 0-9.3-1.2 3.6 3.6 0 0 0 0 8z"
            fill="currentColor"
            opacity="0.75"
          />
        </symbol>

        <!-- 多云（夜） -->
        <symbol id="wx-partly-cloudy-night" viewBox="0 0 24 24">
          <path
            d="M13 3.4a5.6 5.6 0 0 1-6.6-6.6 5.7 5.7 0 1 0 6.6 6.6z"
            transform="translate(3 3.4)"
            fill="currentColor"
          />
          <path
            d="M9.4 20.2h8.4a3.2 3.2 0 0 0 .4-6.4 4.6 4.6 0 0 0-8.7-1.1 3.4 3.4 0 0 0-.1 7.5z"
            fill="currentColor"
            opacity="0.75"
          />
        </symbol>

        <!-- 阴 / 少云 -->
        <symbol id="wx-cloudy" viewBox="0 0 24 24">
          <path
            d="M6.6 17.6h9a3.6 3.6 0 0 0 .5-7.2 5.2 5.2 0 0 0-9.9-1.3 3.8 3.8 0 0 0 .4 8.5z"
            fill="currentColor"
          />
        </symbol>

        <!-- 阴（单层云，用三段圆弧拼出清晰的云轮廓） -->
        <symbol id="wx-overcast" viewBox="0 0 24 24">
          <path
            d="M7.2 19h10.1a3.7 3.7 0 0 0 .3-7.4 5.2 5.2 0 0 0-9.9-.9 4 4 0 0 0-.5 8.3z"
            fill="currentColor"
          />
          <circle cx="9.3" cy="11.4" r="3.9" fill="currentColor" />
          <circle cx="15.4" cy="12.6" r="3.2" fill="currentColor" />
        </symbol>

        <!-- 雾 -->
        <symbol id="wx-fog" viewBox="0 0 24 24">
          <path
            d="M6.8 12.4h8.6a3.4 3.4 0 0 0 .4-6.8 4.8 4.8 0 0 0-9.2-1.1 3.6 3.6 0 0 0 .2 7.9z"
            fill="currentColor"
            opacity="0.7"
          />
          <g stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
            <path d="M4.2 16.4h15.6M6.6 19.6h11" />
          </g>
        </symbol>

        <!-- 毛毛雨 -->
        <symbol id="wx-drizzle" viewBox="0 0 24 24">
          <path
            d="M6.6 14.6h9a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.2 3.7 3.7 0 0 0 .1 8.2z"
            fill="currentColor"
          />
          <g stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
            <path d="M8.2 17.6v1.6M11.8 17.6v2.4M15.4 17.6v1.6" />
          </g>
        </symbol>

        <!-- 雨 -->
        <symbol id="wx-rain" viewBox="0 0 24 24">
          <path
            d="M6.6 14h9a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.2 3.7 3.7 0 0 0 .1 8.2z"
            fill="currentColor"
          />
          <g stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M8.4 17.2l-1 3.4M12 17.2l-1 3.4M15.6 17.2l-1 3.4" />
          </g>
        </symbol>

        <!-- 大雨 -->
        <symbol id="wx-heavy-rain" viewBox="0 0 24 24">
          <path
            d="M6.6 13.2h9a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.2 3.7 3.7 0 0 0 .1 8.2z"
            fill="currentColor"
          />
          <g stroke="currentColor" stroke-width="2.1" stroke-linecap="round">
            <path d="M7.8 16l-1.6 4.4M11.6 16l-1.6 4.4M15.4 16l-1.6 4.4M19 16l-1.6 4.4" />
          </g>
        </symbol>

        <!-- 雪 -->
        <symbol id="wx-snow" viewBox="0 0 24 24">
          <path
            d="M6.6 14h9a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.2 3.7 3.7 0 0 0 .1 8.2z"
            fill="currentColor"
          />
          <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path d="M8 17.4v3M6.7 18.9l2.6 1.2M9.3 18.9l-2.6 1.2" />
            <path d="M12.6 17.4v3M11.3 18.9l2.6 1.2M13.9 18.9l-2.6 1.2" />
            <path d="M17.2 17.4v3M15.9 18.9l2.6 1.2M18.5 18.9l-2.6 1.2" />
          </g>
        </symbol>

        <!-- 雨夹雪 -->
        <symbol id="wx-sleet" viewBox="0 0 24 24">
          <path
            d="M6.6 14h9a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.2 3.7 3.7 0 0 0 .1 8.2z"
            fill="currentColor"
          />
          <g stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
            <path d="M8.2 17.4l-.8 2.8M15.4 17.4l-.8 2.8" />
          </g>
          <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
            <path d="M11.9 17.6v2.6M10.8 18.9l2.2 1M13 18.9l-2.2 1" />
          </g>
        </symbol>

        <!-- 雷暴 -->
        <symbol id="wx-thunder" viewBox="0 0 24 24">
          <path
            d="M6.6 13.4h9a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.2 3.7 3.7 0 0 0 .1 8.2z"
            fill="currentColor"
          />
          <path d="M12.8 14.6l-2.6 4h2.4l-1 3.4 3.8-4.6h-2.5l1.5-2.8z" fill="currentColor" />
        </symbol>

        <!-- 未知 -->
        <symbol id="wx-unknown" viewBox="0 0 24 24">
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            opacity="0.45"
          />
          <path
            d="M9.4 9.2a2.7 2.7 0 1 1 3.2 2.7v1.5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
          <circle cx="12.6" cy="16.6" r="1.05" fill="currentColor" />
        </symbol>

        <!-- ---- 社交图标 ---- -->
        <symbol id="social-github" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M12 1.8a10.2 10.2 0 0 0-3.23 19.9c.51.09.7-.22.7-.5v-1.9c-2.84.62-3.44-1.2-3.44-1.2-.46-1.18-1.13-1.5-1.13-1.5-.93-.63.07-.62.07-.62 1.02.07 1.56 1.05 1.56 1.05.9 1.55 2.37 1.1 2.95.84.09-.66.35-1.1.64-1.36-2.27-.26-4.65-1.13-4.65-5.04 0-1.11.4-2.02 1.05-2.74-.1-.26-.45-1.3.1-2.7 0 0 .86-.28 2.8 1.05a9.7 9.7 0 0 1 5.1 0c1.94-1.33 2.8-1.05 2.8-1.05.55 1.4.2 2.44.1 2.7.65.72 1.05 1.63 1.05 2.74 0 3.92-2.39 4.78-4.67 5.03.36.32.69.93.69 1.88v2.78c0 .28.18.6.71.5A10.2 10.2 0 0 0 12 1.8z"
          />
        </symbol>

        <symbol id="social-bilibili" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M9.1 3.5l1.85 1.9h2.1l1.85-1.9a1.15 1.15 0 0 1 1.63 1.63L15.2 6.4h2.05A4.15 4.15 0 0 1 21.4 10.6v6.1a4.15 4.15 0 0 1-4.15 4.15H6.75A4.15 4.15 0 0 1 2.6 16.7v-6.1A4.15 4.15 0 0 1 6.75 6.4h2.05L7.47 5.13A1.15 1.15 0 0 1 9.1 3.5z"
          />
          <g fill="#fff">
            <rect x="6.4" y="10.6" width="2.2" height="3.4" rx="1.1" />
            <rect x="15.4" y="10.6" width="2.2" height="3.4" rx="1.1" />
          </g>
        </symbol>

        <symbol id="social-qq" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M12 2.6c-3.4 0-5.4 2.4-5.4 5.6 0 .9-.2 1.6-.7 2.4-.9 1.4-1.7 2.9-1.7 4.5 0 .8.2 1.4.7 1.8.3.3.7.4 1.1.4-.1.4-.1.8.1 1.1.4.6 1.2.9 2.1.9.7 1 2.1 1.7 3.8 1.7s3.1-.7 3.8-1.7c.9 0 1.7-.3 2.1-.9.2-.3.2-.7.1-1.1.4 0 .8-.1 1.1-.4.5-.4.7-1 .7-1.8 0-1.6-.8-3.1-1.7-4.5-.5-.8-.7-1.5-.7-2.4 0-3.2-2-5.6-5.4-5.6z"
          />
          <g fill="#fff">
            <circle cx="9.7" cy="8.4" r="1.15" />
            <circle cx="14.3" cy="8.4" r="1.15" />
          </g>
        </symbol>
      </defs>
    </svg>

    <main class="main">
      <div class="wrapper">
        <!-- ================= 左：头像卡 ================= -->
        <section class="card profile-card">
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
              <svg class="social-icon" aria-hidden="true"><use :href="`#social-${item.key}`" /></svg>
            </a>
          </div>
        </section>

        <!-- ================= 中：欢迎语 + 链接 ================= -->
        <div class="center">
          <section class="card welcome-card">
            <h3 class="welcome-card__title">{{ welcomeText }}</h3>
            <p class="welcome-card__time">当前时间：{{ timeText }}</p>
            <p class="welcome-card__quote">{{ siteConfig.welcome.quote }}</p>
          </section>

          <div class="link-row">
            <section v-for="group in siteConfig.links" :key="group.title" class="card link-card">
              <h4 class="link-card__title">{{ group.title }}</h4>
              <ul class="link-card__list">
                <li v-for="item in group.items" :key="item.label">
                  <a :href="item.href" target="_blank" rel="noopener noreferrer">{{ item.label }}</a>
                </li>
              </ul>
            </section>
          </div>
        </div>

        <!-- ================= 右：天气卡（与头像卡等宽） ================= -->
        <section class="card weather-card">
          <!-- 加载 / 错误 -->
          <div v-if="isLoading || isError" class="weather-card__state">
            <template v-if="isLoading">
              <div class="skeleton-icon" />
              <p class="weather-card__state-text">{{ weatherTexts.loading }}</p>
            </template>
            <template v-else>
              <svg class="weather-unknown-icon" aria-hidden="true"><use href="#wx-unknown" /></svg>
              <p class="weather-card__state-text">{{ weatherTexts.error }}</p>
              <button type="button" class="weather-card__retry" @click="refresh">
                {{ weatherTexts.retry }}
              </button>
            </template>
          </div>

          <!-- 正常数据 -->
          <template v-else>
            <div class="weather-card__icon-wrap">
              <svg v-if="weatherDisplay.icon" class="weather-icon" aria-hidden="true">
                <use :href="`#wx-${current?.icon ?? 'unknown'}`" />
              </svg>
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
                <svg class="pin-icon" aria-hidden="true" viewBox="0 0 24 24">
                  <path
                    d="M12 2.4a6.9 6.9 0 0 0-6.9 6.9c0 5.2 6.9 12.3 6.9 12.3s6.9-7.1 6.9-12.3A6.9 6.9 0 0 0 12 2.4zm0 9.6a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4z"
                    fill="currentColor"
                  />
                </svg>
                {{ geo?.city }}
              </span>
              <span v-if="weatherDisplay.updatedAt" class="weather-card__time">
                {{ updatedText }}<em v-if="degraded" class="weather-card__badge">{{ weatherTexts.degraded }}</em>
              </span>
            </div>

            <button type="button" class="weather-card__refresh" :aria-label="'刷新天气'" @click="refresh">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4.6 12a7.4 7.4 0 0 1 12.7-5.2l1.9 1.9M19.4 12a7.4 7.4 0 0 1-12.7 5.2l-1.9-1.9M18.6 4.5v4.2h-4.2M5.4 19.5v-4.2h4.2"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </template>
        </section>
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

.sprite {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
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

/* 卡片基座：背景 / 圆角 / 阴影 / hover 倍数全部来自 site.ts 的 theme.card */
.card {
  background: var(--card-bg);
  border-radius: var(--card-radius);
  box-shadow: var(--card-shadow);
  padding: 20px;
  transition:
    transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
    box-shadow 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.card:hover {
  transform: scale(var(--card-hover-scale));
  box-shadow: var(--card-shadow-hover);
  z-index: 1;
}

/* ---------- 头像卡 ---------- */
.profile-card {
  width: 260px;
  flex: 0 0 260px;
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
  transition: color 0.3s;
}

.profile-card__social a:hover {
  color: var(--primary);
}

.social-icon {
  width: 22px;
  height: 22px;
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
  color: #333;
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
  width: 60px;
  height: 60px;
  color: var(--primary);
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
  width: 14px;
  height: 14px;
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

.weather-unknown-icon {
  width: 52px;
  height: 52px;
  color: #bbb;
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
  transition: color 0.2s, transform 0.4s;
}

.weather-card__refresh:hover {
  color: var(--primary);
  transform: rotate(180deg);
}

.weather-card__refresh svg {
  width: 15px;
  height: 15px;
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