"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import { serializeCsv, toTableModel } from "@/lib/table";
import { downloadText, readFileAsText, replaceExt } from "@/lib/file";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { txtToCsvMessages } from "./messages";

export default function TxtToCsvTool() {
  const { t, locale } = useI18n();
  const m = txtToCsvMessages[locale];
  const [text, setText] = useState("");
  const [separator, setSeparator] = useState("\\s+");
  const [fileName, setFileName] = useState("");

  const result = useMemo(() => {
    if (!text.trim()) return null;
    let splitRule: RegExp | string;
    try {
      splitRule = separator.length === 1 ? separator : new RegExp(separator);
    } catch {
      splitRule = /\s+/;
    }
    const matrix = text
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0)
      .map((line) => line.split(splitRule).map((cell) => cell.trim()));
    const model = toTableModel(matrix);
    return {
      model,
      csv: serializeCsv([model.headers, ...model.rows]),
    };
  }, [text, separator]);

  const loadFile = async (files: File[]) => {
    const file = files[0];
    setText(await readFileAsText(file));
    setFileName(file.name);
  };

  return (
    <div className="flex flex-col gap-5">
      {!text && (
        <FileDropzone onFiles={loadFile} accept=".txt,.log,.text" hint={m.dropzoneHint} />
      )}
      <Panel
        title={m.inputTitle}
        actions={
          text && (
            <ActionButton
              onClick={() => {
                setText("");
                setFileName("");
              }}
            >
              {t.ui.clear}
            </ActionButton>
          )
        }
      >
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          {m.separatorRule}
          <input
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            className="w-40 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <ToolTextarea
          label={fileName ? formatMessage(m.fileLoaded, { name: fileName }) : m.pasteHint}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={m.sample}
          className="min-h-48"
        />
      </Panel>
      {result && (
        <>
          <Panel title={m.previewTitle}>
            <TablePreview model={result.model} />
          </Panel>
          <Panel
            title={m.outputTitle}
            actions={
              <ActionButton
                variant="primary"
                onClick={() =>
                  downloadText(
                    result.csv,
                    replaceExt(fileName || "converted.csv", "csv"),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                {m.downloadCsv}
              </ActionButton>
            }
          >
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
              {result.csv}
            </pre>
          </Panel>
        </>
      )}
    </div>
  );
}
