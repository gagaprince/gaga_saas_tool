"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { textCleanerMessages } from "./messages";

interface CleanOption {
  key: string;
  label: string;
}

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
  const { t, locale } = useI18n();
  const m = textCleanerMessages[locale];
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

  const options: CleanOption[] = [
    { key: "trimLines", label: m.optTrimLines },
    { key: "allSpaces", label: m.optAllSpaces },
    { key: "blankLines", label: m.optBlankLines },
    { key: "lineBreaks", label: m.optLineBreaks },
    { key: "zeroWidth", label: m.optZeroWidth },
    { key: "special", label: m.optSpecial },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.optionsTitle}>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {options.map((option) => (
            <label
              key={option.key}
              className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300"
            >
              <input
                type="checkbox"
                checked={enabled.has(option.key)}
                onChange={() => toggle(option.key)}
                className="h-4 w-4 accent-brand"
              />
              {option.label}
            </label>
          ))}
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={t.ui.originalText}>
          <ToolTextarea
            label={t.ui.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={m.placeholder}
          />
        </Panel>
        <Panel title={m.resultTitle} actions={<CopyButton text={output} />}>
          <pre className="min-h-44 whitespace-pre-wrap rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output || t.ui.resultPlaceholder}
          </pre>
        </Panel>
      </div>
    </div>
  );
}
