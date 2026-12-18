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
  twitterCard: 'summary_large_image',
  robots: 'index, follow',
})

// 站点归属结构化数据（url 来自 nuxt.config.ts 的 site.url）
useSchemaOrg([
  {
    '@type': 'Person',
    name: '倾听风雨の星空',
    url: useSiteConfig().url,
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

/** 角度 → 八个方位的风向名 */
function windDirectionName(deg?: number): string | undefined {
  if (deg == null) return undefined
  const names = ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风']
  return names[Math.round(((deg % 360) / 45)) % 8]
}

/**
 * 下方小指标格子。数据源没给的项直接跳过，
 * 所以卡片在任何数据源下都不会出现「--」占位。
 */
const stats = computed(() => {
  const c = current.value
  if (!c) return []

  const list: { label: string; value: string; icon: string; color: string }[] = []

  const push = (label: string, value: string | undefined, icon: string, color: string) => {
    if (value) list.push({ label, value, icon, color })
  }

  if (c.feelsLike != null) push('体感', `${roundTemp(c.feelsLike)}°`, 'mdi:thermometer', '#f97316')
  if (c.humidity != null) push('湿度', `${roundTemp(c.humidity)}%`, 'mdi:water-percent', '#3b82f6')
  if (c.windText) push('风力', c.windText, 'mdi:weather-windy', '#0ea5e9')
  else if (c.windSpeed != null) {
    // 风向并进标签行（如「风力·西北风」），数值只留风速，避免窄格里被省略号截断
    const dir = windDirectionName(c.windDirection)
    push(dir ? `风力·${dir}` : '风力', `${roundTemp(c.windSpeed)}km/h`, 'mdi:weather-windy', '#0ea5e9')
  }
  if (c.pressure != null) push('气压', `${roundTemp(c.pressure)}hPa`, 'mdi:gauge', '#8b5cf6')
  if (c.cloudCover != null) push('云量', `${roundTemp(c.cloudCover)}%`, 'mdi:cloud-outline', '#64748b')
  if (c.precipProbability != null)
    push('降水概率', `${roundTemp(c.precipProbability)}%`, 'mdi:weather-rainy', '#06b6d4')
  if (c.precipitation != null)
    push('降水量', `${c.precipitation}mm`, 'mdi:water', '#0284c7')
  if (c.uvIndex != null) push('紫外线', String(roundTemp(c.uvIndex)), 'mdi:white-balance-sunny', '#eab308')
  if (c.sunrise) push('日出', c.sunrise, 'mdi:weather-sunset-up', '#fbbf24')
  if (c.sunset) push('日落', c.sunset, 'mdi:weather-sunset-down', '#fb923c')

  return list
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
        <!-- ========= 顶部通栏：左天气主体 / 中欢迎语 / 右指标（不放大） ========= -->
        <GlassCard class="top-card" :zoom="false">
          <!-- 左：天气主体 -->
          <div class="top-card__weather">
            <div v-if="isLoading || isError" class="weather-state">
              <template v-if="isLoading">
                <div class="skeleton-icon" />
                <p class="weather-state__text">{{ weatherTexts.loading }}</p>
              </template>
              <template v-else>
                <Icon name="mdi:help-circle-outline" class="state-icon" />
                <p class="weather-state__text">{{ weatherTexts.error }}</p>
                <button type="button" class="weather-retry" @click="refresh">
                  {{ weatherTexts.retry }}
                </button>
              </template>
            </div>

            <template v-else>
              <header class="weather-head">
                <span v-if="weatherDisplay.location" class="weather-city">
                  <Icon name="mdi:map-marker" class="pin-icon" />
                  {{ geo?.city }}
                </span>
                <button type="button" class="weather-refresh" aria-label="刷新天气" @click="refresh">
                  <Icon name="mdi:refresh" />
                </button>
              </header>

              <div class="weather-hero">
                <div v-if="weatherDisplay.icon" class="weather-icon-wrap">
                  <Icon :name="current?.icon ?? 'mdi:help-circle-outline'" class="weather-icon" />
                </div>

                <div class="weather-temp-line">
                  <span v-if="weatherDisplay.temperature" class="weather-temp">{{ tempText }}</span>
                  <span v-if="weatherDisplay.weatherText" class="weather-desc">
                    {{ current?.weatherText }}
                  </span>
                </div>

                <p v-if="weatherDisplay.tempRange && highLowText" class="weather-range">
                  {{ highLowText }}
                </p>
              </div>
            </template>
          </div>

          <!-- 中：欢迎语 -->
          <div class="top-card__welcome">
            <h3 class="welcome-title">{{ welcomeText }}</h3>
            <p class="welcome-time">当前时间：{{ timeText }}</p>
            <p class="welcome-quote">{{ siteConfig.welcome.quote }}</p>
          </div>

          <!-- 右：天气指标格 + 更新时间 -->
          <div class="top-card__stats">
            <template v-if="!isLoading && !isError">
              <ul v-if="stats.length" class="weather-stats">
                <li v-for="s in stats" :key="s.label" class="weather-stat">
                  <Icon :name="s.icon" class="weather-stat__icon" :style="{ color: s.color }" />
                  <span class="weather-stat__text">
                    <span class="weather-stat__label">{{ s.label }}</span>
                    <span class="weather-stat__value">{{ s.value }}</span>
                  </span>
                </li>
              </ul>

              <footer v-if="weatherDisplay.updatedAt && updatedText" class="weather-foot">
                <Icon name="mdi:clock-outline" class="foot-icon" />
                {{ updatedText }} 更新<em v-if="degraded" class="weather-badge">{{ weatherTexts.degraded }}</em>
              </footer>
            </template>
          </div>
        </GlassCard>

        <!-- ================= 底部卡片：全部 hover 放大 ================= -->
        <div class="cards-row">
          <!-- 左：头像卡 -->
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

          <!-- 中/右：链接卡（site.ts 里写几组就显示几张，自动均分宽度） -->
          <GlassCard
            v-for="group in siteConfig.links"
            :key="group.title"
            class="link-card"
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
  /* 纵向两行：上面通栏欢迎语，下面一行卡片 */
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 1120px;
}

/* 底部一行卡片：四卡等高，宽度按内容分配 */
.cards-row {
  display: flex;
  align-items: stretch;
  gap: 20px;
}

/* 卡片外观（背景 / 圆角 / 阴影 / hover）全部由 GlassCard 提供，
   这里只写每张卡的尺寸与内部排版 */

/* ---------- 顶部通栏：左天气主体 / 中欢迎语 / 右指标 ---------- */
.top-card {
  /* 三栏：天气主体 | 欢迎语 | 指标格，中间栏占剩余空间 */
  display: grid;
  grid-template-columns: 1fr 1.2fr 1fr;
  align-items: stretch;
  gap: 20px;
  padding: 18px 20px;
}

/* 左：天气主体 */
.top-card__weather {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  text-align: center;
}

/* 中：欢迎语 */
.top-card__welcome {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  text-align: center;
  min-width: 0;
  /* 两侧用虚线隔开，像分栏的仪表盘 */
  border-left: 1px dashed rgba(0, 0, 0, 0.08);
  border-right: 1px dashed rgba(0, 0, 0, 0.08);
  padding: 0 16px;
}

.welcome-title {
  margin: 0;
  font-size: 1.2em;
}

.welcome-time {
  margin: 0;
  font-size: 0.88em;
  color: #555;
  font-variant-numeric: tabular-nums;
}

.welcome-quote {
  margin: 0;
  font-size: 0.86em;
  color: #777;
}

/* 右：指标格 */
.top-card__stats {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  min-width: 0;
}

/* ---------- 头像卡 ---------- */
.profile-card {
  /* 宽度锁死 260px；高度跟随本行最高的卡，内容一律顶部对齐，多出来的高度留在底部 */
  width: 260px;
  flex: 0 0 260px;
  padding: 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  /* 头部对齐：头像 / 昵称 / 简介 / 图标依次往下排，剩余高度全部留在卡片底部 */
  justify-content: flex-start;
}

.profile-card__avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  /* 头像与昵称之间留出呼吸空间，视觉上把头像单独拎出来 */
  margin-bottom: 24px;
}

.profile-card__name {
  margin: 0 0 8px;
  font-size: 1.35em;
}

.profile-card__bio {
  margin: 0 0 14px;
  font-size: 0.85em;
  line-height: 1.7;
  color: #555;
}

.profile-card__social {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  /* 一行最多 5 个：5×36 + 4×10 = 220px，卡片内容宽 220px，留足余量 */
  max-width: 224px;
}

.profile-card__social a {
  /* 方块按钮：主题色淡底 + 主题色图标，hover 加深，按下再深一层 */
  width: 36px;
  height: 36px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: var(--primary);
  background: color-mix(in srgb, var(--primary) 12%, transparent);
  transition: background-color 0.15s, color 0.15s, transform 0.15s;
}

.profile-card__social a:hover {
  background: color-mix(in srgb, var(--primary) 22%, transparent);
}

.profile-card__social a:active {
  background: color-mix(in srgb, var(--primary) 32%, transparent);
  transform: scale(0.92);
}

/* ---------- 链接卡 ---------- */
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

/* ---------- 天气区域（顶部通栏内） ---------- */
/* 头部：城市靠左，刷新按钮靠右，底部一条细分隔线 */
.weather-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 26px;
  padding-bottom: 8px;
  border-bottom: 1px dashed rgba(0, 0, 0, 0.08);
}

.weather-city {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 0.95em;
  font-weight: 600;
  color: #333;
}

.pin-icon {
  font-size: 15px;
  color: var(--primary);
}

/* 主体：图标在上，温度 + 描述并排，高低温一行 */
.weather-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  flex: 1;
  justify-content: center;
}

.weather-icon-wrap {
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.weather-icon {
  font-size: 50px;
  color: var(--primary);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* 温度与描述基线对齐，比上下堆叠更紧凑 */
.weather-temp-line {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
}

.weather-temp {
  font-size: 2.45rem;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.weather-desc {
  font-size: 1em;
  color: #555;
}

.weather-range {
  margin: 4px 0 0;
  font-size: 0.85em;
  color: #888;
  font-variant-numeric: tabular-nums;
}

/* 指标格：两列，每格左侧彩色小图标 + 标签 + 数值 */
.weather-stats {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 8px;
}

.weather-stat {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 4px;
  border-radius: 6px;
  text-align: left;
  transition: background-color 0.15s;
}

.weather-stat:hover {
  background: color-mix(in srgb, var(--primary) 8%, transparent);
}

.weather-stat__icon {
  flex: 0 0 auto;
  font-size: 15px;
}

.weather-stat__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.weather-stat__label {
  font-size: 0.6rem;
  letter-spacing: 0.04em;
  color: #999;
}

.weather-stat__value {
  font-size: 0.78rem;
  font-weight: 600;
  color: #333;
  font-variant-numeric: tabular-nums;
  /* 宽窄不一的数值（如「西南风 3级」）不撑破格子 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 页脚：更新时间 */
.weather-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding-top: 6px;
  border-top: 1px dashed rgba(0, 0, 0, 0.08);
  font-size: 0.72em;
  color: #999;
  font-variant-numeric: tabular-nums;
}

.foot-icon {
  font-size: 13px;
}

.weather-badge {
  margin-left: 4px;
  font-size: 0.95em;
  font-style: normal;
  color: #bbb;
}

/* 加载 / 错误态的图标，尺寸与真实天气图标不同 */
.state-icon {
  font-size: 52px;
  color: #bbb;
}

/* 加载 / 错误态 */
.weather-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex: 1;
}

.weather-state__text {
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

.weather-retry {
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

.weather-retry:hover {
  background: var(--primary);
  color: #fff;
}

/* 刷新按钮：头部右侧的小圆钮 */
.weather-refresh {
  flex: 0 0 auto;
  /* 圆形灰色小底，让按钮在背景图上也看得清 */
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: #aaa;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  cursor: pointer;
  border-radius: 50%;
  line-height: 0;
  font-size: 15px;
  transition: color 0.2s, background-color 0.2s, transform 0.4s;
}

.weather-refresh:hover {
  color: var(--primary);
  background: rgba(0, 0, 0, 0.09);
  transform: rotate(180deg);
}

/* ---------- 响应式 ---------- */
/* 中窄屏：顶部三栏改上下堆叠（天气主体 + 指标并排，欢迎语在中间），底部链接卡换行 */
@media (max-width: 1080px) {
  .wrapper {
    max-width: 620px;
  }

  .top-card {
    grid-template-columns: 1fr 1fr;
  }

  .top-card__weather {
    grid-column: 1;
  }

  .top-card__stats {
    grid-column: 2;
  }

  .top-card__welcome {
    grid-column: 1 / -1;
    grid-row: 2;
    border-left: none;
    border-right: none;
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
    padding: 14px 0 0;
  }

  .cards-row {
    flex-wrap: wrap;
  }

  .profile-card {
    flex: 1 1 100%;
    width: auto;
  }

  .link-card {
    flex: 1 1 calc(50% - 10px);
  }
}

/* 移动端：单列 */
@media (max-width: 640px) {
  .main {
    padding: 20px 15px;
  }

  .wrapper {
    gap: 15px;
    max-width: 400px;
  }

  .top-card {
    grid-template-columns: 1fr;
    padding: 16px;
  }

  .top-card__weather,
  .top-card__stats,
  .top-card__welcome {
    grid-column: 1;
    grid-row: auto;
  }

  .top-card__welcome {
    border-top: 1px dashed rgba(0, 0, 0, 0.08);
    border-bottom: 1px dashed rgba(0, 0, 0, 0.08);
    padding: 12px 0;
  }

  .cards-row {
    flex-direction: column;
    gap: 15px;
  }

  .profile-card,
  .link-card {
    width: 100%;
    flex: 0 0 auto;
  }
}

@media (max-width: 360px) {
  .weather-temp {
    font-size: 2.1rem;
  }
}
</style>