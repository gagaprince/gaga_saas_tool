import type { MetadataRoute } from "next";
import { TOOLS, isToolAvailable, toolHref } from "@/config/tools";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_HTML_LANG,
} from "@/i18n/config";
import { localizedHref } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";

// 由工具注册表自动生成，只收录已上线工具，新增工具无需手工维护。
// 每个页面输出五语言 hreflang 交替链接，x-default 指向默认语言。
function languageAlternates(path: string) {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[LOCALE_HTML_LANG[locale]] =
      `${SITE_URL}${localizedHref(path, locale)}`;
  }
  languages["x-default"] = `${SITE_URL}${localizedHref(path, DEFAULT_LOCALE)}`;
  return languages;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const toolEntries: MetadataRoute.Sitemap = TOOLS.filter(isToolAvailable).map(
    (tool) => {
      const path = toolHref(tool);
      return {
        url: `${SITE_URL}${localizedHref(path, DEFAULT_LOCALE)}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages: languageAlternates(path) },
      };
    },
  );

  return [
    {
      url: `${SITE_URL}${localizedHref("/", DEFAULT_LOCALE)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: languageAlternates("/") },
    },
    ...toolEntries,
  ];
}
