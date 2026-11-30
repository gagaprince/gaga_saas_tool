import Link from "next/link";
import type { ToolMeta } from "@/config/tools";
import { isToolAvailable, toolHref } from "@/config/tools";

const cardBaseClass =
  "group flex h-full flex-col gap-1.5 rounded-xl border p-4 text-left transition-colors " +
  "border-zinc-200 bg-white hover:border-zinc-400 hover:bg-zinc-50 " +
  "dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/60";

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const available = isToolAvailable(tool);

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
          {tool.name}
        </h3>
        {!available && (
          <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            即将上线
          </span>
        )}
      </div>
      <p className="line-clamp-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
        {tool.description}
      </p>
    </>
  );

  if (!available) {
    return (
      <div className={`${cardBaseClass} cursor-not-allowed opacity-70`} aria-disabled>
        {content}
      </div>
    );
  }

  return (
    <Link href={toolHref(tool)} className={cardBaseClass}>
      {content}
    </Link>
  );
}
