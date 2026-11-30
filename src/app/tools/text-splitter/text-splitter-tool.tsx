"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

type SplitMode = "line" | "delimiter" | "regex" | "fixed";

const MODES: { key: SplitMode; label: string }[] = [
  { key: "line", label: "按行拆分" },
  { key: "delimiter", label: "按符号拆分" },
  { key: "regex", label: "按正则拆分" },
  { key: "fixed", label: "按固定字数" },
];

export default function TextSplitterTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<SplitMode>("line");
  const [delimiter, setDelimiter] = useState(",");
  const [fixedLength, setFixedLength] = useState(10);
  const [trimItems, setTrimItems] = useState(true);

  const { parts, error } = useMemo<{ parts: string[]; error: string }>(() => {
    if (!input) return { parts: [], error: "" };
    let result: string[];
    try {
      if (mode === "line") {
        result = input.split(/\r?\n/);
      } else if (mode === "delimiter") {
        if (!delimiter) return { parts: [], error: "" };
        result = input.split(delimiter);
      } else if (mode === "regex") {
        result = input.split(new RegExp(delimiter, "g"));
      } else {
        const length = Math.max(1, fixedLength);
        result = input.match(new RegExp(`.{1,${length}}`, "g")) ?? [];
      }
    } catch (err) {
      return {
        parts: [],
        error: err instanceof Error ? err.message : "拆分规则无效",
      };
    }
    return {
      parts: trimItems
        ? result.map((item) => item.trim()).filter(Boolean)
        : result,
      error: "",
    };
  }, [input, mode, delimiter, fixedLength, trimItems]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="拆分方式">
        <div className="flex flex-wrap gap-2">
          {MODES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setMode(item.key)}
              className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${
                mode === item.key
                  ? "bg-brand text-white"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {(mode === "delimiter" || mode === "regex") && (
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {mode === "delimiter" ? "分隔符号" : "正则表达式"}
            <input
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value)}
              className="w-48 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        )}
        {mode === "fixed" && (
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            每段字数
            <input
              type="number"
              min={1}
              value={fixedLength}
              onChange={(e) => setFixedLength(Number(e.target.value) || 1)}
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={trimItems}
            onChange={(e) => setTrimItems(e.target.checked)}
                className="h-4 w-4 accent-brand"
          />
          去除每段首尾空格并丢弃空段
        </label>
      </Panel>

      <Panel title="原始文本">
        <ToolTextarea
          label="输入"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="粘贴需要拆分的文本"
        />
      </Panel>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
          {error}
        </p>
      )}

      {parts.length > 0 && (
        <Panel
          title={`拆分结果（${parts.length} 段）`}
          actions={<CopyButton text={parts.join("\n")} />}
        >
          <ol className="max-h-96 list-decimal overflow-auto rounded-md bg-zinc-50 p-4 pl-9 font-mono text-sm leading-7 text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200">
            {parts.map((part, index) => (
              <li key={index} className="break-all">
                {part}
              </li>
            ))}
          </ol>
        </Panel>
      )}
    </div>
  );
}
