"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { pinyinExtractorMessages } from "./messages";

type PinyinFn = (
  text: string,
  options: { toneType?: "symbol" | "num" | "none"; type?: "string" | "array" },
) => string | string[];

type ToneMode = "symbol" | "num" | "none";
type OutputMode = "full" | "initial";

export default function PinyinExtractorTool() {
  const { t, locale } = useI18n();
  const m = pinyinExtractorMessages[locale];
  const [pinyinFn, setPinyinFn] = useState<PinyinFn | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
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
        if (!cancelled) setLoadFailed(true);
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
        .map((item) => item.replace(/[a-z]+/g, (syllable) => syllable[0] ?? ""))
        .join("");
    }
    return list.join(" ");
  }, [pinyinFn, input, toneMode, outputMode]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.optionsTitle}>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-600 dark:text-zinc-300">
          <label className="flex items-center gap-2">
            {m.toneLabel}
            <select
              value={toneMode}
              onChange={(e) => setToneMode(e.target.value as ToneMode)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="symbol">{m.toneSymbol}</option>
              <option value="num">{m.toneNum}</option>
              <option value="none">{m.toneNone}</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            {m.formLabel}
            <select
              value={outputMode}
              onChange={(e) => setOutputMode(e.target.value as OutputMode)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="full">{m.formFull}</option>
              <option value="initial">{m.formInitial}</option>
            </select>
          </label>
        </div>
        {!pinyinFn && !loadFailed && (
          <p className="text-sm text-zinc-400">{m.loading}</p>
        )}
        {loadFailed && <ErrorText message={m.errorLoad} />}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={m.sourceTitle}>
          <ToolTextarea
            label={t.ui.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={m.placeholder}
          />
        </Panel>
        <Panel title={t.ui.outputResult} actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || t.ui.resultPlaceholder}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
