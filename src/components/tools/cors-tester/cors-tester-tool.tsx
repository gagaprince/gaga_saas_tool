"use client";

import { useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { corsTesterMessages } from "./messages";

interface TestOutcome {
  ok: boolean;
  status?: number;
  kind: "ok" | "httpError" | "networkError" | "networkErrorGeneric";
  detail?: string;
  allowOrigin?: string | null;
}

export default function CorsTesterTool() {
  const { locale } = useI18n();
  const m = corsTesterMessages[locale];
  const [url, setUrl] = useState("https://httpbin.org/get");
  const [method, setMethod] = useState("GET");
  const [credentials, setCredentials] = useState(false);
  const [outcome, setOutcome] = useState<TestOutcome | null>(null);
  const [testing, setTesting] = useState(false);

  const snippet = `fetch("${url || "https://example.com/api"}", {
  method: "${method}",
  credentials: "${credentials ? "include" : "same-origin"}",
})
  .then((res) => {
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.text();
  })
  .then(console.log)
  .catch(console.error);`;

  const runTest = async () => {
    if (!url.trim()) return;
    setTesting(true);
    setOutcome(null);
    try {
      const response = await fetch(url, {
        method,
        credentials: credentials ? "include" : "same-origin",
      });
      const allowOrigin = response.headers.get("access-control-allow-origin");
      setOutcome({
        ok: response.ok,
        status: response.status,
        kind: response.ok ? "ok" : "httpError",
        allowOrigin,
      });
    } catch (err) {
      setOutcome({
        ok: false,
        kind: err instanceof Error ? "networkError" : "networkErrorGeneric",
        detail: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setTesting(false);
    }
  };

  const outcomeText = outcome
    ? outcome.kind === "ok"
      ? m.okMessage
      : outcome.kind === "httpError"
        ? formatMessage(m.httpErrorMessage, { status: outcome.status ?? 0 })
        : outcome.kind === "networkError"
          ? formatMessage(m.networkErrorMessage, { detail: outcome.detail ?? "" })
          : m.networkErrorGeneric
    : "";

  const headerText = outcome
    ? outcome.allowOrigin
      ? `Access-Control-Allow-Origin: ${outcome.allowOrigin}`
      : m.allowOriginMissing
    : "";

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.targetTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-1 flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.urlLabel}
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/data"
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.methodLabel}
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {["GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={credentials}
              onChange={(e) => setCredentials(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            {m.withCredentials}
          </label>
          <ActionButton variant="primary" disabled={testing} onClick={runTest}>
            {testing ? m.testing : m.startTest}
          </ActionButton>
        </div>
      </Panel>

      {outcome && (
        <Panel title={m.resultTitle}>
          <p
            className={`rounded-md border px-3 py-2 text-sm ${
              outcome.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
            }`}
          >
            {outcome.status ? `HTTP ${outcome.status} ｜ ` : ""}
            {outcomeText}
          </p>
          <p className="font-mono text-xs text-zinc-500">{headerText}</p>
        </Panel>
      )}

      <Panel title={m.snippetTitle} actions={<CopyButton text={snippet} />}>
        <ToolTextarea
          label={m.snippetLabel}
          value={snippet}
          readOnly
          onChange={() => undefined}
          className="min-h-44 font-mono"
        />
      </Panel>

      <Panel title={m.guideTitle}>
        <ul className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          <li>{m.guide1}</li>
          <li>{m.guide2}</li>
          <li>{m.guide3}</li>
          <li>{m.guide4}</li>
        </ul>
      </Panel>
    </div>
  );
}
