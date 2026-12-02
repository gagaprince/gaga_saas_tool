import type { Locale } from "@/i18n/config";

/**
 * 开发类工具的纯函数与静态数据，全部在浏览器本地运行。
 */

/* ---------------- 时间戳 ---------------- */

/** 秒级时间戳通常在 1e10 量级，毫秒级在 1e12 量级，以此区分 */
export function normalizeTimestamp(raw: number): { seconds: number; isMillis: boolean } | null {
  if (!Number.isFinite(raw) || raw < 0) return null;
  const isMillis = raw >= 1e11;
  return { seconds: isMillis ? Math.floor(raw / 1000) : Math.floor(raw), isMillis };
}

const INTL_LOCALE: Record<Locale, string> = {
  "zh-CN": "zh-CN",
  "zh-TW": "zh-TW",
  en: "en-US",
  ja: "ja-JP",
  ko: "ko-KR",
};

export function formatInZone(date: Date, timeZone: string, locale: Locale = "zh-CN"): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export type RelativeUnit = "year" | "month" | "day" | "hour" | "minute" | "second";

export interface RelativeTimeInfo {
  value: number;
  unit: RelativeUnit;
  direction: "past" | "future";
}

/** 返回与语言无关的相对时间结构，单位/前后缀由界面层按当前语言翻译 */
export function relativeTime(target: Date, now: Date): RelativeTimeInfo {
  const diff = Math.round((target.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diff);
  const units: [number, RelativeUnit][] = [
    [31536000, "year"],
    [2592000, "month"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  for (const [seconds, unit] of units) {
    if (abs >= seconds) {
      return { value: Math.floor(abs / seconds), unit, direction: diff >= 0 ? "future" : "past" };
    }
  }
  return { value: abs, unit: "second", direction: diff >= 0 ? "future" : "past" };
}

/* ---------------- 颜色 ---------------- */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export function hexToRgb(hex: string): RgbColor | null {
  const match = hex.trim().replace(/^#/, "").match(/^([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return null;
  let value = match[1];
  if (value.length === 3) {
    value = value.split("").map((char) => char + char).join("");
  }
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  const delta = max - min;
  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
    }
    h *= 60;
  }
  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hp < 1) [r1, g1, b1] = [c, x, 0];
  else if (hp < 2) [r1, g1, b1] = [x, c, 0];
  else if (hp < 3) [r1, g1, b1] = [0, c, x];
  else if (hp < 4) [r1, g1, b1] = [0, x, c];
  else if (hp < 5) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const m = ln - c / 2;
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

/* ---------------- 随机与密码 ---------------- */

export function randomUuid(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex
    .slice(6, 8)
    .join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
}

export interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};
const AMBIGUOUS = new Set("0O1lI|`'\"");

export function generatePassword(options: PasswordOptions): string {
  let pool = "";
  (["upper", "lower", "digits", "symbols"] as const).forEach((key) => {
    if (options[key]) pool += SETS[key];
  });
  if (options.excludeAmbiguous) {
    pool = [...pool].filter((char) => !AMBIGUOUS.has(char)).join("");
  }
  if (!pool) return "";
  const values = crypto.getRandomValues(new Uint32Array(options.length));
  return [...values].map((v) => pool[v % pool.length]).join("");
}

export function passwordStrength(password: string): { score: number; label: string } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  return { score, label: ["veryWeak", "weak", "fair", "strong", "veryStrong", "extreme"][score] };
}

export function randomPorts(count: number, min: number, max: number): number[] {
  const range = max - min + 1;
  const picked = new Set<number>();
  const values = crypto.getRandomValues(new Uint32Array(count * 4));
  let index = 0;
  while (picked.size < count && picked.size < range) {
    picked.add(min + (values[index % values.length] % range));
    index += 1;
  }
  return [...picked].sort((a, b) => a - b);
}

/* ---------------- JWT ---------------- */

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signaturePreview: string;
}

function base64UrlDecode(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);
  return new TextDecoder().decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0)),
  );
}

export function decodeJwt(token: string): DecodedJwt {
  const parts = token.trim().split(".");
  if (parts.length < 2) throw new Error("JWT 必须由 header.payload.signature 三段组成");
  try {
    const header = JSON.parse(base64UrlDecode(parts[0])) as Record<string, unknown>;
    const payload = JSON.parse(base64UrlDecode(parts[1])) as Record<string, unknown>;
    return {
      header,
      payload,
      signaturePreview: parts[2] ? `${parts[2].slice(0, 16)}…` : "",
    };
  } catch {
    throw new Error("JWT 内容无法解码，请检查 token 是否完整");
  }
}

/* ---------------- HTTP 状态码 ---------------- */

export type HttpStatusCategoryId =
  | "info"
  | "success"
  | "redirect"
  | "clientError"
  | "serverError";

export interface HttpStatusItem {
  code: number;
  name: string;
}

export interface HttpStatusGroup {
  categoryId: HttpStatusCategoryId;
  statuses: HttpStatusItem[];
}

/** 状态码的英文名称为协议标准名；分类名与中文说明在工具 messages 中按 code/categoryId 本地化 */
export const HTTP_STATUS_GROUPS: HttpStatusGroup[] = [
  {
    categoryId: "info",
    statuses: [
      { code: 100, name: "Continue" },
      { code: 101, name: "Switching Protocols" },
      { code: 102, name: "Processing" },
    ],
  },
  {
    categoryId: "success",
    statuses: [
      { code: 200, name: "OK" },
      { code: 201, name: "Created" },
      { code: 202, name: "Accepted" },
      { code: 204, name: "No Content" },
      { code: 206, name: "Partial Content" },
    ],
  },
  {
    categoryId: "redirect",
    statuses: [
      { code: 301, name: "Moved Permanently" },
      { code: 302, name: "Found" },
      { code: 303, name: "See Other" },
      { code: 304, name: "Not Modified" },
      { code: 307, name: "Temporary Redirect" },
      { code: 308, name: "Permanent Redirect" },
    ],
  },
  {
    categoryId: "clientError",
    statuses: [
      { code: 400, name: "Bad Request" },
      { code: 401, name: "Unauthorized" },
      { code: 403, name: "Forbidden" },
      { code: 404, name: "Not Found" },
      { code: 405, name: "Method Not Allowed" },
      { code: 408, name: "Request Timeout" },
      { code: 409, name: "Conflict" },
      { code: 413, name: "Payload Too Large" },
      { code: 415, name: "Unsupported Media Type" },
      { code: 422, name: "Unprocessable Entity" },
      { code: 429, name: "Too Many Requests" },
    ],
  },
  {
    categoryId: "serverError",
    statuses: [
      { code: 500, name: "Internal Server Error" },
      { code: 501, name: "Not Implemented" },
      { code: 502, name: "Bad Gateway" },
      { code: 503, name: "Service Unavailable" },
      { code: 504, name: "Gateway Timeout" },
      { code: 505, name: "HTTP Version Not Supported" },
    ],
  },
];

/* ---------------- robots / sitemap ---------------- */

export interface RobotsRule {
  userAgent: string;
  allow: string[];
  disallow: string[];
}

export function buildRobotsTxt(
  rules: RobotsRule[],
  crawlDelay: number | null,
  sitemap: string,
): string {
  const blocks = rules.map((rule) => {
    const lines = [`User-agent: ${rule.userAgent || "*"}`];
    rule.allow.filter(Boolean).forEach((path) => lines.push(`Allow: ${path}`));
    rule.disallow.filter(Boolean).forEach((path) => lines.push(`Disallow: ${path}`));
    if (crawlDelay !== null && crawlDelay > 0) lines.push(`Crawl-delay: ${crawlDelay}`);
    return lines.join("\n");
  });
  if (sitemap.trim()) blocks.push(`Sitemap: ${sitemap.trim()}`);
  return blocks.join("\n\n") + "\n";
}

export function buildSitemap(
  urls: string[],
  changefreq: string,
  priority: string,
  lastmod: string | null,
): string {
  const items = urls
    .map((url) => {
      const lines = [`  <url>`, `    <loc>${url}</loc>`];
      if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
      if (changefreq) lines.push(`    <changefreq>${changefreq}</changefreq>`);
      if (priority) lines.push(`    <priority>${priority}</priority>`);
      lines.push(`  </url>`);
      return lines.join("\n");
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
