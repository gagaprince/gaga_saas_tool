/**
 * 服务端内容本地化：工具与分类文案的多语言解析。
 *
 * 本模块依赖 opencc-js（仅服务端使用），客户端组件请勿引用，
 * 客户端需要的路径工具放在 ./routing，公共文案通过 LocaleProvider 注入。
 */
import OpenCC from "opencc-js";
import type { Locale } from "./config";
import { toolMessagesEn } from "./messages/tools/en";
import { toolMessagesJa } from "./messages/tools/ja";
import { toolMessagesKo } from "./messages/tools/ko";
import { getCategoryMessages } from "./dictionaries";
import type {
  ToolCategory,
  ToolCategorySlug,
  ToolMeta,
} from "@/config/tools";

const toolMessagesByLocale: Partial<
  Record<Locale, Record<string, { name: string; description: string }>>
> = {
  en: toolMessagesEn,
  ja: toolMessagesJa,
  ko: toolMessagesKo,
};

let simplifiedToTraditional: ((text: string) => string) | null = null;
const traditionalCache = new Map<string, string>();

function toTraditional(text: string): string {
  const cached = traditionalCache.get(text);
  if (cached !== undefined) return cached;
  if (!simplifiedToTraditional) {
    simplifiedToTraditional = OpenCC.Converter({ from: "cn", to: "tw" });
  }
  const converted = simplifiedToTraditional(text);
  traditionalCache.set(text, converted);
  return converted;
}

/** 解析单个工具在指定语言下的名称与说明，缺翻译时回退简体中文原文 */
export function localizeToolContent(
  slug: string,
  fallback: { name: string; description: string },
  locale: Locale,
): { name: string; description: string } {
  if (locale === "zh-CN") return fallback;
  if (locale === "zh-TW") {
    return {
      name: toTraditional(fallback.name),
      description: toTraditional(fallback.description),
    };
  }
  const translated = toolMessagesByLocale[locale]?.[slug];
  return translated ?? fallback;
}

/** 返回语言本地化后的工具元数据，slug、category、status 等结构字段保持不变 */
export function localizeToolMeta(tool: ToolMeta, locale: Locale): ToolMeta {
  const content = localizeToolContent(tool.slug, tool, locale);
  return { ...tool, ...content };
}

export function localizeToolList(tools: ToolMeta[], locale: Locale): ToolMeta[] {
  return tools.map((tool) => localizeToolMeta(tool, locale));
}

export function localizeCategory(
  category: ToolCategory,
  locale: Locale,
): ToolCategory {
  const messages = getCategoryMessages(locale)[category.slug];
  return { ...category, ...messages };
}

export function localizeCategories(
  categories: ToolCategory[],
  locale: Locale,
): ToolCategory[] {
  const messages = getCategoryMessages(locale);
  return categories.map((category) => ({
    ...category,
    ...(messages[category.slug as ToolCategorySlug] ?? {}),
  }));
}
