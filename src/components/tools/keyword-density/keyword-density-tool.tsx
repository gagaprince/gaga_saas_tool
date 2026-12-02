"use client";

import { useMemo, useState } from "react";
import {
  ActionButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { keywordDensity } from "@/lib/text";
import { useI18n } from "@/i18n/locale-provider";
import { keywordDensityMessages } from "./messages";

export default function KeywordDensityTool() {
  const { locale } = useI18n();
  const m = keywordDensityMessages[locale];
  const [input, setInput] = useState("");
  const [limit, setLimit] = useState(30);

  const rows = useMemo(
    () => keywordDensity(input, limit),
    [input, limit],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.inputTitle}
        actions={
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.showTop}
            <input
              type="number"
              min={5}
              max={100}
              value={limit}
              onChange={(e) =>
                setLimit(Math.min(100, Math.max(5, Number(e.target.value) || 5)))
              }
              className="w-20 rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
            {m.wordsUnit}
          </label>
        }
      >
        <ToolTextarea
          label={m.inputLabel}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={m.placeholder}
          className="min-h-56"
        />
      </Panel>

      {input && (
        <Panel
          title={m.resultTitle}
          actions={
            <ActionButton
              onClick={() =>
                navigator.clipboard.writeText(
                  rows.map((r) => `${r.keyword}\t${r.count}\t${(r.density * 100).toFixed(2)}%`).join("\n"),
                )
              }
              disabled={rows.length === 0}
            >
              {m.copyTable}
            </ActionButton>
          }
        >
          {rows.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              {m.empty}
            </p>
          ) : (
            <div className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400">
                    <th className="px-4 py-2 font-medium">{m.colKeyword}</th>
                    <th className="px-4 py-2 text-right font-medium">{m.colCount}</th>
                    <th className="px-4 py-2 text-right font-medium">{m.colDensity}</th>
                    <th className="px-4 py-2 font-medium">{m.colBar}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.keyword}
                      className="border-t border-zinc-100 dark:border-zinc-800"
                    >
                      <td className="px-4 py-2 font-mono text-zinc-800 dark:text-zinc-200">
                        {row.keyword}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {row.count}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {(row.density * 100).toFixed(2)}%
                      </td>
                      <td className="px-4 py-2">
                        <div className="h-2 w-32 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-brand"
                            style={{
                              width: `${Math.min(100, row.density * 100 * 5)}%`,
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
