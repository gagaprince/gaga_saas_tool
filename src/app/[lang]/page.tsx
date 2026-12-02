import { notFound } from "next/navigation";
import { ToolNav } from "@/components/tool-nav";
import { CATEGORIES, TOOLS } from "@/config/tools";
import { isLocale, type Locale } from "@/i18n/config";
import { formatMessage, getCommonMessages } from "@/i18n/dictionaries";
import {
  localizeCategories,
  localizeToolList,
} from "@/i18n/localize";
import { SITE_NAME } from "@/lib/seo";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;
  const t = getCommonMessages(locale);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="mb-10 flex flex-col gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
          {SITE_NAME}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-zinc-500 dark:text-zinc-400 sm:text-base">
          {formatMessage(t.home.heroDescription, { count: TOOLS.length })}
        </p>
      </section>

      <ToolNav
        categories={localizeCategories(CATEGORIES, locale)}
        tools={localizeToolList(TOOLS, locale)}
      />
    </div>
  );
}
