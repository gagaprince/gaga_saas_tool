"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { markdownToHtmlMessages } from "./messages";

type ViewMode = "preview" | "source";

export default function MarkdownToHtmlTool() {
  const { t, locale } = useI18n();
  const m = markdownToHtmlMessages[locale];
  const [input, setInput] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("preview");
  const [html, setHtml] = useState("");

  useEffect(() => {
    if (!input) return;
    let cancelled = false;
    Promise.all([import("marked"), import("dompurify")]).then(
      ([markedMod, purifyMod]) => {
        if (cancelled) return;
        const raw = markedMod.marked.parse(input, { async: false }) as string;
        setHtml(purifyMod.default.sanitize(raw));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [input]);

  const safeHtml = input ? html : "";
  const stats = useMemo(
    () => ({ chars: input.length, htmlSize: safeHtml.length }),
    [input, safeHtml],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.inputTitle}
        actions={
          <ActionButton onClick={() => setInput(m.sample)}>
            {m.fillSample}
          </ActionButton>
        }
      >
        <ToolTextarea
          label={m.inputLabel}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={m.inputPlaceholder}
          className="min-h-56"
        />
      </Panel>

      <Panel
        title={m.outputTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant={viewMode === "preview" ? "primary" : "ghost"}
              onClick={() => setViewMode("preview")}
            >
              {t.ui.preview}
            </ActionButton>
            <ActionButton
              variant={viewMode === "source" ? "primary" : "ghost"}
              onClick={() => setViewMode("source")}
            >
              {m.source}
            </ActionButton>
            <CopyButton text={html} />
          </div>
        }
      >
        {viewMode === "preview" ? (
          <div
            className="prose-content min-h-44 rounded-md bg-zinc-50 p-4 text-sm leading-7 text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200 [&_a]:text-brand [&_code]:rounded [&_code]:bg-zinc-200/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] dark:[&_code]:bg-zinc-800 [&_h1]:mb-2 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_pre]:overflow-auto [&_pre]:rounded-md [&_pre]:bg-zinc-900 [&_pre]:p-3 [&_pre]:text-zinc-100 [&_ul]:my-2 [&_ul]:list-disc"
            dangerouslySetInnerHTML={{
              __html:
                safeHtml ||
                `<p class='text-zinc-400'>${m.resultPlaceholder}</p>`,
            }}
          />
        ) : (
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {safeHtml || m.resultPlaceholder}
          </pre>
        )}
        <p className="text-xs text-zinc-400">
          {formatMessage(m.stats, {
            chars: stats.chars,
            htmlSize: stats.htmlSize,
          })}
        </p>
      </Panel>
    </div>
  );
}
