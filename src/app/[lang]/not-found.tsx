"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/locale-provider";

export default function LocalizedNotFound() {
  const { t, locHref } = useI18n();
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        {t.notFound.title}
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {t.notFound.description}
      </p>
      <Link
        href={locHref("/")}
        className="mt-2 text-sm text-brand hover:underline"
      >
        {t.notFound.backHome}
      </Link>
    </div>
  );
}
