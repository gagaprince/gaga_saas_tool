"use client";

import { useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { textCaseConverterMessages } from "./messages";

type CaseMode = "upper" | "lower" | "title" | "sentence" | "toggle";

function transform(text: string, mode: CaseMode): string {
  switch (mode) {
    case "upper":
      return text.toUpperCase();
    case "lower":
      return text.toLowerCase();
    case "title":
      return text.replace(/[a-zA-Z]+('[a-zA-Z]+)?/g, (word) =>
        word.replace(/^[a-z]/, (c) => c.toUpperCase()),
      );
    case "sentence":
      return text.replace(
        /(^\s*|[.!?。！？]\s*)([a-z])/g,
        (_, prefix, char) => prefix + char.toUpperCase(),
      );
    case "toggle":
      return text.replace(/[a-zA-Z]/g, (c) =>
        c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(),
      );
  }
}

export default function TextCaseConverterTool() {
  const { t, locale } = useI18n();
  const m = textCaseConverterMessages[locale];
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<CaseMode>("upper");
  const output = input ? transform(input, mode) : "";

  const modes: { mode: CaseMode; label: string }[] = [
    { mode: "upper", label: m.modeUpper },
    { mode: "lower", label: m.modeLower },
    { mode: "title", label: m.modeTitle },
    { mode: "sentence", label: m.modeSentence },
    { mode: "toggle", label: m.modeToggle },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Panel title={t.ui.inputText}>
        <ToolTextarea
          label={m.inputLabel}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={m.placeholder}
        />
        <div className="flex flex-wrap gap-2">
          {modes.map((item) => (
            <ActionButton
              key={item.mode}
              variant={mode === item.mode ? "primary" : "ghost"}
              onClick={() => setMode(item.mode)}
            >
              {item.label}
            </ActionButton>
          ))}
        </div>
      </Panel>

      {output && (
        <Panel title={t.ui.outputResult} actions={<CopyButton text={output} />}>
          <pre className="whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output}
          </pre>
        </Panel>
      )}
    </div>
  );
}
