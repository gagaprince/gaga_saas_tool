"use client";

import { useMemo, useState } from "react";
import { ActionButton, ErrorText, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { jsonToRows, serializeCsv, toTableModel } from "@/lib/table";
import { downloadText } from "@/lib/file";

const SAMPLE = `[
  {"name": "张三", "age": 28, "city": "北京"},
  {"name": "李四", "age": 35, "city": "上海", "tag": ["VIP", "老客"]},
  {"name": "王五", "age": 22, "city": "广州", "meta": {"level": 3}}
]`;

export default function JsonToCsvTool() {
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
        error: err instanceof Error ? err.message : "JSON 解析失败",
        result: null,
      };
    }
  }, [text]);

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="JSON 输入"
        actions={<ActionButton onClick={() => setText(SAMPLE)}>示例</ActionButton>}
      >
        <ToolTextarea
          label="支持对象数组，或 { data: [...] } 结构；嵌套对象会按点路径展平"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='[{"name":"张三","age":28}]'
          className="min-h-48"
        />
      </Panel>
      {error && <ErrorText message={error} />}
      {result && (
        <>
          <Panel title="表格预览">
            <TablePreview model={toTableModel([result.headers, ...result.rows])} />
          </Panel>
          <Panel
            title="CSV 输出"
            actions={
              <ActionButton
                variant="primary"
                onClick={() =>
                  downloadText(result.csv, "converted.csv", "text/csv;charset=utf-8")
                }
              >
                下载 CSV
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
