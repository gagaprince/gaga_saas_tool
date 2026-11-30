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

export default function ImageRotateTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <RotateWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function RotateWorkspace({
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
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  const result = useGeneratedImage(
    true,
    async () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      const swapped = rotation === 90 || rotation === 270;
      const canvas = createCanvas(swapped ? height : width, swapped ? width : height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -width / 2, -height / 2);
      return canvasToBlob(canvas, "image/png");
    },
    [img, rotation, flipH, flipV],
  );

  const changed = rotation !== 0 || flipH || flipV;

  return (
    <div className="flex flex-col gap-5">
      <Panel title="变换操作" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="flex flex-wrap gap-2">
          <ActionButton onClick={() => setRotation((r) => (r + 270) % 360)}>
            ↺ 左旋 90°
          </ActionButton>
          <ActionButton onClick={() => setRotation((r) => (r + 90) % 360)}>
            ↻ 右旋 90°
          </ActionButton>
          <ActionButton onClick={() => setRotation((r) => (r + 180) % 360)}>
            旋转 180°
          </ActionButton>
          <ActionButton variant={flipH ? "primary" : "ghost"} onClick={() => setFlipH((v) => !v)}>
            水平翻转
          </ActionButton>
          <ActionButton variant={flipV ? "primary" : "ghost"} onClick={() => setFlipV((v) => !v)}>
            垂直翻转
          </ActionButton>
          <ActionButton
            onClick={() => {
              setRotation(0);
              setFlipH(false);
              setFlipV(false);
            }}
          >
            复位
          </ActionButton>
        </div>
      </Panel>

      <Panel title="预览">
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt="原图" />
          {result ? (
            <ImagePreview src={result.url} alt="变换结果" />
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
              disabled={!changed}
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, "-rotated", "png"))
              }
            >
              下载 PNG
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {changed
              ? `旋转 ${rotation}°${flipH ? "，已水平翻转" : ""}${flipV ? "，已垂直翻转" : ""}，${formatBytes(result.blob.size)}`
              : "当前与原图一致，调整后即可下载"}
          </p>
        </Panel>
      )}
    </div>
  );
}
