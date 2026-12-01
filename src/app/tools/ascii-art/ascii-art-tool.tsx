"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { renderAscii } from "@/lib/creative";

const FILLS = ["#", "*", "@", "█", "+"];

export default function AsciiArtTool() {
  const [text, setText] = useState("HELLO");
  const [fill, setFill] = useState("#");

  const art = useMemo(() => renderAscii(text, fill), [text, fill]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="输入文字（支持 A–Z、0–9 与常用符号，小写自动转大写）">
        <ToolTextarea
          label={`${Array.from(text).length} 个字符`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-24"
        />
        <Field label="填充字符">
          <select value={fill} onChange={(e) => setFill(e.target.value)} className={`${inputClass} w-32`}>
            {FILLS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </Field>
      </Panel>
      <Panel title="字符画（等宽字体显示，可直接复制）" actions={<CopyButton text={art} disabled={!art.trim()} />}>
        <pre className="overflow-x-auto rounded-md bg-zinc-950 p-4 font-mono text-sm leading-5 text-emerald-400">{art || "—"}</pre>
        <p className="text-xs text-zinc-400">内置 5 行点阵字库，生成为纯文本，适合粘贴到 README、评论区或终端欢迎语。</p>
      </Panel>
    </div>
  );
}
