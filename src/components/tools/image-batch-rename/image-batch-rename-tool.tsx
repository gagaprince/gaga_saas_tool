"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel } from "@/components/ui/tool-ui";
import { ImageDropzone } from "@/components/ui/image-ui";
import { downloadBlob, formatBytes } from "@/lib/image";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { imageBatchRenameMessages } from "./messages";

type RenameMode = "sequence" | "keepName";

interface RenameItem {
  file: File;
  newName: string;
}

export default function ImageBatchRenameTool() {
  const { t, locale } = useI18n();
  const m = imageBatchRenameMessages[locale];
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<RenameMode>("sequence");
  const [prefix, setPrefix] = useState("image_");
  const [suffix, setSuffix] = useState("");
  const [start, setStart] = useState(1);
  const [digits, setDigits] = useState(3);
  const [busy, setBusy] = useState(false);

  const items = useMemo<RenameItem[]>(
    () =>
      files.map((file, index) => {
        const ext = file.name.split(".").pop() ?? "png";
        const stem =
          mode === "sequence"
            ? `${prefix}${String(start + index).padStart(digits, "0")}${suffix}`
            : `${prefix}${file.name.replace(/\.[^.]+$/, "")}${suffix}`;
        return { file, newName: `${stem}.${ext}` };
      }),
    [files, mode, prefix, suffix, start, digits],
  );

  if (files.length === 0) {
    return (
      <ImageDropzone
        onFiles={(picked) => setFiles(picked)}
        multiple
        hint={m.dropzoneHint}
      />
    );
  }

  const downloadAll = async () => {
    setBusy(true);
    for (const item of items) {
      downloadBlob(item.file, item.newName);
      await new Promise((resolve) => window.setTimeout(resolve, 300));
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.ruleTitle}>
        <div className="flex flex-wrap gap-2">
          <ActionButton variant={mode === "sequence" ? "primary" : "ghost"} onClick={() => setMode("sequence")}>
            {m.modeSequence}
          </ActionButton>
          <ActionButton variant={mode === "keepName" ? "primary" : "ghost"} onClick={() => setMode("keepName")}>
            {m.modeKeep}
          </ActionButton>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.prefix}
            <input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.suffix}
            <input value={suffix} onChange={(e) => setSuffix(e.target.value)} className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900" />
          </label>
          {mode === "sequence" && (
            <>
              <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                {m.start}
                <input type="number" min={0} value={start} onChange={(e) => setStart(Math.max(0, Number(e.target.value) || 0))} className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                {m.digits}
                <input type="number" min={1} max={10} value={digits} onChange={(e) => setDigits(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900" />
              </label>
            </>
          )}
        </div>
      </Panel>

      <Panel
        title={formatMessage(m.previewTitle, { count: items.length })}
        actions={
          <div className="flex gap-2">
            <ActionButton variant="primary" disabled={busy} onClick={downloadAll}>
              {busy ? m.downloading : m.downloadAll}
            </ActionButton>
            <ActionButton onClick={() => setFiles([])}>{t.ui.clear}</ActionButton>
          </div>
        }
      >
        <div className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-4 py-2 font-medium">#</th>
                <th className="px-4 py-2 font-medium">{m.colOriginal}</th>
                <th className="px-4 py-2 font-medium">{m.colNew}</th>
                <th className="px-4 py-2 font-medium">{m.colSize}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={`${item.file.name}-${index}`} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-4 py-2 text-zinc-400">{index + 1}</td>
                  <td className="px-4 py-2 text-zinc-600 dark:text-zinc-300">{item.file.name}</td>
                  <td className="px-4 py-2 font-mono text-brand">{item.newName}</td>
                  <td className="px-4 py-2 text-zinc-400">{formatBytes(item.file.size)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
