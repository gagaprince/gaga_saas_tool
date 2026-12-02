"use client";

import { useEffect, useState } from "react";
import { ActionButton, CopyButton, Panel } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import {
  generatePassword,
  passwordStrength,
  type PasswordOptions,
} from "@/lib/dev";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { passwordGeneratorMessages } from "./messages";

const STRENGTH_COLOR = [
  "bg-red-500",
  "bg-red-400",
  "bg-amber-500",
  "bg-amber-400",
  "bg-emerald-500",
  "bg-emerald-600",
];

export default function PasswordGeneratorTool() {
  const { t, locale } = useI18n();
  const m = passwordGeneratorMessages[locale];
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
    { label: m.upper, value: upper, set: setUpper },
    { label: m.lower, value: lower, set: setLower },
    { label: m.digits, value: digits, set: setDigits },
    { label: m.symbols, value: symbols, set: setSymbols },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.ruleTitle}>
        <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          {formatMessage(m.lengthLabel, { count: length })}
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
            {m.excludeAmbiguous}
          </label>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.count}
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
            {t.ui.regenerate}
          </ActionButton>
          {noCharset && <span className="text-sm text-red-500">{m.noCharset}</span>}
        </div>
      </Panel>

      {strength && (
        <Panel title={formatMessage(m.strengthTitle, { label: m.strengthLabel[strength.label] })}>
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
        title={formatMessage(m.resultTitle, { count: list.length })}
        actions={
          <div className="flex gap-2">
            <CopyButton text={list.join("\n")} />
            <ActionButton onClick={() => downloadText(list.join("\n"), "passwords.txt")}>
              {m.downloadTxt}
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
        <p className="text-xs text-zinc-400">{m.privacyHint}</p>
      </Panel>
    </div>
  );
}
