"use client";

import { useEffect, useState } from "react";
import { ActionButton, CopyButton, Panel } from "@/components/ui/tool-ui";
import { randomPorts } from "@/lib/dev";

export default function RandomPortTool() {
  const [count, setCount] = useState(5);
  const [min, setMin] = useState(1024);
  const [max, setMax] = useState(65535);
  const [ports, setPorts] = useState<number[]>([]);

  const generate = () => {
    const safeMin = Math.max(1, Math.min(min, 65535));
    const safeMax = Math.max(safeMin, Math.min(max, 65535));
    setPorts(randomPorts(count, safeMin, safeMax));
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPorts(randomPorts(5, 1024, 65535));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="端口范围"
        actions={
          <ActionButton variant="primary" onClick={generate}>
            重新生成
          </ActionButton>
        }
      >
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            数量
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            最小端口
            <input
              type="number"
              min={1}
              max={65535}
              value={min}
              onChange={(e) => setMin(Number(e.target.value) || 1)}
              className="w-28 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            最大端口
            <input
              type="number"
              min={1}
              max={65535}
              value={max}
              onChange={(e) => setMax(Number(e.target.value) || 65535)}
              className="w-28 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        </div>
        <p className="text-xs text-zinc-400">
          1–1023 为系统保留的知名端口，默认从 1024 以上随机；结果已去重并升序排列。「可用」指未刻意避开知名端口范围，实际占用请以本机 netstat 为准。
        </p>
      </Panel>
      <Panel title="随机端口" actions={<CopyButton text={ports.join("\n")} />}>
        <div className="flex flex-wrap gap-2">
          {ports.map((port) => (
            <span
              key={port}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-sm text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-200"
            >
              {port}
            </span>
          ))}
        </div>
      </Panel>
    </div>
  );
}
