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

export default function ImageBgRemoverTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint="适合白底等纯色背景的商品图、证件照" />;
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
      <Panel title="抠图参数" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <RangeField
          label="容差（与四角背景色的色差阈值，越大抠得越狠）"
          min={0}
          max={150}
          value={tolerance}
          onChange={setTolerance}
        />
        <p className="text-xs text-zinc-400">
          以图片四角颜色为背景基准做泛洪抠除，复杂渐变背景效果有限，结果输出为透明 PNG。
        </p>
      </Panel>

      <Panel title="预览（棋盘格表示透明区域）">
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt="原图" />
          {result ? (
            <ImagePreview src={result.url} alt="抠图结果" checkerboard />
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
                downloadBlob(result.blob, outputFilename(file.name, "-cutout", "png"))
              }
            >
              下载透明 PNG
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            文件大小 {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
