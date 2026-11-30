"use client";

import { useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

type CaseMode = "upper" | "lower" | "title" | "sentence" | "toggle";

const MODES: { mode: CaseMode; label: string }[] = [
  { mode: "upper", label: "全部大写" },
  { mode: "lower", label: "全部小写" },
  { mode: "title", label: "单词首字母大写" },
  { mode: "sentence", label: "句首大写" },
  { mode: "toggle", label: "大小写反转" },
];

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
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<CaseMode>("upper");
  const output = input ? transform(input, mode) : "";

  return (
    <div className="flex flex-col gap-5">
      <Panel title="输入文本">
        <ToolTextarea
          label="仅英文字母会被转换，中文与数字保持不变"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入需要转换大小写的英文文本"
        />
        <div className="flex flex-wrap gap-2">
          {MODES.map((item) => (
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
        <Panel title="转换结果" actions={<CopyButton text={output} />}>
          <pre className="whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output}
          </pre>
        </Panel>
      )}
    </div>
  );
}
