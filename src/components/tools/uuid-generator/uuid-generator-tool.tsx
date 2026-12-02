"use client";

import { useEffect, useState } from "react";
import { ActionButton, CopyButton, Panel } from "@/components/ui/tool-ui";
import { downloadText } from "@/lib/file";
import { randomUuid } from "@/lib/dev";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { uuidGeneratorMessages } from "./messages";

export default function UuidGeneratorTool() {
  const { t, locale } = useI18n();
  const m = uuidGeneratorMessages[locale];
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [stripHyphens, setStripHyphens] = useState(false);
  const [list, setList] = useState<string[]>([]);

  const generate = (nextCount = count) => {
    const values = Array.from({ length: nextCount }, () => {
      let value = randomUuid();
      if (stripHyphens) value = value.replace(/-/g, "");
      return uppercase ? value.toUpperCase() : value;
    });
    setList(values);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => generate(5), 0);
    return () => window.clearTimeout(timer);
    // 仅挂载时生成首屏，避免预渲染阶段使用随机数
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.optionsTitle}
        actions={
          <ActionButton variant="primary" onClick={() => generate()}>
            {t.ui.regenerate}
          </ActionButton>
        }
      >
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.count}
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
              className="w-24 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            {m.uppercase}
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={stripHyphens}
              onChange={(e) => setStripHyphens(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            {m.stripHyphens}
          </label>
        </div>
        <p className="text-xs text-zinc-400">{m.hint}</p>
      </Panel>
      <Panel
        title={formatMessage(m.resultTitle, { count: list.length })}
        actions={
          <div className="flex gap-2">
            <CopyButton text={list.join("\n")} />
            <ActionButton onClick={() => downloadText(list.join("\n"), "uuids.txt")}>
              {m.downloadTxt}
            </ActionButton>
          </div>
        }
      >
        <ul className="flex flex-col gap-1.5">
          {list.map((value) => (
            <li
              key={value}
              className="rounded-md bg-zinc-50 px-3 py-2 font-mono text-sm text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200"
            >
              {value}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
