"use client";

import { useMemo, useState } from "react";
import {
  ActionButton,
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { HighlightedJson, JsonTree } from "@/components/json-view";

const SAMPLE = `{"name":"小工具站","tools":[{"slug":"json-formatter","online":true}],"count":1}`;

type RunMode = "format" | "compress" | "validate";
type ViewMode = "text" | "tree";

export default function JsonFormatterTool() {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [valid, setValid] = useState<boolean | null>(null);
  const [indent, setIndent] = useState("2");
  const [doc, setDoc] = useState<{ value: unknown } | null>(null);
  const [lastMode, setLastMode] = useState<RunMode | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("text");
  const [treeCollapsed, setTreeCollapsed] = useState(false);
  const [treeNonce, setTreeNonce] = useState(0);

  const run = (mode: RunMode) => {
    if (!input.trim()) {
      setError("请先输入 JSON 内容");
      setDoc(null);
      setLastMode(null);
      setValid(null);
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setError("");
      setDoc({ value: parsed });
      setLastMode(mode);
      setValid(mode === "validate" ? true : null);
    } catch (err) {
      setDoc(null);
      setLastMode(null);
      setValid(false);
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  };

  const displayText = useMemo(() => {
    if (!doc || !lastMode) return "";
    if (lastMode === "compress") return JSON.stringify(doc.value);
    const space = indent === "tab" ? "\t" : Number(indent);
    return JSON.stringify(doc.value, null, space);
  }, [doc, lastMode, indent]);

  const resetTree = (collapsed: boolean) => {
    setTreeCollapsed(collapsed);
    setTreeNonce((nonce) => nonce + 1);
  };

  const clearAll = () => {
    setInput("");
    setError("");
    setValid(null);
    setDoc(null);
    setLastMode(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="输入 JSON"
        actions={
          <div className="flex gap-2">
            <ActionButton onClick={() => setInput(SAMPLE)}>示例</ActionButton>
            <ActionButton onClick={clearAll}>清空</ActionButton>
          </div>
        }
      >
        <ToolTextarea
          label="待处理内容"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='粘贴 JSON，例如 {"hello":"world"}'
          className="min-h-56"
        />
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            缩进
            <select
              value={indent}
              onChange={(e) => setIndent(e.target.value)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="2">2 空格</option>
              <option value="4">4 空格</option>
              <option value="tab">Tab</option>
            </select>
          </label>
          <ActionButton variant="primary" onClick={() => run("format")}>
            格式化 JSON
          </ActionButton>
          <ActionButton onClick={() => run("compress")}>压缩成一行</ActionButton>
          <ActionButton onClick={() => run("validate")}>仅校验</ActionButton>
        </div>
      </Panel>

      {error && <ErrorText message={error} />}

      {valid === true && (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          JSON 格式合法 ✓（下方可切换文本或折叠树查看）
        </p>
      )}

      {doc && (
        <Panel
          title="处理结果"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setViewMode("text")}
                  className={`h-8 px-3 text-sm transition-colors ${
                    viewMode === "text"
                      ? "bg-brand text-white"
                      : "bg-white text-zinc-600 hover:text-brand dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  文本
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("tree")}
                  className={`h-8 border-l border-zinc-200 px-3 text-sm transition-colors dark:border-zinc-700 ${
                    viewMode === "tree"
                      ? "bg-brand text-white"
                      : "bg-white text-zinc-600 hover:text-brand dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  折叠树
                </button>
              </div>
              {viewMode === "tree" && (
                <>
                  <ActionButton onClick={() => resetTree(false)}>
                    全部展开
                  </ActionButton>
                  <ActionButton onClick={() => resetTree(true)}>
                    全部折叠
                  </ActionButton>
                </>
              )}
              <CopyButton text={displayText} />
            </div>
          }
        >
          {viewMode === "text" ? (
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
              <HighlightedJson code={displayText} />
            </pre>
          ) : (
            <JsonTree
              data={doc.value}
              defaultCollapsed={treeCollapsed}
              nonce={treeNonce}
            />
          )}
        </Panel>
      )}
    </div>
  );
}
