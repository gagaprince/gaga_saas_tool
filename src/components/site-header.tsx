import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { LanguageSwitcher } from "@/i18n/language-switcher";
import { localizedHref } from "@/i18n/routing";
import { SITE_NAME } from "@/lib/seo";

export function SiteHeader({ locale }: { locale: Locale }) {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={localizedHref("/", locale)}
          className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
        >
          {SITE_NAME}
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
