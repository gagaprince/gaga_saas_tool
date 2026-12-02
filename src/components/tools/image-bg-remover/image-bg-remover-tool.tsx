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
  removeSolidBackground,
} from "@/lib/image";
import { useI18n } from "@/i18n/locale-provider";
import { imageBgRemoverMessages } from "./messages";

export default function ImageBgRemoverTool() {
  const { locale } = useI18n();
  const m0 = imageBgRemoverMessages[locale];
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint={m0.dropzoneHint} />;
  }
  return (
    <BgRemoverWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function BgRemoverWorkspace({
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
  const m = imageBgRemoverMessages[locale];
  const [tolerance, setTolerance] = useState(40);

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.drawImage(img, 0, 0);
      const cut = removeSolidBackground(canvas, tolerance);
      return canvasToBlob(cut, "image/png");
    },
    [img, tolerance],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.settingsTitle} actions={<ActionButton onClick={onReset}>{t.ui.replaceImage}</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <RangeField
          label={m.tolerance}
          min={0}
          max={150}
          value={tolerance}
          onChange={setTolerance}
        />
        <p className="text-xs text-zinc-400">
          {m.hint}
        </p>
      </Panel>

      <Panel title={m.previewTitle}>
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt={t.ui.originalImage} />
          {result ? (
            <ImagePreview src={result.url} alt={m.resultAlt} checkerboard />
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
                downloadBlob(result.blob, outputFilename(file.name, "-cutout", "png"))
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
