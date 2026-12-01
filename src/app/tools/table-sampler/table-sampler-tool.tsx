"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { parseCsv, serializeCsv, shuffleRows, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";

const SAMPLE = `id,姓名,部门
1,张三,研发部
2,李四,市场部
3,王五,研发部
4,赵六,财务部
5,钱七,市场部
6,孙八,研发部`;

export default function TableSamplerTool() {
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
        title="原始表格（CSV）"
        actions={<ActionButton onClick={() => setText(SAMPLE)}>示例</ActionButton>}
      >
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            抽样行数
            <input
              type="number"
              min={1}
              value={count}
              onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <ActionButton onClick={() => setNonce((n) => n + 1)}>换一批</ActionButton>
        </div>
        <ToolTextarea
          label="首行表头，抽样只作用于数据行"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="粘贴 CSV 文本"
          className="min-h-40"
        />
      </Panel>
      {result && (
        <Panel
          title={`抽样结果（从 ${result.total} 行中随机取 ${result.model.rows.length} 行）`}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadText(result.csv, "sample.csv", "text/csv;charset=utf-8")
              }
            >
              下载 CSV
            </ActionButton>
          }
        >
          <TablePreview model={result.model} />
        </Panel>
      )}
    </div>
  );
}
