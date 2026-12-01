"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, ErrorText, Field, Panel, StatGrid, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import { formatSrtTime, parseSrt, serializeSrt, shiftSrt } from "@/lib/creative";

const SAMPLE = `1
00:00:01,000 --> 00:00:03,500
第一句字幕

2
00:00:04,000 --> 00:00:06,200
第二句字幕`;

export default function SrtAdjusterTool() {
  const [raw, setRaw] = useState(SAMPLE);
  const [offset, setOffset] = useState("1.5");

  const entries = useMemo(() => parseSrt(raw), [raw]);
  const offsetMs = Math.round((Number(offset) || 0) * 1000);
  const shifted = useMemo(() => shiftSrt(entries, offsetMs), [entries, offsetMs]);
  const output = useMemo(() => (shifted.length ? serializeSrt(shifted) : ""), [shifted]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="时间轴调整">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="整体偏移（秒，正数延后、负数提前）">
            <input type="number" step="0.1" value={offset} onChange={(e) => setOffset(e.target.value)} className={`${inputClass} w-44`} />
          </Field>
          <ActionButton onClick={() => setOffset("0")}>重置为 0</ActionButton>
        </div>
        {raw.trim() && entries.length === 0 && <ErrorText message="未解析出有效 SRT 字幕，请检查时间轴格式（HH:MM:SS,mmm --> HH:MM:SS,mmm）" />}
      </Panel>
      {entries.length > 0 && (
        <Panel title="解析结果">
          <StatGrid
            items={[
              { label: "字幕条数", value: entries.length },
              { label: "首条时间", value: formatSrtTime(shifted[0].start) },
              { label: "末条结束", value: formatSrtTime(shifted[shifted.length - 1].end) },
              { label: "偏移量", value: `${offsetMs} ms` },
            ]}
          />
        </Panel>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="原始 SRT（粘贴或直接编辑）">
          <ToolTextarea label="" value={raw} onChange={(e) => setRaw(e.target.value)} className="min-h-80 font-mono text-xs" />
        </Panel>
        <Panel
          title="调整后 SRT"
          actions={
            <div className="flex gap-2">
              <CopyButton text={output} disabled={!output} />
              <ActionButton onClick={() => downloadText(output, "adjusted.srt")} disabled={!output}>下载 SRT</ActionButton>
            </div>
          }
        >
          <pre className="min-h-80 overflow-auto whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-xs leading-6 dark:bg-zinc-950/60">{output || "—"}</pre>
        </Panel>
      </div>
    </div>
  );
}
