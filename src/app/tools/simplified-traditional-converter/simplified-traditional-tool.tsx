"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

type Converter = (text: string) => string;
type Direction = "s2t" | "t2s";

export default function SimplifiedTraditionalTool() {
  const [converters, setConverters] = useState<Record<Direction, Converter> | null>(null);
  const [loadError, setLoadError] = useState("");
  const [direction, setDirection] = useState<Direction>("s2t");
  const [input, setInput] = useState("");

  useEffect(() => {
    let cancelled = false;
    import("opencc-js")
      .then((mod) => {
        const OpenCC = mod.default;
        if (cancelled) return;
        setConverters({
          s2t: OpenCC.Converter({ from: "cn", to: "tw" }),
          t2s: OpenCC.Converter({ from: "tw", to: "cn" }),
        });
      })
      .catch(() => {
        if (!cancelled) setLoadError("简繁转换组件加载失败，请刷新重试");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const output = useMemo(() => {
    if (!converters || !input) return "";
    return converters[direction](input);
  }, [converters, direction, input]);

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="转换方向"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant={direction === "s2t" ? "primary" : "ghost"}
              onClick={() => setDirection("s2t")}
            >
              简体 → 繁体
            </ActionButton>
            <ActionButton
              variant={direction === "t2s" ? "primary" : "ghost"}
              onClick={() => setDirection("t2s")}
            >
              繁体 → 简体
            </ActionButton>
          </div>
        }
      >
        {!converters && !loadError && (
          <p className="text-sm text-zinc-400">正在加载简繁字典…</p>
        )}
        {loadError && <ErrorText message={loadError} />}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="原文">
          <ToolTextarea
            label={direction === "s2t" ? "简体中文" : "繁體中文"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入需要转换的中文文本"
          />
        </Panel>
        <Panel title="结果" actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || "结果将实时显示在这里"}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
