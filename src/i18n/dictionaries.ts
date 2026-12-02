import type { Locale } from "./config";
import { commonZhCN, type CommonMessages } from "./messages/zh-CN/common";
import { commonZhTW } from "./messages/zh-TW/common";
import { commonEn } from "./messages/en/common";
import { commonJa } from "./messages/ja/common";
import { commonKo } from "./messages/ko/common";
import { categoriesZhCN, type CategoryMessages } from "./messages/zh-CN/categories";
import { categoriesZhTW } from "./messages/zh-TW/categories";
import { categoriesEn } from "./messages/en/categories";
import { categoriesJa } from "./messages/ja/categories";
import { categoriesKo } from "./messages/ko/categories";

const commonByLocale: Record<Locale, CommonMessages> = {
  "zh-CN": commonZhCN,
  "zh-TW": commonZhTW,
  en: commonEn,
  ja: commonJa,
  ko: commonKo,
};

const categoriesByLocale: Record<Locale, CategoryMessages> = {
  "zh-CN": categoriesZhCN,
  "zh-TW": categoriesZhTW,
  en: categoriesEn,
  ja: categoriesJa,
  ko: categoriesKo,
};

export function getCommonMessages(locale: Locale): CommonMessages {
  return commonByLocale[locale];
}

export function getCategoryMessages(locale: Locale): CategoryMessages {
  return categoriesByLocale[locale];
}

/** 替换文案中的 {key} 占位符，例如 format(t.nav.resultCount, { count: 3 }) */
export function formatMessage(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match,
  );
}

/** 把 CSV 分隔符（, ; Tab |）翻译为当前语言的标签，未知字符原样返回 */
export function delimiterLabel(
  t: CommonMessages,
  value: string,
): string {
  switch (value) {
    case ",":
      return t.ui.delimComma;
    case ";":
      return t.ui.delimSemicolon;
    case "\t":
      return t.ui.delimTab;
    case "|":
      return t.ui.delimPipe;
    default:
      return value;
  }
}
