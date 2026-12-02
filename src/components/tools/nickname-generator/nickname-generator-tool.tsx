"use client";

import { useEffect, useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { nicknameGeneratorMessages } from "./messages";

const PREFIX = ["快乐的", "忧伤的", "温柔的", "酷酷的", "佛系的", "傲娇的", "元气满满的", "沉默的", "可爱的", "迷糊的", "追风的", "摸鱼的", "熬夜的", "浪漫的", "野生的"];
const NOUN = ["小猫咪", "橘子", "晚风", "星星", "月亮", "北极熊", "仙人掌", "芝士", "云朵", "浪花", "蜜蜂", "面包", "考拉", "雨滴", "萤火虫", "焦糖", "岛屿", "向日葵"];
const SUFFIX = ["呀", "酱", "丶", "儿", "ing", "ovo", "QwQ", "童鞋", "本熊", "大侠", "小哥", "少女", "君", "桑"];

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function generate(count: number): string[] {
  return Array.from({ length: count }, () => {
    const parts = [pick(PREFIX), pick(NOUN)];
    if (Math.random() < 0.7) parts.push(pick(SUFFIX));
    return parts.join("");
  });
}

export default function NicknameGeneratorTool() {
  const { t, locale } = useI18n();
  const m = nicknameGeneratorMessages[locale];
  const [count, setCount] = useState(12);
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setNames(generate(count));
    }, 0);
    return () => window.clearTimeout(timer);
    // 仅在挂载时生成首屏内容，避免预渲染阶段调用随机数
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Panel
      title={m.resultTitle}
      actions={
        <div className="flex gap-2">
          <CopyButton text={names.join("\n")} />
          <ActionButton
            variant="primary"
            onClick={() => setNames(generate(count))}
          >
            {m.anotherBatch}
          </ActionButton>
        </div>
      }
    >
      <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
        {t.ui.quantity}
        <input
          type="number"
          min={1}
          max={100}
          value={count}
          onChange={(e) =>
            setCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))
          }
          className="w-20 rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </label>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {names.map((name, index) => (
          <li
            key={`${name}-${index}`}
            className="rounded-md bg-zinc-50 px-3 py-2 text-center text-sm text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200"
          >
            {name}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
