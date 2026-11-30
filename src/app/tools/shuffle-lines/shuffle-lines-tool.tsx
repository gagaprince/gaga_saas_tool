"use client";

import { useMemo, useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { shuffleArray } from "@/lib/text";

export default function ShuffleLinesTool() {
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
        title="随机打乱"
        actions={
          <ActionButton variant="primary" onClick={() => setSeed((n) => n + 1)}>
            重新打乱
          </ActionButton>
        }
      >
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          按行拆分后使用 Fisher-Yates 洗牌算法随机排序，空行会被忽略。
        </p>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="原始文本">
          <ToolTextarea
            label="每行一条"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"第一项\n第二项\n第三项"}
          />
        </Panel>
        <Panel title="打乱结果" actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || "点击「重新打乱」查看结果"}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
