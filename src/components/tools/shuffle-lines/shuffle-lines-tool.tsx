"use client";

import { useMemo, useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { shuffleArray } from "@/lib/text";
import { useI18n } from "@/i18n/locale-provider";
import { shuffleLinesMessages } from "./messages";

export default function ShuffleLinesTool() {
  const { t, locale } = useI18n();
  const m = shuffleLinesMessages[locale];
  const [input, setInput] = useState("");
  const [seed, setSeed] = useState(0);

  const output = useMemo(() => {
    const lines = input.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (seed === 0) return "";
    return shuffleArray(lines).join("\n");
  }, [input, seed]);

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.shuffleTitle}
        actions={
          <ActionButton variant="primary" onClick={() => setSeed((n) => n + 1)}>
            {m.reshuffle}
          </ActionButton>
        }
      >
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {m.description}
        </p>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={t.ui.originalText}>
          <ToolTextarea
            label={t.ui.onePerLine}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={m.sample}
          />
        </Panel>
        <Panel title={m.resultTitle} actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || m.emptyHint}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
