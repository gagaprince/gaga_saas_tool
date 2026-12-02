"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { parseCsv, serializeCsv, shuffleRows, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { tableSamplerMessages } from "./messages";

export default function TableSamplerTool() {
  const { t, locale } = useI18n();
  const m = tableSamplerMessages[locale];
  const [text, setText] = useState("");
  const [count, setCount] = useState(3);
  const [nonce, setNonce] = useState(0);

  const result = useMemo(() => {
    if (!text.trim()) return null;
    const model = toTableModel(parseCsv(text));
    const target = Math.min(count, model.rows.length);
    const sampled = shuffleRows(model.rows).slice(0, target);
    return {
      model: toTableModel([model.headers, ...sampled]),
      csv: serializeCsv([model.headers, ...sampled]),
      total: model.rows.length,
    };
    // nonce 用于「换一批」重新抽样
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, count, nonce]);

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.inputTitle}
        actions={<ActionButton onClick={() => setText(m.sample)}>{t.ui.sample}</ActionButton>}
      >
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.sampleCount}
            <input
              type="number"
              min={1}
              value={count}
              onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <ActionButton onClick={() => setNonce((n) => n + 1)}>{m.reshuffle}</ActionButton>
        </div>
        <ToolTextarea
          label={m.inputLabel}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={m.pasteCsv}
          className="min-h-40"
        />
      </Panel>
      {result && (
        <Panel
          title={formatMessage(m.resultTitle, {
            total: result.total,
            count: result.model.rows.length,
          })}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadText(result.csv, "sample.csv", "text/csv;charset=utf-8")
              }
            >
              {m.downloadCsv}
            </ActionButton>
          }
        >
          <TablePreview model={result.model} />
        </Panel>
      )}
    </div>
  );
}
