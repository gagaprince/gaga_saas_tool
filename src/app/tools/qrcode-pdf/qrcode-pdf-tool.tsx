"use client";

import { useState } from "react";
import { ActionButton, ErrorText, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { createQrPdf, type QrPageSize } from "@/lib/pdf";
import { downloadBlob } from "@/lib/file";

export default function QrcodePdfTool() {
  const [text, setText] = useState("https://example.com");
  const [pageSize, setPageSize] = useState<QrPageSize>("a4");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    if (!text.trim()) {
      setError("请先输入二维码内容");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const blob = await createQrPdf(text.trim(), pageSize);
      downloadBlob(blob, "qrcode.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF 生成失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title="二维码内容">
        <ToolTextarea
          label="支持网址、文本、Wi-Fi 配置等，内容越长二维码越密，建议控制在 500 字符内"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-32"
        />
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            页面尺寸
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as QrPageSize)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="a4">A4 竖版（适合打印）</option>
              <option value="square">方形 420pt（适合电子凭证）</option>
            </select>
          </label>
          <ActionButton variant="primary" disabled={busy} onClick={generate}>
            {busy ? "生成中…" : "生成并下载 PDF"}
          </ActionButton>
        </div>
        {error && <ErrorText message={error} />}
      </Panel>
    </div>
  );
}
