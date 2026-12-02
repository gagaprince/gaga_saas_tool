"use client";

import { useMemo, useState } from "react";
import { CopyButton, Panel } from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { placeholderImageMessages } from "./messages";

type Provider = "placehold" | "dummyimage";

export default function PlaceholderImageTool() {
  const { locale } = useI18n();
  const m = placeholderImageMessages[locale];
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(400);
  const [bg, setBg] = useState("009a61");
  const [fg, setFg] = useState("ffffff");
  const [text, setText] = useState("");
  const [format, setFormat] = useState("png");
  const [provider, setProvider] = useState<Provider>("placehold");
  const [batchInput, setBatchInput] = useState("600x400\n300x250\n750x120");

  const buildUrl = (w: number, h: number, label?: string) => {
    const size = `${w}x${h}`;
    const colors = `${bg.replace("#", "")}/${fg.replace("#", "")}`;
    const query = label ? `?text=${encodeURIComponent(label)}` : "";
    if (provider === "placehold") {
      return `https://placehold.co/${size}/${colors}/${format}${query}`;
    }
    return `https://dummyimage.com/${size}/${colors}.${format}${query.replace("?", "&")}`;
  };

  const single = useMemo(
    () => buildUrl(width, height, text || m.defaultText || undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [width, height, bg, fg, text, format, provider],
  );

  const batch = useMemo(() => {
    return batchInput
      .split(/\r?\n/)
      .map((line) => line.trim().toLowerCase().match(/^(\d{2,5})\s*[x×*]\s*(\d{2,5})$/))
      .filter((match): match is RegExpMatchArray => Boolean(match))
      .map((match) => {
        const w = Number(match[1]);
        const h = Number(match[2]);
        return { size: `${w}×${h}`, url: buildUrl(w, h) };
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchInput, bg, fg, format, provider]);

  const inputClass =
    "rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.singleTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.width}
            <input type="number" min={1} max={4000} value={width} onChange={(e) => setWidth(Math.max(1, Number(e.target.value) || 1))} className={`${inputClass} w-24`} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.height}
            <input type="number" min={1} max={4000} value={height} onChange={(e) => setHeight(Math.max(1, Number(e.target.value) || 1))} className={`${inputClass} w-24`} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.background}
            <input value={bg} onChange={(e) => setBg(e.target.value.replace("#", ""))} className={`${inputClass} w-28 font-mono`} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.foreground}
            <input value={fg} onChange={(e) => setFg(e.target.value.replace("#", ""))} className={`${inputClass} w-28 font-mono`} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.text}
            <input value={text} onChange={(e) => setText(e.target.value)} className={`${inputClass} w-36`} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.format}
            <select value={format} onChange={(e) => setFormat(e.target.value)} className={inputClass}>
              {["png", "jpg", "gif", "webp", "svg"].map((item) => (
                <option key={item} value={item}>{item.toUpperCase()}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.provider}
            <select value={provider} onChange={(e) => setProvider(e.target.value as Provider)} className={inputClass}>
              <option value="placehold">placehold.co</option>
              <option value="dummyimage">dummyimage.com</option>
            </select>
          </label>
        </div>
        <div className="flex flex-col gap-2 rounded-md border border-zinc-200 p-3 dark:border-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={single} alt={m.previewAlt} className="max-h-64 w-auto self-start rounded" />
          <div className="flex items-center gap-2">
            <code className="flex-1 break-all rounded bg-zinc-50 px-2 py-1 font-mono text-xs text-zinc-600 dark:bg-zinc-950/60 dark:text-zinc-300">
              {single}
            </code>
            <CopyButton text={single} />
          </div>
        </div>
      </Panel>

      <Panel
        title={m.batchTitle}
        actions={<CopyButton text={batch.map((item) => item.url).join("\n")} />}
      >
        <textarea
          value={batchInput}
          onChange={(e) => setBatchInput(e.target.value)}
          spellCheck={false}
          className="min-h-28 w-full rounded-md border border-zinc-200 bg-zinc-50 p-3 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950/50"
          placeholder={m.batchPlaceholder}
        />
        <ul className="flex flex-col gap-1.5">
          {batch.map((item) => (
            <li key={item.size} className="flex items-center gap-3 rounded-md border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800">
              <span className="w-20 shrink-0 font-mono text-zinc-400">{item.size}</span>
              <code className="flex-1 truncate font-mono text-xs text-zinc-600 dark:text-zinc-300">{item.url}</code>
            </li>
          ))}
        </ul>
        <p className="text-xs text-zinc-400">{m.batchHint}</p>
      </Panel>
    </div>
  );
}
