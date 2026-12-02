import Link from "next/link";
import { ToolIcon } from "@/components/tool-icon";
import {
  CATEGORY_THEME,
  getToolIconName,
} from "@/config/tool-icons";
import { isToolAvailable, toolHref, type ToolMeta } from "@/config/tools";
import { getCategoryMessages, formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const { t, locale, locHref } = useI18n();
  const available = isToolAvailable(tool);
  const categoryName = getCategoryMessages(locale)[tool.category].name;
  const theme = CATEGORY_THEME[tool.category];
  const href = locHref(toolHref(tool));

  const body = (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <span
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full ${theme.tile}`}
        >
          <ToolIcon name={getToolIconName(tool)} className="h-6 w-6" />
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full dark:via-white/15" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-bold leading-snug text-zinc-900 dark:text-zinc-100">
            {tool.name}
          </h3>
          <span
            className={`mt-1.5 inline-flex w-fit rounded-full px-2 py-0.5 text-xs ${theme.tile}`}
          >
            {categoryName}
          </span>
          <p
            className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-zinc-500 dark:text-zinc-400"
            title={tool.description}
          >
            {tool.description}
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-zinc-400 dark:text-zinc-500">
          {href}
        </span>
        {available ? (
          <span className="group/btn relative ml-3 shrink-0 pb-0.5 text-sm text-brand">
            {t.card.enter}
            <span className="absolute inset-x-1/2 bottom-0 border-b-2 border-transparent transition-all duration-200 group-hover/btn:inset-x-0 group-hover/btn:border-brand" />
          </span>
        ) : (
          <span
            title={tool.blockedReason}
            className="ml-3 shrink-0 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
          >
            {tool.blockedReason ? t.card.blocked : t.card.comingSoon}
          </span>
        )}
      </div>
    </div>
  );

  const cardClass =
    "group block h-full rounded-lg border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_3px_8px_rgba(0,0,0,0.12)] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-brand/50";

  if (!available) {
    return (
      <article
        aria-label={formatMessage(t.card.comingSoonAria, { name: tool.name })}
        className={`${cardClass} cursor-not-allowed opacity-60 hover:translate-y-0 hover:border-zinc-200 hover:shadow-none dark:hover:border-zinc-800`}
      >
        {body}
      </article>
    );
  }

  return (
    <Link href={href} className={cardClass}>
      {body}
    </Link>
  );
}
