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
  FORMAT_OPTIONS,
  formatBytes,
  isEncodeSupported,
  mimeOf,
  outputFilename,
  type OutputFormat,
} from "@/lib/image";

const LOSSY: OutputFormat[] = ["jpeg", "webp", "avif"];

export default function ImageConverterTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <ConverterWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function ConverterWorkspace({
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
  const [format, setFormat] = useState<OutputFormat>("png");
  const [quality, setQuality] = useState(0.92);

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      if (format === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      return canvasToBlob(
        canvas,
        mimeOf(format),
        LOSSY.includes(format) ? quality : undefined,
      );
    },
    [img, format, quality],
  );

  const ext = format === "jpeg" ? "jpg" : format;

  return (
    <div className="flex flex-col gap-5">
      <Panel title="转换设置" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            目标格式
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {FORMAT_OPTIONS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={!isEncodeSupported(option.mime)}
                >
                  {option.label}
                  {isEncodeSupported(option.mime) ? "" : "（当前浏览器不支持编码）"}
                </option>
              ))}
            </select>
          </label>
          {LOSSY.includes(format) && (
            <RangeField
              label="输出质量"
              min={0.1}
              max={1}
              step={0.02}
              value={quality}
              onChange={setQuality}
              display={`${Math.round(quality * 100)}%`}
            />
          )}
        </div>
        <p className="text-xs text-zinc-400">
          转为 JPG 时透明区域会填充白色；PNG 为无损格式并保留透明通道。
        </p>
      </Panel>

      <Panel title="预览">
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt="原图" />
          {result ? (
            <ImagePreview src={result.url} alt="转换结果" />
          ) : (
            <div className="flex items-center justify-center rounded-md bg-zinc-50 p-4 text-sm text-zinc-400 dark:bg-zinc-950/60">
              正在生成…
            </div>
          )}
        </div>
      </Panel>

      {result && (
        <Panel
          title="转换结果"
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, "", ext))
              }
            >
              下载 {ext.toUpperCase()}
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            新文件 {formatBytes(result.blob.size)}，MIME：{result.blob.type}
          </p>
        </Panel>
      )}
    </div>
  );
}
