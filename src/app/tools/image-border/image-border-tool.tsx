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

export default function ImageBorderTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <BorderWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function BorderWorkspace({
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
  const [width, setWidth] = useState(20);
  const [color, setColor] = useState("#ffffff");

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(
        img.naturalWidth + width * 2,
        img.naturalHeight + width * 2,
      );
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, width, width);
      return canvasToBlob(canvas, "image/png");
    },
    [img, width, color],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title="边框设置" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <RangeField
            label="边框宽度（四周）"
            min={0}
            max={200}
            value={width}
            onChange={setWidth}
            display={`${width}px`}
          />
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            边框颜色
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 w-16 cursor-pointer rounded border border-zinc-200 bg-white dark:border-zinc-700"
            />
            <span className="font-mono text-xs text-zinc-400">{color}</span>
          </label>
        </div>
      </Panel>

      <Panel title="预览">
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt="原图" />
          {result ? (
            <ImagePreview src={result.url} alt="加边框结果" />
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
                downloadBlob(result.blob, outputFilename(file.name, "-border", "png"))
              }
            >
              下载 PNG
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            输出尺寸 {img.naturalWidth + width * 2} × {img.naturalHeight + width * 2}，
            文件大小 {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
