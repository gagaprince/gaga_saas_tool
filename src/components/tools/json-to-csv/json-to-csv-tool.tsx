"use client";

import { useMemo, useState } from "react";
import { ActionButton, ErrorText, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { jsonToRows, serializeCsv, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { jsonToCsvMessages } from "./messages";

export default function JsonToCsvTool() {
  const { t, locale } = useI18n();
  const m = jsonToCsvMessages[locale];
  const [text, setText] = useState("");

  const { result, error } = useMemo(() => {
    if (!text.trim()) return { result: null, error: "" };
    try {
      const parsed = JSON.parse(text) as unknown;
      const { headers, rows } = jsonToRows(parsed);
      return {
        error: "",
        result: {
        headers,
        rows,
        csv: serializeCsv([headers, ...rows]),
        },
      };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : m.errorParse,
        result: null,
      };
    }
  }, [text]);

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
          placeholder={m.placeholder}
          className="min-h-48"
        />
      </Panel>
      {error && <ErrorText message={error} />}
      {result && (
        <>
          <Panel title={m.previewTitle}>
            <TablePreview model={toTableModel([result.headers, ...result.rows])} />
          </Panel>
          <Panel
            title={m.outputTitle}
            actions={
              <ActionButton
                variant="primary"
                onClick={() =>
                  downloadText(result.csv, "converted.csv", "text/csv;charset=utf-8")
                }
              >
                {m.downloadCsv}
              </ActionButton>
            }
          >
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
              {result.csv}
            </pre>
          </Panel>
        </>
      )}
    </div>
  );
}
