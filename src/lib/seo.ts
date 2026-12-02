import type { Metadata } from "next";
import {
  LOCALES,
  LOCALE_HTML_LANG,
  LOCALE_OG,
  type Locale,
} from "@/i18n/config";
import { formatMessage, getCommonMessages } from "@/i18n/dictionaries";
import { getCategoryMessages } from "@/i18n/dictionaries";
import { localizedHref } from "@/i18n/routing";
import {
  getCategory,
  toolHref,
  type ToolCategorySlug,
  type ToolMeta,
} from "@/config/tools";

export const SITE_URL = "https://tools.gagaprince.top";
export const SITE_NAME = "嘎嘎的万能工具箱";
// 百度统计站点 ID：tongji.baidu.com 新增网站后，统计代码 hm.js? 后的 32 位字符串。
// 留空时 BaiduAnalytics 不加载任何脚本；填入后随发布生效，无需改组件。
export const BAIDU_TONGJI_ID = "4992da40add8e8f572d5df9e8eaade32";
export const SITE_ICP = "京ICP备2022025646号-1";
// 兼容只读型抓取资产（llms.txt）的简体中文描述，其他语言走 messages。
export const SITE_DESCRIPTION = getCommonMessages("zh-CN").seo.description;

const APPLICATION_CATEGORY: Record<ToolCategorySlug, string> = {
  text: "UtilitiesApplication",
  image: "MultimediaApplication",
  document: "BusinessApplication",
  dev: "DeveloperApplication",
  calc: "UtilitiesApplication",
  creative: "MultimediaApplication",
};

/** 生成同一路径在全部语言下的 hreflang 交替链接，x-default 指向默认语言 */
function languageAlternates(path: string) {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[LOCALE_HTML_LANG[locale]] = `${SITE_URL}${localizedHref(path, locale)}`;
  }
  languages["x-default"] = `${SITE_URL}${path}`;
  return languages;
}

export function buildSiteMetadata(locale: Locale): Metadata {
  const t = getCommonMessages(locale);
  const homePath = "/";
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} - ${t.seo.titleSuffix}`,
      template: `%s | ${SITE_NAME}`,
    },
    description: t.seo.description,
    keywords: [...t.seo.keywords, SITE_NAME],
    alternates: {
      canonical: localizedHref(homePath, locale),
      languages: languageAlternates(homePath),
    },
    openGraph: {
      title: SITE_NAME,
      description: t.seo.description,
      url: localizedHref(homePath, locale),
      siteName: SITE_NAME,
      locale: LOCALE_OG[locale],
      type: "website",
    },
    twitter: {
      card: "summary",
      title: SITE_NAME,
      description: t.seo.description,
    },
    verification: {
      other: {
        "baidu-site-verification": "codeva-9AeGHxEYG1",
      },
    },
  };
}

/** tool 需先经 localizeToolMeta 本地化，文案与当前语言一致 */
export function buildToolMetadata(tool: ToolMeta, locale: Locale): Metadata {
  const t = getCommonMessages(locale);
  const path = toolHref(tool);
  const title = formatMessage(t.seo.toolTitle, { name: tool.name });
  const categoryName = getCategoryMessages(locale)[tool.category].name;
  const keywords = Array.from(
    new Set([tool.name, categoryName, ...(tool.keywords ?? [])]),
  );
  return {
    title,
    description: tool.description,
    keywords,
    alternates: {
      canonical: localizedHref(path, locale),
      languages: languageAlternates(path),
    },
    openGraph: {
      title,
      description: tool.description,
      url: localizedHref(path, locale),
      siteName: SITE_NAME,
      locale: LOCALE_OG[locale],
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description: tool.description,
    },
  };
}

export function websiteJsonLd(locale: Locale) {
  const t = getCommonMessages(locale);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}${localizedHref("/", locale)}`,
    description: t.seo.description,
    inLanguage: LOCALE_HTML_LANG[locale],
  };
}

export function toolJsonLd(tool: ToolMeta, locale: Locale) {
  const path = toolHref(tool);
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.description,
    url: `${SITE_URL}${localizedHref(path, locale)}`,
    applicationCategory: APPLICATION_CATEGORY[tool.category],
    operatingSystem: "Web",
    inLanguage: LOCALE_HTML_LANG[locale],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "CNY",
    },
  };
}

export function breadcrumbJsonLd(tool: ToolMeta, locale: Locale) {
  const t = getCommonMessages(locale);
  const category = getCategory(tool.category);
  const categoryName = getCategoryMessages(locale)[tool.category].name;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t.seo.breadcrumbHome,
        item: `${SITE_URL}${localizedHref("/", locale)}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryName,
        item: `${SITE_URL}${localizedHref("/", locale)}#${category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: tool.name,
      },
    ],
  };
}
