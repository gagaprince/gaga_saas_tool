"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, StatGrid, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { truncateText } from "@/lib/creative";

const ELLIPSES = [
  { id: "…", name: "省略号 …" },
  { id: "...", name: "三点 ..." },
  { id: "", name: "不加" },
];

export default function TextTruncatorTool() {
  const [text, setText] = useState("这是一段需要控制长度的文案，超长部分会被自动截断并补上省略号。");
  const [max, setMax] = useState(20);
  const [ellipsis, setEllipsis] = useState("…");

  const output = useMemo(() => truncateText(text, max, ellipsis), [text, max, ellipsis]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="原始文案">
        <ToolTextarea label={`共 ${Array.from(text).length} 个字符`} value={text} onChange={(e) => setText(e.target.value)} className="min-h-32" />
        <div className="flex flex-wrap items-end gap-4">
          <Field label="最大字符数">
            <input type="number" min={1} value={max} onChange={(e) => setMax(Math.max(1, Number(e.target.value) || 1))} className={`${inputClass} w-28`} />
          </Field>
          <Field label="结尾符号">
            <select value={ellipsis} onChange={(e) => setEllipsis(e.target.value)} className={inputClass}>
              {ELLIPSES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
        </div>
      </Panel>
      <Panel title="截断结果" actions={<CopyButton text={output.result} disabled={!output.result} />}>
        <p className="min-h-16 whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 text-sm leading-6 dark:bg-zinc-950/60">{output.result || "—"}</p>
        <StatGrid
          items={[
            { label: "保留字符", value: Array.from(output.result).length },
            { label: "截掉字符", value: output.cut },
            { label: "原始字符", value: Array.from(text).length },
          ]}
        />
      </Panel>
    </div>
  );
}
