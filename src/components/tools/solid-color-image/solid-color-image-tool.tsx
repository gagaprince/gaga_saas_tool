"use client";

import { useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import { ImagePreview } from "@/components/ui/image-ui";
import { useGeneratedImage } from "@/lib/use-source-image";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
  formatBytes,
} from "@/lib/image";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { solidColorImageMessages } from "./messages";

const PRESETS = ["#009a61", "#171717", "#ffffff", "#2563eb", "#f59e0b", "#ef4444"];

export default function SolidColorImageTool() {
  const { locale } = useI18n();
  const m = solidColorImageMessages[locale];
  const [color, setColor] = useState("#009a61");
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return canvasToBlob(canvas, "image/png");
    },
    [color, width, height],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.settingsTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.color}
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 w-16 cursor-pointer rounded border border-zinc-200 bg-white dark:border-zinc-700"
            />
            <input
              value={color}
              onChange={(e) => {
                if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) setColor(e.target.value);
              }}
              className="w-24 rounded-md border border-zinc-200 bg-white px-2 py-1.5 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.widthLabel}
            <input
              type="number"
              min={1}
              max={8000}
              value={width}
              onChange={(e) => setWidth(Math.min(8000, Math.max(1, Number(e.target.value) || 1)))}
              className="w-28 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.heightLabel}
            <input
              type="number"
              min={1}
              max={8000}
              value={height}
              onChange={(e) => setHeight(Math.min(8000, Math.max(1, Number(e.target.value) || 1)))}
              className="w-28 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setColor(preset)}
              className={`h-8 w-8 rounded-full border ${color === preset ? "ring-2 ring-brand ring-offset-2 dark:ring-offset-zinc-900" : "border-zinc-300"}`}
              style={{ backgroundColor: preset }}
              aria-label={formatMessage(m.chooseColor, { color: preset })}
            />
          ))}
        </div>
      </Panel>

      {result && (
        <Panel
          title={formatMessage(m.previewTitle, { width, height })}
          actions={
            <ActionButton
              variant="primary"
              onClick={() => downloadBlob(result.blob, `solid-${color.slice(1)}-${width}x${height}.png`)}
            >
              {m.downloadPng}
            </ActionButton>
          }
        >
          <ImagePreview src={result.url} alt={m.resultAlt} />
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {formatMessage(m.outputInfo, {
              color,
              size: formatBytes(result.blob.size),
            })}
          </p>
        </Panel>
      )}
    </div>
  );
}
