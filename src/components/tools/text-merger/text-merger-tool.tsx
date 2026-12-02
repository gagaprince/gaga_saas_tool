"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { textMergerMessages } from "./messages";

const SEPARATOR_PRESETS = [",", "，", "、", "|", ";", " "];

export default function TextMergerTool() {
  const { t, locale } = useI18n();
  const m = textMergerMessages[locale];
  const [input, setInput] = useState("");
  const [separator, setSeparator] = useState(",");
  const [dedupe, setDedupe] = useState(false);
  const [dropEmpty, setDropEmpty] = useState(true);

  const { output, lineCount } = useMemo(() => {
    let lines = input.split(/\r?\n/).map((line) => line.trim());
    const originalCount = lines.length;
    if (dropEmpty) lines = lines.filter(Boolean);
    if (dedupe) lines = [...new Set(lines)];
    return { output: lines.join(separator), lineCount: originalCount };
  }, [input, separator, dedupe, dropEmpty]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.optionsTitle}>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.separatorLabel}
            <input
              value={separator}
              onChange={(e) => setSeparator(e.target.value)}
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <div className="flex gap-1.5">
            {SEPARATOR_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSeparator(preset)}
                className="h-8 min-w-8 rounded-md border border-zinc-200 px-2 text-sm hover:border-brand/50 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900"
              >
                {preset === " " ? m.spacePreset : preset}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={dropEmpty}
              onChange={(e) => setDropEmpty(e.target.checked)}
                className="h-4 w-4 accent-brand"
            />
            {m.dropEmpty}
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={dedupe}
              onChange={(e) => setDedupe(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            {m.dedupe}
          </label>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={formatMessage(m.inputTitle, { count: lineCount })}>
          <ToolTextarea
            label={m.itemPerLine}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={m.sample}
          />
        </Panel>
        <Panel title={m.resultTitle} actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || t.ui.resultPlaceholder}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
