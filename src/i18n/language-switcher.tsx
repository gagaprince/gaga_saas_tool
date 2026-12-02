"use client";

import { useRouter } from "next/navigation";
import {
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_LABELS,
  isLocale,
} from "./config";
import { switchLocalePath } from "./routing";
import { useI18n } from "./locale-provider";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function LanguageSwitcher() {
  const { locale, t } = useI18n();
  const router = useRouter();

  const handleChange = (nextLocale: string) => {
    if (!isLocale(nextLocale)) return;
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
    router.push(switchLocalePath(window.location.pathname, nextLocale));
  };

  return (
    <label className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
      <span className="sr-only">{t.languageSwitcher.label}</span>
      <select
        aria-label={t.languageSwitcher.label}
        value={locale}
        onChange={(event) => handleChange(event.target.value)}
        className="h-8 cursor-pointer rounded-md border border-zinc-200 bg-white pl-2 pr-1 text-sm text-zinc-700 outline-none transition-colors hover:border-brand/50 focus:border-brand/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
      >
        {LOCALES.map((option) => (
          <option key={option} value={option}>
            {LOCALE_LABELS[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
