"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";

interface CleanOption {
  key: string;
  label: string;
}

const OPTIONS: CleanOption[] = [
  { key: "trimLines", label: "去除每行首尾空格" },
  { key: "allSpaces", label: "删除所有空格" },
  { key: "blankLines", label: "删除空行" },
  { key: "lineBreaks", label: "删除换行（合并为一行）" },
  { key: "zeroWidth", label: "去除零宽字符 / BOM / 控制字符" },
  { key: "special", label: "去除特殊符号（保留中英文数字与常见标点）" },
];

const BOM_RE = /^\uFEFF/;
const ZERO_WIDTH_RE = /[\u200B-\u200F\uFEFF]/g;
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;
const SPACES_RE = /[ \t\u00A0]+/g;
const SPECIAL_RE =
  /[^一-鿿a-zA-Z0-9，。！？；：、""''（）《》【】…—,.!?;:'"()\[\]{}\s\-/_]/g;

function clean(text: string, enabled: Set<string>): string {
  let result = text.replace(BOM_RE, "");
  if (enabled.has("zeroWidth")) {
    result = result.replace(ZERO_WIDTH_RE, "").replace(CONTROL_RE, "");
  }
  if (enabled.has("trimLines")) {
    result = result
      .split(/\r?\n/)
      .map((line) => line.trim())
      .join("\n");
  }
  if (enabled.has("allSpaces")) {
    result = result.replace(SPACES_RE, "");
  }
  if (enabled.has("blankLines")) {
    result = result
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0)
      .join("\n");
  }
  if (enabled.has("special")) {
    result = result.replace(SPECIAL_RE, "");
  }
  if (enabled.has("lineBreaks")) {
    result = result.replace(/\r?\n/g, "");
  }
  return result;
}

export default function TextCleanerTool() {
  const [input, setInput] = useState("");
  const [enabled, setEnabled] = useState<Set<string>>(
    () => new Set(["trimLines", "blankLines"]),
  );

  const toggle = (key: string) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const output = useMemo(() => clean(input, enabled), [input, enabled]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="清理选项">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {OPTIONS.map((option) => (
            <label
              key={option.key}
              className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300"
            >
              <input
                type="checkbox"
                checked={enabled.has(option.key)}
                onChange={() => toggle(option.key)}
                className="h-4 w-4 accent-[#009a61]"
              />
              {option.label}
            </label>
          ))}
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="原始文本">
          <ToolTextarea
            label="输入"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="粘贴需要清理的文本"
          />
        </Panel>
        <Panel title="清理结果" actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || "结果将实时显示在这里"}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
