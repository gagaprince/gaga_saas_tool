"use client";

import { useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
} from "@/components/ui/image-ui";
import { useSourceImage } from "@/lib/use-source-image";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
} from "@/lib/image";

const FAVICON_SIZES = [
  { size: 16, label: "16 × 16", note: "浏览器标签页" },
  { size: 32, label: "32 × 32", note: "经典 favicon" },
  { size: 48, label: "48 × 48", note: "Windows 磁贴" },
  { size: 64, label: "64 × 64", note: "高 DPI 标签页" },
  { size: 180, label: "180 × 180", note: "apple-touch-icon" },
  { size: 192, label: "192 × 192", note: "Android / PWA" },
  { size: 512, label: "512 × 512", note: "PWA 大图标" },
];

export default function FaviconGeneratorTool() {
  const source = useSourceImage();
  const [busy, setBusy] = useState(false);

  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint="建议使用正方形 PNG，透明背景效果最佳" />;
  }

  const renderAt = async (size: number): Promise<Blob> => {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("画布初始化失败");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source.img!, 0, 0, size, size);
    return canvasToBlob(canvas, "image/png");
  };

  const downloadOne = async (size: number) => {
    const blob = await renderAt(size);
    downloadBlob(blob, `favicon-${size}x${size}.png`);
  };

  const downloadAll = async () => {
    setBusy(true);
    for (const item of FAVICON_SIZES) {
      await downloadOne(item.size);
      await new Promise((resolve) => window.setTimeout(resolve, 250));
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="源图"
        actions={
          <div className="flex gap-2">
            <ActionButton variant="primary" disabled={busy} onClick={downloadAll}>
              {busy ? "打包下载中…" : "一键下载全部尺寸"}
            </ActionButton>
            <ActionButton onClick={source.reset}>更换图片</ActionButton>
          </div>
        }
      >
        <FileMeta
          name={source.file.name}
          width={source.width}
          height={source.height}
          size={source.file.size}
        />
        <p className="text-xs text-zinc-400">
          浏览器可能询问「允许下载多个文件」，请选择允许；输出均为 PNG，现代浏览器可直接作为 favicon 使用。
        </p>
      </Panel>

      <Panel title="尺寸清单（点击单张下载）">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {FAVICON_SIZES.map((item) => (
            <li
              key={item.size}
              className="flex flex-col items-center gap-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={source.url}
                alt={`${item.size}px 预览`}
                style={{ width: Math.min(64, item.size), height: Math.min(64, item.size) }}
                className="object-contain"
              />
              <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{item.label}</span>
              <span className="text-xs text-zinc-400">{item.note}</span>
              <ActionButton onClick={() => downloadOne(item.size)}>下载</ActionButton>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
