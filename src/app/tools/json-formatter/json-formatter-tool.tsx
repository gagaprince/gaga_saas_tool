"use client";

import { useState } from "react";
import {
  ActionButton,
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

const SAMPLE = `{"name":"小工具站","tools":[{"slug":"json-formatter","online":true}],"count":1}`;

export default function JsonFormatterTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [indent, setIndent] = useState("2");

  const run = (mode: "format" | "compress" | "validate") => {
    if (!input.trim()) {
      setError("请先输入 JSON 内容");
      setOutput("");
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setError("");
      if (mode === "validate") {
        setOutput("JSON 格式合法 ✓");
      } else if (mode === "compress") {
        setOutput(JSON.stringify(parsed));
      } else {
        const space = indent === "tab" ? "\t" : Number(indent);
        setOutput(JSON.stringify(parsed, null, space));
      }
    } catch (err) {
      setOutput("");
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="输入 JSON"
        actions={
          <div className="flex gap-2">
            <ActionButton onClick={() => setInput(SAMPLE)}>示例</ActionButton>
            <ActionButton
              onClick={() => {
                setInput("");
                setOutput("");
                setError("");
              }}
            >
              清空
            </ActionButton>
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
            格式化
          </ActionButton>
          <ActionButton onClick={() => run("compress")}>压缩</ActionButton>
          <ActionButton onClick={() => run("validate")}>校验</ActionButton>
        </div>
      </Panel>

      {error && <ErrorText message={error} />}

      {output && (
        <Panel
          title="处理结果"
          actions={<CopyButton text={output} />}
        >
          <pre className="max-h-96 overflow-auto rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output}
          </pre>
        </Panel>
      )}
    </div>
  );
}
