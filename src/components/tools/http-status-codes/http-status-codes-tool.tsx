"use client";

import { useMemo, useState } from "react";
import { Panel } from "@/components/ui/tool-ui";
import { HTTP_STATUS_GROUPS } from "@/lib/dev";
import { useI18n } from "@/i18n/locale-provider";
import { httpStatusCodesMessages } from "./messages";

const GROUP_COLOR: Record<string, string> = {
  info: "bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  redirect: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  clientError: "bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300",
  serverError: "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400",
};

export default function HttpStatusCodesTool() {
  const { locale } = useI18n();
  const m = httpStatusCodesMessages[locale];
  const [keyword, setKeyword] = useState("");

  const groups = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return HTTP_STATUS_GROUPS.map((group) => ({
      ...group,
      category: m.category[group.categoryId],
      statuses: group.statuses
        .map((item) => ({ ...item, description: m.description[item.code] ?? "" }))
        .filter(
          (item) =>
            !query ||
            String(item.code).includes(query) ||
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query),
        ),
    })).filter((group) => group.statuses.length > 0);
  }, [keyword, m]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.queryTitle}>
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={m.queryPlaceholder}
          className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </Panel>
      {groups.map((group) => (
        <Panel key={group.categoryId} title={group.category}>
          <div className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm">
              <tbody>
                {group.statuses.map((item) => (
                  <tr key={item.code} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
                    <td className="px-4 py-2.5">
                      <span className={`inline-block min-w-14 rounded-md px-2 py-1 text-center font-mono font-semibold ${GROUP_COLOR[group.categoryId]}`}>
                        {item.code}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-zinc-800 dark:text-zinc-200">{item.name}</td>
                    <td className="px-4 py-2.5 text-zinc-500 dark:text-zinc-400">{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ))}
      {groups.length === 0 && (
        <p className="py-8 text-center text-sm text-zinc-400">{m.noMatch}</p>
      )}
    </div>
  );
}
