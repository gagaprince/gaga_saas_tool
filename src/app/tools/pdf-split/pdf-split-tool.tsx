"use client";

import { useState } from "react";
import { ActionButton, ErrorText, Panel } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import { getPdfPageCount, parsePageRanges, splitPdf } from "@/lib/pdf";
import { downloadBlob, formatBytes } from "@/lib/file";

interface LoadedPdf {
  file: File;
  pageCount: number;
}

export default function PdfSplitTool() {
  const [loaded, setLoaded] = useState<LoadedPdf | null>(null);
  const [rangeText, setRangeText] = useState("1");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadFile = async (files: File[]) => {
    const file = files[0];
    try {
      const pageCount = await getPdfPageCount(file);
      setLoaded({ file, pageCount });
      setRangeText(`1-${pageCount}`);
      setError("");
    } catch {
      setError("PDF 解析失败，请确认文件未加密且未损坏");
    }
  };

  if (!loaded) {
    return (
      <div className="flex flex-col gap-4">
        <FileDropzone onFiles={loadFile} accept="application/pdf,.pdf" hint="单文件最大取决于本机内存，拆分全程离线完成" />
        {error && <ErrorText message={error} />}
      </div>
    );
  }

  const runSplit = async () => {
    const { ranges, error: rangeError } = parsePageRanges(rangeText, loaded.pageCount);
    if (rangeError) {
      setError(rangeError);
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
      setError("拆分失败，请确认 PDF 未设置编辑密码");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="PDF 文件"
        actions={<ActionButton onClick={() => setLoaded(null)}>更换文件</ActionButton>}
      >
        <p className="text-xs text-zinc-400">
          {loaded.file.name} ｜ {formatBytes(loaded.file.size)} ｜ 共 {loaded.pageCount} 页
        </p>
      </Panel>
      <Panel title="拆分范围">
        <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          页码范围（页码从 1 开始，支持如 <code className="font-mono">1-3, 5, 8-10</code>，每段输出一个 PDF）
          <input
            value={rangeText}
            onChange={(e) => setRangeText(e.target.value)}
            placeholder="1-3, 5, 8-10"
            className="rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <ActionButton onClick={() => setRangeText(`1-${loaded.pageCount}`)}>
            全部页面
          </ActionButton>
          <ActionButton
            onClick={() =>
              setRangeText(
                Array.from({ length: loaded.pageCount }, (_, i) => String(i + 1)).join(", "),
              )
            }
          >
            每页一个文件
          </ActionButton>
          <ActionButton variant="primary" disabled={busy} onClick={runSplit}>
            {busy ? "拆分中…" : "开始拆分并下载"}
          </ActionButton>
        </div>
        {error && <ErrorText message={error} />}
      </Panel>
    </div>
  );
}
