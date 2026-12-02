"use client";

import { useMemo, useState } from "react";
import { Panel, StatGrid, ToolTextarea } from "@/components/ui/tool-ui";
import { analyzeText } from "@/lib/text";
import { useI18n } from "@/i18n/locale-provider";
import { wordCounterMessages } from "./messages";

export default function WordCounterTool() {
  const { t, locale } = useI18n();
  const m = wordCounterMessages[locale];
  const [input, setInput] = useState("");
  const stats = useMemo(() => analyzeText(input), [input]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={t.ui.inputText}>
        <ToolTextarea
          label={m.liveLabel}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={m.placeholder}
          className="min-h-56"
        />
      </Panel>
      <StatGrid
        items={[
          { label: m.totalChars, value: stats.totalChars },
          { label: m.charsNoSpaces, value: stats.charsNoSpaces },
          { label: m.chineseChars, value: stats.chineseChars },
          { label: m.englishWords, value: stats.englishWords },
          { label: m.numbers, value: stats.numbers },
          { label: m.punctuation, value: stats.punctuation },
          { label: m.lines, value: stats.lines },
          { label: m.paragraphs, value: stats.paragraphs },
        ]}
      />
    </div>
  );
}
