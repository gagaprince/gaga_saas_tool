"use client";

import { useEffect, useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { loremIpsumZhMessages } from "./messages";

const WORDS =
  "春江花月夜江湖山川风云雨星辰天地人心道路光阴岁月梦想远方故乡灯火楼台笔墨诗书画卷茶酒琴棋春夏秋冬晨昏晨昏笑语沉默温柔勇敢自由希望平凡温暖清澈安静明亮悠远深沉轻盈烂漫朴素从容坚定".split("");

const PHRASE_TEMPLATES = [
  (a: string, b: string, c: string) => `${a}${b}在${c}里静静流淌`,
  (a: string, b: string, c: string) => `那些关于${a}与${b}的故事在${c}里继续`,
  (a: string, b: string, c: string) => `${a}光穿过${c}，落在${b}上`,
  (a: string, b: string, c: string) => `人们把${a}写进${b}，把${c}留给时间`,
  (a: string, b: string, c: string) => `${a}与${b}相遇的瞬间，${c}也变得柔软`,
  (a: string, b: string, c: string) => `风吹过${a}，也吹亮了${b}与${c}`,
  (a: string, b: string, c: string) => `在每一个${a}的日子里，${b}与${c}都不曾缺席`,
];

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function makeSentence(): string {
  return pick(PHRASE_TEMPLATES)(pick(WORDS), pick(WORDS), pick(WORDS)) + "。";
}

function makeParagraph(sentenceCount: number): string {
  return Array.from({ length: sentenceCount }, makeSentence).join("");
}

function generate(paragraphCount: number, sentenceCount: number): string {
  return Array.from({ length: paragraphCount }, () =>
    makeParagraph(sentenceCount),
  ).join("\n\n");
}

export default function LoremIpsumTool() {
  const { t, locale } = useI18n();
  const m = loremIpsumZhMessages[locale];
  const [paragraphCount, setParagraphCount] = useState(3);
  const [sentenceCount, setSentenceCount] = useState(4);
  const [output, setOutput] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOutput(generate(paragraphCount, sentenceCount));
    }, 0);
    return () => window.clearTimeout(timer);
    // 仅在挂载时生成首屏内容，避免预渲染阶段调用随机数
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Panel
      title={m.panelTitle}
      actions={
        <div className="flex gap-2">
          <CopyButton text={output} />
          <ActionButton
            variant="primary"
            onClick={() => setOutput(generate(paragraphCount, sentenceCount))}
          >
            {t.ui.regenerate}
          </ActionButton>
        </div>
      }
    >
      <div className="flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-300">
        <label className="flex items-center gap-2">
          {m.paragraphs}
          <input
            type="number"
            min={1}
            max={20}
            value={paragraphCount}
            onChange={(e) =>
              setParagraphCount(Math.min(20, Math.max(1, Number(e.target.value) || 1)))
            }
            className="w-20 rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <label className="flex items-center gap-2">
          {m.sentences}
          <input
            type="number"
            min={1}
            max={15}
            value={sentenceCount}
            onChange={(e) =>
              setSentenceCount(Math.min(15, Math.max(1, Number(e.target.value) || 1)))
            }
            className="w-20 rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
      </div>
      <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-md bg-zinc-50 p-4 text-sm leading-8 text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200">
        {output}
      </pre>
    </Panel>
  );
}
