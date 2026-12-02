import Link from "next/link";
import { type ToolMeta } from "@/config/tools";
import { CATEGORY_THEME } from "@/config/tool-icons";
import { type Locale } from "@/i18n/config";
import { getCategoryMessages, getCommonMessages } from "@/i18n/dictionaries";
import { localizedHref } from "@/i18n/routing";
import { breadcrumbJsonLd, toolJsonLd } from "@/lib/seo";

export function ToolShell({
  tool,
  locale,
  children,
}: {
  tool: ToolMeta;
  locale: Locale;
  children: React.ReactNode;
}) {
  const t = getCommonMessages(locale);
  const theme = CATEGORY_THEME[tool.category];
  const categoryName = getCategoryMessages(locale)[tool.category].name;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <nav
        aria-label={t.shell.breadcrumbAriaLabel}
        className="mb-5 flex items-center gap-1.5 text-sm text-zinc-400"
      >
        <Link
          href={localizedHref("/", locale)}
          className="transition-colors hover:text-brand"
        >
          {t.shell.breadcrumbHome}
        </Link>
        <span>/</span>
        <span className="text-zinc-500 dark:text-zinc-400">{tool.name}</span>
      </nav>

      <header className="mb-7 flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {tool.name}
          </h1>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs ${theme.tile}`}
          >
            {categoryName}
          </span>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {tool.description}
        </p>
      </header>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd(tool, locale)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(tool, locale)),
        }}
      />

      {children}
    </div>
  );
}
