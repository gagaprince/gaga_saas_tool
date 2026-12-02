"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { DelimiterSelect, TablePreview } from "@/components/ui/table-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import {
  CSV_DELIMITERS,
  detectDelimiter,
  parseCsv,
  serializeCsv,
  toTableModel,
} from "@/lib/table";
import { downloadText, readFileAsText, replaceExt } from "@/lib/file";
import { delimiterLabel, formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { csvViewerMessages } from "./messages";

export default function CsvViewerTool() {
  const { t, locale } = useI18n();
  const m = csvViewerMessages[locale];
  const [text, setText] = useState("");
  const [delimiter, setDelimiter] = useState(",");
  const [auto, setAuto] = useState(true);
  const [fileName, setFileName] = useState("");

  const model = useMemo(() => {
    if (!text.trim()) return null;
    const sep = auto ? detectDelimiter(text) : delimiter;
    return { model: toTableModel(parseCsv(text, sep)), sep };
  }, [text, delimiter, auto]);

  const loadFile = async (files: File[]) => {
    const file = files[0];
    const content = await readFileAsText(file);
    setText(content);
    setFileName(file.name);
    setAuto(true);
    setDelimiter(detectDelimiter(content));
  };

  return (
    <div className="flex flex-col gap-5">
      {!text && (
        <FileDropzone
          onFiles={loadFile}
          accept=".csv,.txt,.tsv"
          hint={m.dropzoneHint}
        />
      )}
      <Panel
        title={m.inputTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton onClick={() => setText(m.sample)}>{t.ui.sample}</ActionButton>
            {text && (
              <>
                <ActionButton
                  onClick={() => {
                    setText("");
                    setFileName("");
                  }}
                >
                  {t.ui.clear}
                </ActionButton>
                <ActionButton
                  variant="primary"
                  onClick={() =>
                    downloadText(
                      serializeCsv([model!.model.headers, ...model!.model.rows], model!.sep),
                      replaceExt(fileName || "normalized.csv", "csv"),
                      "text/csv;charset=utf-8",
                    )
                  }
                >
                  {m.downloadNormalized}
                </ActionButton>
              </>
            )}
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={auto}
              onChange={(e) => setAuto(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            {m.autoDetect}
          </label>
          {!auto && (
            <label className="flex items-center gap-2">
              {m.manualSpecify}
              <DelimiterSelect
                value={delimiter}
                onChange={setDelimiter}
                options={CSV_DELIMITERS.map((value) => ({
                  value,
                  label: delimiterLabel(t, value),
                }))}
              />
            </label>
          )}
          {model && (
            <span className="text-xs text-zinc-400">
              {formatMessage(m.currentDelimiter, {
                label: delimiterLabel(t, model.sep),
              })}
            </span>
          )}
        </div>
        <ToolTextarea
          label={fileName ? formatMessage(m.fileLoaded, { name: fileName }) : m.pasteHint}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={m.placeholder}
          className="min-h-48"
        />
      </Panel>
      {model && (
        <Panel title={m.previewTitle}>
          <TablePreview model={model.model} />
        </Panel>
      )}
    </div>
  );
}
