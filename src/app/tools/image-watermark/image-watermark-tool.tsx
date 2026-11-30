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

type Position = "tl" | "tc" | "tr" | "ml" | "mc" | "mr" | "bl" | "bc" | "br";
type Mode = "single" | "tile";

const POSITIONS: { value: Position; label: string }[] = [
  { value: "tl", label: "左上" },
  { value: "tc", label: "上中" },
  { value: "tr", label: "右上" },
  { value: "ml", label: "左中" },
  { value: "mc", label: "居中" },
  { value: "mr", label: "右中" },
  { value: "bl", label: "左下" },
  { value: "bc", label: "下中" },
  { value: "br", label: "右下" },
];

export default function ImageWatermarkTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }
  return (
    <WatermarkWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function WatermarkWorkspace({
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
  const [text, setText] = useState("小工具站");
  const [position, setPosition] = useState<Position>("br");
  const [mode, setMode] = useState<Mode>("single");
  const [fontSize, setFontSize] = useState(28);
  const [opacity, setOpacity] = useState(0.6);
  const [color, setColor] = useState("#ffffff");

  const result = useGeneratedImage(
    true,
    async () => {
      const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.drawImage(img, 0, 0);
      if (!text.trim()) return canvasToBlob(canvas, "image/png");

      const scale = Math.max(1, img.naturalWidth / 1000);
      const size = Math.round(fontSize * scale);
      ctx.font = `600 ${size}px ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      const padding = Math.round(size * 0.8);
      const metrics = ctx.measureText(text);

      const placeAt = (x: number, y: number) => ctx.fillText(text, x, y);
      if (mode === "tile") {
        const stepX = metrics.width + size * 2;
        const stepY = size * 4;
        for (let y = stepY; y < canvas.height + stepY; y += stepY) {
          for (let x = 0; x < canvas.width + stepX; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-Math.PI / 9);
            placeAt(0, 0);
            ctx.restore();
          }
        }
      } else {
        const col = position[1];
        const row = position[0];
        const x =
          col === "l"
            ? padding
            : col === "r"
              ? canvas.width - metrics.width - padding
              : (canvas.width - metrics.width) / 2;
        const y =
          row === "t"
            ? padding + size
            : row === "b"
              ? canvas.height - padding
              : (canvas.height + size) / 2;
        placeAt(x, y);
      }
      ctx.globalAlpha = 1;
      return canvasToBlob(canvas, "image/png");
    },
    [img, text, position, mode, fontSize, opacity, color],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title="水印设置" actions={<ActionButton onClick={onReset}>更换图片</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            水印文字
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="输入水印文字"
              className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            文字颜色
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 w-16 cursor-pointer rounded border border-zinc-200 bg-white dark:border-zinc-700"
            />
          </label>
        </div>
        <SegmentedControl
          options={[
            { value: "single", label: "单点水印" },
            { value: "tile", label: "平铺水印" },
          ]}
          value={mode}
          onChange={setMode}
        />
        {mode === "single" && (
          <div className="grid grid-cols-3 gap-2 sm:max-w-xs">
            {POSITIONS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setPosition(item.value)}
                className={`rounded-md border px-2 py-1.5 text-xs transition-colors ${
                  position === item.value
                    ? "border-brand bg-emerald-50 text-brand dark:bg-emerald-950/30"
                    : "border-zinc-200 text-zinc-600 hover:text-brand dark:border-zinc-700 dark:text-zinc-300"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <RangeField
            label="字号（按 1000px 宽度等比缩放）"
            min={10}
            max={96}
            value={fontSize}
            onChange={setFontSize}
            display={`${fontSize}px`}
          />
          <RangeField
            label="不透明度"
            min={0.1}
            max={1}
            step={0.05}
            value={opacity}
            onChange={setOpacity}
            display={`${Math.round(opacity * 100)}%`}
          />
        </div>
      </Panel>

      <Panel title="预览">
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt="原图" />
          {result ? (
            <ImagePreview src={result.url} alt="水印结果" />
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
                downloadBlob(result.blob, outputFilename(file.name, "-watermark", "png"))
              }
            >
              下载 PNG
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
