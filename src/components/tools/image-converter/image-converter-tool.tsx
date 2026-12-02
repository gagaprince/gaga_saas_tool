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
import { imageConverterMessages } from "./messages";

const LOSSY: OutputFormat[] = ["jpeg", "webp", "avif"];

export default function ImageConverterTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <ConverterWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function ConverterWorkspace({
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
  const m = imageConverterMessages[locale];
  const [format, setFormat] = useState<OutputFormat>("png");
  const [quality, setQuality] = useState(0.92);

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      if (format === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      return canvasToBlob(
        canvas,
        mimeOf(format),
        LOSSY.includes(format) ? quality : undefined,
      );
    },
    [img, format, quality],
  );

  const ext = format === "jpeg" ? "jpg" : format;

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.settingsTitle} actions={<ActionButton onClick={onReset}>{t.ui.replaceImage}</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.targetFormat}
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
          {LOSSY.includes(format) && (
            <RangeField
              label={m.quality}
              min={0.1}
              max={1}
              step={0.02}
              value={quality}
              onChange={setQuality}
              display={`${Math.round(quality * 100)}%`}
            />
          )}
        </div>
        <p className="text-xs text-zinc-400">
          {m.hint}
        </p>
      </Panel>

      <Panel title={t.ui.preview}>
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
                downloadBlob(result.blob, outputFilename(file.name, "", ext))
              }
            >
              {formatMessage(m.download, { ext: ext.toUpperCase() })}
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {formatMessage(m.resultInfo, {
              size: formatBytes(result.blob.size),
              mime: result.blob.type,
            })}
          </p>
        </Panel>
      )}
    </div>
  );
}
