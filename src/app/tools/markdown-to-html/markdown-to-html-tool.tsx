"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ActionButton,
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

const SAMPLE = `# 标题示例\n\n这是一段 **加粗** 与 *斜体* 文本，包含 [链接](https://example.com)。\n\n- 列表项一\n- 列表项二\n\n\`\`\`js\nconsole.log("hello");\n\`\`\``;

type ViewMode = "preview" | "source";

export default function MarkdownToHtmlTool() {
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
        title="Markdown 输入"
        actions={
          <ActionButton onClick={() => setInput(SAMPLE)}>
            填入示例
          </ActionButton>
        }
      >
        <ToolTextarea
          label="支持 GFM 语法，结果实时转换"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="# 在这里输入 Markdown"
          className="min-h-56"
        />
      </Panel>

      <Panel
        title="HTML 输出"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant={viewMode === "preview" ? "primary" : "ghost"}
              onClick={() => setViewMode("preview")}
            >
              预览
            </ActionButton>
            <ActionButton
              variant={viewMode === "source" ? "primary" : "ghost"}
              onClick={() => setViewMode("source")}
            >
              HTML 源码
            </ActionButton>
            <CopyButton text={html} />
          </div>
        }
      >
        {viewMode === "preview" ? (
          <div
            className="prose-content min-h-44 rounded-md bg-zinc-50 p-4 text-sm leading-7 text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200 [&_a]:text-brand [&_code]:rounded [&_code]:bg-zinc-200/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] dark:[&_code]:bg-zinc-800 [&_h1]:mb-2 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_pre]:overflow-auto [&_pre]:rounded-md [&_pre]:bg-zinc-900 [&_pre]:p-3 [&_pre]:text-zinc-100 [&_ul]:my-2 [&_ul]:list-disc"
            dangerouslySetInnerHTML={{
              __html: safeHtml || "<p class='text-zinc-400'>转换结果将显示在这里</p>",
            }}
          />
        ) : (
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {safeHtml || "转换结果将显示在这里"}
          </pre>
        )}
        <p className="text-xs text-zinc-400">
          原文 {stats.chars} 字符 ｜ HTML {stats.htmlSize} 字符，输出已通过 DOMPurify 消毒，移除危险脚本。
        </p>
      </Panel>
    </div>
  );
}
