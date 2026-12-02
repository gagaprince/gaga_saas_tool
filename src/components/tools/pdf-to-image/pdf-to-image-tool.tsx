"use client";

import { useEffect, useRef, useState } from "react";
import { ActionButton, ErrorText, Panel } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import { downloadBlob, formatBytes } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { pdfToImageMessages } from "./messages";

interface RenderedPage {
  page: number;
  url: string;
  blob: Blob;
}

type PdfDocument = {
  numPages: number;
  getPage: (page: number) => Promise<{
    getViewport: (options: { scale: number }) => { width: number; height: number };
    render: (options: Record<string, unknown>) => { promise: Promise<void> };
  }>;
};

export default function PdfToImageTool() {
  const { t, locale } = useI18n();
  const m = pdfToImageMessages[locale];
  const docRef = useRef<PdfDocument | null>(null);
  const [fileName, setFileName] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      pages.forEach((item) => URL.revokeObjectURL(item.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPdf = async (files: File[]) => {
    const file = files[0];
    setError("");
    try {
      const [pdfjs, workerModule] = await Promise.all([
        import("pdfjs-dist"),
        import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
      ]);
      pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
      const doc = await pdfjs.getDocument({
        data: new Uint8Array(await file.arrayBuffer()),
      }).promise;
      docRef.current = doc as unknown as PdfDocument;
      setFileName(file.name);
      setPageCount(doc.numPages);
      setPages([]);
    } catch {
      setError(m.errorLoad);
    }
  };

  const renderAll = async () => {
    const doc = docRef.current;
    if (!doc) return;
    setBusy(true);
    setError("");
    pages.forEach((item) => URL.revokeObjectURL(item.url));
    const outputs: RenderedPage[] = [];
    try {
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("画布初始化失败");
        await page.render({ canvasContext: context, viewport, canvas }).promise;
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob((result) =>
            result ? resolve(result) : reject(new Error("图片导出失败")),
          ),
        );
        outputs.push({ page: n, url: URL.createObjectURL(blob), blob });
        setProgress(Math.round((n / doc.numPages) * 100));
      }
      setPages(outputs);
    } catch {
      setError(m.errorRender);
    } finally {
      setBusy(false);
    }
  };

  const downloadAll = async () => {
    for (const item of pages) {
      downloadBlob(item.blob, `${fileName.replace(/\.pdf$/i, "")}-p${item.page}.png`);
      await new Promise((resolve) => window.setTimeout(resolve, 250));
    }
  };

  if (pageCount === 0) {
    return (
      <div className="flex flex-col gap-4">
        <FileDropzone
          onFiles={loadPdf}
          accept="application/pdf,.pdf"
          hint={m.dropzoneHint}
        />
        {error && <ErrorText message={error} />}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.infoTitle}
        actions={
          <ActionButton
            onClick={() => {
              docRef.current = null;
              setPageCount(0);
              setPages([]);
              setFileName("");
            }}
          >
            {t.ui.replaceFile}
          </ActionButton>
        }
      >
        <p className="text-xs text-zinc-400">
          {formatMessage(m.fileInfo, { name: fileName, count: pageCount })}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.scale}
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value={1}>{m.scale1}</option>
              <option value={1.5}>{m.scale15}</option>
              <option value={2}>{m.scale2}</option>
              <option value={3}>{m.scale3}</option>
            </select>
          </label>
          <ActionButton variant="primary" disabled={busy} onClick={renderAll}>
            {busy
              ? formatMessage(m.rendering, { progress })
              : formatMessage(m.renderAll, { count: pageCount })}
          </ActionButton>
          {pages.length > 0 && (
            <ActionButton onClick={downloadAll}>{m.downloadAll}</ActionButton>
          )}
        </div>
        {error && <ErrorText message={error} />}
      </Panel>

      {pages.length > 0 && (
        <Panel
          title={formatMessage(m.resultTitle, {
            count: pages.length,
            size: formatBytes(pages.reduce((sum, item) => sum + item.blob.size, 0)),
          })}
        >
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {pages.map((item) => (
              <li
                key={item.page}
                className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={formatMessage(m.pageAlt, { page: item.page })}
                  className="h-40 w-full object-contain rounded bg-zinc-50 dark:bg-zinc-950/60"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-400">
                    {formatMessage(m.pageInfo, {
                      page: item.page,
                      size: formatBytes(item.blob.size),
                    })}
                  </span>
                  <ActionButton
                    onClick={() =>
                      downloadBlob(
                        item.blob,
                        `${fileName.replace(/\.pdf$/i, "")}-p${item.page}.png`,
                      )
                    }
                  >
                    {t.ui.download}
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
