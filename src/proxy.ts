import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALES,
  isLocale,
  matchLocale,
} from "@/i18n/config";

/**
 * 语言路由代理（Next 16 proxy 约定，原 middleware）：
 * - 已带语言前缀的路径直接放行；
 * - 无前缀路径按「Cookie 手动选择 → 浏览器 Accept-Language → 默认语言」
 *   判定语言后 307 跳转到 /<locale><pathname>。
 * 静态资源与带扩展名的文件（robots.txt、sitemap.xml、favicon.ico 等）不匹配。
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const hasLocalePrefix = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocalePrefix) return;

  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale)
    ? cookieLocale
    : matchLocale(request.headers.get("accept-language")) ?? DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
