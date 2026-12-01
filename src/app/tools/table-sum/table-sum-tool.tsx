"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { columnStats, parseCsv, toTableModel } from "@/lib/table";

const SAMPLE = `月份,销售额,客单价
1月,12800,256.5
2月,15300,268.2
3月,11900,241.8
4月,17600,285.1`;

export default function TableSumTool() {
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
        { label: "非空单元格", value: stats.count },
        { label: "有效数值数", value: stats.numericCount },
        { label: "求和 SUM", value: stats.sum.toLocaleString() },
        { label: "平均值 AVG", value: stats.avg.toFixed(2) },
        { label: "最小值 MIN", value: stats.min },
        { label: "最大值 MAX", value: stats.max },
        { label: "中位数 MEDIAN", value: stats.median },
      ]
    : [];

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="表格数据（CSV）"
        actions={<ActionButton onClick={() => setText(SAMPLE)}>示例</ActionButton>}
      >
        <ToolTextarea
          label="首行表头，非数字单元格会在数值统计中自动忽略"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="粘贴 CSV 文本"
          className="min-h-44"
        />
      </Panel>
      {model && (
        <Panel title="选择需要计算的列">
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
        <Panel title={`「${column}」列统计结果`}>
          {stats.numericCount === 0 ? (
            <p className="text-sm text-zinc-400">该列没有可计算的数值</p>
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
