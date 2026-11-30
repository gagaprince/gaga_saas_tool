"use client";

import { useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
  ImagePreview,
  RangeField,
  SegmentedControl,
} from "@/components/ui/image-ui";
import { useGeneratedImage, useSourceImage } from "@/lib/use-source-image";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
  formatBytes,
  outputFilename,
} from "@/lib/image";

type Mode = "grayscale" | "monochrome";

export default function ImageGrayscaleTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <GrayscaleWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function GrayscaleWorkspace({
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
  const [mode, setMode] = useState<Mode>("grayscale");
  const [threshold, setThreshold] = useState(128);

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      if (mode === "grayscale") {
        ctx.filter = "grayscale(1)";
        ctx.drawImage(img, 0, 0);
        ctx.filter = "none";
      } else {
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
          const value = gray >= threshold ? 255 : 0;
          data[i] = value;
          data[i + 1] = value;
          data[i + 2] = value;
        }
        ctx.putImageData(imageData, 0, 0);
      }
      return canvasToBlob(canvas, "image/png");
    },
    [img, mode, threshold],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title="效果设置" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <SegmentedControl
          options={[
            { value: "grayscale", label: "灰度图（保留明暗层次）" },
            { value: "monochrome", label: "纯黑白（阈值二值化）" },
          ]}
          value={mode}
          onChange={setMode}
        />
        {mode === "monochrome" && (
          <RangeField
            label="黑白阈值"
            min={1}
            max={254}
            value={threshold}
            onChange={setThreshold}
            display={`${threshold}`}
          />
        )}
      </Panel>

      <Panel title="预览">
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt="原图" />
          {result ? (
            <ImagePreview src={result.url} alt="黑白化结果" />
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
                downloadBlob(result.blob, outputFilename(file.name, "-gray", "png"))
              }
            >
              下载 PNG
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {mode === "grayscale" ? "灰度模式" : "纯黑白模式"}，文件大小 {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
