"use client";

import { useEffect, useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
  ImagePreview,
} from "@/components/ui/image-ui";
import { useSourceImage } from "@/lib/use-source-image";
import { extractPalette, type PaletteColor } from "@/lib/image";
import { useI18n } from "@/i18n/locale-provider";
import { colorPickerMessages } from "./messages";

export default function ColorPickerTool() {
  const { t, locale } = useI18n();
  const m = colorPickerMessages[locale];
  const source = useSourceImage();
  const [palette, setPalette] = useState<PaletteColor[]>([]);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (!source.img) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) setPalette(extractPalette(source.img!, 10));
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source.img]);

  const copyColor = async (color: PaletteColor) => {
    await navigator.clipboard.writeText(color.hex);
    setCopied(color.hex);
    window.setTimeout(() => setCopied(""), 1500);
  };

  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.sourceTitle} actions={<ActionButton onClick={source.reset}>{t.ui.replaceImage}</ActionButton>}>
        <FileMeta
          name={source.file.name}
          width={source.width}
          height={source.height}
          size={source.file.size}
        />
        <ImagePreview src={source.url} alt={m.sourceAlt} />
      </Panel>

      <Panel title={m.paletteTitle}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {palette.map((color) => (
            <li key={color.hex}>
              <button
                type="button"
                onClick={() => copyColor(color)}
                className="flex w-full flex-col overflow-hidden rounded-lg border border-zinc-200 text-left transition-transform hover:-translate-y-0.5 dark:border-zinc-800"
              >
                <span className="h-16 w-full" style={{ backgroundColor: color.hex }} />
                <span className="flex flex-col gap-0.5 bg-white px-3 py-2 dark:bg-zinc-900">
                  <span className="font-mono text-sm text-zinc-800 dark:text-zinc-200">
                    {copied === color.hex ? m.copied : color.hex}
                  </span>
                  <span className="text-xs text-zinc-400">
                    rgb({color.rgb.join(", ")}) ｜ {(color.ratio * 100).toFixed(1)}%
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
