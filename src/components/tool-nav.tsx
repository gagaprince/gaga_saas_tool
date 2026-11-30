"use client";

import { useMemo, useState } from "react";
import type { ToolCategory, ToolMeta } from "@/config/tools";
import { ToolTag } from "@/components/tool-tag";

interface ToolNavProps {
  categories: ToolCategory[];
  tools: ToolMeta[];
}

export function ToolNav({ categories, tools }: ToolNavProps) {
  const [query, setQuery] = useState("");

  const filteredTools = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return tools;
    return tools.filter((tool) => {
      const haystack = [
        tool.name,
        tool.description,
        tool.slug,
        ...(tool.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }, [tools, query]);

  const groupedTools = useMemo(
    () =>
      categories
        .map((category) => ({
          category,
          items: filteredTools.filter(
            (tool) => tool.category === category.slug,
          ),
        }))
        .filter((group) => group.items.length > 0),
    [categories, filteredTools],
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5">
        <div className="relative">
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="9" cy="9" r="6" />
            <path d="m14 14 3.5 3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索工具，如 JSON、PDF、二维码…"
            aria-label="搜索工具"
            className="w-full rounded-full border border-zinc-200 bg-white py-2.5 pl-11 pr-4 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-blue-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-blue-500"
          />
        </div>

        {groupedTools.length > 0 && (
          <nav
            aria-label="工具分类锚点"
            className="sticky top-0 z-30 -mx-4 flex flex-wrap gap-x-6 gap-y-2 border-b border-zinc-100 bg-white/90 px-4 py-3 text-sm backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/90 sm:mx-0 sm:px-0"
          >
            {groupedTools.map(({ category, items }) => (
              <a
                key={category.slug}
                href={`#${category.slug}`}
                className="text-zinc-500 transition-colors hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400"
              >
                {category.name}
                <span className="ml-1 text-xs text-zinc-400">{items.length}</span>
              </a>
            ))}
          </nav>
        )}
      </div>

      {groupedTools.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 py-16 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          没有找到与「{query}」匹配的工具，换个关键词试试。
        </div>
      ) : (
        <div>
          {groupedTools.map(({ category, items }, index) => (
            <section
              key={category.slug}
              id={category.slug}
              className="scroll-mt-20 border-t border-zinc-100 py-8 first:border-t-0 first:pt-0 dark:border-zinc-800/70"
            >
              <header className="mb-4 flex items-baseline gap-3">
                <span className="font-mono text-xs text-zinc-300 dark:text-zinc-600">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {category.name}
                </h2>
                <span className="text-xs text-zinc-400">{items.length} 个</span>
                <p className="ml-auto hidden text-xs text-zinc-400 sm:block">
                  {category.description}
                </p>
              </header>
              <div className="flex flex-wrap gap-x-1 gap-y-1">
                {items.map((tool) => (
                  <ToolTag key={tool.slug} tool={tool} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
