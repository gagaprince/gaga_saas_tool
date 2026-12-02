"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Field, Panel, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import { layoutMultilingual, type MultilingualMode } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { multilingualLayoutMessages } from "./messages";

export default function MultilingualLayoutTool() {
  const { locale } = useI18n();
  const m = multilingualLayoutMessages[locale];
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [mode, setMode] = useState<MultilingualMode>("interleave");

  const effectiveLeft = left || m.defaultLeft;
  const effectiveRight = right || m.defaultRight;
  const output = useMemo(
    () => layoutMultilingual(effectiveLeft, effectiveRight, mode, { left: m.headerLeft, right: m.headerRight }),
    [effectiveLeft, effectiveRight, mode, m],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.modeTitle}>
        <Field label={m.modeLabel}>
          <select value={mode} onChange={(e) => setMode(e.target.value as MultilingualMode)} className={`${inputClass} w-56`}>
            {([{ id: "interleave" }, { id: "inline" }, { id: "markdown" }] as { id: MultilingualMode }[]).map((item) => <option key={item.id} value={item.id}>{m.modeName[item.id]}</option>)}
          </select>
        </Field>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={m.leftTitle}>
          <ToolTextarea label="" value={effectiveLeft} onChange={(e) => setLeft(e.target.value)} className="min-h-64" />
        </Panel>
        <Panel title={m.rightTitle}>
          <ToolTextarea label="" value={effectiveRight} onChange={(e) => setRight(e.target.value)} className="min-h-64" />
        </Panel>
      </div>
      <Panel
        title={m.resultTitle}
        actions={
          <div className="flex gap-2">
            <CopyButton text={output} disabled={!output} />
            <ActionButton onClick={() => downloadText(output, "multilingual.txt")} disabled={!output}>{m.downloadTxt}</ActionButton>
          </div>
        }
      >
        <pre className="min-h-40 whitespace-pre-wrap break-words rounded-md bg-zinc-50 p-3 font-sans text-sm leading-7 dark:bg-zinc-950/60">{output || "—"}</pre>
        <p className="text-xs text-zinc-400">{m.note}</p>
      </Panel>
    </div>
  );
}
