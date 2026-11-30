"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Panel,
  StatGrid,
  ToolTextarea,
} from "@/components/ui/tool-ui";

type Mode = "all" | "adjacent";

export default function DedupeLinesTool() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("all");
  const [trimLines, setTrimLines] = useState(true);

  const result = useMemo(() => {
    const source = input.split(/\r?\n/).map((line) => (trimLines ? line.trim() : line));
    const seen = new Set<string>();
    const output: string[] = [];
    let removed = 0;

    source.forEach((line, index) => {
      if (mode === "adjacent") {
        if (index > 0 && line === source[index - 1]) {
          removed += 1;
          return;
        }
        output.push(line);
      } else if (seen.has(line)) {
        removed += 1;
      } else {
        seen.add(line);
        output.push(line);
      }
    });

    return { output: output.join("\n"), total: source.length, removed };
  }, [input, mode, trimLines]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="去重方式">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("all")}
              className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${
                mode === "all"
                  ? "bg-brand text-white"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              全部去重
            </button>
            <button
              type="button"
              onClick={() => setMode("adjacent")}
              className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${
                mode === "adjacent"
                  ? "bg-brand text-white"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              仅相邻去重
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={trimLines}
              onChange={(e) => setTrimLines(e.target.checked)}
              className="h-4 w-4 accent-[#009a61]"
            />
            先去除每行首尾空格
          </label>
        </div>
      </Panel>

      <StatGrid
        items={[
          { label: "原始行数", value: result.total },
          { label: "删除重复行", value: result.removed },
          { label: "保留行数", value: result.total - result.removed },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="原始文本">
          <ToolTextarea
            label="每行一条"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"苹果\n香蕉\n苹果\n橙子"}
          />
        </Panel>
        <Panel title="去重结果" actions={<CopyButton text={result.output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {result.output || "结果将实时显示在这里"}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
