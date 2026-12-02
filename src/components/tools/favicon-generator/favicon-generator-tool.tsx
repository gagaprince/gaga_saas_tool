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
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { faviconGeneratorMessages } from "./messages";

const FAVICON_SIZES = [
  { size: 16, noteKey: "noteTab" },
  { size: 32, noteKey: "noteClassic" },
  { size: 48, noteKey: "noteTile" },
  { size: 64, noteKey: "noteDpi" },
  { size: 180, noteKey: "noteApple" },
  { size: 192, noteKey: "noteAndroid" },
  { size: 512, noteKey: "notePwa" },
] as const;

type FaviconNoteKey =
  | "noteTab"
  | "noteClassic"
  | "noteTile"
  | "noteDpi"
  | "noteApple"
  | "noteAndroid"
  | "notePwa";

export default function FaviconGeneratorTool() {
  const { t, locale } = useI18n();
  const m = faviconGeneratorMessages[locale];
  const source = useSourceImage();
  const [busy, setBusy] = useState(false);

  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint={m.dropzoneHint} />;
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
        title={m.sourceTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton variant="primary" disabled={busy} onClick={downloadAll}>
              {busy ? m.downloading : m.downloadAll}
            </ActionButton>
            <ActionButton onClick={source.reset}>{t.ui.replaceImage}</ActionButton>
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
          {m.multiDownloadHint}
        </p>
      </Panel>

      <Panel title={m.sizeListTitle}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {FAVICON_SIZES.map((item) => (
            <li
              key={item.size}
              className="flex flex-col items-center gap-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={source.url}
                alt={formatMessage(m.previewAlt, { size: item.size })}
                style={{ width: Math.min(64, item.size), height: Math.min(64, item.size) }}
                className="object-contain"
              />
              <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{item.size} × {item.size}</span>
              <span className="text-xs text-zinc-400">{m[item.noteKey as FaviconNoteKey]}</span>
              <ActionButton onClick={() => downloadOne(item.size)}>{t.ui.download}</ActionButton>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
