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
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { imageToBase64Messages } from "./messages";

export default function ImageToBase64Tool() {
  const { t, locale } = useI18n();
  const m = imageToBase64Messages[locale];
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
        if (!cancelled) setError(m.errorRead);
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
      setReverseError(m.errorInvalid);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.encodeTitle}>
        {!source.file ? (
          <ImageDropzone onFiles={source.load} />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-xs text-zinc-400">
                {formatMessage(m.fileInfo, {
                  name: source.file.name,
                  size: formatBytes(source.file.size),
                  length: dataUrl.length,
                })}
              </p>
              <div className="flex gap-2">
                <CopyButton text={dataUrl} disabled={!dataUrl} />
                <ActionButton onClick={source.reset}>{t.ui.replaceImage}</ActionButton>
              </div>
            </div>
            <ToolTextarea
              label={m.dataUrlLabel}
              value={dataUrl}
              onChange={(e) => setDataUrl(e.target.value)}
              className="min-h-40"
            />
            {error && <ErrorText message={error} />}
          </div>
        )}
      </Panel>

      <Panel title={m.decodeTitle}>
        <ToolTextarea
          label={m.decodeLabel}
          value={reverseInput}
          onChange={(e) => setReverseInput(e.target.value)}
          placeholder={m.decodePlaceholder}
          className="min-h-32"
        />
        {reverseError && <ErrorText message={reverseError} />}
        {reversePreview && (
          <div className="flex flex-col items-center gap-3 rounded-md bg-zinc-50 p-4 dark:bg-zinc-950/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={reversePreview} alt={m.decodedAlt} className="max-h-64 max-w-full object-contain" />
            <ActionButton variant="primary" onClick={downloadDecoded}>
              {m.downloadDecoded}
            </ActionButton>
          </div>
        )}
      </Panel>
    </div>
  );
}
