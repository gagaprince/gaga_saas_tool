"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import {
  detectDelimiter,
  parseCsv,
  rowsToJson,
  toTableModel,
} from "@/lib/table";
import { downloadText, readFileAsText, replaceExt } from "@/lib/file";
import { delimiterLabel, formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { csvToJsonMessages } from "./messages";

export default function CsvToJsonTool() {
  const { t, locale } = useI18n();
  const m = csvToJsonMessages[locale];
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");

  const output = useMemo(() => {
    if (!text.trim()) return "";
    const model = toTableModel(parseCsv(text));
    return JSON.stringify(rowsToJson(model.headers, model.rows), null, 2);
  }, [text]);

  const loadFile = async (files: File[]) => {
    const file = files[0];
    setText(await readFileAsText(file));
    setFileName(file.name);
  };

  return (
    <div className="flex flex-col gap-5">
      {!text && (
        <FileDropzone onFiles={loadFile} accept=".csv,.txt,.tsv" hint={m.dropzoneHint} />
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
        <ToolTextarea
          label={
            fileName
              ? formatMessage(m.fileLoadedWithDelim, {
                  name: fileName,
                  delim: delimiterLabel(t, detectDelimiter(text)),
                })
              : m.pasteHint
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={m.sample}
          className="min-h-48"
        />
      </Panel>
      {output && (
        <Panel
          title={m.outputTitle}
          actions={
            <div className="flex gap-2">
              <CopyButton text={output} />
              <ActionButton
                variant="primary"
                onClick={() =>
                  downloadText(
                    output,
                    replaceExt(fileName || "converted.json", "json"),
                    "application/json;charset=utf-8",
                  )
                }
              >
                {m.downloadJson}
              </ActionButton>
            </div>
          }
        >
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output}
          </pre>
        </Panel>
      )}
    </div>
  );
}
