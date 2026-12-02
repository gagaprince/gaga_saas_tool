import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

/**
 * 纯函数路由工具，服务端与客户端均可安全引用（不依赖 opencc 等服务端库）。
 */

/** 给站内路径加上语言前缀，例如 /tools/json → /ja/tools/json */
export function localizedHref(path: string, locale: Locale): string {
  if (!path.startsWith("/")) return path;
  return `/${locale}${path === "/" ? "" : path}`;
}

/** 从路径中解析语言段，非法或缺失时回退默认语言 */
export function localeFromPathname(pathname: string): Locale {
  const [segment] = pathname.split("/").filter(Boolean);
  return isLocale(segment) ? segment : DEFAULT_LOCALE;
}

/** 把当前路径的语言段替换为目标语言，语言切换器使用 */
export function switchLocalePath(pathname: string, nextLocale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0 && isLocale(segments[0])) {
    segments[0] = nextLocale;
  } else {
    segments.unshift(nextLocale);
  }
  return `/${segments.join("/")}`;
}
