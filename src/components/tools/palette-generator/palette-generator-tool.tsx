"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { HARMONY_MODES, generatePalette, randomHex, type HarmonyMode } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { paletteGeneratorMessages } from "./messages";

export default function PaletteGeneratorTool() {
  const { locale } = useI18n();
  const m = paletteGeneratorMessages[locale];
  const [base, setBase] = useState("#009a61");
  const [mode, setMode] = useState<HarmonyMode>("analogous");
  const [count, setCount] = useState(5);
  const [copied, setCopied] = useState("");

  const palette = useMemo(() => generatePalette(base, mode, count), [base, mode, count]);
  const cssVars = palette.map((color, i) => `  --color-${i + 1}: ${color};`).join("\n");

  const copyColor = (color: string) => {
    navigator.clipboard?.writeText(color);
    setCopied(color);
    window.setTimeout(() => setCopied(""), 1200);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.settingsTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.baseLabel}>
            <span className="flex items-center gap-2">
              <input type="color" value={base} onChange={(e) => setBase(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-zinc-200 dark:border-zinc-700" />
              <input value={base} onChange={(e) => setBase(e.target.value)} className={`${inputClass} w-24 font-mono`} />
            </span>
          </Field>
          <Field label={m.harmonyLabel}>
            <select value={mode} onChange={(e) => setMode(e.target.value as HarmonyMode)} className={inputClass}>
              {HARMONY_MODES.map((item) => <option key={item.id} value={item.id}>{m.harmonyName[item.id]}</option>)}
            </select>
          </Field>
          <Field label={formatMessage(m.countLabel, { count })}>
            <input type="range" min={2} max={7} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-36 accent-brand" />
          </Field>
          <ActionButton variant="primary" onClick={() => setBase(randomHex())}>{m.randomBase}</ActionButton>
        </div>
      </Panel>
      <Panel title={m.swatchesTitle}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {palette.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => copyColor(color)}
              className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 text-left transition-transform hover:-translate-y-0.5 dark:border-zinc-800"
            >
              <span className="h-20 w-full" style={{ backgroundColor: color }} />
              <span className="bg-white px-3 py-2 font-mono text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
                {copied === color ? m.copied : color}
              </span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title={m.cssVarsTitle} actions={<CopyButton text={`:root {\n${cssVars}\n}`} />}>
        <pre className="overflow-x-auto rounded-md bg-zinc-50 p-3 font-mono text-sm text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200">{`:root {\n${cssVars}\n}`}</pre>
      </Panel>
    </div>
  );
}
