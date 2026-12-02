"use client";

import { useEffect, useMemo, useState } from "react";
import { ActionButton, CopyButton, ErrorText, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { buildSitemap, isValidUrl } from "@/lib/dev";
import { downloadText } from "@/lib/file";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { sitemapGeneratorMessages } from "./messages";

const CHANGEFREQS = ["", "always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];
const PRIORITIES = ["", "0.1", "0.3", "0.5", "0.7", "0.9", "1.0"];

export default function SitemapGeneratorTool() {
  const { locale } = useI18n();
  const m = sitemapGeneratorMessages[locale];
  const [urlText, setUrlText] = useState("https://example.com/\nhttps://example.com/about\nhttps://example.com/contact");
  const [changefreq, setChangefreq] = useState("weekly");
  const [priority, setPriority] = useState("0.7");
  const [withLastmod, setWithLastmod] = useState(true);
  const [today, setToday] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setToday(new Date().toISOString().slice(0, 10)), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const { urls, invalid } = useMemo(() => {
    const lines = urlText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    return {
      urls: lines.filter(isValidUrl),
      invalid: lines.filter((line) => !isValidUrl(line)),
    };
  }, [urlText]);

  const output = useMemo(
    () => (urls.length ? buildSitemap(urls, changefreq, priority, withLastmod ? today : null) : ""),
    [urls, changefreq, priority, withLastmod, today],
  );

  const selectClass =
    "rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.listTitle}>
        <ToolTextarea
          label={formatMessage(m.validCount, { count: urls.length })}
          value={urlText}
          onChange={(e) => setUrlText(e.target.value)}
          className="min-h-44 font-mono"
        />
        {invalid.length > 0 && (
          <ErrorText message={formatMessage(m.invalidNotice, { count: invalid.length, samples: invalid.slice(0, 3).join(locale.startsWith("zh") ? "、" : ", "), rest: invalid.length > 3 ? " …" : "" })} />
        )}
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.changefreq}
            <select value={changefreq} onChange={(e) => setChangefreq(e.target.value)} className={selectClass}>
              {CHANGEFREQS.filter(Boolean).map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            {m.priority}
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className={selectClass}>
              {PRIORITIES.filter(Boolean).map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={withLastmod}
              onChange={(e) => setWithLastmod(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            {m.withLastmod}
          </label>
        </div>
      </Panel>
      {output && (
        <Panel
          title={m.previewTitle}
          actions={
            <div className="flex gap-2">
              <CopyButton text={output} />
              <ActionButton variant="primary" onClick={() => downloadText(output, "sitemap.xml", "application/xml;charset=utf-8")}>
                {m.download}
              </ActionButton>
            </div>
          }
        >
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 dark:bg-zinc-950/60">
            {output}
          </pre>
        </Panel>
      )}
    </div>
  );
}
