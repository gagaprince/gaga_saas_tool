"use client";

import { useMemo, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { DelimiterSelect, TablePreview } from "@/components/ui/table-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import {
  CSV_DELIMITERS,
  DELIMITER_LABEL,
  detectDelimiter,
  parseCsv,
  serializeCsv,
  toTableModel,
} from "@/lib/table";
import { downloadText, readFileAsText, replaceExt } from "@/lib/file";

const SAMPLE = `姓名,年龄,城市
张三,28,北京
李四,35,"上海,浦东"
王五,22,广州`;

export default function CsvViewerTool() {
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
          hint="支持 CSV / TSV / TXT，自动识别逗号、分号、Tab 与竖线分隔"
        />
      )}
      <Panel
        title="CSV 内容"
        actions={
          <div className="flex gap-2">
            <ActionButton onClick={() => setText(SAMPLE)}>示例</ActionButton>
            {text && (
              <>
                <ActionButton
                  onClick={() => {
                    setText("");
                    setFileName("");
                  }}
                >
                  清空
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
                  下载规范化 CSV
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
            自动识别分隔符
          </label>
          {!auto && (
            <label className="flex items-center gap-2">
              手动指定
              <DelimiterSelect
                value={delimiter}
                onChange={setDelimiter}
                options={CSV_DELIMITERS.map((value) => ({
                  value,
                  label: DELIMITER_LABEL[value] ?? value,
                }))}
              />
            </label>
          )}
          {model && (
            <span className="text-xs text-zinc-400">
              当前分隔符：{DELIMITER_LABEL[model.sep] ?? model.sep}
            </span>
          )}
        </div>
        <ToolTextarea
          label={fileName ? `已载入文件：${fileName}` : "也可以直接粘贴文本"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="粘贴 CSV，或使用上方上传按钮选择文件"
          className="min-h-48"
        />
      </Panel>
      {model && (
        <Panel title="表格预览">
          <TablePreview model={model.model} />
        </Panel>
      )}
    </div>
  );
}
