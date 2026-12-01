"use client";

import { useEffect, useState } from "react";
import { ActionButton, CopyButton, Panel } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import {
  generatePassword,
  passwordStrength,
  type PasswordOptions,
} from "@/lib/dev";

const STRENGTH_COLOR = [
  "bg-red-500",
  "bg-red-400",
  "bg-amber-500",
  "bg-amber-400",
  "bg-emerald-500",
  "bg-emerald-600",
];

export default function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [count, setCount] = useState(5);
  const [list, setList] = useState<string[]>([]);

  const buildOptions = (): PasswordOptions => ({
    length,
    upper,
    lower,
    digits,
    symbols,
    excludeAmbiguous,
  });

  const noCharset = !upper && !lower && !digits && !symbols;

  const generate = () => {
    if (noCharset) return;
    setList(Array.from({ length: count }, () => generatePassword(buildOptions())));
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setList(Array.from({ length: 5 }, () => generatePassword(buildOptions())));
    }, 0);
    return () => window.clearTimeout(timer);
    // 仅挂载时生成首屏
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const strength = list[0] ? passwordStrength(list[0]) : null;

  const toggles: { label: string; value: boolean; set: (v: boolean) => void }[] = [
    { label: "大写字母 A-Z", value: upper, set: setUpper },
    { label: "小写字母 a-z", value: lower, set: setLower },
    { label: "数字 0-9", value: digits, set: setDigits },
    { label: "特殊符号 !@#$", value: symbols, set: setSymbols },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Panel title="密码规则">
        <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          长度：{length} 位
          <input
            type="range"
            min={4}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-brand"
          />
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          {toggles.map((item) => (
            <label key={item.label} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={item.value}
                onChange={(e) => item.set(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              {item.label}
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={excludeAmbiguous}
              onChange={(e) => setExcludeAmbiguous(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            排除易混字符（0/O、1/l/I）
          </label>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            生成数量
            <input
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <ActionButton variant="primary" disabled={noCharset} onClick={generate}>
            重新生成
          </ActionButton>
          {noCharset && <span className="text-sm text-red-500">至少选择一种字符集</span>}
        </div>
      </Panel>

      {strength && (
        <Panel title={`首个密码强度：${strength.label}`}>
          <div className="flex gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={`h-2 flex-1 rounded-full ${i < strength.score ? STRENGTH_COLOR[strength.score] : "bg-zinc-200 dark:bg-zinc-800"}`}
              />
            ))}
          </div>
        </Panel>
      )}

      <Panel
        title={`生成结果（${list.length} 个）`}
        actions={
          <div className="flex gap-2">
            <CopyButton text={list.join("\n")} />
            <ActionButton onClick={() => downloadText(list.join("\n"), "passwords.txt")}>
              下载 TXT
            </ActionButton>
          </div>
        }
      >
        <ul className="flex flex-col gap-1.5">
          {list.map((value) => (
            <li
              key={value}
              className="rounded-md bg-zinc-50 px-3 py-2 font-mono text-sm break-all text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200"
            >
              {value}
            </li>
          ))}
        </ul>
        <p className="text-xs text-zinc-400">
          使用 crypto.getRandomValues 生成，全程在本机完成，不会上传或记录。
        </p>
      </Panel>
    </div>
  );
}
