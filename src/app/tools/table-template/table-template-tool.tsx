"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { parseCsv, serializeCsv, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";

export default function TableTemplateTool() {
  const [headerText, setHeaderText] = useState("姓名,年龄,部门,入职日期");
  const [blankRows, setBlankRows] = useState(5);
  const [withBom, setWithBom] = useState(true);

  const result = useMemo(() => {
    if (!headerText.trim()) return null;
    const headers = parseCsv(headerText)[0] ?? [];
    const rows = Array.from({ length: Math.max(0, blankRows) }, () =>
      headers.map(() => ""),
    );
    const body = serializeCsv([headers, ...rows]);
    return {
      headers,
      model: toTableModel([headers, ...rows]),
      csv: withBom ? "\uFEFF" + body : body,
    };
  }, [headerText, blankRows, withBom]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="模板定义">
        <ToolTextarea
          label="表头字段（一行，用逗号分隔）"
          value={headerText}
          onChange={(e) => setHeaderText(e.target.value)}
          className="min-h-24"
        />
        <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-300">
          <label className="flex items-center gap-2">
            空白数据行数
            <input
              type="number"
              min={0}
              max={1000}
              value={blankRows}
              onChange={(e) =>
                setBlankRows(Math.min(1000, Math.max(0, Number(e.target.value) || 0)))
              }
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={withBom}
              onChange={(e) => setWithBom(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            写入 UTF-8 BOM（Excel 直接打开中文不乱码）
          </label>
        </div>
      </Panel>
      {result && (
        <Panel
          title={`预览（${result.headers.length} 个字段）`}
          actions={
            <div className="flex gap-2">
              <CopyButton text={result.csv} />
              <ActionButton
                variant="primary"
                onClick={() =>
                  downloadText(result.csv, "template.csv", "text/csv;charset=utf-8")
                }
              >
                下载模板 CSV
              </ActionButton>
            </div>
          }
        >
          <TablePreview model={result.model} />
        </Panel>
      )}
    </div>
  );
}
