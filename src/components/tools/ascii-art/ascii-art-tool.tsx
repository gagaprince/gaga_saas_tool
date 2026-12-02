"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { renderAscii } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { asciiArtMessages } from "./messages";

const FILLS = ["#", "*", "@", "█", "+"];

export default function AsciiArtTool() {
  const { locale } = useI18n();
  const m = asciiArtMessages[locale];
  const [text, setText] = useState("HELLO");
  const [fill, setFill] = useState("#");

  const art = useMemo(() => renderAscii(text, fill), [text, fill]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <ToolTextarea
          label={formatMessage(m.charCount, { count: Array.from(text).length })}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-24"
        />
        <Field label={m.fillLabel}>
          <select value={fill} onChange={(e) => setFill(e.target.value)} className={`${inputClass} w-32`}>
            {FILLS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </Field>
      </Panel>
      <Panel title={m.resultTitle} actions={<CopyButton text={art} disabled={!art.trim()} />}>
        <pre className="overflow-x-auto rounded-md bg-zinc-950 p-4 font-mono text-sm leading-5 text-emerald-400">{art || "—"}</pre>
        <p className="text-xs text-zinc-400">{m.note}</p>
      </Panel>
    </div>
  );
}
