"use client";

import { useEffect, useRef, useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  ImageDropzone,
  ImagePreview,
  RangeField,
  SegmentedControl,
} from "@/components/ui/image-ui";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
  formatBytes,
  loadImage,
  outputFilename,
} from "@/lib/image";
import { useGeneratedImage } from "@/lib/use-source-image";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { imageMergeMessages } from "./messages";

interface MergeItem {
  file: File;
  img: HTMLImageElement;
  url: string;
}

type Direction = "vertical" | "horizontal";

export default function ImageMergeTool() {
  const { t, locale } = useI18n();
  const m = imageMergeMessages[locale];
  const [items, setItems] = useState<MergeItem[]>([]);
  const [direction, setDirection] = useState<Direction>("vertical");
  const [gap, setGap] = useState(12);
  const [background, setBackground] = useState("#ffffff");
  const itemsRef = useRef<MergeItem[]>([]);

  useEffect(() => {
    return () => itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
  }, []);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const addFiles = async (files: File[]) => {
    const loaded = await Promise.all(
      files.map(async (file) => ({
        file,
        img: await loadImage(file),
      })),
    );
    setItems((prev) => [
      ...prev,
      ...loaded.map((item) => ({ ...item, url: item.img.src })),
    ]);
  };

  const removeAt = (index: number) => {
    setItems((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const move = (index: number, delta: number) => {
    setItems((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const result = useGeneratedImage(
    items.length > 0,
    async () => {
      const vertical = direction === "vertical";
      const totalGap = gap * (items.length - 1);
      const width = vertical
        ? Math.max(...items.map((item) => item.img.naturalWidth))
        : items.reduce((sum, item) => sum + item.img.naturalWidth, 0) + totalGap;
      const height = vertical
        ? items.reduce((sum, item) => sum + item.img.naturalHeight, 0) + totalGap
        : Math.max(...items.map((item) => item.img.naturalHeight));
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("画布初始化失败");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
      let offset = 0;
      items.forEach((item) => {
        if (vertical) {
          ctx.drawImage(item.img, 0, offset);
          offset += item.img.naturalHeight + gap;
        } else {
          ctx.drawImage(item.img, offset, 0);
          offset += item.img.naturalWidth + gap;
        }
      });
      return canvasToBlob(canvas, "image/png");
    },
    [items, direction, gap, background],
  );

  if (items.length === 0) {
    return <ImageDropzone onFiles={addFiles} multiple hint={m.dropzoneHint} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.settingsTitle}>
        <SegmentedControl
          options={[
            { value: "vertical", label: m.directionVertical },
            { value: "horizontal", label: m.directionHorizontal },
          ]}
          value={direction}
          onChange={setDirection}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <RangeField label={m.gap} min={0} max={100} value={gap} onChange={setGap} display={`${gap}px`} />
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.background}
            <input
              type="color"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="h-9 w-16 cursor-pointer rounded border border-zinc-200 bg-white dark:border-zinc-700"
            />
          </label>
        </div>
      </Panel>

      <Panel
        title={formatMessage(m.listTitle, { count: items.length })}
        actions={
          <ActionButton
            onClick={() => {
              items.forEach((item) => URL.revokeObjectURL(item.url));
              setItems([]);
            }}
          >
            {t.ui.clear}
          </ActionButton>
        }
      >
        <ul className="flex flex-wrap gap-3">
          {items.map((item, index) => (
            <li key={item.url} className="relative w-28 rounded-md border border-zinc-200 p-2 dark:border-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.file.name} className="h-20 w-full object-contain" />
              <p className="mt-1 truncate text-xs text-zinc-400">{index + 1}. {item.file.name}</p>
              <div className="mt-1 flex justify-between">
                <button type="button" onClick={() => move(index, -1)} className="text-xs text-zinc-500 hover:text-brand" aria-label={m.moveForward}>
                  ←
                </button>
                <button type="button" onClick={() => removeAt(index)} className="text-xs text-red-500 hover:text-red-600" aria-label={m.remove}>
                  {m.remove}
                </button>
                <button type="button" onClick={() => move(index, 1)} className="text-xs text-zinc-500 hover:text-brand" aria-label={m.moveBackward}>
                  →
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <ImageDropzone onFiles={addFiles} multiple hint={m.addMoreHint} />
        </div>
      </Panel>

      {result && (
        <Panel
          title={m.previewTitle}
          actions={
            <ActionButton
              variant="primary"
              onClick={() =>
                downloadBlob(result.blob, outputFilename(items[0].file.name, "-merged", "png"))
              }
            >
              {m.downloadPng}
            </ActionButton>
          }
        >
          <ImagePreview src={result.url} alt={m.resultAlt} />
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {t.ui.fileSize} {formatBytes(result.blob.size)}
          </p>
        </Panel>
      )}
    </div>
  );
}
