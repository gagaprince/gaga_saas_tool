"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { HighlightedJson } from "@/components/json-view";
import { decodeJwt, type DecodedJwt } from "@/lib/dev";
import { useI18n } from "@/i18n/locale-provider";
import { jwtDecoderMessages } from "./messages";

type DecodeResult = { decoded: DecodedJwt } | { error: string } | null;

const SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IuW8oOS4iSIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjo5OTk5OTk5OTk5fQ.signature_part";

export default function JwtDecoderTool() {
  const { locale } = useI18n();
  const m = jwtDecoderMessages[locale];
  const [token, setToken] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo<DecodeResult>(() => {
    if (!token.trim()) return null;
    try {
      return { decoded: decodeJwt(token) };
    } catch {
      return { error: m.errorGeneric };
    }
  }, [token]);

  const exp = result && "decoded" in result
    ? (result.decoded.payload.exp as number | undefined)
    : undefined;
  const expStatus = exp && now !== null
    ? exp * 1000 > now
      ? { label: m.expActive, className: "text-emerald-600 dark:text-emerald-400" }
      : { label: m.expExpired, className: "text-red-600 dark:text-red-400" }
    : null;

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <ToolTextarea
          label={m.inputLabel}
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="eyJhbGciOi..."
          className="min-h-32"
        />
        <button
          type="button"
          onClick={() => setToken(SAMPLE)}
          className="self-start text-sm text-brand hover:underline"
        >
          {m.useSample}
        </button>
      </Panel>

      {result && "error" in result && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
          {result.error}
        </p>
      )}

      {result && "decoded" in result && (
        <>
          <Panel
            title={m.headerTitle}
            actions={<CopyButton text={JSON.stringify(result.decoded.header, null, 2)} />}
          >
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 dark:bg-zinc-950/60">
              <HighlightedJson code={JSON.stringify(result.decoded.header, null, 2)} />
            </pre>
          </Panel>
          <Panel
            title={m.payloadTitle}
            actions={
              <div className="flex items-center gap-3">
                {expStatus && (
                  <span className={`text-sm font-medium ${expStatus.className}`}>
                    exp {expStatus.label}
                  </span>
                )}
                <CopyButton text={JSON.stringify(result.decoded.payload, null, 2)} />
              </div>
            }
          >
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 dark:bg-zinc-950/60">
              <HighlightedJson code={JSON.stringify(result.decoded.payload, null, 2)} />
            </pre>
            <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {typeof result.decoded.payload.iat === "number" && (
                <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
                  <dt className="text-zinc-400">{m.iatLabel}</dt>
                  <dd className="font-mono">{new Date(result.decoded.payload.iat * 1000).toLocaleString(locale)}</dd>
                </div>
              )}
              {typeof exp === "number" && (
                <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
                  <dt className="text-zinc-400">{m.expLabel}</dt>
                  <dd className="font-mono">{new Date(exp * 1000).toLocaleString(locale)}</dd>
                </div>
              )}
            </dl>
          </Panel>
          <Panel title={m.signatureTitle}>
            <p className="break-all rounded-md bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-500 dark:bg-zinc-950/60">
              {result.decoded.signaturePreview || m.noSignature}
            </p>
            <p className="text-xs text-zinc-400">{m.signatureNote}</p>
          </Panel>
        </>
      )}
    </div>
  );
}
