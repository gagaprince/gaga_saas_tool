"use client";

import { useState } from "react";
import { ActionButton, ErrorText, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { createQrPdf, type QrPageSize } from "@/lib/pdf";
import { downloadBlob } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { qrcodePdfMessages } from "./messages";

export default function QrcodePdfTool() {
  const { locale } = useI18n();
  const m = qrcodePdfMessages[locale];
  const [text, setText] = useState("https://example.com");
  const [pageSize, setPageSize] = useState<QrPageSize>("a4");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    if (!text.trim()) {
      setError(m.errorEmpty);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const blob = await createQrPdf(text.trim(), pageSize);
      downloadBlob(blob, "qrcode.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : m.errorPdf);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <ToolTextarea
          label={m.inputLabel}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-32"
        />
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.pageSize}
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as QrPageSize)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="a4">{m.a4}</option>
              <option value="square">{m.square}</option>
            </select>
          </label>
          <ActionButton variant="primary" disabled={busy} onClick={generate}>
            {busy ? m.generating : m.generatePdf}
          </ActionButton>
        </div>
        {error && <ErrorText message={error} />}
      </Panel>
    </div>
  );
}
