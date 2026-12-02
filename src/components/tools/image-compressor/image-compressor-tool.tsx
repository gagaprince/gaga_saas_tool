"use client";

import { useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
  ImagePreview,
  RangeField,
} from "@/components/ui/image-ui";
import { useGeneratedImage, useSourceImage } from "@/lib/use-source-image";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
  FORMAT_OPTIONS,
  formatBytes,
  isEncodeSupported,
  mimeOf,
  outputFilename,
  type OutputFormat,
} from "@/lib/image";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { imageCompressorMessages } from "./messages";

export default function ImageCompressorTool() {
  const source = useSourceImage();

  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }

  return (
    <CompressorWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function CompressorWorkspace({
  img,
  file,
  url,
  onReset,
}: {
  img: HTMLImageElement;
  file: File;
  url: string;
  onReset: () => void;
}) {
  const { t, locale } = useI18n();
  const m = imageCompressorMessages[locale];
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState(0);
  const [format, setFormat] = useState<OutputFormat>("jpeg");

  const result = useGeneratedImage(
    true,
    async () => {
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      if (maxWidth > 0 && width > maxWidth) {
        height = Math.round(height * (maxWidth / width));
        width = maxWidth;
      }
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      if (format === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);
      return canvasToBlob(canvas, mimeOf(format), quality);
    },
    [img, quality, maxWidth, format],
  );

  const saved = result
    ? Math.round((1 - result.blob.size / file.size) * 100)
    : 0;
  const ext = format === "jpeg" ? "jpg" : format;

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.settingsTitle}
        actions={
          <ActionButton onClick={onReset}>{t.ui.replaceImage}</ActionButton>
        }
      >
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <RangeField
            label={m.quality}
            min={0.1}
            max={1}
            step={0.05}
            value={quality}
            onChange={setQuality}
            display={`${Math.round(quality * 100)}%`}
          />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-zinc-600 dark:text-zinc-300">
              {m.maxWidth}
            </span>
            <input
              type="number"
              min={0}
              step={100}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Math.max(0, Number(e.target.value) || 0))}
              className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          {m.outputFormat}
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as OutputFormat)}
            className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
          >
            {FORMAT_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={!isEncodeSupported(option.mime)}
              >
                {option.label}
                {isEncodeSupported(option.mime) ? "" : m.unsupported}
              </option>
            ))}
          </select>
        </label>
      </Panel>

      <Panel title={m.previewTitle}>
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt={t.ui.originalImage} />
          {result ? (
            <ImagePreview src={result.url} alt={m.resultAlt} />
          ) : (
            <div className="flex items-center justify-center rounded-md bg-zinc-50 p-4 text-sm text-zinc-400 dark:bg-zinc-950/60">
              {t.ui.generating}
            </div>
          )}
        </div>
      </Panel>

      {result && (
        <Panel
          title={m.resultTitle}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(
                  result.blob,
                  outputFilename(file.name, "-compressed", ext),
                )
              }
            >
              {m.downloadImage}
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {formatBytes(file.size)} → {formatBytes(result.blob.size)}
            <span
              className={`ml-2 font-medium ${
                saved >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"
              }`}
            >
              {saved >= 0
                ? formatMessage(m.reduced, { percent: saved })
                : formatMessage(m.increased, { percent: Math.abs(saved) })}
            </span>
          </p>
        </Panel>
      )}
    </div>
  );
}
