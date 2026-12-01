"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Field, Panel, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import { layoutMultilingual, type MultilingualMode } from "@/lib/creative";

const MODES: { id: MultilingualMode; name: string }[] = [
  { id: "interleave", name: "逐行对照（译文缩进）" },
  { id: "inline", name: "同行左右对照" },
  { id: "markdown", name: "Markdown 表格" },
];

export default function MultilingualLayoutTool() {
  const [left, setLeft] = useState("今天天气很好。\n我想去公园散步。\n你要一起吗？");
  const [right, setRight] = useState("It's a nice day today.\nI want to take a walk in the park.\nWould you like to come along?");
  const [mode, setMode] = useState<MultilingualMode>("interleave");

  const output = useMemo(() => layoutMultilingual(left, right, mode), [left, right, mode]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="对照模式">
        <Field label="排版方式">
          <select value={mode} onChange={(e) => setMode(e.target.value as MultilingualMode)} className={`${inputClass} w-56`}>
            {MODES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </Field>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="语言 A（每行一句）">
          <ToolTextarea label="" value={left} onChange={(e) => setLeft(e.target.value)} className="min-h-64" />
        </Panel>
        <Panel title="语言 B（每行一句）">
          <ToolTextarea label="" value={right} onChange={(e) => setRight(e.target.value)} className="min-h-64" />
        </Panel>
      </div>
      <Panel
        title="排版结果"
        actions={
          <div className="flex gap-2">
            <CopyButton text={output} disabled={!output} />
            <ActionButton onClick={() => downloadText(output, "multilingual.txt")} disabled={!output}>下载 TXT</ActionButton>
          </div>
        }
      >
        <pre className="min-h-40 whitespace-pre-wrap break-words rounded-md bg-zinc-50 p-3 font-sans text-sm leading-7 dark:bg-zinc-950/60">{output || "—"}</pre>
        <p className="text-xs text-zinc-400">按行号自动配对，行数不一致时缺少的一侧留空。</p>
      </Panel>
    </div>
  );
}
