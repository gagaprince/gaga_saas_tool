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

export function formatInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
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

export function relativeTime(target: Date, now: Date): string {
  const diff = Math.round((target.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diff);
  const units: [number, string][] = [
    [31536000, "年"],
    [2592000, "月"],
    [86400, "天"],
    [3600, "小时"],
    [60, "分钟"],
  ];
  for (const [seconds, label] of units) {
    if (abs >= seconds) {
      const value = Math.floor(abs / seconds);
      return diff >= 0 ? `${value} ${label}后` : `${value} ${label}前`;
    }
  }
  return diff >= 0 ? `${abs} 秒后` : `${abs} 秒前`;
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
  const labels = ["很弱", "较弱", "一般", "较强", "很强", "极强"];
  return { score, label: labels[score] };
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
      signaturePreview: parts[2] ? `${parts[2].slice(0, 16)}…` : "（无签名段）",
    };
  } catch {
    throw new Error("JWT 内容无法解码，请检查 token 是否完整");
  }
}

/* ---------------- HTTP 状态码 ---------------- */

export interface HttpStatus {
  code: number;
  name: string;
  description: string;
}

export const HTTP_STATUS_GROUPS: { category: string; statuses: HttpStatus[] }[] = [
  {
    category: "1xx 信息响应",
    statuses: [
      { code: 100, name: "Continue", description: "继续，客户端应继续发送请求" },
      { code: 101, name: "Switching Protocols", description: "切换协议，服务器同意升级协议" },
      { code: 102, name: "Processing", description: "处理中，服务器已接收但尚未完成" },
    ],
  },
  {
    category: "2xx 成功响应",
    statuses: [
      { code: 200, name: "OK", description: "请求成功" },
      { code: 201, name: "Created", description: "已创建，请求成功并建立了新资源" },
      { code: 202, name: "Accepted", description: "已接受，请求已排队但未处理完成" },
      { code: 204, name: "No Content", description: "无内容，成功但响应不含消息体" },
      { code: 206, name: "Partial Content", description: "部分内容，断点续传或范围请求" },
    ],
  },
  {
    category: "3xx 重定向",
    statuses: [
      { code: 301, name: "Moved Permanently", description: "永久重定向，资源已永久迁移" },
      { code: 302, name: "Found", description: "临时重定向" },
      { code: 303, name: "See Other", description: "查看其它地址，通常用于 POST 后跳转" },
      { code: 304, name: "Not Modified", description: "未修改，可直接使用缓存" },
      { code: 307, name: "Temporary Redirect", description: "临时重定向，保持请求方法不变" },
      { code: 308, name: "Permanent Redirect", description: "永久重定向，保持请求方法不变" },
    ],
  },
  {
    category: "4xx 客户端错误",
    statuses: [
      { code: 400, name: "Bad Request", description: "请求语法错误，服务器无法理解" },
      { code: 401, name: "Unauthorized", description: "未认证，需要身份验证" },
      { code: 403, name: "Forbidden", description: "禁止访问，服务器拒绝执行" },
      { code: 404, name: "Not Found", description: "资源不存在" },
      { code: 405, name: "Method Not Allowed", description: "请求方法不被允许" },
      { code: 408, name: "Request Timeout", description: "请求超时" },
      { code: 409, name: "Conflict", description: "冲突，资源状态与请求矛盾" },
      { code: 413, name: "Payload Too Large", description: "请求体过大" },
      { code: 415, name: "Unsupported Media Type", description: "不支持的媒体类型" },
      { code: 422, name: "Unprocessable Entity", description: "语义错误，校验失败" },
      { code: 429, name: "Too Many Requests", description: "请求过于频繁，触发限流" },
    ],
  },
  {
    category: "5xx 服务端错误",
    statuses: [
      { code: 500, name: "Internal Server Error", description: "服务器内部错误" },
      { code: 501, name: "Not Implemented", description: "不支持该请求功能" },
      { code: 502, name: "Bad Gateway", description: "网关错误，上游返回无效响应" },
      { code: 503, name: "Service Unavailable", description: "服务暂不可用，过载或维护中" },
      { code: 504, name: "Gateway Timeout", description: "网关超时" },
      { code: 505, name: "HTTP Version Not Supported", description: "不支持的 HTTP 版本" },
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
