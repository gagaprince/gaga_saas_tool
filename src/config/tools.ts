/**
 * 工具注册表：导航页与未来工具路由的唯一数据源（single source of truth）。
 *
 * 新增一个工具的步骤：
 * 1. 在 TOOLS 中追加一条 ToolMeta（slug 需全局唯一，使用 kebab-case 英文，利于 SEO）；
 * 2. status 省略或填 "planned" 时，导航页展示「即将上线」且不可点击；
 * 3. 在 src/components/tools/<slug>/ 实现 <slug>-tool.tsx 客户端组件，
 *    并在 src/config/tool-components.ts 注册 slug → 组件的动态映射；
 * 4. 完成后把 status 改为 "available"，路由 src/app/[lang]/tools/[slug] 自动生效，
 *    导航卡片自动变为可跳转链接，无需改动任何页面组件；
 * 5. 多语言名称与说明在 src/i18n/messages/tools/ 补充，详见 doc/i18n.md。
 */

export type ToolCategorySlug =
  | "text"
  | "image"
  | "document"
  | "dev"
  | "calc"
  | "creative";

export type ToolStatus = "available" | "planned";

export interface ToolCategory {
  slug: ToolCategorySlug;
  name: string;
  description: string;
}

export interface ToolMeta {
  /** URL 路径标识，对应 /tools/<slug>，全局唯一，kebab-case */
  slug: string;
  /** 工具名称，导航卡片标题 */
  name: string;
  /** 一句话说明，展示在卡片上并参与站内搜索 */
  description: string;
  category: ToolCategorySlug;
  /** 搜索辅助词（别名、英文缩写等），可选 */
  keywords?: string[];
  /** 默认 planned；页面上线后置为 available */
  status?: ToolStatus;
  /** planned 状态下的阻塞原因，如依赖服务端能力，用于后续排期 */
  blockedReason?: string;
}

export const CATEGORIES: ToolCategory[] = [
  {
    slug: "text",
    name: "文本类",
    description: "格式化、转换、清洗与统计，浏览器本地即可完成",
  },
  {
    slug: "image",
    name: "图片媒体类",
    description: "压缩、裁剪、转换与水印等图片处理",
  },
  {
    slug: "document",
    name: "文档表格类",
    description: "CSV / Excel / PDF 的预览、转换与整理",
  },
  {
    slug: "dev",
    name: "开发 & 程序员工具",
    description: "编码、调试与配置生成的开发辅助",
  },
  {
    slug: "calc",
    name: "计算、校验、生活商务",
    description: "日期、金额、单位换算与格式校验",
  },
  {
    slug: "creative",
    name: "创意、营销、创作者工具",
    description: "二维码、短链、配色与内容排版",
  },
];

export const TOOLS: ToolMeta[] = [
  // ── 文本类（20） ─────────────────────────────────────────────
  { slug: "json-formatter", name: "JSON 格式化", description: "JSON 在线格式化、压缩与语法校验", category: "text", keywords: ["json", "格式化", "压缩"], status: "available" },
  { slug: "text-case-converter", name: "大小写转换", description: "英文文本大小写批量转换", category: "text", status: "available" },
  { slug: "text-cleaner", name: "文本清理", description: "去除空格、换行与脏字符", category: "text", status: "available" },
  { slug: "word-counter", name: "字数统计", description: "统计中文字数、标点与字符数", category: "text", status: "available" },
  { slug: "text-diff", name: "文本对比", description: "两段文本差异对比（diff）", category: "text", keywords: ["diff"], status: "available" },
  { slug: "random-name-generator", name: "随机姓名", description: "随机生成中英文姓名", category: "text" , status: "available" },
  { slug: "nickname-generator", name: "昵称生成", description: "随机生成昵称与网名", category: "text", status: "available" },
  { slug: "text-encoder", name: "编码转换", description: "URL、Base64、Unicode 编解码", category: "text", keywords: ["base64", "url encode", "unicode"], status: "available" },
  { slug: "simplified-traditional-converter", name: "简繁转换", description: "中文简体与繁体互转", category: "text", status: "available" },
  { slug: "pinyin-extractor", name: "拼音提取", description: "提取汉字拼音与首字母", category: "text", status: "available" },
  { slug: "text-splitter", name: "文本分割", description: "按行或符号拆分文本", category: "text", status: "available" },
  { slug: "text-merger", name: "文本合并", description: "多行文本拼接合并", category: "text", status: "available" },
  { slug: "lorem-ipsum-zh", name: "占位文案", description: "生成中文乱数假文", category: "text", keywords: ["lorem", "假文"], status: "available" },
  { slug: "web-text-extractor", name: "网页正文提取", description: "粘贴链接提取网页正文", category: "text", blockedReason: "浏览器跨域限制无法直接抓取网页，需要服务端代理抓取与正文解析（API Routes 排期实现）" },
  { slug: "dedupe-lines", name: "重复行去重", description: "行去重并统计重复次数", category: "text", status: "available" },
  { slug: "shuffle-lines", name: "文本洗牌", description: "句子或文本行随机打乱", category: "text", status: "available" },
  { slug: "text-encryption", name: "文本加密", description: "AES 等方式的文本加密解密", category: "text", keywords: ["aes"], status: "available" },
  { slug: "markdown-to-html", name: "Markdown 转 HTML", description: "Markdown 实时转换为 HTML", category: "text", status: "available" },
  { slug: "text-to-qrcode", name: "文本二维码", description: "将文本内容生成二维码", category: "text", keywords: ["qrcode"], status: "available" },
  { slug: "keyword-density", name: "关键词密度", description: "统计词频与关键词密度", category: "text", status: "available" },

  // ── 图片媒体类（20） ─────────────────────────────────────────
  { slug: "image-compressor", name: "图片压缩", description: "在线压缩图片、减小文件体积", category: "image", status: "available" },
  { slug: "image-converter", name: "图片格式转换", description: "PNG / JPG / WebP / AVIF 互转", category: "image", keywords: ["webp", "avif", "png", "jpg"], status: "available" },
  { slug: "image-cropper", name: "图片裁剪", description: "按自定义尺寸裁剪图片", category: "image", status: "available" },
  { slug: "image-resizer", name: "图片缩放", description: "按比例或固定尺寸调整大小", category: "image", status: "available" },
  { slug: "image-watermark", name: "图片水印", description: "为图片添加文字水印", category: "image", status: "available" },
  { slug: "image-bg-remover", name: "抠白底", description: "去除纯色背景，快速处理白底图", category: "image", status: "available" },
  { slug: "image-rotate", name: "旋转翻转", description: "图片旋转与镜像翻转", category: "image", status: "available" },
  { slug: "image-batch-rename", name: "批量重命名", description: "图片文件批量改名", category: "image", status: "available" },
  { slug: "exif-editor", name: "EXIF 工具", description: "查看与清除图片 EXIF 信息", category: "image", keywords: ["exif", "元数据"], status: "available" },
  { slug: "image-merge", name: "图片拼接", description: "生成长图或横向拼图", category: "image", status: "available" },
  { slug: "solid-color-image", name: "纯色背景图", description: "按色值生成纯色背景图", category: "image", status: "available" },
  { slug: "favicon-generator", name: "Favicon 生成", description: "一键生成多尺寸站点图标", category: "image", keywords: ["favicon", "图标"], status: "available" },
  { slug: "image-mosaic", name: "模糊打码", description: "图片局部模糊与马赛克", category: "image", status: "available" },
  { slug: "image-color-adjust", name: "图片调色", description: "亮度、对比度、饱和度调整", category: "image", status: "available" },
  { slug: "color-picker", name: "取色器", description: "提取图片主色调与色值", category: "image", status: "available" },
  { slug: "image-grayscale", name: "黑白化", description: "图片转灰度或黑白效果", category: "image", status: "available" },
  { slug: "image-rounded-corners", name: "圆角处理", description: "为图片添加圆角", category: "image", status: "available" },
  { slug: "poster-size-checker", name: "海报尺寸校验", description: "电商主图与海报尺寸预览校验", category: "image", status: "available" },
  { slug: "image-border", name: "图片加边框", description: "批量为图片添加边框", category: "image", status: "available" },
  { slug: "image-to-base64", name: "图片转 Base64", description: "图片与 Base64 编码互转", category: "image", keywords: ["base64"], status: "available" },

  // ── 文档表格类（15） ─────────────────────────────────────────
  { slug: "csv-viewer", name: "CSV 预览", description: "CSV 在线预览、格式化与校验", category: "document", keywords: ["csv"], status: "available" },
  { slug: "json-to-csv", name: "JSON 转 CSV", description: "JSON 数据导出为 CSV", category: "document", status: "available" },
  { slug: "csv-to-json", name: "CSV 转 JSON", description: "CSV 解析转换为 JSON", category: "document", status: "available" },
  { slug: "excel-viewer", name: "Excel 预览", description: "上传解析 Excel 表头与数据", category: "document", keywords: ["excel", "xlsx", "xls"], status: "available" },
  { slug: "table-transpose", name: "行列转换", description: "表格行转列、列转行", category: "document", status: "available" },
  { slug: "table-filter-dedupe", name: "表格筛选去重", description: "条件筛选与重复数据清理", category: "document", status: "available" },
  { slug: "pdf-split", name: "PDF 拆分", description: "按页面范围拆分 PDF", category: "document", keywords: ["pdf"], status: "available" },
  { slug: "pdf-merge", name: "PDF 合并", description: "多个 PDF 文件合并为一个", category: "document", status: "available" },
  { slug: "pdf-to-image", name: "PDF 转图片", description: "PDF 页面转为图片预览", category: "document", status: "available" },
  { slug: "qrcode-pdf", name: "二维码 PDF", description: "生成包含二维码的 PDF", category: "document", status: "available" },
  { slug: "table-sampler", name: "表格随机抽样", description: "从表格数据中随机抽样", category: "document", status: "available" },
  { slug: "table-sum", name: "表格批量计算", description: "列求和与批量数值计算", category: "document", status: "available" },
  { slug: "table-template", name: "表头模板", description: "生成固定格式的表头模板", category: "document", status: "available" },
  { slug: "txt-to-csv", name: "TXT 转 CSV", description: "TXT 文件批量转换为 CSV", category: "document", status: "available" },
  { slug: "csv-encoding-check", name: "CSV 编码校验", description: "检测 CSV 文件编码问题", category: "document", status: "available" },

  // ── 开发 & 程序员工具（15） ──────────────────────────────────
  { slug: "timestamp-converter", name: "时间戳转换", description: "Unix 时间戳与北京时间互转", category: "dev", keywords: ["timestamp", "时间戳"], status: "available" },
  { slug: "color-converter", name: "颜色代码转换", description: "HEX / RGB / HSL 互转", category: "dev", keywords: ["hex", "rgb", "hsl"], status: "available" },
  { slug: "regex-tester", name: "正则测试器", description: "正则表达式在线匹配测试", category: "dev", keywords: ["regex", "正则"], status: "available" },
  { slug: "uuid-generator", name: "UUID 生成", description: "批量生成 UUID", category: "dev", keywords: ["uuid", "guid"], status: "available" },
  { slug: "random-port", name: "随机端口", description: "生成随机可用端口号", category: "dev", status: "available" },
  { slug: "js-runner", name: "JS 运行器", description: "在线运行简易 JavaScript", category: "dev", keywords: ["javascript"], status: "available" },
  { slug: "password-generator", name: "密码生成器", description: "随机字符串与强密码生成", category: "dev", status: "available" },
  { slug: "whois-lookup", name: "Whois 查询", description: "域名注册信息简易查询", category: "dev", keywords: ["whois", "域名"], blockedReason: "浏览器无法直连 Whois 协议（43 端口），需要服务端代理查询（API Routes 排期实现）" },
  { slug: "link-checker", name: "链接检测", description: "检查链接是否可正常访问", category: "dev", blockedReason: "浏览器跨域限制无法探测第三方链接状态码，需要服务端代理请求（API Routes 排期实现）" },
  { slug: "cors-tester", name: "CORS 测试", description: "生成跨域 CORS 测试链接", category: "dev", keywords: ["cors"], status: "available" },
  { slug: "jwt-decoder", name: "JWT 解码", description: "在线解码查看 JWT 内容", category: "dev", keywords: ["jwt", "token"], status: "available" },
  { slug: "http-status-codes", name: "HTTP 状态码表", description: "HTTP 状态码对照查询", category: "dev", status: "available" },
  { slug: "placeholder-image", name: "占位图链接", description: "批量生成占位图片链接", category: "dev", status: "available" },
  { slug: "robots-txt-generator", name: "robots.txt 生成", description: "生成 robots.txt 配置", category: "dev", keywords: ["robots", "seo"], status: "available" },
  { slug: "sitemap-generator", name: "Sitemap 生成", description: "生成 sitemap.xml", category: "dev", keywords: ["sitemap", "seo"], status: "available" },

  // ── 计算、校验、生活商务（15） ───────────────────────────────
  { slug: "percentage-calculator", name: "百分比计算器", description: "百分比增减与比例计算", category: "calc", status: "available" },
  { slug: "date-diff", name: "日期差计算", description: "计算两个日期相隔天数", category: "calc", status: "available" },
  { slug: "date-calculator", name: "日期推算", description: "日期加减天数推算", category: "calc", status: "available" },
  { slug: "age-calculator", name: "年龄计算器", description: "按出生日期计算年龄", category: "calc", status: "available" },
  { slug: "mortgage-calculator", name: "房贷测算", description: "等额本息与本金简易测算", category: "calc", status: "available" },
  { slug: "tax-calculator", name: "个税估算", description: "个人所得税简易估算", category: "calc", status: "available" },
  { slug: "currency-converter", name: "汇率换算", description: "多币种参考汇率换算，汇率可手动修改", category: "calc", status: "available" },
  { slug: "unit-converter", name: "单位换算", description: "长度、重量、面积单位换算", category: "calc", status: "available" },
  { slug: "area-calculator", name: "面积计算器", description: "矩形、圆形等面积计算", category: "calc", status: "available" },
  { slug: "discount-calculator", name: "折扣计算器", description: "原价与折扣后价格计算", category: "calc", status: "available" },
  { slug: "ratio-calculator", name: "比例换算", description: "解比例与整数比化简", category: "calc", status: "available" },
  { slug: "countdown-generator", name: "倒计时生成器", description: "生成自定义实时倒计时", category: "calc", status: "available" },
  { slug: "id-validator", name: "身份证校验", description: "身份证号格式校验（不查真实信息）", category: "calc", status: "available" },
  { slug: "phone-validator", name: "手机号校验", description: "手机号格式合法性校验", category: "calc", status: "available" },
  { slug: "random-picker", name: "随机抽签", description: "随机点名与抽签工具", category: "calc", status: "available" },

  // ── 创意、营销、创作者工具（15） ─────────────────────────────
  { slug: "qrcode-generator", name: "静态二维码", description: "文本/链接/WiFi/邮箱/电话生成彩色静态二维码，支持 PNG 与 SVG", category: "creative", keywords: ["qrcode", "二维码"], status: "available" },
  { slug: "dynamic-qrcode", name: "动态二维码", description: "生成后可在后台修改跳转链接", category: "creative", blockedReason: "需要服务端存储二维码 ID 与目标链接的映射并提供跳转网关，依赖数据库与 API Routes，后续随后端能力排期" },
  { slug: "short-link", name: "短链接生成", description: "长链接一键生成短链", category: "creative", blockedReason: "需要服务端发号器与短链映射存储、跳转统计，依赖数据库与 API Routes，后续随后端能力排期" },
  { slug: "hashtag-generator", name: "标签生成器", description: "社交平台 hashtag 标签生成", category: "creative", status: "available" },
  { slug: "title-generator", name: "标题生成器", description: "短视频爆款标题生成", category: "creative", status: "available" },
  { slug: "text-truncator", name: "文案字数截断", description: "按限定字数截断文案", category: "creative", status: "available" },
  { slug: "gradient-generator", name: "渐变配色", description: "生成 CSS 渐变配色", category: "creative", status: "available" },
  { slug: "palette-generator", name: "配色方案", description: "生成色卡与整套配色", category: "creative", status: "available" },
  { slug: "ascii-art", name: "字符画生成", description: "在线字符画（ASCII Art）", category: "creative", keywords: ["ascii"], status: "available" },
  { slug: "blank-placeholder", name: "空白占位图", description: "生成指定尺寸空白占位图", category: "creative", status: "available" },
  { slug: "text-formatter", name: "文案排版", description: "小红书 / 朋友圈换行排版整理", category: "creative", status: "available" },
  { slug: "strikethrough-price", name: "划线价文字", description: "商品价格划线促销文字", category: "creative", status: "available" },
  { slug: "lucky-draw", name: "幸运抽奖", description: "转盘抽奖，crypto 随机决定中奖结果", category: "creative", status: "available" },
  { slug: "multilingual-layout", name: "多语对照排版", description: "多语言文案简单对照排版", category: "creative", status: "available" },
  { slug: "srt-adjuster", name: "字幕时间轴微调", description: "SRT 字幕时间轴整体偏移对齐", category: "creative", keywords: ["srt", "字幕"], status: "available" },
];

export const isToolAvailable = (tool: ToolMeta): boolean =>
  tool.status === "available";

export const toolHref = (tool: ToolMeta): string => `/tools/${tool.slug}`;

export const getToolBySlug = (slug: string): ToolMeta | undefined =>
  TOOLS.find((tool) => tool.slug === slug);

export const getToolsByCategory = (
  categorySlug: ToolCategorySlug,
): ToolMeta[] => TOOLS.filter((tool) => tool.category === categorySlug);

export const getCategory = (
  categorySlug: ToolCategorySlug,
): ToolCategory =>
  CATEGORIES.find((category) => category.slug === categorySlug) ??
  CATEGORIES[0];
