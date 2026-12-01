"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { FileDropzone } from "@/components/ui/file-ui";
import {
  DELIMITER_LABEL,
  detectDelimiter,
  parseCsv,
  rowsToJson,
  toTableModel,
} from "@/lib/table";
import { downloadText, readFileAsText, replaceExt } from "@/lib/file";

export default function CsvToJsonTool() {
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
        <FileDropzone onFiles={loadFile} accept=".csv,.txt,.tsv" hint="首行作为字段名，自动识别分隔符" />
      )}
      <Panel
        title="CSV 输入"
        actions={
          text && (
            <ActionButton
              onClick={() => {
                setText("");
                setFileName("");
              }}
            >
              清空
            </ActionButton>
          )
        }
      >
        <ToolTextarea
          label={fileName ? `已载入文件：${fileName}（分隔符：${DELIMITER_LABEL[detectDelimiter(text)] ?? detectDelimiter(text)}）` : "粘贴 CSV 文本"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"name,age\n张三,28\n李四,35"}
          className="min-h-48"
        />
      </Panel>
      {output && (
        <Panel
          title="JSON 输出（对象数组，首行为键名）"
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
                下载 JSON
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
