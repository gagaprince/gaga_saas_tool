# 工具实现清单

本文档跟踪每个工具的实现状态与技术入口，随功能开发在同一提交内更新（规范见根目录 `AGENTS.md`）。

- 状态：`已上线` = 页面已实现且注册表 `status` 为 `available`；`待服务端` = 纯浏览器无法实现，阻塞原因见备注
- 实现方式：当前已上线工具全部为**纯浏览器本地处理**，无网络请求、无数据上传

## 文本类（20）

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | JSON 格式化 | `json-formatter` | 已上线 | `src/app/tools/json-formatter/`、`src/components/json-view.tsx` | 原生 `JSON.parse/stringify`，支持 2/4/Tab 缩进、压缩、校验与错误定位；结果区双视图：语法高亮文本（key/字符串/数字/布尔/null 分色）与可逐节点折叠的 JSON 树（支持全部展开/折叠、折叠后显示字段数或项数） |
| 2 | 大小写转换 | `text-case-converter` | 已上线 | `src/app/tools/text-case-converter/` | 大写、小写、词首大写、句首大写、大小写反转，仅作用于英文字母 |
| 3 | 文本清理 | `text-cleaner` | 已上线 | `src/app/tools/text-cleaner/` | 勾选项组合：trim、去空格、删空行、合并换行、零宽/BOM/控制字符、特殊符号；规则常量集中在组件顶部 |
| 4 | 字数统计 | `word-counter` | 已上线 | `src/app/tools/word-counter/` | 统计逻辑在 `src/lib/text.ts` 的 `analyzeText`，实时输出 8 项指标 |
| 5 | 文本对比 | `text-diff` | 已上线 | `src/app/tools/text-diff/` | LCS 行级 diff（`src/lib/text.ts` 的 `diffLines`），带行号与增删着色 |
| 6 | 随机姓名 | `random-name-generator` | 已上线 | `src/app/tools/random-name-generator/` | 内置中文姓氏/名字字库与英文姓名库，支持 1–100 条、中英文切换 |
| 7 | 昵称生成 | `nickname-generator` | 已上线 | `src/app/tools/nickname-generator/` | 前缀 + 名词 + 后缀随机组合，词库内置在组件中 |
| 8 | 编码转换 | `text-encoder` | 已上线 | `src/app/tools/text-encoder/` | Base64（UTF-8 安全）、URL、`\uXXXX` 三类编解码 |
| 9 | 简繁转换 | `simplified-traditional-converter` | 已上线 | `src/app/tools/simplified-traditional-converter/` | 依赖 `opencc-js`，组件挂载时动态 import，简繁双向 |
| 10 | 拼音提取 | `pinyin-extractor` | 已上线 | `src/app/tools/pinyin-extractor/` | 依赖 `pinyin-pro`，动态 import，支持声调样式与首字母模式 |
| 11 | 文本分割 | `text-splitter` | 已上线 | `src/app/tools/text-splitter/` | 按行 / 符号 / 正则 / 固定字数四种拆分，带编号输出 |
| 12 | 文本合并 | `text-merger` | 已上线 | `src/app/tools/text-merger/` | 自定义分隔符合并，支持去空行与去重 |
| 13 | 占位文案 | `lorem-ipsum-zh` | 已上线 | `src/app/tools/lorem-ipsum-zh/` | 中文词库 + 句式模板生成，段落/句数可调 |
| 14 | 网页正文提取 | `web-text-extractor` | 待服务端 | 未创建页面 | 浏览器跨域（CORS）无法直接抓取第三方网页；规划在 `src/app/api/extract/` 实现服务端代理抓取 + 正文解析后再落地页面 |
| 15 | 重复行去重 | `dedupe-lines` | 已上线 | `src/app/tools/dedupe-lines/` | 全部去重 / 相邻去重，输出删除与保留行数 |
| 16 | 文本洗牌 | `shuffle-lines` | 已上线 | `src/app/tools/shuffle-lines/` | Fisher-Yates 算法（`src/lib/text.ts` 的 `shuffleArray`） |
| 17 | 文本加密 | `text-encryption` | 已上线 | `src/app/tools/text-encryption/` | Web Crypto AES-GCM 256 + PBKDF2（10 万次），加解密逻辑在 `src/lib/crypto.ts`，密文为 Base64 |
| 18 | Markdown 转 HTML | `markdown-to-html` | 已上线 | `src/app/tools/markdown-to-html/` | `marked` 解析 + `dompurify` 消毒，均动态 import，支持预览/源码双视图 |
| 19 | 文本二维码 | `text-to-qrcode` | 已上线 | `src/app/tools/text-to-qrcode/` | `qrcode` 动态 import，尺寸与容错率可选，支持下载 PNG |
| 20 | 关键词密度 | `keyword-density` | 已上线 | `src/app/tools/keyword-density/` | 英文按单词、中文按相邻二字词统计（`src/lib/text.ts` 的 `keywordDensity`），表格 + 占比条 |

## 图片媒体类（20）

全部基于浏览器原生 Canvas 2D / File API / ObjectURL 实现，**无新增第三方依赖、无网络请求**，图片不会离开本机。通用能力沉淀在 `src/lib/image.ts`、`src/lib/use-source-image.ts`、`src/components/ui/image-ui.tsx`。

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | 图片压缩 | `image-compressor` | 已上线 | `src/app/tools/image-compressor/` | 质量滑杆 + 最大宽度限制，输出 JPG/WebP/AVIF，展示压缩前后体积与减小比例 |
| 2 | 图片格式转换 | `image-converter` | 已上线 | `src/app/tools/image-converter/` | PNG/JPG/WebP/AVIF 互转，`isEncodeSupported` 特性探测，不支持的格式自动禁用；JPG 透明区域填白 |
| 3 | 图片裁剪 | `image-cropper` | 已上线 | `src/app/tools/image-cropper/`、`src/components/image-region-select.tsx` | 指针拖拽框选（百分比坐标），内置 1:1/4:3/16:9 等比例预设，按原图像素裁剪 |
| 4 | 图片缩放 | `image-resizer` | 已上线 | `src/app/tools/image-resizer/` | 宽高像素输入 + 锁定宽高比，50%/原始尺寸快捷按钮，高质量缩放 |
| 5 | 图片水印 | `image-watermark` | 已上线 | `src/app/tools/image-watermark/` | 文字水印，九宫格定位或斜向平铺，字号按图宽等比缩放，可调颜色与不透明度 |
| 6 | 抠白底 | `image-bg-remover` | 已上线 | `src/app/tools/image-bg-remover/`、`src/lib/image.ts` 的 `removeSolidBackground` | 以四角颜色为基准泛洪填充，容差可调，输出透明 PNG（棋盘格预览） |
| 7 | 旋转翻转 | `image-rotate` | 已上线 | `src/app/tools/image-rotate/` | 左右 90°/180° 旋转 + 水平/垂直镜像，90°/270° 自动交换画布宽高 |
| 8 | 批量重命名 | `image-batch-rename` | 已上线 | `src/app/tools/image-batch-rename/` | 顺序编号（补零）或保留原名加前后缀，预览新旧文件名，浏览器逐个下载改名副本 |
| 9 | EXIF 工具 | `exif-editor` | 已上线 | `src/app/tools/exif-editor/`、`src/lib/image.ts` 的 `parseExif` | 手写 JPEG APP1/TIFF 解析（大小端、IFD0/Exif/GPS），画布重编码一键清除全部元数据 |
| 10 | 图片拼接 | `image-merge` | 已上线 | `src/app/tools/image-merge/` | 多图纵向长图/横向拼图，间距与底色可调，缩略图排序与删除 |
| 11 | 纯色背景图 | `solid-color-image` | 已上线 | `src/app/tools/solid-color-image/` | 色值 + 尺寸生成纯色 PNG，内置常用色板，支持 HEX 手动输入 |
| 12 | Favicon 生成 | `favicon-generator` | 已上线 | `src/app/tools/favicon-generator/` | 一次生成 16/32/48/64/180/192/512 七个尺寸 PNG，可单张下载或一键全部下载 |
| 13 | 模糊打码 | `image-mosaic` | 已上线 | `src/app/tools/image-mosaic/`、`src/components/image-region-select.tsx` | 框选区域后降采样再最近邻放大实现像素马赛克，块大小可调 |
| 14 | 图片调色 | `image-color-adjust` | 已上线 | `src/app/tools/image-color-adjust/` | Canvas filter 调亮度/对比度/饱和度/灰度/复古，参数实时预览、可复位 |
| 15 | 取色器 | `color-picker` | 已上线 | `src/app/tools/color-picker/`、`src/lib/image.ts` 的 `extractPalette` | 缩放到 96×96 后 4-bit 颜色桶量化，输出前 10 主色 HEX/RGB/占比，点击复制 |
| 16 | 黑白化 | `image-grayscale` | 已上线 | `src/app/tools/image-grayscale/` | 灰度滤镜或阈值二值化纯黑白，阈值滑杆可调 |
| 17 | 圆角处理 | `image-rounded-corners` | 已上线 | `src/app/tools/image-rounded-corners/` | 圆角半径按短边百分比，裁剪路径输出透明 PNG |
| 18 | 海报尺寸校验 | `poster-size-checker` | 已上线 | `src/app/tools/poster-size-checker/` | 内置电商/短视频/公众号/印刷 7 套规格，实际尺寸 ≥ 规格即判定通过 |
| 19 | 图片加边框 | `image-border` | 已上线 | `src/app/tools/image-border/` | 四周边框宽度与颜色可调，画布外扩后填色 |
| 20 | 图片转 Base64 | `image-to-base64` | 已上线 | `src/app/tools/image-to-base64/` | FileReader 生成 Data URL 并支持反向还原下载，双向互转 |

## 共享基础设施

| 模块 | 入口 | 职责 |
| --- | --- | --- |
| 工具页骨架 | `src/components/tool-shell.tsx` | 面包屑、标题、分类徽章与内容容器，所有工具页统一复用 |
| 通用 UI | `src/components/ui/tool-ui.tsx` | 按钮、面板、文本域、复制按钮、统计卡片、错误提示 |
| 图片通用 UI | `src/components/ui/image-ui.tsx` | 拖拽上传区、滑杆/数字字段、图片预览（含透明棋盘格）、分段选择器、文件信息 |
| 图片区域框选 | `src/components/image-region-select.tsx` | 指针事件驱动的百分比坐标框选层，裁剪与打码共用 |
| JSON 视图 | `src/components/json-view.tsx` | `HighlightedJson` 正则分词语法高亮、`JsonTree` 递归折叠树（对象/数组节点可收起，含项数摘要与全展开/全折叠控制） |
| 图片算法库 | `src/lib/image.ts` | Canvas/Blob 工具、编码格式特性探测、纯色背景泛洪抠除、主色量化、JPEG EXIF 解析 |
| 图片状态 Hook | `src/lib/use-source-image.ts` | `useSourceImage` 管理源图生命周期，`useGeneratedImage` 异步生成结果图并自动回收 ObjectURL |
| 文本算法 | `src/lib/text.ts` | 字数统计、LCS diff、洗牌、关键词密度等纯函数 |
| 加解密 | `src/lib/crypto.ts` | 基于 Web Crypto 的 AES-GCM 加解密（PBKDF2 派生密钥） |

## 第三方依赖（均按需动态加载，不进入首屏包）

| 依赖 | 用途 | 使用工具 |
| --- | --- | --- |
| `opencc-js` | 简繁字典与转换 | 简繁转换 |
| `pinyin-pro` | 汉字拼音解析 | 拼音提取 |
| `marked` | Markdown 解析 | Markdown 转 HTML |
| `dompurify` | HTML 消毒，防止 XSS | Markdown 转 HTML |
| `qrcode` | 二维码生成 | 文本二维码 |

## 后续排期

- `web-text-extractor`：新增 `src/app/api/extract/` 路由，服务端抓取目标 URL 的 HTML 并解析正文（考虑 cheerio + readability 类方案），前端再通过该接口获取结果；上线前注册表保持无 `status`（planned），卡片显示「待服务端」。
- 其余五大类工具（图片、文档、开发、计算、创作）按本清单同样的「配置 + 页面 + 文档同步」流程推进。
