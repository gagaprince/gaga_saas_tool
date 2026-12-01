"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { parseCsv, serializeCsv, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";

type Operator = "contains" | "equals" | "notEmpty" | "gt" | "lt";

const OPERATORS: { value: Operator; label: string }[] = [
  { value: "contains", label: "包含" },
  { value: "equals", label: "等于" },
  { value: "notEmpty", label: "非空" },
  { value: "gt", label: "数值 ≥" },
  { value: "lt", label: "数值 ≤" },
];

const SAMPLE = `姓名,部门,年龄
张三,研发部,28
李四,市场部,35
王五,研发部,22
赵六,研发部,28
张三,研发部,28`;

function matchCell(cell: string, operator: Operator, keyword: string): boolean {
  switch (operator) {
    case "contains":
      return cell.includes(keyword);
    case "equals":
      return cell.trim() === keyword.trim();
    case "notEmpty":
      return cell.trim() !== "";
    case "gt":
      return Number(cell) >= Number(keyword);
    case "lt":
      return Number(cell) <= Number(keyword);
  }
}

export default function TableFilterDedupeTool() {
  const [text, setText] = useState("");
  const [column, setColumn] = useState("");
  const [operator, setOperator] = useState<Operator>("contains");
  const [keyword, setKeyword] = useState("");
  const [dedupe, setDedupe] = useState(false);

  const source = useMemo(
    () => (text.trim() ? toTableModel(parseCsv(text)) : null),
    [text],
  );

  const result = useMemo(() => {
    if (!source) return null;
    const colIndex = source.headers.indexOf(column);
    let rows = source.rows;
    if (colIndex >= 0 && (operator === "notEmpty" || keyword.trim() !== "")) {
      rows = rows.filter((row) =>
        matchCell(row[colIndex] ?? "", operator, keyword),
      );
    }
    let removed = 0;
    if (dedupe && colIndex >= 0) {
      const seen = new Set<string>();
      rows = rows.filter((row) => {
        const key = row[colIndex] ?? "";
        if (seen.has(key)) {
          removed += 1;
          return false;
        }
        seen.add(key);
        return true;
      });
    }
    return {
      model: toTableModel([source.headers, ...rows]),
      csv: serializeCsv([source.headers, ...rows]),
      removed,
    };
  }, [source, column, operator, keyword, dedupe]);

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="原始表格（CSV）"
        actions={<ActionButton onClick={() => setText(SAMPLE)}>示例</ActionButton>}
      >
        <ToolTextarea
          label="首行表头"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="粘贴 CSV 文本"
          className="min-h-40"
        />
      </Panel>
      {source && result && (
        <>
          <Panel title="筛选与去重条件">
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                作用列
                <select
                  value={column}
                  onChange={(e) => setColumn(e.target.value)}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {source.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                条件
                <select
                  value={operator}
                  onChange={(e) => setOperator(e.target.value as Operator)}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {OPERATORS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              {operator !== "notEmpty" && (
                <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                  关键词 / 数值
                  <input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="w-40 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </label>
              )}
              <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={dedupe}
                  onChange={(e) => setDedupe(e.target.checked)}
                  className="h-4 w-4 accent-brand"
                />
                按该列去重
              </label>
            </div>
          </Panel>
          <Panel
            title={`处理结果（保留 ${result.model.rows.length} 行${
              dedupe ? `，去重删除 ${result.removed} 行` : ""
}）`}
            actions={
              <ActionButton
                variant="primary"
                onClick={() =>
                  downloadText(result.csv, "filtered.csv", "text/csv;charset=utf-8")
                }
              >
                下载 CSV
              </ActionButton>
            }
          >
            <TablePreview model={result.model} />
          </Panel>
        </>
      )}
    </div>
  );
}
