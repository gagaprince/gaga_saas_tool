"use client";

import { useMemo, useState } from "react";
import {
  ActionButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { keywordDensity } from "@/lib/text";

export default function KeywordDensityTool() {
  const [input, setInput] = useState("");
  const [limit, setLimit] = useState(30);

  const rows = useMemo(
    () => keywordDensity(input, limit),
    [input, limit],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="待分析文本"
        actions={
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            展示前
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
            个词
          </label>
        }
      >
        <ToolTextarea
          label="英文按单词、中文按相邻二字组词统计，仅展示出现 2 次及以上的词"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="粘贴文章或文本，立即统计关键词密度"
          className="min-h-56"
        />
      </Panel>

      {input && (
        <Panel
          title="统计结果"
          actions={
            <ActionButton
              onClick={() =>
                navigator.clipboard.writeText(
                  rows.map((r) => `${r.keyword}\t${r.count}\t${(r.density * 100).toFixed(2)}%`).join("\n"),
                )
              }
              disabled={rows.length === 0}
            >
              复制表格
            </ActionButton>
          }
        >
          {rows.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              暂未统计到出现 2 次及以上的关键词
            </p>
          ) : (
            <div className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400">
                    <th className="px-4 py-2 font-medium">关键词</th>
                    <th className="px-4 py-2 text-right font-medium">出现次数</th>
                    <th className="px-4 py-2 text-right font-medium">密度</th>
                    <th className="px-4 py-2 font-medium">占比条</th>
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
