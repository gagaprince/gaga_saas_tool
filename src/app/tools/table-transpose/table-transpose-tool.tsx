"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { parseCsv, serializeCsv, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";

const SAMPLE = `姓名,语文,数学,英语
张三,88,92,79
李四,75,84,90
王五,93,81,86`;

export default function TableTransposeTool() {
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
        title="原始表格（CSV）"
        actions={<ActionButton onClick={() => setText(SAMPLE)}>示例</ActionButton>}
      >
        <ToolTextarea
          label="首行表头、每行一条记录"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="粘贴 CSV 文本"
          className="min-h-44"
        />
      </Panel>
      {transposed && (
        <Panel
          title="转置结果（原列变为行）"
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadText(transposed.csv, "transposed.csv", "text/csv;charset=utf-8")
              }
            >
              下载 CSV
            </ActionButton>
          }
        >
          <TablePreview model={transposed.model} />
        </Panel>
      )}
    </div>
  );
}
