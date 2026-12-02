# 工具实现清单

本文档跟踪每个工具的实现状态与技术入口，随功能开发在同一提交内更新（规范见根目录 `AGENTS.md`）。

- 状态：`已上线` = 页面已实现且注册表 `status` 为 `available`；`待服务端` = 纯浏览器无法实现，阻塞原因见备注
- 实现方式：当前已上线工具全部为**纯浏览器本地处理**，无网络请求、无数据上传
- 国际化：95 个已上线工具的界面文案已全部完成五语（简繁中文、英日韩）迁移，每个工具目录内的 `messages.ts` 为唯一文案源；lib 纯函数返回稳定键名/枚举码，由界面层映射翻译，完整约定与迁移台账见 [i18n.md](./i18n.md) 第 5 节

## 文本类（20）

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | JSON 格式化 | `json-formatter` | 已上线 | `src/components/tools/json-formatter/`、`src/components/json-view.tsx` | 原生 `JSON.parse/stringify`，支持 2/4/Tab 缩进、压缩、校验与错误定位；结果区双视图：语法高亮文本（key/字符串/数字/布尔/null 分色）与可逐节点折叠的 JSON 树（支持全部展开/折叠、折叠后显示字段数或项数） |
| 2 | 大小写转换 | `text-case-converter` | 已上线 | `src/components/tools/text-case-converter/` | 大写、小写、词首大写、句首大写、大小写反转，仅作用于英文字母 |
| 3 | 文本清理 | `text-cleaner` | 已上线 | `src/components/tools/text-cleaner/` | 勾选项组合：trim、去空格、删空行、合并换行、零宽/BOM/控制字符、特殊符号；规则常量集中在组件顶部 |
| 4 | 字数统计 | `word-counter` | 已上线 | `src/components/tools/word-counter/` | 统计逻辑在 `src/lib/text.ts` 的 `analyzeText`，实时输出 8 项指标 |
| 5 | 文本对比 | `text-diff` | 已上线 | `src/components/tools/text-diff/` | LCS 行级 diff（`src/lib/text.ts` 的 `diffLines`），带行号与增删着色 |
| 6 | 随机姓名 | `random-name-generator` | 已上线 | `src/components/tools/random-name-generator/` | 内置中文姓氏/名字字库与英文姓名库，支持 1–100 条、中英文切换 |
| 7 | 昵称生成 | `nickname-generator` | 已上线 | `src/components/tools/nickname-generator/` | 前缀 + 名词 + 后缀随机组合，词库内置在组件中 |
| 8 | 编码转换 | `text-encoder` | 已上线 | `src/components/tools/text-encoder/` | Base64（UTF-8 安全）、URL、`\uXXXX` 三类编解码 |
| 9 | 简繁转换 | `simplified-traditional-converter` | 已上线 | `src/components/tools/simplified-traditional-converter/`（含 `messages.ts` 五语文案） | 依赖 `opencc-js`，组件挂载时动态 import，简繁双向；界面文案已五语化，加载失败用布尔状态记录，错误提示随界面语言切换 |
| 10 | 拼音提取 | `pinyin-extractor` | 已上线 | `src/components/tools/pinyin-extractor/`（含 `messages.ts` 五语文案） | 依赖 `pinyin-pro`，动态 import，支持声调样式与首字母模式；界面文案已五语化，加载失败用布尔状态记录，错误提示随界面语言切换 |
| 11 | 文本分割 | `text-splitter` | 已上线 | `src/components/tools/text-splitter/` | 按行 / 符号 / 正则 / 固定字数四种拆分，带编号输出 |
| 12 | 文本合并 | `text-merger` | 已上线 | `src/components/tools/text-merger/` | 自定义分隔符合并，支持去空行与去重 |
| 13 | 占位文案 | `lorem-ipsum-zh` | 已上线 | `src/components/tools/lorem-ipsum-zh/`（含 `messages.ts` 五语文案） | 中文词库 + 句式模板生成，段落/句数可调；界面外壳已五语化，生成的假文内容本身保持中文（工具定位即中文占位文案） |
| 14 | 网页正文提取 | `web-text-extractor` | 待服务端 | 未创建页面 | 浏览器跨域（CORS）无法直接抓取第三方网页；规划在 `src/app/api/extract/` 实现服务端代理抓取 + 正文解析后再落地页面 |
| 15 | 重复行去重 | `dedupe-lines` | 已上线 | `src/components/tools/dedupe-lines/` | 全部去重 / 相邻去重，输出删除与保留行数 |
| 16 | 文本洗牌 | `shuffle-lines` | 已上线 | `src/components/tools/shuffle-lines/` | Fisher-Yates 算法（`src/lib/text.ts` 的 `shuffleArray`） |
| 17 | 文本加密 | `text-encryption` | 已上线 | `src/components/tools/text-encryption/` | Web Crypto AES-GCM 256 + PBKDF2（10 万次），加解密逻辑在 `src/lib/crypto.ts`，密文为 Base64 |
| 18 | Markdown 转 HTML | `markdown-to-html` | 已上线 | `src/components/tools/markdown-to-html/` | `marked` 解析 + `dompurify` 消毒，均动态 import，支持预览/源码双视图 |
| 19 | 文本二维码 | `text-to-qrcode` | 已上线 | `src/components/tools/text-to-qrcode/` | `qrcode` 动态 import，尺寸与容错率可选，支持下载 PNG |
| 20 | 关键词密度 | `keyword-density` | 已上线 | `src/components/tools/keyword-density/` | 英文按单词、中文按相邻二字词统计（`src/lib/text.ts` 的 `keywordDensity`），表格 + 占比条 |

## 图片媒体类（20）

全部基于浏览器原生 Canvas 2D / File API / ObjectURL 实现，**无新增第三方依赖、无网络请求**，图片不会离开本机。通用能力沉淀在 `src/lib/image.ts`、`src/lib/use-source-image.ts`、`src/components/ui/image-ui.tsx`。

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | 图片压缩 | `image-compressor` | 已上线 | `src/components/tools/image-compressor/` | 质量滑杆 + 最大宽度限制，输出 JPG/WebP/AVIF，展示压缩前后体积与减小比例 |
| 2 | 图片格式转换 | `image-converter` | 已上线 | `src/components/tools/image-converter/` | PNG/JPG/WebP/AVIF 互转，`isEncodeSupported` 特性探测，不支持的格式自动禁用；JPG 透明区域填白 |
| 3 | 图片裁剪 | `image-cropper` | 已上线 | `src/components/tools/image-cropper/`、`src/components/image-region-select.tsx` | 指针拖拽框选（百分比坐标），内置 1:1/4:3/16:9 等比例预设，按原图像素裁剪 |
| 4 | 图片缩放 | `image-resizer` | 已上线 | `src/components/tools/image-resizer/` | 宽高像素输入 + 锁定宽高比，50%/原始尺寸快捷按钮，高质量缩放 |
| 5 | 图片水印 | `image-watermark` | 已上线 | `src/components/tools/image-watermark/` | 文字水印，九宫格定位或斜向平铺，字号按图宽等比缩放，可调颜色与不透明度 |
| 6 | 抠白底 | `image-bg-remover` | 已上线 | `src/components/tools/image-bg-remover/`、`src/lib/image.ts` 的 `removeSolidBackground` | 以四角颜色为基准泛洪填充，容差可调，输出透明 PNG（棋盘格预览） |
| 7 | 旋转翻转 | `image-rotate` | 已上线 | `src/components/tools/image-rotate/` | 左右 90°/180° 旋转 + 水平/垂直镜像，90°/270° 自动交换画布宽高 |
| 8 | 批量重命名 | `image-batch-rename` | 已上线 | `src/components/tools/image-batch-rename/` | 顺序编号（补零）或保留原名加前后缀，预览新旧文件名，浏览器逐个下载改名副本 |
| 9 | EXIF 工具 | `exif-editor` | 已上线 | `src/components/tools/exif-editor/`、`src/lib/image.ts` 的 `parseExif` | 手写 JPEG APP1/TIFF 解析（大小端、IFD0/Exif/GPS），画布重编码一键清除全部元数据 |
| 10 | 图片拼接 | `image-merge` | 已上线 | `src/components/tools/image-merge/` | 多图纵向长图/横向拼图，间距与底色可调，缩略图排序与删除 |
| 11 | 纯色背景图 | `solid-color-image` | 已上线 | `src/components/tools/solid-color-image/` | 色值 + 尺寸生成纯色 PNG，内置常用色板，支持 HEX 手动输入 |
| 12 | Favicon 生成 | `favicon-generator` | 已上线 | `src/components/tools/favicon-generator/` | 一次生成 16/32/48/64/180/192/512 七个尺寸 PNG，可单张下载或一键全部下载 |
| 13 | 模糊打码 | `image-mosaic` | 已上线 | `src/components/tools/image-mosaic/`、`src/components/image-region-select.tsx` | 框选区域后降采样再最近邻放大实现像素马赛克，块大小可调 |
| 14 | 图片调色 | `image-color-adjust` | 已上线 | `src/components/tools/image-color-adjust/` | Canvas filter 调亮度/对比度/饱和度/灰度/复古，参数实时预览、可复位 |
| 15 | 取色器 | `color-picker` | 已上线 | `src/components/tools/color-picker/`、`src/lib/image.ts` 的 `extractPalette` | 缩放到 96×96 后 4-bit 颜色桶量化，输出前 10 主色 HEX/RGB/占比，点击复制 |
| 16 | 黑白化 | `image-grayscale` | 已上线 | `src/components/tools/image-grayscale/` | 灰度滤镜或阈值二值化纯黑白，阈值滑杆可调 |
| 17 | 圆角处理 | `image-rounded-corners` | 已上线 | `src/components/tools/image-rounded-corners/` | 圆角半径按短边百分比，裁剪路径输出透明 PNG |
| 18 | 海报尺寸校验 | `poster-size-checker` | 已上线 | `src/components/tools/poster-size-checker/` | 内置电商/短视频/公众号/印刷 7 套规格，实际尺寸 ≥ 规格即判定通过 |
| 19 | 图片加边框 | `image-border` | 已上线 | `src/components/tools/image-border/` | 四周边框宽度与颜色可调，画布外扩后填色 |
| 20 | 图片转 Base64 | `image-to-base64` | 已上线 | `src/components/tools/image-to-base64/` | FileReader 生成 Data URL 并支持反向还原下载，双向互转 |

## 文档表格类（15）

10 个 CSV/表格工具基于自写 RFC 4180 解析器纯浏览器实现；Excel 与 PDF 工具按需动态加载 `xlsx`、`pdf-lib`、`pdfjs-dist`，全部文件只在本机处理。共享能力沉淀在 `src/lib/table.ts`、`src/lib/pdf.ts`、`src/lib/file.ts`。

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | CSV 预览 | `csv-viewer` | 已上线 | `src/components/tools/csv-viewer/` | 自动识别逗号/分号/Tab/竖线分隔，支持手动覆盖，表格预览、列数不齐告警与规范化 CSV 导出 |
| 2 | JSON 转 CSV | `json-to-csv` | 已上线 | `src/components/tools/json-to-csv/`、`src/lib/table.ts` 的 `jsonToRows` | 对象数组或 `{data:[...]}` 转 CSV，嵌套对象按点路径展平、基础类型数组合并为逗号字符串 |
| 3 | CSV 转 JSON | `csv-to-json` | 已上线 | `src/components/tools/csv-to-json/`、`src/lib/table.ts` 的 `rowsToJson` | 首行作为键名输出对象数组，可下载 JSON |
| 4 | Excel 预览 | `excel-viewer` | 已上线 | `src/components/tools/excel-viewer/` | 动态加载 `xlsx`，多工作表切换、表头数据预览（最多 500 行）、单工作表导出带 BOM 的 CSV |
| 5 | 行列转换 | `table-transpose` | 已上线 | `src/components/tools/table-transpose/` | 矩阵转置，原列变为行，缺项自动补空 |
| 6 | PDF 拆分 | `pdf-split` | 已上线 | `src/components/tools/pdf-split/`（含 `messages.ts` 五语文案）、`src/lib/pdf.ts` | 动态加载 `pdf-lib`，按 `1-3, 5, 8-10` 页码范围拆成多个 PDF，支持「每页一个文件」；`parsePageRanges()` 返回结构化错误码，组件按当前语言映射五语提示 |
| 7 | PDF 合并 | `pdf-merge` | 已上线 | `src/components/tools/pdf-merge/`、`src/lib/pdf.ts` 的 `mergePdf` | 多 PDF 按列表顺序合并，可上移/下移/移除 |
| 8 | PDF 转图片 | `pdf-to-image` | 已上线 | `src/components/tools/pdf-to-image/` | 动态加载 `pdfjs-dist`（worker 通过 `?url` 本地打包），逐页渲染为 PNG，1x–3x 清晰度可选，单张或批量下载 |
| 9 | 二维码 PDF | `qrcode-pdf` | 已上线 | `src/components/tools/qrcode-pdf/`、`src/lib/pdf.ts` 的 `createQrPdf` | `qrcode` 生成图像后嵌入 `pdf-lib` 页面，A4 或方形两种尺寸 |
| 10 | 表格随机抽样 | `table-sampler` | 已上线 | `src/components/tools/table-sampler/` | Fisher-Yates 洗牌抽取指定行数，表头保留，「换一批」重新抽样 |
| 11 | 表格批量计算 | `table-sum` | 已上线 | `src/components/tools/table-sum/`、`src/lib/table.ts` 的 `columnStats` | 按列输出非空数、有效数值数、SUM/AVG/MIN/MAX/中位数，非数字单元格自动忽略 |
| 12 | 表头模板 | `table-template` | 已上线 | `src/components/tools/table-template/` | 定义字段与空白行数生成 CSV 模板，可选 UTF-8 BOM 保证 Excel 中文不乱码 |
| 13 | TXT 转 CSV | `txt-to-csv` | 已上线 | `src/components/tools/txt-to-csv/` | 按行读取，每行按单字符或正则分隔符拆列 |
| 14 | CSV 编码校验 | `csv-encoding-check` | 已上线 | `src/components/tools/csv-encoding-check/`、`src/lib/table.ts` 的 `detectEncoding` | BOM 识别 UTF-8/UTF-16 LE/BE，无 BOM 时做 UTF-8 致命解码探测，失败回退判定 GBK；可转 UTF-8（带可选 BOM）下载 |
| 15 | 表格筛选去重 | `table-filter-dedupe` | 已上线 | `src/components/tools/table-filter-dedupe/` | 按列做包含/等于/非空/数值比较筛选，可叠加按列去重并统计删除行数 |

## 开发 & 程序员工具（15）

13 个工具已上线，纯浏览器实现，共享算法沉淀在 `src/lib/dev.ts`；2 个依赖网络/协议能力的工具标记为待服务端。

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | 时间戳转换 | `timestamp-converter` | 已上线 | `src/components/tools/timestamp-converter/`、`src/lib/dev.ts` | 秒/毫秒自动识别，输出北京/UTC/ISO/相对时间，支持日期反向转时间戳，当前时间每秒刷新 |
| 2 | 颜色代码转换 | `color-converter` | 已上线 | `src/components/tools/color-converter/`、`src/lib/dev.ts` 的 `hexToRgb`/`rgbToHsl` 等 | HEX / RGB / HSL 三向互转，色值实时联动 |
| 3 | 正则测试器 | `regex-tester` | 已上线 | `src/components/tools/regex-tester/` | g/i/m/s/u 标志位组合，匹配高亮、捕获组表格与替换预览 |
| 4 | UUID 生成 | `uuid-generator` | 已上线 | `src/components/tools/uuid-generator/`、`src/lib/dev.ts` 的 `randomUuid` | 优先 `crypto.randomUUID`，批量生成、可去横线/转大写 |
| 5 | 随机端口 | `random-port` | 已上线 | `src/components/tools/random-port/`、`src/lib/dev.ts` 的 `randomPorts` | 自定义区间内 crypto 随机不重复端口 |
| 6 | JS 运行器 | `js-runner` | 已上线 | `src/components/tools/js-runner/` | `AsyncFunction` 构造器在标签页内执行，支持顶层 await 与分级 console 日志 |
| 7 | 密码生成器 | `password-generator` | 已上线 | `src/components/tools/password-generator/`、`src/lib/dev.ts` 的 `generatePassword`/`passwordStrength` | 字符集与长度可配，强度评分，crypto 随机，支持批量下载 |
| 8 | Whois 查询 | `whois-lookup` | 待服务端 | 未创建页面 | 浏览器无法直连 Whois（43 端口），规划服务端代理查询后落地 |
| 9 | 链接检测 | `link-checker` | 待服务端 | 未创建页面 | 浏览器跨域无法探测第三方状态码，规划服务端代理请求后落地 |
| 10 | CORS 测试 | `cors-tester` | 已上线 | `src/components/tools/cors-tester/` | 生成 `fetch` 测试片段并实际发起探测，展示状态码与 `Access-Control-Allow-Origin` 响应头 |
| 11 | JWT 解码 | `jwt-decoder` | 已上线 | `src/components/tools/jwt-decoder/`、`src/lib/dev.ts` 的 `decodeJwt` | Base64URL 解码 header/payload，exp 过期提示，仅解码不验签 |
| 12 | HTTP 状态码表 | `http-status-codes` | 已上线 | `src/components/tools/http-status-codes/`（含 `messages.ts` 五语文案）、`src/lib/dev.ts` 的 `HTTP_STATUS_GROUPS` | 1xx–5xx 分组速查，支持关键词过滤；lib 仅保留 `categoryId` 与协议英文标准名，分类名与中文说明下沉到工具 `messages.ts` 按 code 本地化 |
| 13 | 占位图链接 | `placeholder-image` | 已上线 | `src/components/tools/placeholder-image/` | 基于 placehold.co / dummyimage 批量生成占位图链接，尺寸/配色/文案/格式可配 |
| 14 | robots.txt 生成 | `robots-txt-generator` | 已上线 | `src/components/tools/robots-txt-generator/`、`src/lib/dev.ts` 的 `buildRobotsTxt` | 多 User-agent 规则、Allow/Disallow、Crawl-delay 与 Sitemap 声明 |
| 15 | Sitemap 生成 | `sitemap-generator` | 已上线 | `src/components/tools/sitemap-generator/`、`src/lib/dev.ts` 的 `buildSitemap` | URL 合法性校验，changefreq/priority/lastmod 可配，输出标准 sitemap.xml |

## 计算、校验、生活商务（15）

15 个工具全部上线，纯函数集中在 `src/lib/calc.ts`，无新增第三方依赖；涉及当前时间的读取统一放在挂载后的 effect 中，保证页面可静态预渲染。

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | 百分比计算器 | `percentage-calculator` | 已上线 | `src/components/tools/percentage-calculator/`、`src/lib/calc.ts` | 求百分比、A 占 B 百分比、环比增减三种计算，输入实时联动 |
| 2 | 日期差计算 | `date-diff` | 已上线 | `src/components/tools/date-diff/`、`src/lib/calc.ts` 的 `dateDiffDays` | 输出相差天数、周+天与小时数，自动判断方向 |
| 3 | 日期推算 | `date-calculator` | 已上线 | `src/components/tools/date-calculator/`、`src/lib/calc.ts` 的 `addDays` | 日期按天/周/月前后推算，输出星期并支持以结果继续推算 |
| 4 | 年龄计算器 | `age-calculator` | 已上线 | `src/components/tools/age-calculator/`（含 `messages.ts` 五语文案）、`src/lib/calc.ts` 的 `calcAge` | 周岁、总月龄、零头、生肖、星座与距下次生日天数；生肖/星座返回英文枚举键，界面层按语言映射名称 |
| 5 | 房贷测算 | `mortgage-calculator` | 已上线 | `src/components/tools/mortgage-calculator/`、`src/lib/calc.ts` 的 `equalPaymentLoan`/`equalPrincipalLoan` | 等额本息与等额本金双方案，输出月供、本息合计与利息 |
| 6 | 个税估算 | `tax-calculator` | 已上线 | `src/components/tools/tax-calculator/`、`src/lib/calc.ts` 的 `calcIncomeTax` | 年度综合所得七级超额累进，含社保公积金与专项附加扣除，输出年度/月度税额与税后收入 |
| 7 | 汇率换算 | `currency-converter` | 已上线 | `src/components/tools/currency-converter/`、`src/lib/calc.ts` 的 `REFERENCE_RATES` | 12 币种参考汇率，所有汇率可手动修改；实时行情待服务端接口 |
| 8 | 单位换算 | `unit-converter` | 已上线 | `src/components/tools/unit-converter/`、`src/lib/calc.ts` 的 `UNIT_GROUPS` | 长度 12 项、重量 8 项、面积 8 项，含市制与英制单位 |
| 9 | 面积计算器 | `area-calculator` | 已上线 | `src/components/tools/area-calculator/`、`src/lib/calc.ts` | 矩形、三角形、圆形、梯形四种图形，附公式提示 |
| 10 | 折扣计算器 | `discount-calculator` | 已上线 | `src/components/tools/discount-calculator/`、`src/lib/calc.ts` 的 `discountPrice` | 中文折扣（折）换算折后价、节省金额与折扣力度 |
| 11 | 比例换算 | `ratio-calculator` | 已上线 | `src/components/tools/ratio-calculator/`、`src/lib/calc.ts` 的 `solveProportion`/`simplifyRatio` | 解比例 a:b=c:x 与整数比化简（GCD） |
| 12 | 倒计时生成器 | `countdown-generator` | 已上线 | `src/components/tools/countdown-generator/` | 自定义事件名与目标时间，天/时/分/秒每秒刷新，到期提示 |
| 13 | 身份证校验 | `id-validator` | 已上线 | `src/components/tools/id-validator/`、`src/lib/calc.ts` 的 `validateIdCard` | GB 11643 校验位算法 + 地区码表，解析生日/性别/年龄，不查真实身份 |
| 14 | 手机号校验 | `phone-validator` | 已上线 | `src/components/tools/phone-validator/`、`src/lib/calc.ts` 的 `validatePhone` | 11 位号段格式校验，按前缀推测运营商（携号转网可能不准） |
| 15 | 随机抽签 | `random-picker` | 已上线 | `src/components/tools/random-picker/`、`src/lib/calc.ts` 的 `pickRandom` | 候选项逐行输入，支持抽取数量与可重复开关，滚动动画后出结果 |

## 创意、营销、创作者工具（15）

13 个工具已上线，纯函数集中在 `src/lib/creative.ts`（颜色空间转换复用 `src/lib/dev.ts`）；动态二维码与短链需要发号器、存储和跳转网关，标记为待服务端。

| # | 工具 | slug | 状态 | 实现入口 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | 静态二维码 | `qrcode-generator` | 已上线 | `src/components/tools/qrcode-generator/`（含 `messages.ts` 五语文案） | 文本/链接/WiFi/邮箱/电话五种内容模板，前景背景色、容错率可调，同时导出 PNG 与矢量 SVG；模板默认值经 `effectiveX = x || m.defaultX` 实现五语首屏且用户可清空 |
| 2 | 动态二维码 | `dynamic-qrcode` | 待服务端 | 未创建页面 | 需服务端存储二维码 ID 与跳转链接映射并提供扫码跳转网关 |
| 3 | 短链接生成 | `short-link` | 待服务端 | 未创建页面 | 需短链发号器、映射存储与跳转统计，与动态二维码共用发号基础设施 |
| 4 | 标签生成器 | `hashtag-generator` | 已上线 | `src/components/tools/hashtag-generator/`、`src/lib/creative.ts` 的 `buildHashtags` | 关键词批量转 hashtag，小红书/抖音/微博/X 四平台格式，自动去重 |
| 5 | 标题生成器 | `title-generator` | 已上线 | `src/components/tools/title-generator/`、`src/lib/creative.ts` 的 `generateTitles` | 数字盘点/提问/痛点/悬念/干货/情绪六类模板，crypto 随机选词生成标题候选 |
| 6 | 文案字数截断 | `text-truncator` | 已上线 | `src/components/tools/text-truncator/`、`src/lib/creative.ts` 的 `truncateText` | 按 Unicode 码点计数截断，省略号样式可选，输出保留/截掉字符数 |
| 7 | 渐变配色 | `gradient-generator` | 已上线 | `src/components/tools/gradient-generator/`、`src/lib/creative.ts` 的 `buildGradientCss` | 线性/径向渐变，角度与 2–3 色标可调，实时预览并复制 CSS |
| 8 | 配色方案 | `palette-generator` | 已上线 | `src/components/tools/palette-generator/`、`src/lib/creative.ts` 的 `generatePalette` | 互补/邻近/三角/四角色/同色系五种和谐关系，色卡点击复制并导出 CSS 变量 |
| 9 | 字符画生成 | `ascii-art` | 已上线 | `src/components/tools/ascii-art/`、`src/lib/creative.ts` 的 `renderAscii` | 内置 5 行点阵字库（A–Z、0–9、常用符号），填充字符可选，输出纯文本 |
| 10 | 空白占位图 | `blank-placeholder` | 已上线 | `src/components/tools/blank-placeholder/` | Canvas 生成指定尺寸占位图，可选尺寸文字、透明背景，PNG/JPEG 下载 |
| 11 | 文案排版 | `text-formatter` | 已上线 | `src/components/tools/text-formatter/`、`src/lib/creative.ts` 的 `formatSocialText` | 去空格、合并空行、逐行空行、全角缩进、标题装饰五项开关，适配小红书/朋友圈 |
| 12 | 划线价文字 | `strikethrough-price` | 已上线 | `src/components/tools/strikethrough-price/`、`src/lib/creative.ts` 的 `strikethroughText` | 基于 U+0336 组合字符的划线文本，另输出促销文案与 HTML `<s>` 代码 |
| 13 | 幸运抽奖 | `lucky-draw` | 已上线 | `src/components/tools/lucky-draw/` | conic-gradient 转盘 + 4 秒缓动旋转，crypto 随机中奖，奖项逐行配置 |
| 14 | 多语对照排版 | `multilingual-layout` | 已上线 | `src/components/tools/multilingual-layout/`、`src/lib/creative.ts` 的 `layoutMultilingual` | 双语按行配对，支持逐行对照、同行左右、Markdown 表格三种排版 |
| 15 | 字幕时间轴微调 | `srt-adjuster` | 已上线 | `src/components/tools/srt-adjuster/`、`src/lib/creative.ts` 的 `parseSrt`/`shiftSrt` | SRT 解析、整体秒级偏移（支持负数、自动归零）与序列化下载 |

## 共享基础设施

| 模块 | 入口 | 职责 |
| --- | --- | --- |
| 工具页骨架 | `src/components/tool-shell.tsx` | 面包屑、标题、分类徽章与内容容器，所有工具页统一复用 |
| 通用 UI | `src/components/ui/tool-ui.tsx` | 按钮、面板、文本域、复制按钮、统计卡片、错误提示，以及表单字段 `Field` 与统一输入框样式 `inputClass` |
| 图片通用 UI | `src/components/ui/image-ui.tsx` | 拖拽上传区、滑杆/数字字段、图片预览（含透明棋盘格）、分段选择器、文件信息 |
| 图片区域框选 | `src/components/image-region-select.tsx` | 指针事件驱动的百分比坐标框选层，裁剪与打码共用 |
| JSON 视图 | `src/components/json-view.tsx` | `HighlightedJson` 正则分词语法高亮、`JsonTree` 递归折叠树（对象/数组节点可收起，含项数摘要与全展开/全折叠控制） |
| 图片算法库 | `src/lib/image.ts` | Canvas/Blob 工具、编码格式特性探测、纯色背景泛洪抠除、主色量化、JPEG EXIF 解析 |
| 图片状态 Hook | `src/lib/use-source-image.ts` | `useSourceImage` 管理源图生命周期，`useGeneratedImage` 异步生成结果图并自动回收 ObjectURL |
| 通用文件工具 | `src/lib/file.ts` | Blob/文本下载、体积格式化、FileReader 文本与二进制读取、扩展名替换 |
| 表格算法库 | `src/lib/table.ts` | RFC 4180 CSV 解析/序列化、分隔符探测、BOM 与编码识别、JSON 展平互转、列统计、行洗牌 |
| PDF 处理库 | `src/lib/pdf.ts` | `pdf-lib` 封装：页数读取、合并、按范围拆分、页码范围解析、二维码 PDF 生成 |
| 文件与表格 UI | `src/components/ui/file-ui.tsx`、`src/components/ui/table-ui.tsx` | 通用文件拖拽上传区；带行号/粘性表头的表格预览、分隔符选择器 |
| 静态资源类型 | `src/types/asset-imports.d.ts` | 为 `*?url` 形式的 worker 资源导入提供 TypeScript 声明 |
| 文本算法 | `src/lib/text.ts` | 字数统计、LCS diff、洗牌、关键词密度等纯函数 |
| 加解密 | `src/lib/crypto.ts` | 基于 Web Crypto 的 AES-GCM 加解密（PBKDF2 派生密钥） |
| 开发工具算法库 | `src/lib/dev.ts` | 时间戳/时区、颜色空间互转、UUID/密码/端口随机、JWT 解码、HTTP 状态码表、robots/sitemap 生成、URL 校验 |
| 计算工具算法库 | `src/lib/calc.ts` | 百分比、日期/年龄/生肖星座、房贷双方案、个税累进税率、参考汇率、单位换算表、面积/折扣/比例、身份证与手机号校验、crypto 抽签 |
| 创意工具算法库 | `src/lib/creative.ts` | hashtag 与标题模板、文案截断/排版/划线价、渐变与 HSL 和谐配色、ASCII 点阵字库、多语对照排版、SRT 解析/偏移/序列化 |

## 第三方依赖（均按需动态加载，不进入首屏包）

| 依赖 | 用途 | 使用工具 |
| --- | --- | --- |
| `opencc-js` | 简繁字典与转换 | 简繁转换 |
| `pinyin-pro` | 汉字拼音解析 | 拼音提取 |
| `marked` | Markdown 解析 | Markdown 转 HTML |
| `dompurify` | HTML 消毒，防止 XSS | Markdown 转 HTML |
| `qrcode` | 二维码生成（PNG/SVG） | 文本二维码、静态二维码、二维码 PDF |
| `xlsx` | Excel（xlsx/xls/ods）解析 | Excel 预览 |
| `pdf-lib` | PDF 页面级合并、拆分与创建 | PDF 拆分、PDF 合并、二维码 PDF |
| `pdfjs-dist` | PDF 页面光栅化渲染（worker 本地打包） | PDF 转图片 |

## 后续排期

待服务端能力统一规划在 `src/app/api/` 落地，注册表均已登记 `blockedReason`，卡片显示「待服务端」：

- `web-text-extractor`：服务端代理抓取目标 URL 的 HTML 并解析正文（考虑 cheerio + readability 类方案）。
- `whois-lookup`：Whois 43 端口网关，代理查询域名注册信息。
- `link-checker`：服务端代理请求目标链接并回传状态码，绕开浏览器跨域限制。
- `dynamic-qrcode`：需要发号器、二维码 ID 与目标链接的映射存储，以及扫码跳转网关。
- `short-link`：需要短链发号器、映射存储与跳转统计（PV/UV），与动态二维码共用发号基础设施。
- `currency-converter` 实时汇率：接入服务端行情接口（或定时拉取公开汇率），替换当前手工维护的 `REFERENCE_RATES`。

> 截至当前，选题清单 100 个工具中 95 个已上线、5 个待服务端，全部页面均为纯浏览器本地处理，无数据上传。
