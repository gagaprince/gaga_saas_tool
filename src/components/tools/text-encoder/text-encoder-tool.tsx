"use client";

import { useState } from "react";
import {
  ActionButton,
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { textEncoderMessages } from "./messages";

type Scheme = "base64" | "url" | "unicode";
type Direction = "encode" | "decode";

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function fromBase64(text: string): string {
  const binary = atob(text.trim());
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function run(scheme: Scheme, direction: Direction, text: string): string {
  if (scheme === "base64") {
    return direction === "encode" ? toBase64(text) : fromBase64(text);
  }
  if (scheme === "url") {
    return direction === "encode"
      ? encodeURIComponent(text)
      : decodeURIComponent(text);
  }
  if (direction === "encode") {
    return Array.from(text)
      .map((char) => {
        const code = char.charCodeAt(0);
        return code > 127
          ? "\\u" + code.toString(16).padStart(4, "0")
          : char;
      })
      .join("");
  }
  return text.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
}

export default function TextEncoderTool() {
  const { t, locale } = useI18n();
  const m = textEncoderMessages[locale];
  const [scheme, setScheme] = useState<Scheme>("base64");
  const [direction, setDirection] = useState<Direction>("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const execute = (nextDirection = direction) => {
    if (!input) {
      setError(m.errorEmpty);
      setOutput("");
      return;
    }
    try {
      setOutput(run(scheme, nextDirection, input));
      setError("");
    } catch (err) {
      setOutput("");
      setError(err instanceof Error ? err.message : m.errorFailed);
    }
  };

  const schemes: { key: Scheme; label: string }[] = [
    { key: "base64", label: "Base64" },
    { key: "url", label: m.schemeUrl },
    { key: "unicode", label: "Unicode (\\uXXXX)" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.schemeTitle}>
        <div className="flex flex-wrap gap-2">
          {schemes.map((item) => (
            <ActionButton
              key={item.key}
              variant={scheme === item.key ? "primary" : "ghost"}
              onClick={() => setScheme(item.key)}
            >
              {item.label}
            </ActionButton>
          ))}
        </div>
        <div className="flex gap-2">
          <ActionButton
            variant={direction === "encode" ? "primary" : "ghost"}
            onClick={() => {
              setDirection("encode");
              execute("encode");
            }}
          >
            {m.encode}
          </ActionButton>
          <ActionButton
            variant={direction === "decode" ? "primary" : "ghost"}
            onClick={() => {
              setDirection("decode");
              execute("decode");
            }}
          >
            {m.decode}
          </ActionButton>
        </div>
      </Panel>

      <Panel title={t.ui.input}>
        <ToolTextarea
          label={m.inputLabel}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={m.placeholder}
        />
      </Panel>

      {error && <ErrorText message={error} />}

      {output && (
        <Panel title={t.ui.outputResult} actions={<CopyButton text={output} />}>
          <pre className="min-h-24 whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output}
          </pre>
        </Panel>
      )}
    </div>
  );
}
