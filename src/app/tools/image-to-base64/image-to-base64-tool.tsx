"use client";

import { useEffect, useState } from "react";
import {
  ActionButton,
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { ImageDropzone } from "@/components/ui/image-ui";
import { useSourceImage } from "@/lib/use-source-image";
import {
  dataUrlToBlob,
  downloadBlob,
  fileToDataUrl,
  formatBytes,
} from "@/lib/image";

export default function ImageToBase64Tool() {
  const source = useSourceImage();
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");
  const [reverseInput, setReverseInput] = useState("");
  const [reverseError, setReverseError] = useState("");

  useEffect(() => {
    if (!source.file) return;
    let cancelled = false;
    fileToDataUrl(source.file)
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setError("文件读取失败");
      });
    return () => {
      cancelled = true;
    };
  }, [source.file]);

  const reversePreview = reverseInput.startsWith("data:image/") ? reverseInput : "";

  const downloadDecoded = () => {
    try {
      const blob = dataUrlToBlob(reverseInput.trim());
      const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") ?? "png";
      downloadBlob(blob, `decoded-image.${ext}`);
      setReverseError("");
    } catch {
      setReverseError("Base64 数据无效，请确认粘贴的是完整的 data:image/...;base64, 字符串");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title="图片 → Base64">
        {!source.file ? (
          <ImageDropzone onFiles={source.load} />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-xs text-zinc-400">
                {source.file.name} ｜ {formatBytes(source.file.size)} ｜ Base64 长度 {dataUrl.length}
              </p>
              <div className="flex gap-2">
                <CopyButton text={dataUrl} disabled={!dataUrl} />
                <ActionButton onClick={source.reset}>更换图片</ActionButton>
              </div>
            </div>
            <ToolTextarea
              label="Data URL（可直接用于 CSS / img src / JSON）"
              value={dataUrl}
              onChange={(e) => setDataUrl(e.target.value)}
              className="min-h-40"
            />
            {error && <ErrorText message={error} />}
          </div>
        )}
      </Panel>

      <Panel title="Base64 → 图片">
        <ToolTextarea
          label="粘贴 Data URL 字符串"
          value={reverseInput}
          onChange={(e) => setReverseInput(e.target.value)}
          placeholder="data:image/png;base64,iVBORw0KGgo..."
          className="min-h-32"
        />
        {reverseError && <ErrorText message={reverseError} />}
        {reversePreview && (
          <div className="flex flex-col items-center gap-3 rounded-md bg-zinc-50 p-4 dark:bg-zinc-950/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={reversePreview} alt="Base64 还原图片" className="max-h-64 max-w-full object-contain" />
            <ActionButton variant="primary" onClick={downloadDecoded}>
              下载还原图片
            </ActionButton>
          </div>
        )}
      </Panel>
    </div>
  );
}
