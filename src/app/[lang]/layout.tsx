import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BaiduAnalytics } from "@/components/baidu-analytics";
import { LOCALES, LOCALE_HTML_LANG, isLocale, type Locale } from "@/i18n/config";
import { getCommonMessages } from "@/i18n/dictionaries";
import { LocaleProvider } from "@/i18n/locale-provider";
import { buildSiteMetadata, websiteJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildSiteMetadata(lang);
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) {
    notFound();
  }
  const locale = lang as Locale;

  return (
    <html
      lang={LOCALE_HTML_LANG[locale]}
      className="h-full scroll-smooth antialiased"
    >
      <body className="flex min-h-full flex-col">
        <LocaleProvider locale={locale} messages={getCommonMessages(locale)}>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(websiteJsonLd(locale)),
            }}
          />
          <SiteHeader locale={locale} />
          <main className="flex-1">{children}</main>
          <SiteFooter locale={locale} />
          <BaiduAnalytics />
        </LocaleProvider>
      </body>
    </html>
  );
}
