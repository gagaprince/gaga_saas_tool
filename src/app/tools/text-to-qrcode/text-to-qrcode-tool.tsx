"use client";

import { useEffect, useState } from "react";
import {
  ActionButton,
  ErrorText,
  Panel,
} from "@/components/ui/tool-ui";

type ErrorLevel = "L" | "M" | "Q" | "H";

const SIZES = [192, 256, 320, 512];

export default function TextToQrcodeTool() {
  const [text, setText] = useState("");
  const [size, setSize] = useState(256);
  const [level, setLevel] = useState<ErrorLevel>("M");
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!text.trim()) return;
    let cancelled = false;
    import("qrcode")
      .then((mod) =>
        mod.default.toDataURL(text, {
          width: size,
          margin: 2,
          errorCorrectionLevel: level,
        }),
      )
      .then((url) => {
        if (cancelled) return;
        setDataUrl(url);
        setError("");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setDataUrl("");
        setError(err instanceof Error ? err.message : "二维码生成失败");
      });
    return () => {
      cancelled = true;
    };
  }, [text, size, level]);

  const safeDataUrl = text.trim() ? dataUrl : "";
  const safeError = text.trim() ? error : "";

  const download = () => {
    if (!safeDataUrl) return;
    const link = document.createElement("a");
    link.href = safeDataUrl;
    link.download = "qrcode.png";
    link.click();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="文本内容">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            支持文字、链接等，随输入实时生成
          </span>
          <textarea
            spellCheck={false}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="输入文本或网址"
            className="min-h-44 w-full resize-y rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm leading-6 text-zinc-900 outline-none focus:border-brand/50 focus:bg-white dark:border-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-100"
          />
        </label>
        <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-300">
          <label className="flex items-center gap-2">
            尺寸
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {SIZES.map((value) => (
                <option key={value} value={value}>
                  {value}px
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            容错率
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as ErrorLevel)}
              className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="L">L（7%）</option>
              <option value="M">M（15%）</option>
              <option value="Q">Q（25%）</option>
              <option value="H">H（30%）</option>
            </select>
          </label>
        </div>
        {safeError && <ErrorText message={safeError} />}
      </Panel>

      <Panel
        title="二维码预览"
        actions={
          <ActionButton onClick={download} disabled={!safeDataUrl}>
            下载 PNG
          </ActionButton>
        }
      >
        <div className="flex min-h-64 items-center justify-center rounded-md bg-zinc-50 p-6 dark:bg-zinc-950/60">
          {safeDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={safeDataUrl}
              alt="生成的二维码"
              width={size}
              height={size}
              className="h-auto w-full max-w-72 bg-white p-2"
            />
          ) : (
            <p className="text-sm text-zinc-400">输入内容后这里会显示二维码</p>
          )}
        </div>
      </Panel>
    </div>
  );
}
