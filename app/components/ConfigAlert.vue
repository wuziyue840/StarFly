<!--
  开发期配置错误提示条（仅 import.meta.dev 显示）
  用 import.meta.dev 在编译期判断，生产构建时整段模板会被剪掉，不进产物。
  校验逻辑在 app/config/validate.ts，这里只负责展示。
-->
<script setup lang="ts">
import { validateConfig } from '~/config'

const errors = import.meta.dev ? validateConfig() : []
</script>

<template>
  <div
    v-if="errors.length"
    class="config-alert"
  >
    <strong class="config-alert__title">⚠ 配置有 {{ errors.length }} 处错误</strong>
    <ul class="config-alert__list">
      <li
        v-for="(msg, i) in errors"
        :key="i"
        class="config-alert__item"
      >
        {{ msg }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.config-alert {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10000;
  padding: 8px 16px;
  font-size: 13px;
  line-height: 1.5;
  color: #663c00;
  background: #fff4e5;
  border-bottom: 1px solid #ffcc80;
}

.config-alert__title {
  display: block;
  margin-bottom: 2px;
}

.config-alert__list {
  margin: 0;
  padding-left: 18px;
}

.config-alert__item {
  word-break: break-word;
}
</style>
