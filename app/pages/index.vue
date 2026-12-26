<script setup lang="ts">
import avatar from '~/assets/images/avatar.avif'
import { siteConfig, weatherConfig } from '~/config'
import { useWeather } from '~/composables/useWeather'
import { roundTemp } from '~/utils/weather'

// 首页 SEO 信息
useSeoMeta({
  title: siteConfig.meta.title,
  titleTemplate: '%s',
  description: siteConfig.meta.description,
  ogTitle: siteConfig.meta.title,
  ogDescription: siteConfig.meta.title,
  ogType: 'website',
  robots: 'index, follow',
})

// 站点归属结构化数据（url 来自 nuxt.config.ts 的 site.url）
useSchemaOrg([
  {
    '@type': 'Person',
    'name': siteConfig.meta.title,
    'url': useSiteConfig().url,
    'sameAs': siteConfig.profile.social.map(s => s.href),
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

  const list: { label: string, value: string, icon: string, color: string }[] = []

  const push = (label: string, value: string | undefined, icon: string, color: string) => {
    if (value) list.push({ label, value, icon, color })
  }

  if (c.feelsLike != null) push('体感', `${roundTemp(c.feelsLike)}°`, 'mdi:thermometer', '#f97316')
  if (c.humidity != null) push('湿度', `${roundTemp(c.humidity)}%`, 'mdi:water-percent', '#3b82f6')
  if (c.windText) push('风力', c.windText, 'mdi:weather-windy', '#0ea5e9')
  else if (c.windSpeed != null) {
    const dir = windDirectionName(c.windDirection)
    push('风力', `${dir ?? ''} ${roundTemp(c.windSpeed)}km/h`.trim(), 'mdi:weather-windy', '#0ea5e9')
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
// 初值 null：SSR 不渲染时间文本，避免服务端与客户端时刻不一致导致 hydration mismatch
const now = ref<Date | null>(null)
let clockTimer: ReturnType<typeof setInterval> | undefined

const timeText = computed(() => {
  if (!now.value) return ''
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
  now.value = new Date()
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
        <!-- align-self:center 只作用于本卡：数量少时回到中间，不再被拉伸到与中栏同高 -->
        <GlassCard class="profile-card">
          <img
            :src="avatar"
            :alt="siteConfig.profile.name"
            class="profile-card__avatar"
          >
          <h2 class="profile-card__name">
            {{ siteConfig.profile.name }}
          </h2>
          <p class="profile-card__bio">
            <template
              v-for="(line, i) in siteConfig.profile.bio"
              :key="i"
            >
              {{ line }}<br v-if="i < siteConfig.profile.bio.length - 1">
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
            <h3 class="welcome-card__title">
              {{ welcomeText }}
            </h3>
            <p class="welcome-card__time">
              <template v-if="timeText">
                当前时间：{{ timeText }}
              </template>
            </p>
            <p class="welcome-card__quote">
              {{ siteConfig.welcome.quote }}
            </p>
          </GlassCard>

          <div class="link-row">
            <GlassCard
              v-for="group in siteConfig.links"
              :key="group.title"
              class="link-card"
              :zoom="false"
            >
              <h4 class="link-card__title">
                {{ group.title }}
              </h4>
              <ul class="link-card__list">
                <li
                  v-for="item in group.items"
                  :key="item.label"
                >
                  <a
                    :href="item.href"
                    target="_blank"
                    rel="noopener noreferrer"
                  >{{ item.label }}</a>
                </li>
              </ul>
            </GlassCard>
          </div>
        </div>

        <!-- ================= 右：天气卡（与头像卡等宽） ================= -->
        <GlassCard class="weather-card">
          <!-- 加载 / 错误 -->
          <div
            v-if="isLoading || isError"
            class="weather-card__state"
          >
            <template v-if="isLoading">
              <div class="skeleton-icon" />
              <p class="weather-card__state-text">
                {{ weatherTexts.loading }}
              </p>
            </template>
            <template v-else>
              <Icon
                name="mdi:help-circle-outline"
                class="state-icon"
              />
              <p class="weather-card__state-text">
                {{ weatherTexts.error }}
              </p>
              <button
                type="button"
                class="weather-card__retry"
                @click="refresh"
              >
                {{ weatherTexts.retry }}
              </button>
            </template>
          </div>

          <!-- 正常数据 -->
          <template v-else>
            <!-- 头部：城市在左，刷新按钮在右 -->
            <header class="weather-card__head">
              <span
                v-if="weatherDisplay.location"
                class="weather-card__city"
              >
                <Icon
                  name="mdi:map-marker"
                  class="pin-icon"
                />
                {{ geo?.city }}
              </span>
              <button
                type="button"
                class="weather-card__refresh"
                aria-label="刷新天气"
                @click="refresh"
              >
                <Icon name="mdi:refresh" />
              </button>
            </header>

            <!-- 主体：图标在左，温度 + 描述 + 高低温在右 -->
            <div class="weather-card__hero">
              <div
                v-if="weatherDisplay.icon"
                class="weather-card__icon-wrap"
              >
                <Icon
                  :name="current?.icon ?? 'mdi:help-circle-outline'"
                  class="weather-icon"
                />
              </div>

              <div class="weather-card__info">
                <div class="weather-card__temp-line">
                  <span
                    v-if="weatherDisplay.temperature"
                    class="weather-card__temp"
                  >{{ tempText }}</span>
                  <span
                    v-if="weatherDisplay.weatherText"
                    class="weather-card__desc"
                  >
                    {{ current?.weatherText }}
                  </span>
                </div>

                <p
                  v-if="weatherDisplay.tempRange && highLowText"
                  class="weather-card__range"
                >
                  {{ highLowText }}
                </p>
              </div>
            </div>

            <!-- 指标格：两列，数据源没给的格子自动不渲染 -->
            <ul
              v-if="stats.length"
              class="weather-card__stats"
            >
              <li
                v-for="s in stats"
                :key="s.label"
                class="weather-stat"
              >
                <Icon
                  :name="s.icon"
                  class="weather-stat__icon"
                  :style="{ color: s.color }"
                />
                <span class="weather-stat__text">
                  <span class="weather-stat__label">{{ s.label }}</span>
                  <span class="weather-stat__value">{{ s.value }}</span>
                </span>
              </li>
            </ul>

            <footer
              v-if="weatherDisplay.updatedAt && updatedText"
              class="weather-card__foot"
            >
              <Icon
                name="mdi:clock-outline"
                class="foot-icon"
              />
              {{ updatedText }} 更新<em
                v-if="degraded"
                class="weather-card__badge"
              >{{ weatherTexts.degraded }}</em>
            </footer>
          </template>
        </GlassCard>
      </div>

      <!-- ================= 三栏下方：赞助区 ================= -->
      <!-- 数组为空时整块不渲染；列数由 site.ts 的 sponsorsPerRow 控制 -->
      <div
        v-if="siteConfig.sponsors.length"
        class="sponsor-row"
        :style="{ '--sponsor-cols-base': siteConfig.sponsorsPerRow }"
      >
        <SponsorCard
          v-for="s in siteConfig.sponsors"
          :key="s.key"
          :item="s"
        />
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
  /* 三行网格：上下两条 1fr 自动等分剩余空间，三栏正好垂直居中；
     赞助区放在第三行顶部（三栏下方），不参与居中计算 */
  display: grid;
  grid-template-rows: 1fr auto 1fr;
  justify-items: center;
  align-items: center;
  gap: 20px;
  padding: 40px 20px;
  min-width: 320px;
}

.wrapper {
  /* 三栏互相拉伸：左右卡至少与中栏同高；内容更多时该栏自己变高，其余栏跟着拉长 */
  grid-row: 2;
  display: flex;
  align-items: stretch;
  gap: 20px;
  width: 100%;
  max-width: 1120px;
  justify-content: center;
}

/* ---------- 赞助区（三栏下方） ---------- */
.sponsor-row {
  /* 列数由 site.ts 的 sponsorsPerRow 通过内联 --sponsor-cols-base 传入；
     卡片按 (100% - 间距) / 列数 均分，一行正好 N 张，整体居中。
     窄屏在下面的媒体查询里降列，避免卡片过窄 */
  --sponsor-gap: 12px;
  --sponsor-cols: var(--sponsor-cols-base, 5);

  grid-row: 3;
  /* 贴着三栏下方，不随第三行高度居中 */
  align-self: start;

  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--sponsor-gap);
  width: 100%;
  max-width: 1120px;
}

/* 卡片外观（背景 / 圆角 / 阴影 / hover）全部由 GlassCard 提供，
   这里只写每张卡的尺寸与内部排版 */

/* ---------- 头像卡 ---------- */
.profile-card {
  /* 宽度锁死 260px；高度跟随中栏，内容一律顶部对齐，多出来的高度留在底部 */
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
}

.welcome-card__time {
  margin: 0 0 12px;
  font-size: 0.9em;
  color: #555;
  font-variant-numeric: tabular-nums;
  /* 时间是客户端挂载后才填，占位一行高度，避免出现时把下方内容顶动 */
  min-height: 1.4em;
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
  gap: 10px;
  text-align: center;
  position: relative;
  /* 上/下内边距比左右略大：与头像卡排在一起时视觉重心更稳 */
  padding: 16px 18px 18px;
}

/* 头部：城市靠左，刷新按钮靠右，底部一条细分隔线 */
.weather-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 26px;
  padding-bottom: 10px;
  border-bottom: 1px dashed rgba(0, 0, 0, 0.08);
}

.weather-card__city {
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

/* 主体：图标在左，温度 + 描述 + 高低温在右，垂直居中 */
.weather-card__hero {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.weather-card__icon-wrap {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.weather-card__info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.weather-icon {
  font-size: 54px;
  color: var(--primary);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* 温度与描述基线对齐，比上下堆叠更紧凑 */
.weather-card__temp-line {
  display: flex;
  align-items: baseline;
  justify-content: flex-start;
  gap: 6px;
}

.weather-card__temp {
  font-size: 2.55rem;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.weather-card__desc {
  font-size: 1em;
  color: #555;
}

.weather-card__range {
  margin: 4px 0 0;
  font-size: 0.85em;
  color: #888;
  font-variant-numeric: tabular-nums;
}

/* 指标格：两列，每格左侧彩色小图标 + 标签 + 数值 */
.weather-card__stats {
  list-style: none;
  margin: 0;
  padding: 10px 0 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 8px;
  border-top: 1px dashed rgba(0, 0, 0, 0.08);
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
.weather-card__foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding-top: 8px;
  font-size: 0.72em;
  color: #999;
  font-variant-numeric: tabular-nums;
}

.foot-icon {
  font-size: 13px;
}

.weather-card__badge {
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

/* 刷新按钮：头部右侧的小圆钮 */
.weather-card__refresh {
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

.weather-card__refresh:hover {
  color: var(--primary);
  background: rgba(0, 0, 0, 0.09);
  transform: rotate(180deg);
}

/* ---------- 响应式 ---------- */
/* 中窄屏：中栏换行到下面，头像卡与天气卡并排 */
@media (max-width: 1080px) {
  .wrapper {
    flex-wrap: wrap;
    max-width: 560px;
  }

  /* 赞助区跟随三栏收缩，保持同宽；一行最多两张，避免卡片过窄把文字挤成多行 */
  .sponsor-row {
    max-width: 560px;
    --sponsor-cols: min(var(--sponsor-cols-base, 5), 2);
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

  /* 赞助区与三栏同宽；移动端一行一张，宽度足够文字才不折行、卡片才矮 */
  .sponsor-row {
    max-width: 400px;
    --sponsor-cols: 1;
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
