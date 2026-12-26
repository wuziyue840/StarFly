<!--
  赞助方卡片，两种模式，由 site.ts 的 item.kind 决定：

  1. 手写模式（kind: 'manual'）：用 item.logo / title / desc 自己排版，样式跟着本站设计走。
  2. H5 模式（kind: 'h5'）：item.h5 是官方卡片脚本链接（如
     https://cloud.lecway.com/yunapi/affcard/index.js?aff=XXXX），
     卡片改用 iframe 承载该脚本，文案与 logo 全部由对方脚本提供。
     iframe 默认加 sandbox 限制（item.sandbox 可关闭）。

  为什么用 iframe：官方脚本是 document.write，只能写进解析期的文档流。
  放进 iframe 的 srcdoc 里，就写进 iframe 自己那份文档，不会覆盖整页。
  （srcdoc 与父页同源，所以能读 contentDocument 自动量高度。）

  卡片底色 / 圆角 / 阴影 / hover 由 GlassCard 提供，这里只写内部排版。
  放在 index.vue 的 .sponsor-row 里，外层负责居中与换行。
-->
<script setup lang="ts">
import type { SponsorItem } from '~/config/site'

const props = defineProps<{ item: SponsorItem }>()

/** 配了 h5 链接就走官方卡片，其余字段不再使用 */
const isH5 = computed(() => props.item.kind === 'h5')

/** 手写模式的数据项（模板里收窄类型用） */
const manual = computed(() => (props.item.kind === 'manual' ? props.item : null))

/** H5 模式是否启用 iframe sandbox 限制（item.sandbox 默认 true） */
const useSandbox = computed(() => props.item.kind === 'h5' && props.item.sandbox !== false)

/** 开启 sandbox 时的权限白名单：允许脚本执行、同源读写、弹新窗 */
const SANDBOX_ATTR = 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'

/** 拼出 iframe 内的最小 HTML：把 "脚本地址?aff=xxx" 里的 aff 转成脚本要的 data-aff */
const h5Doc = computed(() => {
  if (props.item.kind !== 'h5') return ''
  const raw = props.item.h5
  const [src = '', query = ''] = raw.split('?')
  const aff = new URLSearchParams(query).get('aff') ?? ''
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  // 内联样式把官方卡片的白底和阴影去掉，让它融进 GlassCard，不出现双层卡片
  const css = [
    'html,body{margin:0;padding:0;background:transparent}',
    'a{background:transparent!important;box-shadow:none!important}',
  ].join('')
  // 注意 <\/script> 必须转义，否则会提前结束本 SFC 的 script 块
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head>`
    // eslint-disable-next-line no-useless-escape -- SFC 解析需要，去掉转义会截断 script 块
    + `<body><script src="${esc(src)}" data-aff="${esc(aff)}"><\/script></body></html>`
})

const frame = ref<HTMLIFrameElement | null>(null)
/** iframe 的实际内容高度，量到之前先用兜底值占位 */
const frameHeight = ref(0)
let observer: ResizeObserver | null = null

/** 读 iframe 文档高度（同源可直接访问） */
function measure() {
  const doc = frame.value?.contentDocument
  if (!doc) return
  const height = Math.ceil(doc.documentElement.scrollHeight)
  if (height > 0) frameHeight.value = height
}

/** 脚本执行完才量得到真实高度；图片/字体迟到时靠 ResizeObserver 补量 */
function onFrameLoad() {
  measure()
  const doc = frame.value?.contentDocument
  if (!doc) return
  observer?.disconnect()
  observer = new ResizeObserver(measure)
  observer.observe(doc.documentElement)
}

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <!-- H5 模式：整卡交给官方脚本渲染 -->
  <GlassCard
    v-if="isH5"
    class="sponsor-card sponsor-card--h5"
    :zoom="false"
  >
    <iframe
      ref="frame"
      class="sponsor-card__frame"
      :srcdoc="h5Doc"
      :style="{ height: `${frameHeight || 64}px` }"
      :sandbox="useSandbox ? SANDBOX_ATTR : undefined"
      title="赞助方"
      loading="lazy"
      @load="onFrameLoad"
    />
  </GlassCard>

  <!-- 手写模式：logo + 文案，点击整卡跳转 -->
  <GlassCard
    v-else-if="manual"
    class="sponsor-card"
    :zoom="false"
  >
    <a
      class="sponsor-card__link"
      :href="manual.href"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        v-if="manual.logo"
        :src="manual.logo"
        :alt="manual.name"
        class="sponsor-card__logo"
      >
      <span class="sponsor-card__body">
        <span class="sponsor-card__title">{{ manual.title }}</span>
        <span
          v-if="manual.desc"
          class="sponsor-card__desc"
        >{{ manual.desc }}</span>
      </span>
    </a>
  </GlassCard>
</template>

<style scoped>
.sponsor-card {
  /* 宽度由 .sponsor-row 的 --sponsor-cols / --sponsor-gap 决定：
     一行正好放下 N 张，窄屏由媒体查询降列 */
  flex: 0 1 calc(
    (100% - (var(--sponsor-cols, 5) - 1) * var(--sponsor-gap, 12px)) / var(--sponsor-cols, 5)
  );
  min-width: 0;
  padding: 8px 10px;
}

.sponsor-card__link {
  display: flex;
  align-items: center;
  gap: 8px;
  color: inherit;
  text-decoration: none;
}

.sponsor-card__logo {
  /* logo 是横版的长条标识（约 2.67:1），按高度锁定，宽度自适应 */
  height: 16px;
  width: auto;
  max-width: 56px;
  object-fit: contain;
  flex-shrink: 0;
}

.sponsor-card__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: left;
}

.sponsor-card__title {
  font-size: 0.78em;
  font-weight: 600;
  color: #0b1c2f;
  line-height: 1.35;
  word-break: break-word;
}

.sponsor-card__desc {
  font-size: 0.7em;
  color: #5c6b7e;
  line-height: 1.45;
  word-break: break-word;
}

/* ---------- H5 模式 ---------- */
.sponsor-card--h5 {
  /* 官方卡片自带 max-width:560px 的设计，塞进五等分的小格子会被挤成多行，
     所以这里不参与列宽均分，按官方设计宽度铺开、由外层居中 */
  flex: 0 1 auto;
  width: 100%;
  max-width: 560px;
  /* 内边距交给 iframe 里的官方卡片，外层不重复留白 */
  padding: 0;
  overflow: hidden;
}

.sponsor-card__frame {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
  overflow: hidden;
}

@media (max-width: 640px) {
  .sponsor-card {
    padding: 8px 10px;
  }

  .sponsor-card--h5 {
    padding: 0;
  }

  .sponsor-card__link {
    gap: 8px;
  }

  .sponsor-card__logo {
    height: 16px;
    max-width: 56px;
  }
}
</style>
