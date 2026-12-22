<!--
  赞助方卡片
  作用：展示单个赞助方（logo + 主文案 + 副文案），点击跳转。

  数据来源：site.ts 的 sponsors 数组，每项渲染一张本组件。
  卡片底色 / 圆角 / 阴影 / hover 全部由 GlassCard 提供，
  这里只写卡片内部排版与尺寸。

  放在 index.vue 的 .sponsor-row 里，外层负责居中与换行。
-->
<script setup lang="ts">
import type { SponsorItem } from '~/config/site'

defineProps<{ item: SponsorItem }>()
</script>

<template>
  <GlassCard class="sponsor-card" :zoom="false">
    <a
      class="sponsor-card__link"
      :href="item.href"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        v-if="item.logo"
        :src="item.logo"
        :alt="item.name"
        class="sponsor-card__logo"
      />
      <span class="sponsor-card__body">
        <span class="sponsor-card__title">{{ item.title }}</span>
        <span v-if="item.desc" class="sponsor-card__desc">{{ item.desc }}</span>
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

@media (max-width: 640px) {
  .sponsor-card {
    padding: 8px 10px;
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
