# 技术文档索引

本目录存放工具站的技术与产品文档。飞书同步文档保留原始内容，不直接修改；原文更新时重新同步覆盖。

## 文档清单

| 文档 | 说明 | 来源 |
| --- | --- | --- |
| [tool-ideas-100.md](./tool-ideas-100.md) | 小工具站功能选题清单（100 例）：6 大类选题与上线优先级建议 | [飞书知识库原文](https://my.feishu.cn/wiki/WlOEwvINPiPA1SkOWAOctW0f6qb) |

## 技术选型决策

| 维度 | 选型 | 决策理由 |
| --- | --- | --- |
| 框架 | Next.js 16（App Router）+ React 19 | 文件路由天然支持「一工具一页面」，SSR/SSG 利于 SEO 长尾收录；内置 API Routes 可支撑后续短链、动态二维码、支付等后端能力 |
| 语言 | TypeScript 5 | 类型安全，降低工具函数迭代成本 |
| 样式 | Tailwind CSS 4 | 大量相似工具页开发快、产物体积可控 |
| 包管理 | pnpm | 安装快、磁盘占用小 |
| 代码规范 | ESLint（eslint-config-next） | 脚手架默认配置 |

## 产品架构原则（源自选题建议）

- 第一阶段优先做浏览器本地即可完成的纯前端工具，零后端成本，先上线跑 SEO。
- 上传解析类（CSV / 图片 / PDF）作为第二阶段，可接入按量付费。
- AI 生成类流量大但算力成本高，待流量验证后再引入。
- 每个工具一个独立页面，配独立 SEO 元信息，便于长尾收录。

## 目录结构

- `src/config/tools.ts`：工具注册表（唯一数据源），定义分类、100 个工具的 slug / 名称 / 描述 / 状态
- `src/config/tool-icons.ts`：图标与分类主题色配置（slug → 图标映射，未命中回退分类默认图标）
- `src/app/page.tsx`：导航首页，从注册表读取数据并按分类分组渲染
- `src/components/tool-nav.tsx`：tool.lu 风格导航（关键词搜索 + 分类 Tab + 卡片网格，客户端组件）
- `src/components/tool-card.tsx`：工具卡片（圆形图标 + 名称 + 分类 + 介绍 + 网址 + 进入按钮），`available` 整卡可点、`planned` 置灰显示「即将上线」
- `src/components/tool-icon.tsx`：内置手写 SVG 图标集，无第三方图标依赖
- `src/components/site-header.tsx` / `site-footer.tsx`：站点头尾
- `src/app/tools/<slug>/page.tsx`：每个工具一个独立路由页面（待开发）
- `src/app/api/`：后续后端能力（短链、动态二维码、会员支付等）
- `doc/`：项目文档；飞书同步文件视为只读快照

## 新增工具流程（配置驱动）

1. 在 `src/config/tools.ts` 的 `TOOLS` 中追加一条 `ToolMeta`，`slug` 使用全局唯一的 kebab-case 英文（直接决定 URL，利于 SEO）；
2. 不填 `status` 或填 `"planned"` 时，导航页自动出现「即将上线」卡片且不可点击；
3. 创建 `src/app/tools/<slug>/page.tsx` 实现工具页面；
4. 把该条目的 `status` 改为 `"available"`，导航卡片自动变为可跳转链接——无需改动任何组件代码；
5. 新分类在 `CATEGORIES` 中登记后，导航页的筛选与分组自动生效。
