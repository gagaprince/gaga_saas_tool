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

const FIELD_LABELS: { key: keyof ExifInfo; label: string }[] = [
  { key: "make", label: "设备厂商" },
  { key: "model", label: "设备型号" },
  { key: "dateTime", label: "拍摄时间" },
  { key: "orientation", label: "方向" },
  { key: "software", label: "后期软件" },
  { key: "width", label: "原图宽度" },
  { key: "height", label: "原图高度" },
  { key: "exposureTime", label: "曝光时间" },
  { key: "fNumber", label: "光圈" },
  { key: "iso", label: "ISO" },
  { key: "focalLength", label: "焦距" },
];

export default function ExifEditorTool() {
  const source = useSourceImage();
  if (!source.img || !source.file) {
    return <ImageDropzone onFiles={source.load} hint="优先支持手机 / 相机导出的 JPEG 图片" />;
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
        exif.gps.altitude !== undefined ? `，海拔 ${exif.gps.altitude.toFixed(1)}m` : ""
      }`
    : null;

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="图片信息"
        actions={
          <div className="flex gap-2">
            <ActionButton variant="primary" onClick={stripExif}>
              清除 EXIF 并下载
            </ActionButton>
            <ActionButton onClick={onReset}>更换图片</ActionButton>
          </div>
        }
      >
        <FileMeta
          name={file.name}
          width={img.naturalWidth}
          height={img.naturalHeight}
          size={file.size}
        />
        <ImagePreview src={url} alt="EXIF 源图" />
        <p className="text-xs text-zinc-400">
          通过画布重编码导出新文件，元数据（拍摄设备、GPS、时间等）不会写入新文件。
        </p>
      </Panel>

      <Panel title="EXIF 元数据">
        {loading ? (
          <p className="text-sm text-zinc-400">正在解析…</p>
        ) : !exif ? (
          <p className="text-sm text-zinc-400">
            未检测到 EXIF 信息（PNG、截图或被社交平台压缩过的图片通常不含元数据）。
          </p>
        ) : (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {FIELD_LABELS.filter((item) => exif[item.key] !== undefined).map((item) => (
              <div key={item.key} className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
                <dt className="text-zinc-400">{item.label}</dt>
                <dd className="font-mono text-zinc-800 dark:text-zinc-200">
                  {String(exif[item.key])}
                </dd>
              </div>
            ))}
            {gpsText && (
              <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
                <dt className="text-zinc-400">GPS 坐标</dt>
                <dd className="font-mono text-zinc-800 dark:text-zinc-200">{gpsText}</dd>
              </div>
            )}
          </dl>
        )}
      </Panel>

      <p className="text-xs text-zinc-400">当前文件 {formatBytes(file.size)}</p>
    </div>
  );
}
