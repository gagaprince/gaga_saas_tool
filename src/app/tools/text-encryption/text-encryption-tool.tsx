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

type Mode = "encrypt" | "decrypt";

export default function TextEncryptionTool() {
  const [mode, setMode] = useState<Mode>("encrypt");
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const run = async (nextMode: Mode) => {
    if (!input) {
      setError("请输入需要处理的文本");
      setOutput("");
      return;
    }
    if (!password) {
      setError("请输入密码");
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
      setError(err instanceof Error ? err.message : "处理失败");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title="处理方式">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            <ActionButton
              variant={mode === "encrypt" ? "primary" : "ghost"}
              onClick={() => setMode("encrypt")}
            >
              加密
            </ActionButton>
            <ActionButton
              variant={mode === "decrypt" ? "primary" : "ghost"}
              onClick={() => setMode("decrypt")}
            >
              解密
            </ActionButton>
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            密码
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="加解密需使用相同密码"
              className="w-56 rounded-md border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <ActionButton
            variant="primary"
            disabled={pending}
            onClick={() => run(mode)}
          >
            {pending ? "处理中…" : mode === "encrypt" ? "开始加密" : "开始解密"}
          </ActionButton>
        </div>
        <p className="text-xs text-zinc-400">
          基于 Web Crypto 的 AES-GCM 256 位加密，密钥由 PBKDF2（10 万次迭代）派生，全程在浏览器本地完成，密码与文本不会上传。
        </p>
      </Panel>

      <Panel title={mode === "encrypt" ? "明文" : "密文（Base64）"}>
        <ToolTextarea
          label="输入"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === "encrypt" ? "输入需要加密的文本" : "粘贴加密后得到的 Base64 字符串"}
        />
      </Panel>

      {error && <ErrorText message={error} />}

      {output && (
        <Panel
          title={mode === "encrypt" ? "密文（Base64）" : "明文"}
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
