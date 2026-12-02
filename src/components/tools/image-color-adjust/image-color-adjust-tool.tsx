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
  formatBytes,
  outputFilename,
} from "@/lib/image";
import { useI18n } from "@/i18n/locale-provider";
import { imageColorAdjustMessages } from "./messages";

export default function ImageColorAdjustTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <AdjustWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function AdjustWorkspace({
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
  const m = imageColorAdjustMessages[locale];
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) grayscale(${grayscale}%) sepia(${sepia}%)`;
      ctx.drawImage(img, 0, 0);
      ctx.filter = "none";
      return canvasToBlob(canvas, "image/png");
    },
    [img, brightness, contrast, saturate, grayscale, sepia],
  );

  const resetSettings = () => {
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
    setGrayscale(0);
    setSepia(0);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.settingsTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton onClick={resetSettings}>{m.resetParams}</ActionButton>
            <ActionButton onClick={onReset}>{t.ui.replaceImage}</ActionButton>
          </div>
        }
      >
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <RangeField label={m.brightness} min={0} max={200} value={brightness} onChange={setBrightness} display={`${brightness}%`} />
          <RangeField label={m.contrast} min={0} max={200} value={contrast} onChange={setContrast} display={`${contrast}%`} />
          <RangeField label={m.saturate} min={0} max={200} value={saturate} onChange={setSaturate} display={`${saturate}%`} />
          <RangeField label={m.grayscale} min={0} max={100} value={grayscale} onChange={setGrayscale} display={`${grayscale}%`} />
          <RangeField label={m.sepia} min={0} max={100} value={sepia} onChange={setSepia} display={`${sepia}%`} />
        </div>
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
          title={t.ui.outputResult}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, "-adjusted", "png"))
              }
            >
              {m.downloadPng}
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {t.ui.fileSize} {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
