"use client";

import { useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
} from "@/components/ui/image-ui";
import { RegionSelect, type PercentRegion } from "@/components/image-region-select";
import { useGeneratedImage, useSourceImage } from "@/lib/use-source-image";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
  formatBytes,
  outputFilename,
} from "@/lib/image";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { imageCropperMessages } from "./messages";

export default function ImageCropperTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <CropperWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function CropperWorkspace({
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
  const m = imageCropperMessages[locale];
  const aspects: { label: string; value: number | null }[] = [
    { label: m.aspectFree, value: null },
    { label: "1:1", value: 1 },
    { label: "4:3", value: 4 / 3 },
    { label: "3:4", value: 3 / 4 },
    { label: "16:9", value: 16 / 9 },
  ];
  const [region, setRegion] = useState<PercentRegion>({ x: 10, y: 10, w: 80, h: 80 });

  const pixel = {
    x: Math.round((region.x / 100) * img.naturalWidth),
    y: Math.round((region.y / 100) * img.naturalHeight),
    w: Math.max(1, Math.round((region.w / 100) * img.naturalWidth)),
    h: Math.max(1, Math.round((region.h / 100) * img.naturalHeight)),
  };

  const result = useGeneratedImage(
    region.w > 1 && region.h > 1,
    async () => {
      const canvas = createCanvas(pixel.w, pixel.h);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.drawImage(img, pixel.x, pixel.y, pixel.w, pixel.h, 0, 0, pixel.w, pixel.h);
      return canvasToBlob(canvas, "image/png");
    },
    [img, region],
  );

  const applyAspect = (aspect: number | null) => {
    if (aspect === null) return;
    const centerX = region.x + region.w / 2;
    const centerY = region.y + region.h / 2;
    const imageAspect = img.naturalWidth / img.naturalHeight;
    let w = region.w;
    let h = (w * imageAspect) / aspect;
    if (h > 90) {
      h = 90;
      w = (h * aspect) / imageAspect;
    }
    setRegion({
      x: Math.min(95, Math.max(0, centerX - w / 2)),
      y: Math.min(95, Math.max(0, centerY - h / 2)),
      w,
      h,
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.regionTitle} actions={<ActionButton onClick={onReset}>{t.ui.replaceImage}</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="flex flex-wrap gap-2">
          {aspects.map((item) => (
            <ActionButton key={item.label} onClick={() => applyAspect(item.value)}>
              {item.label}
            </ActionButton>
          ))}
        </div>
        <p className="text-xs text-zinc-400">
          {formatMessage(m.regionHint, { w: pixel.w, h: pixel.h })}
        </p>
        <div className="flex justify-center rounded-md bg-zinc-50 p-4 dark:bg-zinc-950/60">
          <RegionSelect src={url} alt={m.regionAlt} region={region} onChange={setRegion} />
        </div>
      </Panel>

      {result && (
        <Panel
          title={m.resultTitle}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, "-cropped", "png"))
              }
            >
              {m.downloadPng}
            </ActionButton>
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.url}
            alt={m.resultAlt}
            className="max-h-80 max-w-full rounded-md border border-zinc-200 object-contain dark:border-zinc-800"
          />
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {formatMessage(m.outputInfo, {
              w: pixel.w,
              h: pixel.h,
              size: formatBytes(result.blob.size),
            })}
          </p>
        </Panel>
      )}
    </div>
  );
}
