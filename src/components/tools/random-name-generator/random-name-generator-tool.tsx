"use client";

import { useEffect, useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { randomNameGeneratorMessages } from "./messages";

const SURNAMES = "赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏水窦章云苏潘葛奚范彭郎".split("");
const GIVEN_CHARS = "伟芳娜秀英敏静丽强磊军洋勇艳杰娟涛明超秀兰霞平刚桂英文华建华建国春燕晓东雨欣子轩浩然梓涵一诺思远若曦嘉怡梦琪宇航诗涵俊杰欣怡雅婷".split("");
const EN_FIRST = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Daniel", "Emma", "Matthew", "Olivia", "Anthony", "Sophia"];
const EN_LAST = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"];

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function generate(language: "zh" | "en", count: number): string[] {
  return Array.from({ length: count }, () => {
    if (language === "zh") {
      const givenLength = Math.random() < 0.45 ? 1 : 2;
      const given = Array.from({ length: givenLength }, () => pick(GIVEN_CHARS)).join("");
      return pick(SURNAMES) + given;
    }
    return `${pick(EN_FIRST)} ${pick(EN_LAST)}`;
  });
}

export default function RandomNameGeneratorTool() {
  const { t, locale } = useI18n();
  const m = randomNameGeneratorMessages[locale];
  const [language, setLanguage] = useState<"zh" | "en">("zh");
  const [count, setCount] = useState(10);
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setNames(generate(language, count));
    }, 0);
    return () => window.clearTimeout(timer);
    // 仅在挂载时生成首屏内容，避免预渲染阶段调用随机数
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const regenerate = (nextLanguage = language, nextCount = count) => {
    setNames(generate(nextLanguage, nextCount));
  };

  return (
    <Panel
      title={m.resultTitle}
      actions={
        <div className="flex gap-2">
          <CopyButton text={names.join("\n")} />
          <ActionButton variant="primary" onClick={() => regenerate()}>
            {t.ui.regenerate}
          </ActionButton>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          {m.languageLabel}
          <select
            value={language}
            onChange={(e) => {
              const value = e.target.value as "zh" | "en";
              setLanguage(value);
              regenerate(value, count);
            }}
            className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="zh">{m.chineseName}</option>
            <option value="en">{m.englishName}</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          {t.ui.quantity}
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => {
              const value = Math.min(100, Math.max(1, Number(e.target.value) || 1));
              setCount(value);
              regenerate(language, value);
            }}
            className="w-20 rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
      </div>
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
