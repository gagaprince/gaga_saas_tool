/**
 * 创意、营销、创作者工具的纯函数与静态数据，全部在浏览器本地运行。
 */
import { hslToRgb, rgbToHex, type HslColor } from "./dev";

const cryptoRandom = (max: number): number => {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % max;
};

export function shuffle<T>(items: T[]): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = cryptoRandom(i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/* ---------------- 话题标签 ---------------- */

export type HashtagPlatform = "xiaohongshu" | "douyin" | "weibo" | "twitter";

export const HASHTAG_PLATFORMS: { id: HashtagPlatform; name: string }[] = [
  { id: "xiaohongshu", name: "小红书" },
  { id: "douyin", name: "抖音" },
  { id: "weibo", name: "微博" },
  { id: "twitter", name: "X / Twitter" },
];

function toCamel(text: string): string {
  return text
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .map((word, index) =>
      index === 0 ? word.toLowerCase() : word[0].toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join("");
}

export function buildHashtags(raw: string, platform: HashtagPlatform): { tags: string[]; line: string } {
  const keywords = raw
    .split(/[,，\n;；、\t]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const keyword of keywords) {
    const variant =
      platform === "twitter"
        ? toCamel(keyword).replace(/[^\w一-龥]/g, "")
        : keyword.replace(/\s+/g, "");
    if (!variant || seen.has(variant)) continue;
    seen.add(variant);
    tags.push(`#${variant}`);
  }
  const separator = platform === "twitter" ? " " : " ";
  return { tags, line: tags.join(separator) };
}

/* ---------------- 爆款标题 ---------------- */

export type TitleStyle = "number" | "question" | "pain" | "suspense" | "guide" | "emotion";

export const TITLE_STYLES: { id: TitleStyle; name: string }[] = [
  { id: "number", name: "数字盘点" },
  { id: "question", name: "灵魂提问" },
  { id: "pain", name: "痛点共鸣" },
  { id: "suspense", name: "悬念反差" },
  { id: "guide", name: "干货教程" },
  { id: "emotion", name: "情绪治愈" },
];

const TITLE_TEMPLATES: Record<TitleStyle, string[]> = {
  number: [
    "关于{topic}，这 {n} 个常识越早知道越好",
    "{n} 个{topic}实用技巧，第 {m} 个90% 的人不知道",
    "收藏！{topic}必看的 {n} 条建议",
    "我整理了 {n} 个{topic}神器，个个能打",
  ],
  question: [
    "为什么你做{topic}总是没效果？真相扎心了",
    "{topic}到底怎么选？一篇讲明白",
    "还在为{topic}发愁？看完这篇就够了",
    "你真的懂{topic}吗？先来回答这 3 个问题",
  ],
  pain: [
    "踩过 {n} 个坑后，我终于搞懂了{topic}",
    "别再这样做{topic}了，真的很吃亏",
    "{topic}踩坑实录：这些教训都是花钱买的",
    "做{topic}最容易忽略的细节，你中了几个？",
  ],
  suspense: [
    "本来只是试试{topic}，结果出乎意料",
    "普通人靠{topic}翻身，我只做对了一件事",
    "关于{topic}，知道真相的我坐不住了",
    "同样是做{topic}，差距为什么这么大？",
  ],
  guide: [
    "零基础{topic}入门指南，建议收藏",
    "{topic}从入门到精通，看这一篇就够了",
    "手把手教你做{topic}，新手也能一次成功",
    "{topic}完整流程拆解，每一步都讲清楚",
  ],
  emotion: [
    "认真对待{topic}的人，运气都不会太差",
    "愿你在{topic}这件事上，少走一点弯路",
    "{topic}带来的小确幸，值得被更多人看见",
    "生活再忙，也别忘了留点时间给{topic}",
  ],
};

export function generateTitles(topic: string, style: TitleStyle, count: number): string[] {
  const subject = topic.trim() || "这件事";
  const templates = TITLE_TEMPLATES[style];
  const picked = shuffle(templates).slice(0, Math.min(count, templates.length));
  return picked.map((template) =>
    template
      .replaceAll("{topic}", subject)
      .replaceAll("{n}", String(3 + cryptoRandom(8)))
      .replaceAll("{m}", String(1 + cryptoRandom(3))),
  );
}

/* ---------------- 文案截断 ---------------- */

export function truncateText(text: string, max: number, ellipsis: string): { result: string; cut: number } {
  const chars = Array.from(text);
  if (chars.length <= max) return { result: text, cut: 0 };
  const keep = ellipsis ? Math.max(0, max - Array.from(ellipsis).length) : max;
  return { result: chars.slice(0, keep).join("") + ellipsis, cut: chars.length - keep };
}

/* ---------------- 渐变与配色 ---------------- */

export type GradientType = "linear" | "radial";

export function buildGradientCss(type: GradientType, angle: number, colors: string[]): string {
  const stops = colors.filter(Boolean).join(", ");
  return type === "linear"
    ? `linear-gradient(${angle}deg, ${stops})`
    : `radial-gradient(circle at 50% 50%, ${stops})`;
}

export type HarmonyMode = "complementary" | "analogous" | "triadic" | "tetradic" | "monochrome";

export const HARMONY_MODES: { id: HarmonyMode; name: string }[] = [
  { id: "complementary", name: "互补色" },
  { id: "analogous", name: "邻近色" },
  { id: "triadic", name: "三角色" },
  { id: "tetradic", name: "四角色" },
  { id: "monochrome", name: "同色系" },
];

const HARMONY_OFFSETS: Record<HarmonyMode, number[]> = {
  complementary: [0, 180],
  analogous: [0, 30, -30, 60, -60],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180, 270],
  monochrome: [0, 0, 0, 0, 0],
};

export function hexToHsl(hex: string): HslColor | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = match[1];
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const l = ((max + min) / 2) * 100;
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === r / 255) h = ((g - b) / 255 / delta + (g < b ? 6 : 0)) * 60;
    else if (max === g / 255) h = ((b - r) / 255 / delta + 2) * 60;
    else h = ((r - g) / 255 / delta + 4) * 60;
  }
  const s = delta === 0 ? 0 : (delta / (1 - Math.abs(2 * (l / 100) - 1))) * 100;
  return { h: Math.round(h), s: Math.round(s), l: Math.round(l) };
}

export function generatePalette(baseHex: string, mode: HarmonyMode, count: number): string[] {
  const base = hexToHsl(baseHex);
  if (!base) return [];
  const offsets = HARMONY_OFFSETS[mode];
  const total = Math.max(2, Math.min(count, 7));
  const colors: string[] = [];
  for (let i = 0; i < total; i += 1) {
    if (mode === "monochrome") {
      const lightness = Math.max(15, Math.min(90, 30 + i * (60 / Math.max(1, total - 1))));
      colors.push(rgbToHex(hslToRgb({ h: base.h, s: base.s, l: Math.round(lightness) })));
    } else {
      const offset = offsets[i % offsets.length];
      const h = (base.h + offset + 360) % 360;
      colors.push(rgbToHex(hslToRgb({ h, s: base.s, l: base.l })));
    }
  }
  return colors;
}

export function randomHex(): string {
  const h = cryptoRandom(360);
  const s = 55 + cryptoRandom(30);
  const l = 45 + cryptoRandom(25);
  return rgbToHex(hslToRgb({ h, s, l }));
}

/* ---------------- 字符画 ---------------- */

const ASCII_FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#####", "#...#", "#...#"],
  B: ["####.", "#...#", "####.", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", ".####"],
  D: ["###..", "#..#.", "#...#", "#..#.", "###.."],
  E: ["#####", "#....", "####.", "#....", "#####"],
  F: ["#####", "#....", "####.", "#....", "#...."],
  G: [".####", "#....", "#.###", "#...#", ".###."],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "###..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "####.", "#....", "#...."],
  Q: [".###.", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "####.", "#..#.", "#...#"],
  S: [".####", "#....", ".###.", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  Y: ["#...#", ".#.#.", "..#..", "..#..", "..#.."],
  Z: ["#####", "...#.", "..#..", ".#...", "#####"],
  "0": [".###.", "#...#", "#.#.#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "#####"],
  "2": [".###.", "#...#", "..##.", ".#...", "#####"],
  "3": ["####.", "...#.", ".###.", "...#.", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#####", "...#."],
  "5": ["#####", "#....", "####.", "....#", "####."],
  "6": [".###.", "#....", "####.", "#...#", ".###."],
  "7": ["#####", "...#.", "..#..", ".#...", ".#..."],
  "8": [".###.", "#...#", ".###.", "#...#", ".###."],
  "9": [".###.", "#...#", ".####", "...#.", ".###."],
  "!": ["..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "..##.", "..#..", ".#..."],
  ".": [".....", ".....", ".....", "..##.", "..##."],
  ",": [".....", ".....", "..##.", "...#.", ".#..."],
  "-": [".....", ".....", "#####", ".....", "....."],
  "_": [".....", ".....", ".....", ".....", "#####"],
  "+": [".....", "..#..", "#####", "..#..", "....."],
  "=": [".....", "#####", ".....", "#####", "....."],
  ":": [".....", ".##..", ".....", ".##..", "....."],
  "/": ["...#.", "..#..", ".#...", "#....", "#...#"],
  "#": [".#.#.", "#####", ".#.#.", "#####", ".#.#."],
  "@": [".###.", "#...#", "#.##.", "#....", ".###."],
  "(": ["..#..", ".#...", ".#...", ".#...", "..#.."],
  ")": ["..#..", "...#.", "...#.", "...#.", "..#.."],
  "%": ["##..#", "...#.", "..#..", ".#...", "#..##"],
  "&": [".##..", "#..#.", ".#...", "#..#.", ".##.#"],
  " ": [".....", ".....", ".....", ".....", "....."],
};

export function renderAscii(text: string, fill = "#", blank = " "): string {
  const chars = Array.from(text.toUpperCase());
  const rows = ["", "", "", "", ""];
  chars.forEach((char) => {
    const glyph = ASCII_FONT[char] ?? ASCII_FONT["?"];
    glyph.forEach((line, index) => {
      rows[index] += line.replaceAll("#", fill).replaceAll(".", blank) + blank;
    });
  });
  return rows.join("\n");
}

/* ---------------- 文案排版 ---------------- */

export interface TextFormatOptions {
  trimEachLine: boolean;
  collapseBlankLines: boolean;
  blankAfterLine: boolean;
  indent: boolean;
  decorateTitle: boolean;
}

export function formatSocialText(raw: string, options: TextFormatOptions): string {
  let lines = raw.split(/\r?\n/);
  if (options.trimEachLine) lines = lines.map((line) => line.trim());
  if (options.collapseBlankLines) {
    lines = lines.filter((line, index) => line !== "" || lines[index - 1] !== "");
  }
  if (options.decorateTitle && lines[0]) {
    lines[0] = `✨ ${lines[0]} ✨`;
  }
  if (options.indent) {
    lines = lines.map((line) => (line ? `　　${line}` : line));
  }
  if (options.blankAfterLine) {
    lines = lines.flatMap((line) => (line ? [line, ""] : [line]));
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/* ---------------- 划线价 ---------------- */

export function strikethroughText(text: string): string {
  return Array.from(text)
    .map((char) => (char === " " ? char : `${char}\u0336`))
    .join("");
}

export interface PromoLabels {
  original: string;
  deal: string;
}

export function buildPromoPrice(original: string, current: string, labels: PromoLabels): string {
  if (!original && !current) return "";
  const parts: string[] = [];
  if (original) parts.push(`${labels.original} ${strikethroughText(original)}`);
  if (current) parts.push(`🔥 ${labels.deal} ${current}`);
  return parts.join("　");
}

/* ---------------- 多语对照 ---------------- */

export type MultilingualMode = "interleave" | "markdown" | "inline";

export interface MultilingualHeaders {
  left: string;
  right: string;
}

export function layoutMultilingual(
  left: string,
  right: string,
  mode: MultilingualMode,
  headers: MultilingualHeaders = { left: "原文", right: "译文" },
): string {
  const aLines = left.split(/\r?\n/).map((line) => line.trim());
  const bLines = right.split(/\r?\n/).map((line) => line.trim());
  const length = Math.max(aLines.length, bLines.length);
  const rows = Array.from({ length }, (_, i) => [aLines[i] ?? "", bLines[i] ?? ""]);
  if (mode === "interleave") {
    return rows
      .flatMap(([a, b]) => [a && `${a}`, b && `　${b}`, ""])
      .filter((line) => line !== "")
      .join("\n");
  }
  if (mode === "inline") {
    return rows.map(([a, b]) => `${a}　｜　${b}`).join("\n");
  }
  return [
    `| ${headers.left} | ${headers.right} |`,
    "| --- | --- |",
    ...rows.map(([a, b]) => `| ${a.replaceAll("|", "\\|")} | ${b.replaceAll("|", "\\|")} |`),
  ].join("\n");
}

/* ---------------- SRT 字幕 ---------------- */

export interface SrtEntry {
  index: number;
  start: number;
  end: number;
  text: string;
}

const SRT_TIME = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/;

export function parseSrtTime(value: string): number | null {
  const match = SRT_TIME.exec(value);
  if (!match) return null;
  const [, h, m, s, ms] = match;
  return Number(h) * 3600000 + Number(m) * 60000 + Number(s) * 1000 + Number(ms);
}

export function formatSrtTime(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const milli = clamped % 1000;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)},${String(milli).padStart(3, "0")}`;
}

export function parseSrt(raw: string): SrtEntry[] {
  const blocks = raw.replace(/\r/g, "").split(/\n{2,}/).filter((block) => block.trim());
  const entries: SrtEntry[] = [];
  blocks.forEach((block) => {
    const lines = block.split("\n").filter(Boolean);
    const timeLineIndex = lines.findIndex((line) => line.includes("-->"));
    if (timeLineIndex === -1) return;
    const [startRaw, endRaw] = lines[timeLineIndex].split("-->").map((part) => part.trim());
    const start = parseSrtTime(startRaw);
    const end = parseSrtTime(endRaw);
    if (start === null || end === null) return;
    entries.push({
      index: entries.length + 1,
      start,
      end,
      text: lines.slice(timeLineIndex + 1).join("\n"),
    });
  });
  return entries;
}

export function shiftSrt(entries: SrtEntry[], offsetMs: number): SrtEntry[] {
  return entries.map((entry) => ({
    ...entry,
    start: Math.max(0, entry.start + offsetMs),
    end: Math.max(0, entry.end + offsetMs),
  }));
}

export function serializeSrt(entries: SrtEntry[]): string {
  return entries
    .map(
      (entry, i) =>
        `${i + 1}\n${formatSrtTime(entry.start)} --> ${formatSrtTime(entry.end)}\n${entry.text}`,
    )
    .join("\n\n") + "\n";
}
