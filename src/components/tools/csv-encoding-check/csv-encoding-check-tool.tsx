"use client";

import { useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import type { EncodingInfo } from "@/lib/table";
import { decodeBuffer, detectEncoding } from "@/lib/table";
import { downloadText, formatBytes, readFileAsBuffer, replaceExt } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { csvEncodingCheckMessages, type CsvEncodingCheckMessages } from "./messages";

interface LoadedFile {
  file: File;
  info: EncodingInfo;
  decoded: string;
}

export default function CsvEncodingCheckTool() {
  const { t, locale } = useI18n();
  const m = csvEncodingCheckMessages[locale];
  const [loaded, setLoaded] = useState<LoadedFile | null>(null);
  const [withBom, setWithBom] = useState(true);

  const loadFile = async (files: File[]) => {
    const file = files[0];
    const buffer = await readFileAsBuffer(file);
    const info = detectEncoding(buffer);
    setLoaded({ file, info, decoded: decodeBuffer(buffer, info) });
  };

  if (!loaded) {
    return (
      <FileDropzone
        onFiles={loadFile}
        accept=".csv,.txt,.tsv"
        hint={m.dropzoneHint}
      />
    );
  }

  const noteFor = (info: EncodingInfo): string => {
    const map: Record<string, keyof CsvEncodingCheckMessages> = {
      "UTF-16 LE": "noteUtf16Le",
      "UTF-16 BE": "noteUtf16Be",
      "GBK / GB18030": "noteGbk",
    };
    if (info.encoding === "UTF-8") {
      return info.bom ? m.noteUtf8Bom : m.noteUtf8;
    }
    return m[map[info.encoding] ?? "noteUtf8"];
  };

  const exportUtf8 = () => {
    const body = withBom ? "\uFEFF" + loaded.decoded : loaded.decoded;
    downloadText(body, replaceExt(loaded.file.name, "csv"), "text/csv;charset=utf-8");
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.resultTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton onClick={() => setLoaded(null)}>{t.ui.replaceFile}</ActionButton>
            <ActionButton variant="primary" onClick={exportUtf8}>
              {m.exportUtf8}
            </ActionButton>
          </div>
        }
      >
        <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
            <dt className="text-zinc-400">{t.ui.fileName}</dt>
            <dd className="truncate text-zinc-800 dark:text-zinc-200">{loaded.file.name}</dd>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
            <dt className="text-zinc-400">{t.ui.fileSize}</dt>
            <dd className="font-mono text-zinc-800 dark:text-zinc-200">
              {formatBytes(loaded.file.size)}
            </dd>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
            <dt className="text-zinc-400">{m.detectedEncoding}</dt>
            <dd className="font-mono font-medium text-brand">{loaded.info.encoding}</dd>
          </div>
          <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
            <dt className="text-zinc-400">{m.bomLabel}</dt>
            <dd className="font-mono text-zinc-800 dark:text-zinc-200">
              {loaded.info.bom ?? m.bomNone}
            </dd>
          </div>
        </dl>
        <p className="text-xs text-zinc-400">{noteFor(loaded.info)}</p>
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={withBom}
            onChange={(e) => setWithBom(e.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          {m.withBom}
        </label>
      </Panel>
      <Panel title={m.previewTitle}>
        <ToolTextarea
          label={m.readonlyPreview}
          value={loaded.decoded.slice(0, 2000)}
          readOnly
          onChange={() => undefined}
          className="min-h-56"
        />
      </Panel>
    </div>
  );
}
