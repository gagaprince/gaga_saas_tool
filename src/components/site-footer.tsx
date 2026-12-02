import type { Locale } from "@/i18n/config";
import { getCommonMessages } from "@/i18n/dictionaries";
import { SITE_ICP, SITE_NAME } from "@/lib/seo";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getCommonMessages(locale);
  return (
    <footer className="mt-16 border-t border-zinc-200 py-8 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 sm:px-6">
        <p>
          {SITE_NAME}：{t.footer.tagline}
        </p>
        <a
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit transition-colors hover:text-brand"
        >
          {SITE_ICP}
        </a>
      </div>
    </footer>
  );
}
