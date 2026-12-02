"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { simplifiedTraditionalMessages } from "./messages";

type Converter = (text: string) => string;
type Direction = "s2t" | "t2s";

export default function SimplifiedTraditionalTool() {
  const { t, locale } = useI18n();
  const m = simplifiedTraditionalMessages[locale];
  const [converters, setConverters] = useState<Record<Direction, Converter> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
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
        if (!cancelled) setLoadFailed(true);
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
        title={m.directionTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant={direction === "s2t" ? "primary" : "ghost"}
              onClick={() => setDirection("s2t")}
            >
              {m.s2t}
            </ActionButton>
            <ActionButton
              variant={direction === "t2s" ? "primary" : "ghost"}
              onClick={() => setDirection("t2s")}
            >
              {m.t2s}
            </ActionButton>
          </div>
        }
      >
        {!converters && !loadFailed && (
          <p className="text-sm text-zinc-400">{m.loading}</p>
        )}
        {loadFailed && <ErrorText message={m.errorLoad} />}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={t.ui.originalText}>
          <ToolTextarea
            label={direction === "s2t" ? m.labelSimplified : m.labelTraditional}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={m.placeholder}
          />
        </Panel>
        <Panel title={t.ui.result} actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || t.ui.resultPlaceholder}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
