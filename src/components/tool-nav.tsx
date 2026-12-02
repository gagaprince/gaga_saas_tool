"use client";

import { useMemo, useState } from "react";
import { ToolCard } from "@/components/tool-card";
import type { ToolCategory, ToolCategorySlug, ToolMeta } from "@/config/tools";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";

type FilterValue = "all" | ToolCategorySlug;

interface ToolNavProps {
  categories: ToolCategory[];
  tools: ToolMeta[];
}

export function ToolNav({ categories, tools }: ToolNavProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FilterValue>("all");

  const filteredTools = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchCategory =
        activeCategory === "all" || tool.category === activeCategory;
      if (!matchCategory) return false;
      if (!keyword) return true;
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
  }, [tools, query, activeCategory]);

  const countByCategory = useMemo(() => {
    const map = new Map<ToolCategorySlug, number>();
    for (const tool of tools) {
      map.set(tool.category, (map.get(tool.category) ?? 0) + 1);
    }
    return map;
  }, [tools]);

  return (
    <div className="flex flex-col gap-6">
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
          placeholder={t.nav.searchPlaceholder}
          aria-label={t.nav.searchAriaLabel}
          className="h-11 w-full rounded-md border border-transparent bg-zinc-100 pl-11 pr-4 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-brand/40 focus:bg-white dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
        />
      </div>

      <div className="relative">
        <ul
          role="tablist"
          aria-label={t.nav.tabsAriaLabel}
          className="flex gap-1 overflow-x-auto pb-1 text-[15px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {[
            { slug: "all" as FilterValue, name: t.nav.allCategories },
            ...categories.map((category) => ({
              slug: category.slug as FilterValue,
              name: category.name,
            })),
          ].map((tab) => {
            const active = activeCategory === tab.slug;
            const count =
              tab.slug === "all"
                ? tools.length
                : countByCategory.get(tab.slug) ?? 0;
            return (
              <li key={tab.slug} className="shrink-0">
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.slug)}
                  className={`flex flex-col items-center px-2.5 py-1.5 transition-colors ${
                    active
                      ? "text-brand"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  <span>
                    {tab.name}
                    <span className="ml-1 text-xs text-zinc-400">{count}</span>
                  </span>
                  <span
                    className={`mt-1 h-1 w-full rounded-full bg-brand transition-opacity ${
                      active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {filteredTools.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 py-16 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          {formatMessage(t.nav.noResults, { query })}
        </div>
      ) : (
        <>
          <p className="text-xs text-zinc-400">
            {formatMessage(t.nav.resultCount, { count: filteredTools.length })}
          </p>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
