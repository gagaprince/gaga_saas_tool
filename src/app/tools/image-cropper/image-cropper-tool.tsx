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

const ASPECTS: { label: string; value: number | null }[] = [
  { label: "自由", value: null },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:4", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
];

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
      <Panel title="裁剪区域" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="flex flex-wrap gap-2">
          {ASPECTS.map((item) => (
            <ActionButton key={item.label} onClick={() => applyAspect(item.value)}>
              {item.label}
            </ActionButton>
          ))}
        </div>
        <p className="text-xs text-zinc-400">
          在图片上按住鼠标拖拽即可重新框选，当前选区 {pixel.w} × {pixel.h} px
        </p>
        <div className="flex justify-center rounded-md bg-zinc-50 p-4 dark:bg-zinc-950/60">
          <RegionSelect src={url} alt="裁剪框选" region={region} onChange={setRegion} />
        </div>
      </Panel>

      {result && (
        <Panel
          title="裁剪结果"
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, "-cropped", "png"))
              }
            >
              下载 PNG
            </ActionButton>
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.url}
            alt="裁剪结果"
            className="max-h-80 max-w-full rounded-md border border-zinc-200 object-contain dark:border-zinc-800"
          />
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            输出尺寸 {pixel.w} × {pixel.h}，文件大小 {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
