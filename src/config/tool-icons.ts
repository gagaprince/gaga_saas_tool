import type { IconName } from "@/components/tool-icon";
import type { ToolCategorySlug, ToolMeta } from "./tools";

/** 分类默认图标 */
export const CATEGORY_ICON: Record<ToolCategorySlug, IconName> = {
  text: "type",
  image: "image",
  document: "table",
  dev: "terminal",
  calc: "calculator",
  creative: "sparkles",
};

/** 分类主题色（图标圆形容器的配色，完整类名供 Tailwind 扫描） */
export const CATEGORY_THEME: Record<
  ToolCategorySlug,
  { tile: string; tab: string }
> = {
  text: {
    tile: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300",
    tab: "text-blue-600 dark:text-blue-300",
  },
  image: {
    tile: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300",
    tab: "text-violet-600 dark:text-violet-300",
  },
  document: {
    tile: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300",
    tab: "text-emerald-600 dark:text-emerald-300",
  },
  dev: {
    tile: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    tab: "text-slate-600 dark:text-slate-300",
  },
  calc: {
    tile: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300",
    tab: "text-amber-600 dark:text-amber-300",
  },
  creative: {
    tile: "bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300",
    tab: "text-pink-600 dark:text-pink-300",
  },
};

/** 按 slug 定制的图标，未命中时回退到分类默认图标 */
const TOOL_ICON: Record<string, IconName> = {
  // 文本类
  "json-formatter": "braces",
  "text-case-converter": "case",
  "text-cleaner": "eraser",
  "word-counter": "hash",
  "text-diff": "git-compare",
  "random-name-generator": "user",
  "nickname-generator": "star",
  "text-encoder": "lock",
  "simplified-traditional-converter": "languages",
  "pinyin-extractor": "languages",
  "text-splitter": "scissors",
  "text-merger": "merge",
  "web-text-extractor": "globe",
  "dedupe-lines": "filter",
  "shuffle-lines": "shuffle",
  "text-encryption": "shield-check",
  "markdown-to-html": "markdown",
  "text-to-qrcode": "qrcode",
  "keyword-density": "bar-chart",
  // 图片媒体类
  "image-compressor": "compress",
  "image-converter": "swap",
  "image-cropper": "crop",
  "image-resizer": "maximize",
  "image-watermark": "droplet",
  "image-bg-remover": "eraser",
  "image-rotate": "rotate",
  "image-batch-rename": "file-pen",
  "exif-editor": "info",
  "image-merge": "merge",
  "solid-color-image": "circle-dot",
  "favicon-generator": "grid",
  "image-mosaic": "eye",
  "image-color-adjust": "contrast",
  "color-picker": "palette",
  "image-grayscale": "contrast",
  "image-rounded-corners": "crop",
  "poster-size-checker": "ruler",
  "image-border": "frame",
  "image-to-base64": "code",
  // 文档表格类
  "csv-viewer": "table",
  "json-to-csv": "swap",
  "csv-to-json": "swap",
  "excel-viewer": "table",
  "table-transpose": "table",
  "table-filter-dedupe": "filter",
  "pdf-split": "scissors",
  "pdf-merge": "merge",
  "pdf-to-image": "image",
  "qrcode-pdf": "qrcode",
  "table-sampler": "dice",
  "table-sum": "calculator",
  "table-template": "clipboard",
  "txt-to-csv": "swap",
  "csv-encoding-check": "shield-check",
  // 开发 & 程序员工具
  "timestamp-converter": "clock",
  "color-converter": "palette",
  "regex-tester": "terminal",
  "uuid-generator": "hash",
  "random-port": "dice",
  "js-runner": "code",
  "password-generator": "key",
  "whois-lookup": "search",
  "link-checker": "link",
  "cors-tester": "globe",
  "jwt-decoder": "key",
  "http-status-codes": "info",
  "placeholder-image": "image",
  "robots-txt-generator": "bot",
  "sitemap-generator": "network",
  // 计算、校验、生活商务
  "percentage-calculator": "percent",
  "date-diff": "calendar",
  "date-calculator": "timer",
  "age-calculator": "user",
  "mortgage-calculator": "bank",
  "tax-calculator": "wallet",
  "currency-converter": "coins",
  "unit-converter": "ruler",
  "area-calculator": "ruler",
  "discount-calculator": "tag",
  "ratio-calculator": "percent",
  "countdown-generator": "timer",
  "id-validator": "id-card",
  "phone-validator": "phone",
  "random-picker": "dice",
  // 创意、营销、创作者工具
  "qrcode-generator": "qrcode",
  "dynamic-qrcode": "qrcode",
  "short-link": "link",
  "hashtag-generator": "hash",
  "title-generator": "heading",
  "text-truncator": "scissors",
  "gradient-generator": "gradient",
  "palette-generator": "palette",
  "ascii-art": "keyboard",
  "blank-placeholder": "grid",
  "text-formatter": "type",
  "strikethrough-price": "tag",
  "lucky-draw": "trophy",
  "multilingual-layout": "languages",
  "srt-adjuster": "captions",
};

export function getToolIconName(tool: ToolMeta): IconName {
  return TOOL_ICON[tool.slug] ?? CATEGORY_ICON[tool.category];
}
