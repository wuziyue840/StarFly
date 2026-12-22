# lecway

联维云赞助卡片的本地资源目录。

## 文件说明

| 文件 | 说明 |
| --- | --- |
| `logo.png` | 赞助方 logo，供 `SponsorCard.vue` 使用。由 `logo.source.png` 裁掉透明边距后按高 160px 缩放生成 |
| `logo.source.png` | 原始下载图（2522×1051），保留备查 |
| `affcard.source.js` | 第三方原始脚本存档，**页面不加载**，仅用于日后核对/更新 |

## 来源

- 原始脚本：<https://cloud.lecway.com/yunapi/affcard/index.js>
- 赞助位参数：`data-aff="UFNXXEQU"`
- 赞助跳转链接：<https://cloud.lecway.com/aff/UFNXXEQU>
- logo 原图：<https://www.lecway.com/img/logo.png>

## 为什么不再直接引用原始脚本

`affcard.source.js` 的核心是 `document.write('<a ...>...</a>')`，只能作用于
HTML 解析期的文档流。在 Vue / Nuxt 组件里通过 `useHead` 注入或动态创建 `<script>`
都会失败（解析后 `document.write` 会覆盖整页），因此改为展开成 Vue 组件
`app/components/SponsorCard.vue`，由 Vue 正常渲染。

原始脚本里又用了一段「渲染后遍历 div 改文案」的逻辑，组件化后文案直接写进模板，
不再需要。

## 更新方式

1. 若等方面更新了脚本内容，重新拉取并覆盖 `affcard.source.js` 备查；
2. 对比新脚本的文案 / logo 地址，同步修改
   `app/config/site.ts` 的 `sponsors` 配置；
3. 若 logo 变更，替换 `logo.source.png` 后按上面的方式重新裁剪压缩。
