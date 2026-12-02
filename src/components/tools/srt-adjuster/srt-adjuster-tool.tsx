"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, ErrorText, Field, Panel, StatGrid, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import { formatSrtTime, parseSrt, serializeSrt, shiftSrt } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { srtAdjusterMessages } from "./messages";

export default function SrtAdjusterTool() {
  const { locale } = useI18n();
  const m = srtAdjusterMessages[locale];
  const [raw, setRaw] = useState("");
  const [offset, setOffset] = useState("1.5");

  const effectiveRaw = raw || m.sample;
  const entries = useMemo(() => parseSrt(effectiveRaw), [effectiveRaw]);
  const offsetMs = Math.round((Number(offset) || 0) * 1000);
  const shifted = useMemo(() => shiftSrt(entries, offsetMs), [entries, offsetMs]);
  const output = useMemo(() => (shifted.length ? serializeSrt(shifted) : ""), [shifted]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.adjustTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.offsetLabel}>
            <input type="number" step="0.1" value={offset} onChange={(e) => setOffset(e.target.value)} className={`${inputClass} w-44`} />
          </Field>
          <ActionButton onClick={() => setOffset("0")}>{m.reset}</ActionButton>
        </div>
        {effectiveRaw.trim() && entries.length === 0 && <ErrorText message={m.parseError} />}
      </Panel>
      {entries.length > 0 && (
        <Panel title={m.parseTitle}>
          <StatGrid
            items={[
              { label: m.statCount, value: entries.length },
              { label: m.statFirst, value: formatSrtTime(shifted[0].start) },
              { label: m.statLast, value: formatSrtTime(shifted[shifted.length - 1].end) },
              { label: m.statOffset, value: `${offsetMs} ms` },
            ]}
          />
        </Panel>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={m.inputTitle}>
          <ToolTextarea label="" value={effectiveRaw} onChange={(e) => setRaw(e.target.value)} className="min-h-80 font-mono text-xs" />
        </Panel>
        <Panel
          title={m.outputTitle}
          actions={
            <div className="flex gap-2">
              <CopyButton text={output} disabled={!output} />
              <ActionButton onClick={() => downloadText(output, "adjusted.srt")} disabled={!output}>{m.downloadSrt}</ActionButton>
            </div>
          }
        >
          <pre className="min-h-80 overflow-auto whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-xs leading-6 dark:bg-zinc-950/60">{output || "—"}</pre>
        </Panel>
      </div>
    </div>
  );
}
