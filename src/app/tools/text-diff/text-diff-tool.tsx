"use client";

import { useMemo, useState } from "react";
import { Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { diffLines, type DiffLineType } from "@/lib/text";

const ROW_STYLE: Record<DiffLineType, string> = {
  same: "text-zinc-600 dark:text-zinc-400",
  added:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  removed: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
};

const ROW_MARK: Record<DiffLineType, string> = {
  same: " ",
  added: "+",
  removed: "-",
};

export default function TextDiffTool() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");

  const result = useMemo(() => {
    if (!left && !right) return [];
    return diffLines(left, right);
  }, [left, right]);

  const added = result.filter((line) => line.type === "added").length;
  const removed = result.filter((line) => line.type === "removed").length;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="原文（左侧）">
          <ToolTextarea
            label="文本 A"
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            placeholder="粘贴原始文本"
          />
        </Panel>
        <Panel title="对比文本（右侧）">
          <ToolTextarea
            label="文本 B"
            value={right}
            onChange={(e) => setRight(e.target.value)}
            placeholder="粘贴修改后的文本"
          />
        </Panel>
      </div>

      {result.length > 0 && (
        <Panel
          title="差异结果"
          actions={
            <span className="text-xs text-zinc-400">
              <span className="text-emerald-600 dark:text-emerald-400">
                +{added}
              </span>{" "}
              新增 /{" "}
              <span className="text-red-600 dark:text-red-400">-{removed}</span>{" "}
              删除
            </span>
          }
        >
          <div className="max-h-[28rem] overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
            {result.map((line, index) => (
              <div
                key={index}
                className={`flex items-start gap-2 px-3 py-0.5 font-mono text-sm leading-6 ${ROW_STYLE[line.type]}`}
              >
                <span className="w-4 shrink-0 select-none text-center opacity-60">
                  {ROW_MARK[line.type]}
                </span>
                <span className="w-10 shrink-0 select-none text-right text-xs opacity-50 tabular-nums">
                  {line.leftNo ?? ""}
                </span>
                <span className="w-10 shrink-0 select-none text-right text-xs opacity-50 tabular-nums">
                  {line.rightNo ?? ""}
                </span>
                <span className="whitespace-pre-wrap break-all">
                  {line.text || " "}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
