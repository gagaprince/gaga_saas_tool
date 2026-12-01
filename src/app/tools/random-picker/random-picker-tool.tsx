"use client";

import { useRef, useState } from "react";
import { ActionButton, Field, Panel, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { pickRandom } from "@/lib/calc";

export default function RandomPickerTool() {
  const [raw, setRaw] = useState("张三\n李四\n王五\n赵六\n钱七");
  const [count, setCount] = useState(1);
  const [allowRepeat, setAllowRepeat] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [rolling, setRolling] = useState(false);
  const timerRef = useRef<number | null>(null);

  const items = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const roll = () => {
    if (items.length === 0 || rolling) return;
    const effectiveCount = Math.min(count, allowRepeat ? count : items.length);
    setRolling(true);
    stopTimer();
    timerRef.current = window.setInterval(() => {
      setPicked(pickRandom(items, effectiveCount, true));
    }, 80);
    window.setTimeout(() => {
      stopTimer();
      setPicked(pickRandom(items, effectiveCount, allowRepeat));
      setRolling(false);
    }, 900);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title="候选项（每行一个）">
        <ToolTextarea
          label={`共 ${items.length} 个候选项`}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          className="min-h-40"
        />
        <div className="flex flex-wrap items-end gap-4">
          <Field label="抽取数量">
            <input
              type="number"
              min={1}
              max={allowRepeat ? 100 : Math.max(1, items.length)}
              value={count}
              onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
              className={`${inputClass} w-28`}
            />
          </Field>
          <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input type="checkbox" checked={allowRepeat} onChange={(e) => setAllowRepeat(e.target.checked)} className="h-4 w-4 accent-brand" />
            允许重复抽取
          </label>
          <ActionButton variant="primary" onClick={roll} disabled={items.length === 0 || rolling}>
            {rolling ? "抽取中…" : "开始抽签"}
          </ActionButton>
        </div>
      </Panel>
      {picked.length > 0 && (
        <Panel title={`抽签结果（${picked.length} 个）`}>
          <div className="flex flex-wrap gap-2">
            {picked.map((name, index) => (
              <span
                key={`${name}-${index}`}
                className={`rounded-full border border-brand/30 bg-brand/10 px-4 py-1.5 text-sm font-medium text-brand ${
                  rolling ? "opacity-70" : ""
                }`}
              >
                {name}
              </span>
            ))}
          </div>
          <p className="text-xs text-zinc-400">使用 crypto.getRandomValues 随机抽取，过程只在本机运行。</p>
        </Panel>
      )}
    </div>
  );
}
