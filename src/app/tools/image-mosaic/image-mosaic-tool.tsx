"use client";

import { useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
  RangeField,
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

export default function ImageMosaicTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <MosaicWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function MosaicWorkspace({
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
  const [region, setRegion] = useState<PercentRegion>({ x: 25, y: 25, w: 50, h: 50 });
  const [block, setBlock] = useState(16);

  const pixel = {
    x: Math.round((region.x / 100) * img.naturalWidth),
    y: Math.round((region.y / 100) * img.naturalHeight),
    w: Math.max(1, Math.round((region.w / 100) * img.naturalWidth)),
    h: Math.max(1, Math.round((region.h / 100) * img.naturalHeight)),
  };

  const result = useGeneratedImage(
    region.w > 1 && region.h > 1,
    async () => {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.drawImage(img, 0, 0);

      const small = createCanvas(
        Math.max(1, Math.round(pixel.w / block)),
        Math.max(1, Math.round(pixel.h / block)),
      );
      const smallCtx = small.getContext("2d");
      if (!smallCtx) throw new Error("画布初始化失败");
      smallCtx.drawImage(canvas, pixel.x, pixel.y, pixel.w, pixel.h, 0, 0, small.width, small.height);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(pixel.x, pixel.y, pixel.w, pixel.h);
      ctx.drawImage(small, 0, 0, small.width, small.height, pixel.x, pixel.y, pixel.w, pixel.h);
      ctx.imageSmoothingEnabled = true;
      return canvasToBlob(canvas, "image/png");
    },
    [img, region, block],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title="打码区域" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <RangeField
          label="马赛克块大小（输出像素）"
          min={4}
          max={60}
          value={block}
          onChange={setBlock}
          display={`${block}px`}
        />
        <p className="text-xs text-zinc-400">
          在图片上拖拽选择需要打码的区域，当前选区 {pixel.w} × {pixel.h} px
        </p>
        <div className="flex justify-center rounded-md bg-zinc-50 p-4 dark:bg-zinc-950/60">
          <RegionSelect src={url} alt="打码框选" region={region} onChange={setRegion} />
        </div>
      </Panel>

      {result && (
        <Panel
          title="打码结果"
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, "-mosaic", "png"))
              }
            >
              下载 PNG
            </ActionButton>
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.url}
            alt="打码结果"
            className="max-h-96 max-w-full rounded-md border border-zinc-200 object-contain dark:border-zinc-800"
          />
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            文件大小 {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
