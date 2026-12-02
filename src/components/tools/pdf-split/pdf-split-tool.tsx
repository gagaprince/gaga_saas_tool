"use client";

import { useState } from "react";
import { ActionButton, ErrorText, Panel } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import { getPdfPageCount, parsePageRanges, splitPdf, type PdfRangeError } from "@/lib/pdf";
import { downloadBlob, formatBytes } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { pdfSplitMessages } from "./messages";

interface LoadedPdf {
  file: File;
  pageCount: number;
}

export default function PdfSplitTool() {
  const { t, locale } = useI18n();
  const m = pdfSplitMessages[locale];
  const [loaded, setLoaded] = useState<LoadedPdf | null>(null);
  const [rangeText, setRangeText] = useState("1");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const describeRangeError = (rangeError: PdfRangeError): string => {
    switch (rangeError.code) {
      case "empty":
        return m.errEmpty;
      case "invalidToken":
        return formatMessage(m.errInvalid, { token: rangeError.token ?? "" });
      case "startAtOne":
        return m.errStartAtOne;
      case "reversed":
        return formatMessage(m.errReversed, { token: rangeError.token ?? "" });
      case "outOfRange":
        return formatMessage(m.errOutOfRange, {
          page: rangeError.page ?? 0,
          totalPages: rangeError.totalPages ?? 0,
        });
    }
  };

  const loadFile = async (files: File[]) => {
    const file = files[0];
    try {
      const pageCount = await getPdfPageCount(file);
      setLoaded({ file, pageCount });
      setRangeText(`1-${pageCount}`);
      setError("");
    } catch {
      setError(m.errorParse);
    }
  };

  if (!loaded) {
    return (
      <div className="flex flex-col gap-4">
        <FileDropzone onFiles={loadFile} accept="application/pdf,.pdf" hint={m.dropzoneHint} />
        {error && <ErrorText message={error} />}
      </div>
    );
  }

  const runSplit = async () => {
    const { ranges, error: rangeError } = parsePageRanges(rangeText, loaded.pageCount);
    if (rangeError) {
      setError(describeRangeError(rangeError));
      return;
    }
    setError("");
    setBusy(true);
    try {
      const parts = await splitPdf(loaded.file, ranges);
      parts.forEach((blob, index) => {
        const [start, end] = ranges[index];
        const suffix = start === end ? `p${start}` : `p${start}-${end}`;
        downloadBlob(blob, `split-${suffix}.pdf`);
      });
    } catch {
      setError(m.errorSplit);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.fileTitle}
        actions={<ActionButton onClick={() => setLoaded(null)}>{t.ui.replaceFile}</ActionButton>}
      >
        <p className="text-xs text-zinc-400">
          {formatMessage(m.fileInfo, {
            name: loaded.file.name,
            size: formatBytes(loaded.file.size),
            count: loaded.pageCount,
          })}
        </p>
      </Panel>
      <Panel title={m.rangeTitle}>
        <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          {m.rangeLabel}
          <input
            value={rangeText}
            onChange={(e) => setRangeText(e.target.value)}
            placeholder="1-3, 5, 8-10"
            className="rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <ActionButton onClick={() => setRangeText(`1-${loaded.pageCount}`)}>
            {m.allPages}
          </ActionButton>
          <ActionButton
            onClick={() =>
              setRangeText(
                Array.from({ length: loaded.pageCount }, (_, i) => String(i + 1)).join(", "),
              )
            }
          >
            {m.onePerPage}
          </ActionButton>
          <ActionButton variant="primary" disabled={busy} onClick={runSplit}>
            {busy ? m.splitting : m.startSplit}
          </ActionButton>
        </div>
        {error && <ErrorText message={error} />}
      </Panel>
    </div>
  );
}
