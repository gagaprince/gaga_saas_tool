import Link from "next/link";
import type { ToolMeta } from "@/config/tools";
import { isToolAvailable, toolHref } from "@/config/tools";

export function ToolTag({ tool }: { tool: ToolMeta }) {
  const available = isToolAvailable(tool);
  const tooltipText = available
    ? tool.description
    : `${tool.description}（即将上线）`;

  const tooltip = (
    <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-56 -translate-x-1/2 translate-y-1 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-center text-xs leading-5 text-zinc-100 opacity-0 shadow-lg transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 dark:bg-zinc-100 dark:text-zinc-900">
      {tooltipText}
      <span className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-zinc-900 dark:bg-zinc-100" />
    </span>
  );

  const name = (
    <span className="inline-flex items-center">
      {!available && (
        <span
          aria-hidden
          className="mr-1.5 inline-block h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600"
        />
      )}
      {tool.name}
      <span className="sr-only">：{tooltipText}</span>
    </span>
  );

  if (!available) {
    return (
      <span className="group relative inline-flex">
        {tooltip}
        <span
          aria-disabled
          className="cursor-not-allowed rounded-md px-2.5 py-1.5 text-sm text-zinc-400 dark:text-zinc-600"
        >
          {name}
        </span>
      </span>
    );
  }

  return (
    <span className="group relative inline-flex">
      {tooltip}
      <Link
        href={toolHref(tool)}
        className="rounded-md px-2.5 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:text-zinc-300 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
      >
        {name}
      </Link>
    </span>
  );
}
