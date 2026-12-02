"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { parseCsv, serializeCsv, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { tableTransposeMessages } from "./messages";

export default function TableTransposeTool() {
  const { t, locale } = useI18n();
  const m = tableTransposeMessages[locale];
  const [text, setText] = useState("");

  const transposed = useMemo(() => {
    if (!text.trim()) return null;
    const matrix = parseCsv(text);
    const columns = Math.max(...matrix.map((row) => row.length));
    const next: string[][] = Array.from({ length: columns }, (_, col) =>
      matrix.map((row) => row[col] ?? ""),
    );
    return {
      model: toTableModel(next),
      csv: serializeCsv(next),
    };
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
          placeholder={m.pasteCsv}
          className="min-h-44"
        />
      </Panel>
      {transposed && (
        <Panel
          title={m.resultTitle}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadText(transposed.csv, "transposed.csv", "text/csv;charset=utf-8")
              }
            >
              {m.downloadCsv}
            </ActionButton>
          }
        >
          <TablePreview model={transposed.model} />
        </Panel>
      )}
    </div>
  );
}
