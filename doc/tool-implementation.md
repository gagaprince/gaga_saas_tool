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

## 共享基础设施

| 模块 | 入口 | 职责 |
| --- | --- | --- |
| 工具页骨架 | `src/components/tool-shell.tsx` | 面包屑、标题、分类徽章与内容容器，所有工具页统一复用 |
| 通用 UI | `src/components/ui/tool-ui.tsx` | 按钮、面板、文本域、复制按钮、统计卡片、错误提示 |
| JSON 视图 | `src/components/json-view.tsx` | `HighlightedJson` 正则分词语法高亮、`JsonTree` 递归折叠树（对象/数组节点可收起，含项数摘要与全展开/全折叠控制） |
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
