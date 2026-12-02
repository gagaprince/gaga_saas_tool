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
import { useI18n } from "@/i18n/locale-provider";
import { imageWatermarkMessages } from "./messages";

type Position = "tl" | "tc" | "tr" | "ml" | "mc" | "mr" | "bl" | "bc" | "br";
type Mode = "single" | "tile";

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
  const { t, locale } = useI18n();
  const m = imageWatermarkMessages[locale];
  const positions: { value: Position; label: string }[] = [
    { value: "tl", label: m.posTl },
    { value: "tc", label: m.posTc },
    { value: "tr", label: m.posTr },
    { value: "ml", label: m.posMl },
    { value: "mc", label: m.posMc },
    { value: "mr", label: m.posMr },
    { value: "bl", label: m.posBl },
    { value: "bc", label: m.posBc },
    { value: "br", label: m.posBr },
  ];
  const [text, setText] = useState(m.defaultText);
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
      <Panel title={m.settingsTitle} actions={<ActionButton onClick={onReset}>{t.ui.replaceImage}</ActionButton>}>
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.textLabel}
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={m.textPlaceholder}
              className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.textColor}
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
            { value: "single", label: m.modeSingle },
            { value: "tile", label: m.modeTile },
          ]}
          value={mode}
          onChange={setMode}
        />
        {mode === "single" && (
          <div className="grid grid-cols-3 gap-2 sm:max-w-xs">
            {positions.map((item) => (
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
            label={m.fontSize}
            min={10}
            max={96}
            value={fontSize}
            onChange={setFontSize}
            display={`${fontSize}px`}
          />
          <RangeField
            label={m.opacity}
            min={0.1}
            max={1}
            step={0.05}
            value={opacity}
            onChange={setOpacity}
            display={`${Math.round(opacity * 100)}%`}
          />
        </div>
      </Panel>

      <Panel title={t.ui.preview}>
        <div className="grid gap-4 lg:grid-cols-2">
          <ImagePreview src={url} alt={t.ui.originalImage} />
          {result ? (
            <ImagePreview src={result.url} alt={m.resultAlt} />
          ) : (
            <div className="flex items-center justify-center rounded-md bg-zinc-50 p-4 text-sm text-zinc-400 dark:bg-zinc-950/60">
              {t.ui.generating}
            </div>
          )}
        </div>
      </Panel>

      {result && (
        <Panel
          title={t.ui.outputResult}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(file.name, "-watermark", "png"))
              }
            >
              {m.downloadPng}
            </ActionButton>
          }
        >
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {t.ui.fileSize} {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
