"use client";

import { useMemo, useState } from "react";
import type { ToolCategory, ToolCategorySlug, ToolMeta } from "@/config/tools";
import { ToolCard } from "@/components/tool-card";

type FilterValue = "all" | ToolCategorySlug;

interface ToolNavProps {
  categories: ToolCategory[];
  tools: ToolMeta[];
}

export function ToolNav({ categories, tools }: ToolNavProps) {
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

  const groupedTools = useMemo(() => {
    return categories
      .map((category) => ({
        category,
        items: filteredTools.filter((tool) => tool.category === category.slug),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, filteredTools]);

  const countByCategory = useMemo(() => {
    const map = new Map<ToolCategorySlug, number>();
    for (const tool of tools) {
      map.set(tool.category, (map.get(tool.category) ?? 0) + 1);
    }
    return map;
  }, [tools]);

  const chipBaseClass =
    "rounded-full border px-3.5 py-1.5 text-sm transition-colors whitespace-nowrap";
  const chipActiveClass =
    "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900";
  const chipIdleClass =
    "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索工具，如 JSON、PDF、二维码…"
          aria-label="搜索工具"
          className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`${chipBaseClass} ${activeCategory === "all" ? chipActiveClass : chipIdleClass}`}
          >
            全部（{tools.length}）
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => setActiveCategory(category.slug)}
              className={`${chipBaseClass} ${activeCategory === category.slug ? chipActiveClass : chipIdleClass}`}
            >
              {category.name}（{countByCategory.get(category.slug) ?? 0}）
            </button>
          ))}
        </div>
      </div>

      {groupedTools.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 py-16 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          没有找到与「{query}」匹配的工具，换个关键词试试。
        </div>
      ) : (
        groupedTools.map(({ category, items }) => (
          <section key={category.slug} className="flex flex-col gap-4">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {category.name}
                <span className="ml-2 text-sm font-normal text-zinc-400">
                  {items.length} 个
                </span>
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {category.description}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
