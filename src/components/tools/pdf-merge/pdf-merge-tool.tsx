"use client";

import { useEffect, useRef, useState } from "react";
import { ActionButton, ErrorText, Panel } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import { mergePdf } from "@/lib/pdf";
import { downloadBlob, formatBytes } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { pdfMergeMessages } from "./messages";

export default function PdfMergeTool() {
  const { t, locale } = useI18n();
  const m = pdfMergeMessages[locale];
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const filesRef = useRef<File[]>([]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const addFiles = (picked: File[]) => {
    setFiles((prev) => [...prev, ...picked.filter((file) => file.type === "application/pdf")]);
  };

  const move = (index: number, delta: number) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const runMerge = async () => {
    setError("");
    setBusy(true);
    try {
      const blob = await mergePdf(filesRef.current);
      downloadBlob(blob, "merged.pdf");
    } catch {
      setError(m.errorMerge);
    } finally {
      setBusy(false);
    }
  };

  if (files.length === 0) {
    return (
      <FileDropzone
        onFiles={addFiles}
        multiple
        accept="application/pdf,.pdf"
        hint={m.dropzoneHint}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={formatMessage(m.listTitle, { count: files.length })}
        actions={
          <div className="flex gap-2">
            <ActionButton variant="primary" disabled={busy} onClick={runMerge}>
              {busy ? m.merging : m.startMerge}
            </ActionButton>
            <ActionButton onClick={() => setFiles([])}>{t.ui.clear}</ActionButton>
          </div>
        }
      >
        <ul className="flex flex-col gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-3 rounded-md border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs text-white">
                  {index + 1}
                </span>
                <span className="truncate text-zinc-800 dark:text-zinc-200">{file.name}</span>
                <span className="shrink-0 text-xs text-zinc-400">{formatBytes(file.size)}</span>
              </span>
              <span className="flex shrink-0 gap-2 text-xs">
                <button type="button" onClick={() => move(index, -1)} className="text-zinc-500 hover:text-brand">
                  {m.moveUp}
                </button>
                <button type="button" onClick={() => move(index, 1)} className="text-zinc-500 hover:text-brand">
                  {m.moveDown}
                </button>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                  className="text-red-500 hover:text-red-600"
                >
                  {m.remove}
                </button>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <FileDropzone onFiles={addFiles} multiple accept="application/pdf,.pdf" hint={m.addMore} />
        </div>
        {error && <ErrorText message={error} />}
      </Panel>
    </div>
  );
}
