"use client";

import { useState } from "react";
import {
  ActionButton,
  CopyButton,
  ErrorText,
  Panel,
  ToolTextarea,
} from "@/components/ui/tool-ui";
import { decryptText, encryptText } from "@/lib/crypto";
import { useI18n } from "@/i18n/locale-provider";
import { textEncryptionMessages } from "./messages";

type Mode = "encrypt" | "decrypt";

export default function TextEncryptionTool() {
  const { t, locale } = useI18n();
  const m = textEncryptionMessages[locale];
  const [mode, setMode] = useState<Mode>("encrypt");
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const run = async (nextMode: Mode) => {
    if (!input) {
      setError(m.errorNoInput);
      setOutput("");
      return;
    }
    if (!password) {
      setError(m.errorNoPassword);
      setOutput("");
      return;
    }
    setPending(true);
    setError("");
    try {
      setOutput(
        nextMode === "encrypt"
          ? await encryptText(input, password)
          : await decryptText(input, password),
      );
    } catch (err) {
      setOutput("");
      setError(err instanceof Error ? err.message : m.errorFailed);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.modeTitle}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            <ActionButton
              variant={mode === "encrypt" ? "primary" : "ghost"}
              onClick={() => setMode("encrypt")}
            >
              {m.encrypt}
            </ActionButton>
            <ActionButton
              variant={mode === "decrypt" ? "primary" : "ghost"}
              onClick={() => setMode("decrypt")}
            >
              {m.decrypt}
            </ActionButton>
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.password}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={m.passwordPlaceholder}
              className="w-56 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <ActionButton
            variant="primary"
            disabled={pending}
            onClick={() => run(mode)}
          >
            {pending
              ? m.processing
              : mode === "encrypt"
                ? m.startEncrypt
                : m.startDecrypt}
          </ActionButton>
        </div>
        <p className="text-xs text-zinc-400">
          {m.hint}
        </p>
      </Panel>

      <Panel title={mode === "encrypt" ? m.plaintext : m.ciphertext}>
        <ToolTextarea
          label={t.ui.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === "encrypt" ? m.encryptPlaceholder : m.decryptPlaceholder}
        />
      </Panel>

      {error && <ErrorText message={error} />}

      {output && (
        <Panel
          title={mode === "encrypt" ? m.ciphertext : m.plaintext}
          actions={<CopyButton text={output} />}
        >
          <pre className="min-h-24 whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100">
            {output}
          </pre>
        </Panel>
      )}
    </div>
  );
}
