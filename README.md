<h1 align="center">🌌 StarFly · 倾听风雨の星空</h1>

<p align="center">一个基于 Nuxt 4 构建的个人博客 / 导航首页，玻璃拟态风格，支持 SSR 与静态化部署。</p>

<p align="center">
  <a href="https://nuxt.com"><img src="https://img.shields.io/badge/Nuxt-4.7-00DC82?logo=nuxt&logoColor=white" alt="Nuxt"></a>
  <a href="https://vuejs.org"><img src="https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js&logoColor=white" alt="Vue"></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="https://pnpm.io"><img src="https://img.shields.io/badge/pnpm-package%20manager-F69220?logo=pnpm&logoColor=white" alt="pnpm"></a>
  <a href="#"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License"></a>
</p>

---

## 📖 项目简介

**StarFly** 是我的个人导航（站点名：**倾听风雨の星空**，域名：`https://qtfyu.top`）。

首页采用清爽的玻璃卡片布局，包含以下内容：

- 👤 **个人名片卡**
- 👋 **欢迎语卡**：根据访客 IP 自动定位城市并显示欢迎语、实时时间与每日名言
- 🔗 **链接导航**：个人站点入口与友情链接分组展示
- 🌤️ **天气卡片**：自动获取访客所在城市天气，支持 `open-meteo` 与 `uapis` 双数据源自动降级、本地缓存与手动刷新
- ✨ **视觉细节**：玻璃拟态卡片、背景图、加载动画与响应式布局

站点内容与配色集中在 [`app/config/site.ts`](app/config/site.ts)，改配置即可完成个性化，无需改动组件。

---

## 🛠️ 技术栈

| 分类 | 技术 | 说明 |
| --- | --- | --- |
| 框架 | [Nuxt 4](https://nuxt.com) | Vue 全栈框架，SSR / SSG 一体 |
| 视图层 | [Vue 3](https://vuejs.org) | Composition API + `<script setup>` |
| 路由 | [Vue Router 5](https://router.vuejs.org) | Nuxt 集成路由 |
| 语言 | [TypeScript](https://www.typescriptlang.org) | 开启严格模式（`strict: true`） |
| 代码检查 | [@nuxt/eslint](https://eslint.nuxt.com) + ESLint | lint 检查与类型检查（`pnpm lint` / `pnpm typecheck`） |
| 图标 | [@nuxt/icon](https://github.com/nuxt/icon) + Iconify | 构建期打包 `mdi` / `simple-icons` 图标集 |
| SEO | [@nuxtjs/seo](https://nuxtseo.com) | robots.txt、sitemap、OG 标签等 |
| 包管理 | [pnpm](https://pnpm.io) | 快速、节省磁盘空间 |
| 构建 | [Nitro](https://nitro.build) | 默认输出至 `dist/`，支持纯静态生成 |

---

## 🚀 快速开始

### 环境要求

- **Node.js** `20 LTS` 或更高
- **pnpm**（`npm i -g pnpm`）

### 安装依赖

```bash
pnpm install
```

### 本地开发

```bash
pnpm dev
```

启动后访问 `http://localhost:3000`，页面热更新。

### 构建生产版本

```bash
pnpm build
```

### 生成纯静态站点（SSG）

```bash
pnpm generate
```

生成结果输出到 `dist/` 目录，可直接部署到任意静态托管平台。

### 预览构建产物

```bash
pnpm preview
```

### 命令速查

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 构建 SSR 生产版本 |
| `pnpm generate` | 生成纯静态站点到 `dist/` |
| `pnpm preview` | 预览构建后的站点 |
| `pnpm lint` | ESLint 检查（只检查，不改文件） |
| `pnpm lint:fix` | ESLint 自动修复（需要统一格式时手动跑） |
| `pnpm typecheck` | TypeScript 类型检查 |
| `pnpm check` | lint + typecheck + generate 一条命令全量检查 |
| `pnpm postinstall` | Nuxt 初始化（安装依赖后自动执行） |

---

## 📁 项目结构

```text
StarFly/
├── app/
│   ├── app.vue                 # 应用入口
│   ├── assets/                 # 字体、图片、全局样式
│   │   ├── css/                # fonts.css / main.css
│   │   ├── fonts/              # 字体
│   │   └── images/             # 头像、背景图
│   ├── components/             # Background / GlassCard / LoadingScreen / SponsorCard / ConfigAlert 等
│   ├── composables/            # useWeather：天气请求与缓存
│   ├── config/                 # site / weather / background / loading / icons / validate / index
│   ├── layouts/                # 默认布局
│   ├── pages/                  # 页面（index.vue 首页）
│   ├── types/                  # 类型定义
│   └── utils/                  # 工具函数
├── docs/                       # 项目文档（创建项目引导.md、开发指南.md）
├── public/                     # 静态资源（favicon 等）
├── nuxt.config.ts              # Nuxt 配置（SEO、图标、Nitro 输出等）
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.json
```

---

## ⚙️ 配置说明

| 配置文件 | 作用 |
| --- | --- |
| `app/config/site.ts` | 站点信息（`meta`：标题 / 页脚简称 / 描述 / 域名）、主色、页脚信息、名片信息、社交链接、欢迎语、导航链接、赞助区 |
| `app/config/weather.ts` | 天气城市、数据源、缓存时长、展示项与文案 |
| `app/config/background.ts` | 背景图相关配置 |
| `app/config/loading.ts` | 加载动画配置 |
| `app/config/icons.ts` | 图标清单（唯一出处，按用途分组；新增图标只改这里） |
| `app/config/validate.ts` | 开发期配置校验（颜色 / URL / 时间 / 时区写错会在控制台报错，页面顶部也会显示黄条） |
| `app/config/index.ts` | 统一出口，页面里 `import { siteConfig } from '~/config'` 即可 |
| `nuxt.config.ts` | 模块注册、图标与 Nitro 输出目录、关闭未使用的 ogImage 自动生成；站点信息与图标清单均从 `app/config/` 读取，无需在此重复维护 |

> 站点域名改 `app/config/site.ts` 的 `meta.url`，sitemap / canonical / OG 链接会自动跟着变。
> 新增图标改 `app/config/icons.ts` 即可，`nuxt.config.ts` 不用动。

### 二次使用时需要修改的地方

如果你基于本项目搭建自己的站点，建议按以下清单逐项修改：

| 位置 | 配置项 | 说明 |
| --- | --- | --- |
| `app/config/site.ts` | `meta.title` / `meta.owner` / `meta.description` / `meta.url` | 站点标题、页脚简称、SEO 描述、域名 |
| `app/config/site.ts` | `color` | 站点主色，可选预设名或 `#RRGGBB` 色值 |
| `app/config/site.ts` | `footer.startYear` | 版权起始年份 |
| `app/config/site.ts` | `footer.onlineTime` | 本站上线时间（用于页脚在线时长计时），当前为 `2026-12-19T22:00:00` |
| `app/config/site.ts` | `profile` | 头像卡昵称、简介、社交链接 |
| `app/config/site.ts` | `welcome` | 欢迎语模板、时区、名言 |
| `app/config/site.ts` | `links` | 站点导航与友情链接分组 |
| `app/config/site.ts` | `sponsors` | 赞助区（`kind: 'manual'` 手写样式 / `kind: 'h5'` 官方卡片脚本） |
| `app/config/weather.ts` | `city` / `source` / `cacheMinutes` | 天气城市、数据源与缓存时长 |
| `app/assets/images/` | `avatar.avif` / `cover.avif` | 替换头像与背景图 |
| `public/` | `favicon.ico` | 替换站点图标 |
| `app/config/icons.ts` | `iconGroups` | 新增图标时在对应分组补充 |

> 本站在线时间默认为 `2026-12-19T22:00:00`，页脚「本站已在线」会从该时间开始计时。

---

## 🏷️ 版本号规范

版本号四段：`大版本.小版本.新功能.补丁`。

| 段 | 含义 | 示例 |
| --- | --- | --- |
| 大版本 | 架构、布局或整体大改 | `1.0.0.0` → `2.0.0.0` |
| 小版本 | 阶段性里程碑 / 成批功能，平时为 0 | `1.0.x.x` → `1.1.0.0` |
| 新功能 | 该版本内新增功能 | `1.1.1.0` |
| 补丁 | 同版本内修复或小调整 | `1.0.2.1` → `1.0.2.2` |

发版三步：① 提交改动本身 ② 在 `CHANGELOG.md` 写对应版本记录 ③ 单独提交 `CHANGELOG.md`，文案 `正式版本x.y.z.w`。

开发约定与改动必须跑的检查见 [`docs/开发指南.md`](docs/开发指南.md)。

---

## 📄 许可

本项目仅用于个人使用学习与展示，遵循 MIT License。
