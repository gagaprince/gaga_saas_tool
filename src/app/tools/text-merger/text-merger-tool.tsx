"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

const SEPARATOR_PRESETS = [",", "，", "、", "|", ";", " "];

export default function TextMergerTool() {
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
      <Panel title="合并选项">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            分隔符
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
                {preset === " " ? "空格" : preset}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={dropEmpty}
              onChange={(e) => setDropEmpty(e.target.checked)}
              className="h-4 w-4 accent-[#009a61]"
            />
            去除空行
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={dedupe}
              onChange={(e) => setDedupe(e.target.checked)}
              className="h-4 w-4 accent-[#009a61]"
            />
            合并去重
          </label>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={`多行输入（${lineCount} 行）`}>
          <ToolTextarea
            label="每行一项"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"苹果\n香蕉\n橙子"}
          />
        </Panel>
        <Panel title="合并结果" actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || "结果将实时显示在这里"}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
