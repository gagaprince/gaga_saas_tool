"use client";

import type { TableModel } from "@/lib/table";

export function TablePreview({
  model,
  maxHeight = "28rem",
  maxRows = 200,
}: {
  model: TableModel;
  maxHeight?: string;
  maxRows?: number;
}) {
  const visibleRows = model.rows.slice(0, maxRows);
  return (
    <div className="flex flex-col gap-2">
      <div
        className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800"
        style={{ maxHeight }}
      >
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-zinc-100 dark:bg-zinc-800">
              <th className="whitespace-nowrap border-b border-zinc-200 px-3 py-2 text-left text-xs font-medium text-zinc-400 dark:border-zinc-700">
                #
              </th>
              {model.headers.map((header, index) => (
                <th
                  key={index}
                  className="whitespace-nowrap border-b border-l border-zinc-200 px-3 py-2 text-left font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
                >
                  {header || `列 ${index + 1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="odd:bg-white even:bg-zinc-50 dark:odd:bg-zinc-900 dark:even:bg-zinc-950/40"
              >
                <td className="whitespace-nowrap px-3 py-1.5 text-xs tabular-nums text-zinc-400">
                  {rowIndex + 1}
                </td>
                {model.headers.map((_, colIndex) => (
                  <td
                    key={colIndex}
                    className="max-w-72 break-all border-l border-zinc-100 px-3 py-1.5 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"
                  >
                    {row[colIndex] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-zinc-400">
        共 {model.rows.length} 行 × {model.headers.length} 列
        {model.rows.length > maxRows ? `，仅预览前 ${maxRows} 行` : ""}
      </p>
      {model.raggedRows.length > 0 && (
        <p className="text-xs text-amber-600 dark:text-amber-400">
          检测到 {model.raggedRows.length} 行列数不齐（已按最大列数补空），首处位于第{" "}
          {model.raggedRows[0]} 行
        </p>
      )}
    </div>
  );
}

export function DelimiterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
