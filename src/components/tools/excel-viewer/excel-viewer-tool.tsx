"use client";

import { useState } from "react";
import { ActionButton, ErrorText, Panel } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { toTableModel, type TableModel } from "@/lib/table";
import { downloadText, formatBytes, readFileAsBuffer, replaceExt } from "@/lib/file";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";
import { excelViewerMessages } from "./messages";

interface SheetData {
  name: string;
  model: TableModel;
  csv: string;
}

interface WorkbookData {
  fileName: string;
  fileSize: number;
  sheets: SheetData[];
}

export default function ExcelViewerTool() {
  const { t, locale } = useI18n();
  const m = excelViewerMessages[locale];
  const [workbook, setWorkbook] = useState<WorkbookData | null>(null);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadFile = async (files: File[]) => {
    const file = files[0];
    setLoading(true);
    setError("");
    try {
      const XLSX = await import("xlsx");
      const buffer = await readFileAsBuffer(file);
      const book = XLSX.read(buffer, { type: "array" });
      const sheets: SheetData[] = book.SheetNames.map((name) => {
        const worksheet = book.Sheets[name];
        const matrix = XLSX.utils.sheet_to_json<string[]>(worksheet, {
          header: 1,
          blankrows: false,
          defval: "",
        });
        const normalized = matrix.map((row) => row.map((cell) => String(cell ?? "")));
        return {
          name,
          model: toTableModel(normalized),
          csv: XLSX.utils.sheet_to_csv(worksheet),
        };
      });
      setWorkbook({ fileName: file.name, fileSize: file.size, sheets });
      setActive(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : m.errorParse);
      setWorkbook(null);
    } finally {
      setLoading(false);
    }
  };

  if (!workbook) {
    return (
      <div className="flex flex-col gap-4">
        <FileDropzone
          onFiles={loadFile}
          accept=".xlsx,.xls,.xlsm,.xlsb,.ods,.csv"
          hint={m.dropzoneHint}
        />
        {loading && <p className="text-sm text-zinc-400">{m.parsing}</p>}
        {error && <ErrorText message={error} />}
      </div>
    );
  }

  const sheet = workbook.sheets[active];

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.workbookTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton
              onClick={() =>
                downloadText(
                  "\uFEFF" + sheet.csv,
                  replaceExt(`${workbook.fileName}-${sheet.name}`, "csv"),
                  "text/csv;charset=utf-8",
                )
              }
            >
              {m.exportCsv}
            </ActionButton>
            <ActionButton onClick={() => setWorkbook(null)}>{t.ui.replaceFile}</ActionButton>
          </div>
        }
      >
        <p className="text-xs text-zinc-400">
          {formatMessage(m.workbookInfo, {
            name: workbook.fileName,
            size: formatBytes(workbook.fileSize),
            count: workbook.sheets.length,
          })}
        </p>
        <div className="flex flex-wrap gap-2">
          {workbook.sheets.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setActive(index)}
              className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${
                active === index
                  ? "bg-brand text-white"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {item.name}
              <span className="ml-1.5 text-xs opacity-70">
                {formatMessage(m.rowsSuffix, { count: item.model.rows.length })}
              </span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title={formatMessage(m.sheetPreview, { name: sheet.name })}>
        <TablePreview model={sheet.model} maxRows={500} />
      </Panel>
    </div>
  );
}
