"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

type PinyinFn = (
  text: string,
  options: { toneType?: "symbol" | "num" | "none"; type?: "string" | "array" },
) => string | string[];

type ToneMode = "symbol" | "num" | "none";
type OutputMode = "full" | "initial";

export default function PinyinExtractorTool() {
  const [pinyinFn, setPinyinFn] = useState<PinyinFn | null>(null);
  const [loadError, setLoadError] = useState("");
  const [input, setInput] = useState("");
  const [toneMode, setToneMode] = useState<ToneMode>("symbol");
  const [outputMode, setOutputMode] = useState<OutputMode>("full");

  useEffect(() => {
    let cancelled = false;
    import("pinyin-pro")
      .then((mod) => {
        if (!cancelled) setPinyinFn(() => mod.pinyin as PinyinFn);
      })
      .catch(() => {
        if (!cancelled) setLoadError("拼音组件加载失败，请刷新重试");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const output = useMemo(() => {
    if (!pinyinFn || !input) return "";
    const result = pinyinFn(input, { toneType: toneMode, type: "array" });
    const list = result as string[];
    if (outputMode === "initial") {
      return list
        .map((item) => item.replace(/[a-z]+/g, (m) => m[0] ?? ""))
        .join("");
    }
    return list.join(" ");
  }, [pinyinFn, input, toneMode, outputMode]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="输出选项">
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-600 dark:text-zinc-300">
          <label className="flex items-center gap-2">
            声调
            <select
              value={toneMode}
              onChange={(e) => setToneMode(e.target.value as ToneMode)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="symbol">带声调符号（nǐ hǎo）</option>
              <option value="num">数字声调（ni3 hao3）</option>
              <option value="none">不带声调（ni hao）</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            形式
            <select
              value={outputMode}
              onChange={(e) => setOutputMode(e.target.value as OutputMode)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="full">完整拼音</option>
              <option value="initial">仅首字母</option>
            </select>
          </label>
        </div>
        {!pinyinFn && !loadError && (
          <p className="text-sm text-zinc-400">正在加载拼音字典…</p>
        )}
        {loadError && <ErrorText message={loadError} />}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="中文原文">
          <ToolTextarea
            label="输入"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入汉字，例如：你好，世界"
          />
        </Panel>
        <Panel title="拼音结果" actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || "结果将实时显示在这里"}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
