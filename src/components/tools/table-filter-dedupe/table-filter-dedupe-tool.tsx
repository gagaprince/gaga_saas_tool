"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { parseCsv, serializeCsv, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { tableFilterDedupeMessages } from "./messages";

type Operator = "contains" | "equals" | "notEmpty" | "gt" | "lt";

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
  const { t, locale } = useI18n();
  const m = tableFilterDedupeMessages[locale];
  const operators: { value: Operator; label: string }[] = [
    { value: "contains", label: m.opContains },
    { value: "equals", label: m.opEquals },
    { value: "notEmpty", label: m.opNotEmpty },
    { value: "gt", label: m.opGte },
    { value: "lt", label: m.opLte },
  ];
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
        title={m.inputTitle}
        actions={<ActionButton onClick={() => setText(m.sample)}>{t.ui.sample}</ActionButton>}
      >
        <ToolTextarea
          label={m.headerLabel}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={m.pasteCsv}
          className="min-h-40"
        />
      </Panel>
      {source && result && (
        <>
          <Panel title={m.conditionTitle}>
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                {m.targetColumn}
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
                {m.condition}
                <select
                  value={operator}
                  onChange={(e) => setOperator(e.target.value as Operator)}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {operators.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              {operator !== "notEmpty" && (
                <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                  {m.keyword}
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
                {m.dedupeOption}
              </label>
            </div>
          </Panel>
          <Panel
            title={formatMessage(m.resultTitle, {
              kept: result.model.rows.length,
              removed: dedupe
                ? formatMessage(m.removedPart, { count: result.removed })
                : "",
            })}
            actions={
              <ActionButton
                variant="primary"
                onClick={() =>
                  downloadText(result.csv, "filtered.csv", "text/csv;charset=utf-8")
                }
              >
              {m.downloadCsv}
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
