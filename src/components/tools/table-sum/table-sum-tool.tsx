"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { columnStats, parseCsv, toTableModel } from "@/lib/table";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { tableSumMessages } from "./messages";

export default function TableSumTool() {
  const { t, locale } = useI18n();
  const m = tableSumMessages[locale];
  const [text, setText] = useState("");
  const [column, setColumn] = useState("");

  const model = useMemo(
    () => (text.trim() ? toTableModel(parseCsv(text)) : null),
    [text],
  );

  const stats = useMemo(() => {
    if (!model) return null;
    const index = model.headers.indexOf(column);
    if (index < 0) return null;
    return columnStats(model.rows.map((row) => row[index] ?? ""));
  }, [model, column]);

  const items = stats
    ? [
        { label: m.nonEmpty, value: stats.count },
        { label: m.numericCount, value: stats.numericCount },
        { label: m.sum, value: stats.sum.toLocaleString() },
        { label: m.avg, value: stats.avg.toFixed(2) },
        { label: m.min, value: stats.min },
        { label: m.max, value: stats.max },
        { label: m.median, value: stats.median },
      ]
    : [];

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.inputTitle}
        actions={<ActionButton onClick={() => setText(m.sample)}>{t.ui.sample}</ActionButton>}
      >
        <ToolTextarea
          label={m.inputLabel}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={m.pasteCsv}
          className="min-h-44"
        />
      </Panel>
      {model && (
        <Panel title={m.chooseColumn}>
          <div className="flex flex-wrap gap-2">
            {model.headers.map((header) => (
              <button
                key={header}
                type="button"
                onClick={() => setColumn(header)}
                className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${
                  column === header
                    ? "bg-brand text-white"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {header}
              </button>
            ))}
          </div>
        </Panel>
      )}
      {stats && (
        <Panel title={formatMessage(m.resultTitle, { column })}>
          {stats.numericCount === 0 ? (
            <p className="text-sm text-zinc-400">{m.noNumber}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40"
                >
                  <span className="text-xs text-zinc-400">{item.label}</span>
                  <span className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
