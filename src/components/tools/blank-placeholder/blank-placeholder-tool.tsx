"use client";

import { useState } from "react";
import { ActionButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { canvasToBlob, createCanvas, downloadBlob } from "@/lib/image";
import { useGeneratedImage } from "@/lib/use-source-image";
import { ImagePreview } from "@/components/ui/image-ui";
import { useI18n } from "@/i18n/locale-provider";
import { blankPlaceholderMessages } from "./messages";

type Format = "png" | "jpeg";

export default function BlankPlaceholderTool() {
  const { t, locale } = useI18n();
  const m = blankPlaceholderMessages[locale];
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [color, setColor] = useState("#e5e7eb");
  const [withLabel, setWithLabel] = useState(true);
  const [transparent, setTransparent] = useState(false);
  const [format, setFormat] = useState<Format>("png");

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      if (!transparent) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
      }
      if (withLabel && !transparent) {
        const fontSize = Math.max(14, Math.min(width, height) / 10);
        ctx.fillStyle = "#9ca3af";
        ctx.font = `${fontSize}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${width} × ${height}`, width / 2, height / 2);
      }
      return canvasToBlob(canvas, `image/${format}`, transparent ? 1 : 0.92);
    },
    [width, height, color, withLabel, transparent, format],
  );

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title={m.paramsTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.width}><input type="number" min={1} max={4000} value={width} onChange={(e) => setWidth(Math.max(1, Number(e.target.value) || 1))} className={`${inputClass} w-28`} /></Field>
          <Field label={m.height}><input type="number" min={1} max={4000} value={height} onChange={(e) => setHeight(Math.max(1, Number(e.target.value) || 1))} className={`${inputClass} w-28`} /></Field>
          <Field label={m.format}>
            <select value={format} onChange={(e) => setFormat(e.target.value as Format)} className={inputClass}>
              <option value="png">PNG</option>
              <option value="jpeg">JPEG</option>
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input type="checkbox" checked={withLabel} onChange={(e) => setWithLabel(e.target.checked)} disabled={transparent} className="h-4 w-4 accent-brand" />
            {m.showLabel}
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} disabled={format === "jpeg"} className="h-4 w-4 accent-brand" />
            {m.transparent}
          </label>
        </div>
        {!transparent && (
          <Field label={m.background}>
            <span className="flex items-center gap-2">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-zinc-200 dark:border-zinc-700" />
              <input value={color} onChange={(e) => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) setColor(e.target.value); }} className={`${inputClass} w-24 font-mono`} />
            </span>
          </Field>
        )}
        <ActionButton
          variant="primary"
          disabled={!result}
          onClick={() => result && downloadBlob(result.blob, `placeholder-${width}x${height}.${format}`)}
        >
          {m.download}
        </ActionButton>
      </Panel>
      <Panel title={t.ui.preview}>
        {result && <ImagePreview src={result.url} alt={m.previewAlt} checkerboard={transparent} />}
      </Panel>
    </div>
  );
}
