"use client";

import { useState } from "react";
import { ActionButton, ErrorText, Panel } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import { TablePreview } from "@/components/ui/table-ui";
import { toTableModel, type TableModel } from "@/lib/table";
import { downloadText, formatBytes, readFileAsBuffer, replaceExt } from "@/lib/file";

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
      setError(err instanceof Error ? err.message : "Excel 解析失败，请确认文件格式");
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
          hint="支持 xlsx / xls / ods，解析在本机完成，文件不会上传"
        />
        {loading && <p className="text-sm text-zinc-400">正在解析工作簿…</p>}
        {error && <ErrorText message={error} />}
      </div>
    );
  }

  const sheet = workbook.sheets[active];

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="工作簿信息"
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
              当前工作表导出 CSV
            </ActionButton>
            <ActionButton onClick={() => setWorkbook(null)}>更换文件</ActionButton>
          </div>
        }
      >
        <p className="text-xs text-zinc-400">
          {workbook.fileName} ｜ {formatBytes(workbook.fileSize)} ｜ 共 {workbook.sheets.length} 个工作表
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
                {item.model.rows.length} 行
              </span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title={`工作表「${sheet.name}」预览`}>
        <TablePreview model={sheet.model} maxRows={500} />
      </Panel>
    </div>
  );
}
