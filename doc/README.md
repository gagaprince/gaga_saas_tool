# 技术文档索引

本目录存放工具站的技术与产品文档。飞书同步文档保留原始内容，不直接修改；原文更新时重新同步覆盖。

文档与实现的同步规则见根目录 `AGENTS.md` 的「文档与实现同步（强约束）」：每次功能变更必须在同一提交内更新本文档，并在下方「功能实现索引」登记代码入口。

## 文档清单

| 文档 | 说明 | 来源 |
| --- | --- | --- |
| [tool-ideas-100.md](./tool-ideas-100.md) | 小工具站功能选题清单（100 例）：6 大类选题与上线优先级建议（只读快照） | [飞书知识库原文](https://my.feishu.cn/wiki/WlOEwvINPiPA1SkOWAOctW0f6qb) |
| [tool-implementation.md](./tool-implementation.md) | 工具实现清单：每个工具的状态、实现入口、依赖与待服务端项 | 项目内维护，随开发同步 |
| [deployment.md](./deployment.md) | 阿里云 ECS 生产部署方案：next start + Nginx + systemd，含初始化、HTTPS、发布与回滚，附录 A 为 gagaprince 无 Git 远端时的 rsync 实操流程 | 项目内维护，随部署方式调整同步 |
| [seo.md](./seo.md) | SEO 与收录手册：robots/sitemap/llms.txt/JSON-LD 技术资产、百度/Google/Bing 站长平台提交、大模型抓取策略与内容路线图 | 项目内维护，随 SEO 策略调整同步 |
| [i18n.md](./i18n.md) | 国际化方案：五语言（简繁中文、英日韩）路由协商、文案目录、服务端/客户端取用方式、95 个工具界面五语全量迁移与 hreflang SEO | 项目内维护，随 i18n 演进同步 |

## 部署与运维资产目录（gagaprince 生产环境）

线上站点 `https://tools.gagaprince.top`，服务器 `gagaprince.top`（EIP `39.101.129.207`，Ubuntu 20.04），SSH 别名 `gagaprince`（本机 `~/.ssh/config` 已配置免密）。完整背景与命令见 [deployment.md](./deployment.md)。

### 按场景查文档

| 想做什么 | 入口 |
| --- | --- |
| 全新机器从零部署（标准流程） | [deployment.md](./deployment.md) 第一~七章 |
| 本机 rsync 发布到 gagaprince（当前实际方式） | [deployment.md](./deployment.md) 第八章 附录 A |
| HTTPS 证书签发与自动续期 | [deployment.md](./deployment.md) 附录 A「域名与端口」 |
| 回滚 / 紧急下线 | [deployment.md](./deployment.md) 第五章、附录 A「回滚」 |
| 构建 OOM、Node 路径等排障 | [deployment.md](./deployment.md) 第七章 |
| 百度/Google 收录、sitemap 限制与主动推送 | [seo.md](./seo.md) 第二章 |
| 怎么看收录效果、蜘蛛抓取与数据指标 | [seo.md](./seo.md) 第六章 |
| 怎么提升收录与排名 | [seo.md](./seo.md) 第四、七章 |
| 看访问量、搜索词、热门页面（百度统计） | [seo.md](./seo.md) 第八章 |
| 新增一个工具 | 本文「新增工具流程」+ [tool-implementation.md](./tool-implementation.md) |

### `deploy/` 资产清单

| 文件 | 用途 | 线上对应位置 |
| --- | --- | --- |
| `deploy/publish-remote.sh` | 本机一键发布：rsync 推送 + 远程构建重启 | 本机仓库执行 |
| `deploy/server-build.sh` | 服务器侧构建：装依赖 → build → 重启 → 健康检查 | `/opt/saas/app/deploy/` |
| `deploy/baidu-push.sh` | 百度普通收录 API 主动推送：从 sitemap 取 URL、与状态文件 diff 后分批提交，未配置 token 自动跳过 | `/opt/saas/app/deploy/`；配置 `/opt/saas/baidu-push.env`、状态 `/opt/saas/.baidu-pushed-urls` |
| `deploy/saas.remote.service` | gagaprince 适配版 systemd 单元（`/opt/node22` 路径） | `/etc/systemd/system/saas.service` |
| `deploy/nginx.remote.conf` | 实际生效的 HTTPS Nginx 配置（443 + 80 跳转） | `/etc/nginx/conf.d/saas.conf` |
| `deploy/saas.service` | 标准 systemd 单元模板（NodeSource `/usr/bin/node` 场景） | 参考模板，未直接使用 |
| `deploy/nginx.conf` | 标准 HTTP-only Nginx 模板（配 `certbot --nginx` 场景） | 参考模板，未直接使用 |
| `deploy/deploy.sh` | Git 远端方式的发布脚本（当前无远端，预留） | 未使用 |
| `deploy/env.example` | 环境变量样例，未来密钥放 `/opt/saas/.env` | `/opt/saas/.env`（按需创建） |

### 常用运维命令速查

| 场景 | 命令 |
| --- | --- |
| 发布最新代码 | `bash deploy/publish-remote.sh` |
| 服务状态 / 重启 | `ssh gagaprince 'systemctl status saas'` / `'systemctl restart saas'` |
| 跟踪实时日志 | `ssh gagaprince 'journalctl -u saas -f'` |
| 查看线上版本 | `ssh gagaprince 'git -C /opt/saas/app rev-parse --short HEAD'` |
| 证书续期干跑验证 | `ssh gagaprince 'certbot renew --dry-run'` |
| 手工触发百度推送 | `ssh gagaprince 'bash /opt/saas/app/deploy/baidu-push.sh'` |
| 查看百度推送日志 | `ssh gagaprince 'tail -n 30 /opt/saas/baidu-push.log'` |
| 校验并重载 Nginx | `ssh gagaprince 'nginx -t && systemctl reload nginx'` |

### 线上环境关键事实

- 运行身份：`saas` 用户；应用目录 `/opt/saas/app`；Node v22.23.5（`/opt/node22`）、pnpm 11.25.0、npm 源 npmmirror。
- 端口：Nginx 80/443 对公网；Next 仅监听 `127.0.0.1:3000`，3000 不在阿里云安全组放行。
- 证书：Let's Encrypt webroot 签发，系统 `certbot.timer` 自动续期；80 端口仅放行 `/.well-known/acme-challenge/` 后跳转 HTTPS。
- 同机共存：`gagaprince.top` 主站（`ssl.conf` 反代 8080 的 gaga-util 静态站），两站靠 Nginx `server_name` 分流，互不影响。
- 已停用：cms_spider 应用及其每小时 cron（原 crontab 备份在服务器 `/root/crontab.backup-20261201`）。
- 百度主动推送：saas 用户 cron 每日 09:17 执行 `deploy/baidu-push.sh`（实测日配额 10 条），token 配置 `/opt/saas/baidu-push.env`、已推状态 `/opt/saas/.baidu-pushed-urls`、运行日志 `/opt/saas/baidu-push.log`。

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
| 导航首页 | `src/app/[lang]/page.tsx` | 读取注册表并按当前语言本地化后渲染标题区与导航组件（服务端组件） |
| 搜索与分类 Tab | `src/components/tool-nav.tsx` | 客户端组件：关键词实时过滤、分类 Tab 切换、结果计数与空态 |
| 工具卡片 | `src/components/tool-card.tsx` | 图标 + 完整名称（自动换行不截断）+ 分类徽章（独立一行、按分类着色）+ 介绍 + 网址 + 进入按钮；`available` 整卡可点、`planned` 置灰显示「即将上线」 |
| 全局布局与头尾 | `src/app/[lang]/layout.tsx`、`src/components/site-header.tsx`、`src/components/site-footer.tsx` | HTML 骨架（`<html lang>`）、站点元信息、LocaleProvider、公共头尾 |
| 国际化路由与协商 | `src/proxy.ts`、`src/i18n/config.ts`、`src/i18n/routing.ts` | 无前缀路径 307 跳转、Cookie/Accept-Language 语言协商、语言前缀路径工具，完整方案见 [i18n.md](./i18n.md) |
| 国际化文案与切换器 | `src/i18n/`（`dictionaries.ts`、`localize.ts`、`locale-provider.tsx`、`language-switcher.tsx`、`messages/`） | 五语公共/分类/工具文案、opencc 繁中回退、客户端 `useI18n()`、头部语言切换器 |
| 工具动态路由与组件注册表 | `src/app/[lang]/tools/[slug]/page.tsx`、`src/config/tool-components.ts` | 五语言 × 已上线工具静态预渲染，slug → `next/dynamic` 组件映射，未知/待服务端 slug 返回 404 |
| 全局样式与主题 | `src/app/globals.css` | Tailwind 入口、品牌色 `brand`、系统字体栈、明暗模式变量 |
| 工具页骨架与通用 UI | `src/components/tool-shell.tsx`、`src/components/ui/tool-ui.tsx` | 工具页统一布局，以及按钮/面板/文本域/复制/统计卡/表单字段等复用组件与统一输入框样式 |
| 图片处理基础设施 | `src/lib/image.ts`、`src/lib/use-source-image.ts`、`src/components/ui/image-ui.tsx`、`src/components/image-region-select.tsx` | Canvas/Blob 工具与 EXIF 解析、源图/生成图生命周期 Hook、拖拽上传与框选组件，支撑全部图片类工具 |
| 文档表格基础设施 | `src/lib/table.ts`、`src/lib/pdf.ts`、`src/lib/file.ts`、`src/components/ui/table-ui.tsx`、`src/components/ui/file-ui.tsx` | RFC 4180 CSV 解析与编码识别、pdf-lib 封装、通用文件读写、表格预览与文件上传组件 |
| JSON 双模式视图 | `src/components/json-view.tsx` | `HighlightedJson` 语法高亮文本与 `JsonTree` 可折叠树形渲染，供 JSON 格式化工具使用，后续工具可直接复用 |
| 文本算法与加解密 | `src/lib/text.ts`、`src/lib/crypto.ts` | 字数统计、LCS diff、洗牌、词密度等纯函数；AES-GCM 加解密 |
| 开发工具算法库 | `src/lib/dev.ts` | 时间戳/时区、颜色互转、UUID/密码/端口随机、JWT 解码、HTTP 状态码、robots/sitemap 生成 |
| 计算工具算法库 | `src/lib/calc.ts` | 百分比、日期/年龄、房贷、个税、参考汇率、单位换算、面积/折扣/比例、身份证与手机号校验、随机抽签 |
| 创意工具算法库 | `src/lib/creative.ts` | 标签与标题模板、文案截断/排版/划线价、渐变与和谐配色、ASCII 字库、多语对照、SRT 字幕偏移 |
| 文本类工具界面（19 个已上线） | `src/components/tools/<slug>/` | 工具客户端组件，统一由动态路由 `src/app/[lang]/tools/[slug]` 挂载，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 图片媒体类工具界面（20 个已上线） | `src/components/tools/<slug>/` | 压缩、转换、裁剪、水印、抠图、EXIF、拼接、Favicon 等，纯浏览器 Canvas 实现，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 文档表格类工具界面（15 个已上线） | `src/components/tools/<slug>/` | CSV/JSON 互转、表格处理、Excel 预览、PDF 拆分合并/渲染/二维码，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 开发类工具界面（13 个已上线，2 个待服务端） | `src/components/tools/<slug>/` | 时间戳、颜色、正则、UUID、端口、JS 运行、密码、CORS、JWT、状态码、占位图、robots/sitemap，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 计算生活类工具界面（15 个已上线） | `src/components/tools/<slug>/` | 百分比、日期、年龄、房贷、个税、汇率、单位/面积/折扣/比例、倒计时、身份证与手机号校验、抽签，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 创意营销类工具界面（13 个已上线，2 个待服务端） | `src/components/tools/<slug>/` | 静态二维码、标签/标题生成、截断、渐变/配色、字符画、占位图、排版、划线价、转盘抽奖、多语对照、SRT 微调，逐个入口见 [tool-implementation.md](./tool-implementation.md) |
| 后端能力（规划中） | `src/app/api/` | 短链、动态二维码、会员支付等，尚未开发 |
| SEO 基础设施 | `src/lib/seo.ts`、`src/app/robots.ts`、`src/app/sitemap.ts`、`src/app/llms.txt/route.ts` | 站点常量与按语言元数据工厂（含五语 hreflang）、robots 协议（含 AI 蜘蛛白名单）、注册表驱动的多语言站点地图、大模型 llms.txt；工具页/全站 JSON-LD 分别在 `src/components/tool-shell.tsx` 与 `src/app/[lang]/layout.tsx` 注入 |
| 百度统计接入（已上线） | `src/components/baidu-analytics.tsx`、`src/lib/seo.ts`（`BAIDU_TONGJI_ID`） | `next/script` 加载 hm.js，ID 留空时不渲染；监听路由变化补报单页应用 PV，在 `[lang]` 根布局全站挂载；看数指南见 [seo.md](./seo.md) 第八章 |

> 单个工具的状态、入口文件与依赖明细统一维护在 [tool-implementation.md](./tool-implementation.md)，新增或上线工具时必须同步该表。

## 目录结构（当前实际）

```
deploy/                     # ECS 部署资产：saas.service（标准 systemd unit）、saas.remote.service（gagaprince /opt/node22 适配版）、nginx.conf（HTTP 模板）、nginx.remote.conf（gagaprince 实际生效的 HTTPS 配置）、env.example、deploy.sh（Git 远端发布）、publish-remote.sh + server-build.sh（rsync 发布，本机/服务器各一段）、baidu-push.sh（百度 API 主动推送）
doc/                        # 技术文档（选题快照、实现清单、部署方案）
src/
├── app/
│   ├── globals.css          # 全局样式、品牌色与字体栈
│   ├── [lang]/              # 所有页面嵌套在语言动态段下
│   │   ├── layout.tsx       # 根布局：html lang、metadata、LocaleProvider、头尾装配
│   │   ├── page.tsx         # 导航首页（按语言本地化注册表数据）
│   │   ├── not-found.tsx    # 语言内 404
│   │   └── tools/[slug]/page.tsx # 工具唯一动态路由（五语言静态预渲染 + 动态组件注册表）
│   ├── robots.ts、sitemap.ts、llms.txt/route.ts # 抓取资产，sitemap 含五语 hreflang
│   ├── not-found.tsx        # 全局 404（语言段非法等）
│   └── favicon.ico
├── components/
│   ├── site-header.tsx      # 站点头部
│   ├── site-footer.tsx      # 站点底部
│   ├── baidu-analytics.tsx  # 百度统计（next/script + 路由切换 PV 补报，ID 为空时不加载）
│   ├── tool-nav.tsx         # 搜索 + 分类 Tab + 卡片网格（客户端）
│   ├── tool-card.tsx        # 单个工具卡片
│   ├── tool-shell.tsx       # 工具页统一骨架（面包屑/标题/分类）
│   ├── tool-icon.tsx        # 内置 SVG 图标组件
│   ├── json-view.tsx        # JSON 语法高亮 + 可折叠树视图
│   ├── image-region-select.tsx # 图片指针框选层（裁剪/打码共用）
│   ├── tools/               # 95 个工具客户端组件，每个 slug 一个目录（<slug>-tool.tsx）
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
│   ├── creative.ts          # 创意类：标签标题、排版、配色、字符画、SRT 等纯函数
│   └── seo.ts               # 站点常量、按语言元数据工厂（含 hreflang）、WebSite/WebApplication/面包屑 JSON-LD
├── i18n/                    # 国际化：config/routing/dictionaries/localize、Provider、切换器、messages 五语文案
├── proxy.ts                 # Next 16 proxy：语言协商（Cookie/Accept-Language）与无前缀路径 307 跳转
└── config/
    ├── tools.ts             # 工具注册表（唯一数据源）
    ├── tool-icons.ts        # 图标映射与分类主题色
    └── tool-components.ts   # slug → next/dynamic 工具组件注册表

src/types/
└── asset-imports.d.ts       # `*?url` 静态资源导入的 TypeScript 声明（PDF worker）
```

## 新增工具流程（配置驱动）

1. 在 `src/config/tools.ts` 的 `TOOLS` 中追加一条 `ToolMeta`，`slug` 使用全局唯一的 kebab-case 英文（直接决定 URL，利于 SEO）；
2. 不填 `status` 或填 `"planned"` 时，导航页自动出现置灰的「即将上线」卡片且不可点击；
3. 如需定制图标，在 `src/config/tool-icons.ts` 补充 slug → 图标映射（图标本身在 `src/components/tool-icon.tsx`）；
4. 在 `src/components/tools/<slug>/` 创建 `<slug>-tool.tsx` 客户端组件，并在 `src/config/tool-components.ts` 补一条 slug → 组件的动态映射；动态路由 `src/app/[lang]/tools/[slug]/page.tsx` 自动挂载，无需新建页面；
5. 把该条目的 `status` 改为 `"available"`，导航卡片自动变为可跳转链接——无需改动任何组件代码；
6. 新分类在 `CATEGORIES` 中登记后，导航页的 Tab、筛选与主题色自动生效；
7. 在 `src/i18n/messages/tools/` 补充 en/ja/ko 名称与说明（zh-TW 由 opencc 自动转换），工具界面自身的多语按 [i18n.md](./i18n.md) 第 5 节约定在工具目录新增 `messages.ts` 五语对照（现有 95 个工具已全量迁移）；
8. 若工具依赖服务端能力，先不建组件，在 `ToolMeta` 填写 `blockedReason`，卡片会显示「待服务端」，并在 `doc/tool-implementation.md` 记录方案；
9. 按 `AGENTS.md` 的同步规则，在 `doc/tool-implementation.md` 与本文件「功能实现索引」登记或更新对应条目，与代码同一提交完成。
