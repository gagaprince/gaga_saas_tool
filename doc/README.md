# 技术文档索引

本目录存放工具站的技术与产品文档。飞书同步文档保留原始内容，不直接修改；原文更新时重新同步覆盖。

文档与实现的同步规则见根目录 `AGENTS.md` 的「文档与实现同步（强约束）」：每次功能变更必须在同一提交内更新本文档，并在下方「功能实现索引」登记代码入口。

## 文档清单

| 文档 | 说明 | 来源 |
| --- | --- | --- |
| [tool-ideas-100.md](./tool-ideas-100.md) | 小工具站功能选题清单（100 例）：6 大类选题与上线优先级建议（只读快照） | [飞书知识库原文](https://my.feishu.cn/wiki/WlOEwvINPiPA1SkOWAOctW0f6qb) |
| [tool-implementation.md](./tool-implementation.md) | 工具实现清单：每个工具的状态、实现入口、依赖与待服务端项 | 项目内维护，随开发同步 |

## 技术选型决策

| 维度 | 选型 | 决策理由 |
| --- | --- | --- |
| 框架 | Next.js 16（App Router）+ React 19 | 文件路由天然支持「一工具一页面」，SSR/SSG 利于 SEO 长尾收录；内置 API Routes 可支撑后续短链、动态二维码、支付等后端能力 |
| 语言 | TypeScript 5 | 类型安全，降低工具函数迭代成本 |
| 样式 | Tailwind CSS 4 | 大量相似工具页开发快、产物体积可控；品牌色 `brand`（`#009a61`）定义在 `src/app/globals.css` |
| 图标 | 内置手写 SVG 图标集 | 无第三方运行时依赖、离线可用，按 slug 配置映射 |
| 包管理 | pnpm | 安装快、磁盘占用小 |
| 代码规范 | ESLint（eslint-config-next） | 脚手架默认配置 |

## 产品架构原则（源自选题建议）

- 第一阶段优先做浏览器本地即可完成的纯前端工具，零后端成本，先上线跑 SEO。
- 上传解析类（CSV / 图片 / PDF）作为第二阶段，可接入按量付费。
- AI 生成类流量大但算力成本高，待流量验证后再引入。
- 每个工具一个独立页面，配独立 SEO 元信息，便于长尾收录。

## 功能实现索引

从本表可由功能直接定位到技术实现入口；新增功能时必须登记一行。

| 功能 | 实现入口 | 职责说明 |
| --- | --- | --- |
| 工具注册表（唯一数据源） | `src/config/tools.ts` | 分类 `CATEGORIES` 与 100 个工具的 `ToolMeta`（slug / 名称 / 描述 / 关键词 / 状态），提供查询辅助函数 |
| 图标与主题色配置 | `src/config/tool-icons.ts` | slug → 图标名映射、分类默认图标与 6 个分类的主题色 |
| SVG 图标集 | `src/components/tool-icon.tsx` | 60 个手写线性图标与 `ToolIcon` 组件 |
| 导航首页 | `src/app/page.tsx` | 读取注册表渲染标题区与导航组件（服务端组件） |
| 搜索与分类 Tab | `src/components/tool-nav.tsx` | 客户端组件：关键词实时过滤、分类 Tab 切换、结果计数与空态 |
| 工具卡片 | `src/components/tool-card.tsx` | 图标 + 完整名称（自动换行不截断）+ 分类徽章（独立一行、按分类着色）+ 介绍 + 网址 + 进入按钮；`available` 整卡可点、`planned` 置灰显示「即将上线」 |
| 全局布局与头尾 | `src/app/layout.tsx`、`src/components/site-header.tsx`、`src/components/site-footer.tsx` | HTML 骨架、站点元信息、公共头尾 |
| 全局样式与主题 | `src/app/globals.css` | Tailwind 入口、品牌色 `brand`、系统字体栈、明暗模式变量 |
| 工具页骨架与通用 UI | `src/components/tool-shell.tsx`、`src/components/ui/tool-ui.tsx` | 工具页统一布局，以及按钮/面板/文本域/复制/统计卡/表单字段等复用组件与统一输入框样式 |
| 图片处理基础设施 | `src/lib/image.ts`、`src/lib/use-source-image.ts`、`src/components/ui/image-ui.tsx`、`src/components/image-region-select.tsx` | Canvas/Blob 工具与 EXIF 解析、源图/生成图生命周期 Hook、拖拽上传与框选组件，支撑全部图片类工具 |
| 文档表格基础设施 | `src/lib/table.ts`、`src/lib/pdf.ts`、`src/lib/file.ts`、`src/components/ui/table-ui.tsx`、`src/components/ui/file-ui.tsx` | RFC 4180 CSV 解析与编码识别、pdf-lib 封装、通用文件读写、表格预览与文件上传组件 |
| JSON 双模式视图 | `src/components/json-view.tsx` | `HighlightedJson` 语法高亮文本与 `JsonTree` 可折叠树形渲染，供 JSON 格式化工具使用，后续工具可直接复用 |
| 文本算法与加解密 | `src/lib/text.ts`、`src/lib/crypto.ts` | 字数统计、LCS diff、洗牌、词密度等纯函数；AES-GCM 加解密 |
| 开发工具算法库 | `src/lib/dev.ts` | 时间戳/时区、颜色互转、UUID/密码/端口随机、JWT 解码、HTTP 状态码、robots/sitemap 生成 |
| 计算工具算法库 | `src/lib/calc.ts` | 百分比、日期/年龄、房贷、个税、参考汇率、单位换算、面积/折扣/比例、身份证与手机号校验、随机抽签 |
| 创意工具算法库 | `src/lib/creative.ts` | 标签与标题模板、文案截断/排版/划线价、渐变与和谐配色、ASCII 字库、多语对照、SRT 字幕偏移 |
| 文本类工具页（19 个已上线） | `src/app/tools/<slug>/` | 每个工具一个路由，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 图片媒体类工具页（20 个已上线） | `src/app/tools/<slug>/` | 压缩、转换、裁剪、水印、抠图、EXIF、拼接、Favicon 等，纯浏览器 Canvas 实现，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 文档表格类工具页（15 个已上线） | `src/app/tools/<slug>/` | CSV/JSON 互转、表格处理、Excel 预览、PDF 拆分合并/渲染/二维码，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 开发类工具页（13 个已上线，2 个待服务端） | `src/app/tools/<slug>/` | 时间戳、颜色、正则、UUID、端口、JS 运行、密码、CORS、JWT、状态码、占位图、robots/sitemap，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 计算生活类工具页（15 个已上线） | `src/app/tools/<slug>/` | 百分比、日期、年龄、房贷、个税、汇率、单位/面积/折扣/比例、倒计时、身份证与手机号校验、抽签，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 创意营销类工具页（13 个已上线，2 个待服务端） | `src/app/tools/<slug>/` | 静态二维码、标签/标题生成、截断、渐变/配色、字符画、占位图、排版、划线价、转盘抽奖、多语对照、SRT 微调，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 后端能力（规划中） | `src/app/api/` | 短链、动态二维码、会员支付等，尚未开发 |

> 单个工具的状态、入口文件与依赖明细统一维护在 [tool-implementation.md](./tool-implementation.md)，新增或上线工具时必须同步该表。

## 目录结构（当前实际）

```
src/
├── app/
│   ├── globals.css          # 全局样式、品牌色与字体栈
│   ├── layout.tsx           # 根布局、metadata、头尾装配
│   ├── page.tsx             # 导航首页
│   ├── tools/               # 工具详情页，每个 slug 一个目录（page.tsx + 客户端组件）
│   └── favicon.ico
├── components/
│   ├── site-header.tsx      # 站点头部
│   ├── site-footer.tsx      # 站点底部
│   ├── tool-nav.tsx         # 搜索 + 分类 Tab + 卡片网格（客户端）
│   ├── tool-card.tsx        # 单个工具卡片
│   ├── tool-shell.tsx       # 工具页统一骨架（面包屑/标题/分类）
│   ├── tool-icon.tsx        # 内置 SVG 图标组件
│   ├── json-view.tsx        # JSON 语法高亮 + 可折叠树视图
│   ├── image-region-select.tsx # 图片指针框选层（裁剪/打码共用）
│   └── ui/
│       ├── tool-ui.tsx      # 通用 UI 组件
│       ├── image-ui.tsx     # 图片上传区、滑杆、预览等图片专用组件
│       ├── file-ui.tsx      # 通用文件拖拽上传区
│       └── table-ui.tsx     # 表格预览与分隔符选择器
├── lib/
│   ├── text.ts              # 文本统计、diff、洗牌、词密度
│   ├── crypto.ts            # AES-GCM 文本加解密
│   ├── image.ts             # Canvas/Blob、抠图、取色、EXIF 解析
│   ├── use-source-image.ts  # 图片源与生成结果的状态 Hook
│   ├── file.ts              # 通用文件下载/读取/体积工具
│   ├── table.ts             # CSV 解析、编码识别、JSON 展平、列统计
│   ├── pdf.ts               # pdf-lib 合并/拆分/二维码 PDF 封装
│   ├── dev.ts               # 开发类：时间戳、颜色、随机、JWT、状态码、SEO 文件生成
│   ├── calc.ts              # 计算类：日期、房贷、个税、汇率、单位、证件校验等纯函数
│   └── creative.ts          # 创意类：标签标题、排版、配色、字符画、SRT 等纯函数
└── config/
    ├── tools.ts             # 工具注册表（唯一数据源）
    └── tool-icons.ts        # 图标映射与分类主题色

src/types/
└── asset-imports.d.ts       # `*?url` 静态资源导入的 TypeScript 声明（PDF worker）
```

## 新增工具流程（配置驱动）

1. 在 `src/config/tools.ts` 的 `TOOLS` 中追加一条 `ToolMeta`，`slug` 使用全局唯一的 kebab-case 英文（直接决定 URL，利于 SEO）；
2. 不填 `status` 或填 `"planned"` 时，导航页自动出现置灰的「即将上线」卡片且不可点击；
3. 如需定制图标，在 `src/config/tool-icons.ts` 补充 slug → 图标映射（图标本身在 `src/components/tool-icon.tsx`）；
4. 创建 `src/app/tools/<slug>/page.tsx` 实现工具页面；
5. 把该条目的 `status` 改为 `"available"`，导航卡片自动变为可跳转链接——无需改动任何组件代码；
6. 新分类在 `CATEGORIES` 中登记后，导航页的 Tab、筛选与主题色自动生效；
7. 若工具依赖服务端能力，先不建页面，在 `ToolMeta` 填写 `blockedReason`，卡片会显示「待服务端」，并在 `doc/tool-implementation.md` 记录方案；
8. 按 `AGENTS.md` 的同步规则，在 `doc/tool-implementation.md` 与本文件「功能实现索引」登记或更新对应条目，与代码同一提交完成。
