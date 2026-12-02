"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Panel } from "@/components/ui/tool-ui";
import {
  hexToRgb,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
  type HslColor,
} from "@/lib/dev";
import { useI18n } from "@/i18n/locale-provider";
import { colorConverterMessages } from "./messages";

export default function ColorConverterTool() {
  const { t, locale } = useI18n();
  const m = colorConverterMessages[locale];
  const [hex, setHex] = useState("#009a61");
  const [hsl, setHsl] = useState<HslColor>(() =>
    rgbToHsl(hexToRgb("#009a61")!),
  );

  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const derivedHsl = useMemo(() => (rgb ? rgbToHsl(rgb) : null), [rgb]);

  const syncFromHex = (value: string) => {
    setHex(value);
    const next = hexToRgb(value);
    if (next) setHsl(rgbToHsl(next));
  };

  const syncFromHsl = (patch: Partial<HslColor>) => {
    const next = { ...hsl, ...patch };
    setHsl(next);
    setHex(rgbToHex(hslToRgb(next)));
  };

  const outputs = rgb
    ? [
        { label: "HEX", value: rgbToHex(rgb).toUpperCase() },
        { label: "RGB", value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
        { label: "HSL", value: `hsl(${derivedHsl?.h}, ${derivedHsl?.s}%, ${derivedHsl?.l}%)` },
        { label: m.cssVariable, value: `--color: ${rgbToHex(rgb)};` },
      ]
    : [];

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="color"
            value={rgb ? rgbToHex(rgb) : "#000000"}
            onChange={(e) => syncFromHex(e.target.value)}
            className="h-12 w-16 cursor-pointer rounded border border-zinc-200 bg-white dark:border-zinc-700"
          />
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            HEX
            <input
              value={hex}
              onChange={(e) => syncFromHex(e.target.value)}
              className="w-32 rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          {!rgb && <span className="text-sm text-red-500">{m.invalidHex}</span>}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.hue}
            <input
              type="number"
              min={0}
              max={360}
              value={hsl.h}
              onChange={(e) => syncFromHsl({ h: Math.min(360, Math.max(0, Number(e.target.value) || 0)) })}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.saturation}
            <input
              type="number"
              min={0}
              max={100}
              value={hsl.s}
              onChange={(e) => syncFromHsl({ s: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.lightness}
            <input
              type="number"
              min={0}
              max={100}
              value={hsl.l}
              onChange={(e) => syncFromHsl({ l: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        </div>
      </Panel>

      {rgb && (
        <>
          <Panel title={t.ui.preview}>
            <div
              className="h-32 w-full rounded-lg border border-zinc-200 dark:border-zinc-800"
              style={{ backgroundColor: rgbToHex(rgb) }}
            />
          </Panel>
          <Panel title={m.resultTitle}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {outputs.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-800"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-400">{item.label}</p>
                    <p className="truncate font-mono text-sm text-zinc-800 dark:text-zinc-200">
                      {item.value}
                    </p>
                  </div>
                  <CopyButton text={item.value} />
                </li>
              ))}
            </ul>
            <ActionButton onClick={() => navigator.clipboard.writeText(outputs.map((i) => `${i.label}: ${i.value}`).join("\n"))}>
              {m.copyAll}
            </ActionButton>
          </Panel>
        </>
      )}
    </div>
  );
}
