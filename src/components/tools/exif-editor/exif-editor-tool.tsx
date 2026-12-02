"use client";

import { useEffect, useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import {
  FileMeta,
  ImageDropzone,
  ImagePreview,
} from "@/components/ui/image-ui";
import { useSourceImage } from "@/lib/use-source-image";
import {
  canvasToBlob,
  createCanvas,
  downloadBlob,
  formatBytes,
  outputFilename,
  parseExif,
  type ExifInfo,
} from "@/lib/image";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { exifEditorMessages } from "./messages";

export default function ExifEditorTool() {
  const { locale } = useI18n();
  const m0 = exifEditorMessages[locale];
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint={m0.dropzoneHint} />;
  }
  return (
    <ExifWorkspace
      key={source.url}
      img={source.img}
      file={source.file}
      url={source.url}
      onReset={source.reset}
    />
  );
}

function ExifWorkspace({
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
  const m = exifEditorMessages[locale];
  const fieldLabels: { key: keyof ExifInfo; label: string }[] = [
    { key: "make", label: m.fieldMake },
    { key: "model", label: m.fieldModel },
    { key: "dateTime", label: m.fieldDateTime },
    { key: "orientation", label: m.fieldOrientation },
    { key: "software", label: m.fieldSoftware },
    { key: "width", label: m.fieldWidth },
    { key: "height", label: m.fieldHeight },
    { key: "exposureTime", label: m.fieldExposure },
    { key: "fNumber", label: m.fieldFNumber },
    { key: "iso", label: m.fieldIso },
    { key: "focalLength", label: m.fieldFocal },
  ];
  const [exif, setExif] = useState<ExifInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    parseExif(file)
      .then((info) => {
        if (!cancelled) setExif(info);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  const stripExif = async () => {
    const canvas = createCanvas(img.naturalWidth, img.naturalHeight);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("画布初始化失败");
    const isJpeg = file.type === "image/jpeg";
    if (isJpeg) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);
    const blob = await canvasToBlob(canvas, file.type || "image/png", 0.92);
    const ext = isJpeg ? "jpg" : "png";
    downloadBlob(blob, outputFilename(file.name, "-noexif", ext));
  };

  const gpsText = exif?.gps
    ? `${exif.gps.latitude.toFixed(6)}, ${exif.gps.longitude.toFixed(6)}${
        exif.gps.altitude !== undefined
          ? formatMessage(m.gpsAltitude, { value: exif.gps.altitude.toFixed(1) })
          : ""
      }`
    : null;

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.infoTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton variant="primary" onClick={stripExif}>
              {m.stripDownload}
            </ActionButton>
            <ActionButton onClick={onReset}>{t.ui.replaceImage}</ActionButton>
          </div>
        }
      >
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <ImagePreview src={url} alt={m.sourceAlt} />
        <p className="text-xs text-zinc-400">
          {m.stripHint}
        </p>
      </Panel>

      <Panel title={m.exifTitle}>
        {loading ? (
          <p className="text-sm text-zinc-400">{m.parsing}</p>
        ) : !exif ? (
          <p className="text-sm text-zinc-400">
            {m.noExif}
          </p>
        ) : (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {fieldLabels.filter((item) => exif[item.key] !== undefined).map((item) => (
              <div key={item.key} className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
                <dt className="text-zinc-400">{item.label}</dt>
                <dd className="font-mono text-zinc-800 dark:text-zinc-200">
                  {String(exif[item.key])}
                </dd>
              </div>
            ))}
            {gpsText && (
              <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
                <dt className="text-zinc-400">{m.gps}</dt>
                <dd className="font-mono text-zinc-800 dark:text-zinc-200">{gpsText}</dd>
              </div>
            )}
          </dl>
        )}
      </Panel>

      <p className="text-xs text-zinc-400">{formatMessage(m.currentFile, { size: formatBytes(file.size) })}</p>
    </div>
  );
}
