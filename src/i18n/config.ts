/**
 * 国际化基础配置：支持的语言、默认语言、语言协商与常量映射。
 *
 * 语言判定优先级（见 src/proxy.ts）：
 * 1. NEXT_LOCALE Cookie（用户在语言切换器中手动选择后写入）；
 * 2. 浏览器 Accept-Language 头与支持语言的最佳匹配；
 * 3. 仍无法匹配时回退 DEFAULT_LOCALE。
 */

export const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "zh-CN";

export const LOCALE_COOKIE = "NEXT_LOCALE";

/** 语言切换器中展示的语言原生名称 */
export const LOCALE_LABELS: Record<Locale, string> = {
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  en: "English",
  ja: "日本語",
  ko: "한국어",
};

/** <html lang> 属性取值 */
export const LOCALE_HTML_LANG: Record<Locale, string> = {
  "zh-CN": "zh-CN",
  "zh-TW": "zh-TW",
  en: "en",
  ja: "ja",
  ko: "ko",
};

/** OpenGraph locale 取值 */
export const LOCALE_OG: Record<Locale, string> = {
  "zh-CN": "zh_CN",
  "zh-TW": "zh_TW",
  en: "en_US",
  ja: "ja_JP",
  ko: "ko_KR",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

/**
 * 解析 Accept-Language 头，返回与支持语言最匹配的结果。
 * 不引入第三方依赖，按 q 权重排序后逐个匹配；中文按简繁使用地区细分。
 */
export function matchLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const candidates = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.split(";");
      const qParam = params.find((param) => param.trim().startsWith("q="));
      const quality = qParam ? Number(qParam.trim().slice(2)) : 1;
      return { tag: tag.trim().toLowerCase(), quality: Number.isFinite(quality) ? quality : 0 };
    })
    .filter((item) => item.tag)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of candidates) {
    const locale = matchTag(tag);
    if (locale) return locale;
  }
  return DEFAULT_LOCALE;
}

function matchTag(tag: string): Locale | null {
  const [language, region] = tag.split("-");
  if (language === "zh") {
    if (["tw", "hk", "mo", "hant"].includes(region ?? "")) return "zh-TW";
    return "zh-CN";
  }
  if (language === "en") return "en";
  if (language === "ja") return "ja";
  if (language === "ko") return "ko";
  return null;
}
