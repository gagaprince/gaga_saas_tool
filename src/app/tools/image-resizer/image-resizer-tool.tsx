"use client";

import { useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
  ImagePreview,
} from "@/components/ui/image-ui";
import { useGeneratedImage, useSourceImage } from "@/lib/use-source-image";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
  formatBytes,
  outputFilename,
} from "@/lib/image";

export default function ImageResizerTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <ResizerWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function ResizerWorkspace({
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
  const [width, setWidth] = useState(img.naturalWidth);
  const [height, setHeight] = useState(img.naturalHeight);
  const [lockRatio, setLockRatio] = useState(true);
  const ratio = img.naturalWidth / img.naturalHeight;

  const result = useGeneratedImage(
    true,
    async () => {
      const targetWidth = Math.max(1, Math.round(width));
      const targetHeight = Math.max(1, Math.round(height));
      const canvas = createCanvas(targetWidth, targetHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      return canvasToBlob(canvas, "image/png");
    },
    [img, width, height],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title="尺寸设置" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            宽度（px）
            <input
              type="number"
              min={1}
              value={width}
              onChange={(e) => {
                const next = Math.max(1, Number(e.target.value) || 1);
                setWidth(next);
                if (lockRatio) setHeight(Math.round(next / ratio));
              }}
              className="w-28 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <span className="pb-2 text-zinc-400">×</span>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            高度（px）
            <input
              type="number"
              min={1}
              value={height}
              onChange={(e) => {
                const next = Math.max(1, Number(e.target.value) || 1);
                setHeight(next);
                if (lockRatio) setWidth(Math.round(next * ratio));
              }}
              className="w-28 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={lockRatio}
              onChange={(e) => setLockRatio(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            锁定宽高比
          </label>
          <div className="flex gap-2 pb-1">
            <ActionButton
              onClick={() => {
                setWidth(Math.round(img.naturalWidth * 0.5));
                setHeight(Math.round(img.naturalHeight * 0.5));
              }}
            >
              50%
            </ActionButton>
            <ActionButton
              onClick={() => {
                setWidth(img.naturalWidth);
                setHeight(img.naturalHeight);
              }}
            >
              原始尺寸
            </ActionButton>
          </div>
        </div>
      </Panel>

      <Panel title="预览">
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt="原图" />
          {result ? (
            <ImagePreview src={result.url} alt="缩放结果" />
          ) : (
            <div className="flex items-center justify-center rounded-md bg-zinc-50 p-4 text-sm text-zinc-400 dark:bg-zinc-950/60">
              正在生成…
            </div>
          )}
        </div>
      </Panel>

      {result && (
        <Panel
          title="输出结果"
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, `-${width}x${height}`, "png"))
              }
            >
              下载 PNG
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            输出尺寸 {width} × {height}，文件大小 {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
