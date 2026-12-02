"use client";

import { useMemo, useState } from "react";
import { CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { formatSocialText, type TextFormatOptions } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { textFormatterMessages } from "./messages";

export default function TextFormatterTool() {
  const { locale } = useI18n();
  const m = textFormatterMessages[locale];
  const optionItems: { key: keyof TextFormatOptions; label: string }[] = [
    { key: "trimEachLine", label: m.optTrim },
    { key: "collapseBlankLines", label: m.optCollapse },
    { key: "blankAfterLine", label: m.optBlankAfter },
    { key: "indent", label: m.optIndent },
    { key: "decorateTitle", label: m.optDecorate },
  ];
  const [raw, setRaw] = useState("");
  const [options, setOptions] = useState<TextFormatOptions>({
    trimEachLine: true,
    collapseBlankLines: true,
    blankAfterLine: true,
    indent: false,
    decorateTitle: true,
  });

  const effectiveRaw = raw || m.defaultText;
  const output = useMemo(() => formatSocialText(effectiveRaw, options), [effectiveRaw, options]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.optionsTitle}>
        <div className="grid gap-2 sm:grid-cols-2">
          {optionItems.map((item) => (
            <label key={item.key} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={options[item.key]}
                onChange={(e) => setOptions((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                className="h-4 w-4 accent-brand"
              />
              {item.label}
            </label>
          ))}
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={m.inputTitle}>
          <ToolTextarea label={formatMessage(m.charCount, { count: Array.from(effectiveRaw).length })} value={effectiveRaw} onChange={(e) => setRaw(e.target.value)} className="min-h-72" />
        </Panel>
        <Panel title={m.resultTitle} actions={<CopyButton text={output} disabled={!output} />}>
          <pre className="min-h-72 whitespace-pre-wrap break-words rounded-md bg-zinc-50 p-3 font-sans text-sm leading-7 dark:bg-zinc-950/60">{output || "—"}</pre>
        </Panel>
      </div>
    </div>
  );
}
