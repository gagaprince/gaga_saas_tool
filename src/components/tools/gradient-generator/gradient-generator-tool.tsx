"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { buildGradientCss, randomHex, type GradientType } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { gradientGeneratorMessages } from "./messages";

export default function GradientGeneratorTool() {
  const { t, locale } = useI18n();
  const m = gradientGeneratorMessages[locale];
  const [type, setType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(135);
  const [colors, setColors] = useState(["#009a61", "#7ce0b8"]);

  const css = useMemo(() => buildGradientCss(type, angle, colors), [type, angle, colors]);

  const updateColor = (index: number, value: string) => {
    setColors((prev) => prev.map((color, i) => (i === index ? value : color)));
  };

  const randomize = () => {
    const first = randomHex();
    const second = randomHex();
    setColors(colors.length === 3 ? [first, randomHex(), second] : [first, second]);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.paramsTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.typeLabel}>
            <select value={type} onChange={(e) => setType(e.target.value as GradientType)} className={inputClass}>
              <option value="linear">{m.linear}</option>
              <option value="radial">{m.radial}</option>
            </select>
          </Field>
          {type === "linear" && (
            <Field label={formatMessage(m.angleLabel, { angle })}>
              <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-40 accent-brand" />
            </Field>
          )}
          {colors.map((color, index) => (
            <Field key={index} label={formatMessage(m.colorLabel, { index: index + 1 })}>
              <span className="flex items-center gap-2">
                <input type="color" value={color} onChange={(e) => updateColor(index, e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-zinc-200 dark:border-zinc-700" />
                <input value={color} onChange={(e) => updateColor(index, e.target.value)} className={`${inputClass} w-24 font-mono`} />
              </span>
            </Field>
          ))}
          <ActionButton
            onClick={() => setColors(colors.length === 2 ? [...colors, "#f59e0b"] : colors.slice(0, 2))}
          >
            {colors.length === 2 ? m.addStop : m.removeStop}
          </ActionButton>
          <ActionButton variant="primary" onClick={randomize}>{m.random}</ActionButton>
        </div>
      </Panel>
      <Panel title={t.ui.preview}>
        <div className="h-56 w-full rounded-lg border border-zinc-200 dark:border-zinc-800" style={{ background: css }} />
      </Panel>
      <Panel title={m.cssTitle} actions={<CopyButton text={`background: ${css};`} />}>
        <pre className="overflow-x-auto rounded-md bg-zinc-50 p-3 font-mono text-sm text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200">background: {css};</pre>
      </Panel>
    </div>
  );
}
