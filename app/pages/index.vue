<script setup lang="ts">
import avatar from '~/assets/images/avatar.avif'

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
    sameAs: [],
  },
])
</script>

<template>
  <div class="page">
    <!-- 先判断屏幕方向，再把 orientation 传给背景组件 -->
    <ViewportDetect v-slot="{ orientation }">
      <Background :orientation="orientation" />
    </ViewportDetect>

    <main class="hero">
      <GlassCard class="hero__card">
        <img :src="avatar" alt="头像" class="hero__avatar" />
        <h1 class="hero__title">倾听风雨の星空</h1>
        <p class="hero__subtitle">欢迎来到我的站点</p>
      </GlassCard>
    </main>
  </div>
</template>


<style scoped>
.page {
  /* 占满 layout 里除页脚以外的剩余高度，避免与页脚叠加超出视口 */
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.hero {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.hero__card {
  max-width: 360px;
  width: 100%;
  padding: 32px 24px;
  text-align: center;
}


.hero__avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.85);
  margin-bottom: 16px;
}

.hero__title {
  margin: 0 0 12px;
  font-size: clamp(28px, 6vw, 40px);
}

.hero__subtitle {
  margin: 0;
  font-size: clamp(15px, 3vw, 18px);
  opacity: 0.9;
}

/* 手机端微调 */
@media (max-width: 767px) {
  .hero__avatar {
    width: 96px;
    height: 96px;
  }
}
</style>
