"use client";

import { useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { jsRunnerMessages } from "./messages";

type LogLevel = "log" | "info" | "warn" | "error" | "result";

interface LogLine {
  level: LogLevel;
  text: string;
}

function safeStringify(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

const LEVEL_STYLE: Record<LogLevel, string> = {
  log: "text-zinc-800 dark:text-zinc-200",
  info: "text-sky-700 dark:text-sky-300",
  warn: "text-amber-700 dark:text-amber-300",
  error: "text-red-600 dark:text-red-400",
  result: "text-emerald-700 dark:text-emerald-300",
};

export default function JsRunnerTool() {
  const { t, locale } = useI18n();
  const m = jsRunnerMessages[locale];
  const [code, setCode] = useState('const sum = (a, b) => a + b;\nconsole.log("2 + 3 =", sum(2, 3));\nreturn sum(10, 20);');
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    const collected: LogLine[] = [];
    const write = (level: LogLevel) => (...args: unknown[]) => {
      collected.push({ level, text: args.map(safeStringify).join(" ") });
    };
    const consoleProxy = {
      log: write("log"),
      info: write("info"),
      warn: write("warn"),
      error: write("error"),
      debug: write("log"),
    };
    setRunning(true);
    const started = performance.now();
    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const fn = new AsyncFunction(
        "console",
        `"use strict";\nreturn (async () => {\n${code}\n})();`,
      ) as (consoleProxy: unknown) => Promise<unknown>;
      const returned = await fn(consoleProxy);
      if (returned !== undefined) {
        collected.push({ level: "result", text: formatMessage(m.returnPrefix, { value: safeStringify(returned) }) });
      }
      setLogs(collected);
    } catch (err) {
      collected.push({
        level: "error",
        text: err instanceof Error ? `${err.name}: ${err.message}` : safeStringify(err),
      });
      setLogs(collected);
    } finally {
      setElapsed(Math.round(performance.now() - started));
      setRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title={m.codeTitle}
        actions={
          <div className="flex gap-2">
            <ActionButton onClick={() => setCode(m.sample)}>{t.ui.sample}</ActionButton>
            <ActionButton variant="primary" disabled={running} onClick={run}>
              {running ? m.running : m.run}
            </ActionButton>
          </div>
        }
      >
        <ToolTextarea
          label={m.sandboxHint}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="min-h-64 font-mono"
        />
      </Panel>
      <Panel
        title={m.outputTitle}
        actions={elapsed !== null ? <span className="text-xs text-zinc-400">{formatMessage(m.elapsed, { ms: elapsed })}</span> : null}
      >
        {logs.length === 0 ? (
          <p className="text-sm text-zinc-400">{m.empty}</p>
        ) : (
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 dark:bg-zinc-950/60">
            {logs.map((line, index) => (
              <div key={index} className={LEVEL_STYLE[line.level]}>
                {line.text}
              </div>
            ))}
          </pre>
        )}
      </Panel>
    </div>
  );
}
