"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, StatGrid, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { truncateText } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { textTruncatorMessages } from "./messages";

export default function TextTruncatorTool() {
  const { locale } = useI18n();
  const m = textTruncatorMessages[locale];
  const [text, setText] = useState("");
  const [max, setMax] = useState(20);
  const [ellipsis, setEllipsis] = useState("…");

  const effectiveText = text || m.defaultText;
  const output = useMemo(() => truncateText(effectiveText, max, ellipsis), [effectiveText, max, ellipsis]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <ToolTextarea label={formatMessage(m.charCount, { count: Array.from(effectiveText).length })} value={effectiveText} onChange={(e) => setText(e.target.value)} className="min-h-32" />
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.maxLabel}>
            <input type="number" min={1} value={max} onChange={(e) => setMax(Math.max(1, Number(e.target.value) || 1))} className={`${inputClass} w-28`} />
          </Field>
          <Field label={m.ellipsisLabel}>
            <select value={ellipsis} onChange={(e) => setEllipsis(e.target.value)} className={inputClass}>
              {[{ id: "…", name: m.ellipsisDot }, { id: "...", name: m.ellipsisThree }, { id: "", name: m.ellipsisNone }].map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
        </div>
      </Panel>
      <Panel title={m.resultTitle} actions={<CopyButton text={output.result} disabled={!output.result} />}>
        <p className="min-h-16 whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 text-sm leading-6 dark:bg-zinc-950/60">{output.result || "—"}</p>
        <StatGrid
          items={[
            { label: m.statKept, value: Array.from(output.result).length },
            { label: m.statCut, value: output.cut },
            { label: m.statOriginal, value: Array.from(effectiveText).length },
          ]}
        />
      </Panel>
    </div>
  );
}
