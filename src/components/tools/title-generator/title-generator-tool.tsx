"use client";

import { useState } from "react";
import { ActionButton, CopyButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { TITLE_STYLES, generateTitles, type TitleStyle } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { titleGeneratorMessages } from "./messages";

export default function TitleGeneratorTool() {
  const { locale } = useI18n();
  const m = titleGeneratorMessages[locale];
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState<TitleStyle>("number");
  const [count, setCount] = useState(4);
  const [titles, setTitles] = useState<string[]>([]);

  const generate = () => setTitles(generateTitles(topic || m.defaultTopic, style, count));

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.settingsTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.topicLabel}>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className={`${inputClass} w-56`} />
          </Field>
          <Field label={m.styleLabel}>
            <select value={style} onChange={(e) => setStyle(e.target.value as TitleStyle)} className={inputClass}>
              {TITLE_STYLES.map((item) => <option key={item.id} value={item.id}>{m.styleName[item.id]}</option>)}
            </select>
          </Field>
          <Field label={m.countLabel}>
            <input type="number" min={1} max={4} value={count} onChange={(e) => setCount(Math.min(4, Math.max(1, Number(e.target.value) || 1)))} className={`${inputClass} w-24`} />
          </Field>
          <ActionButton variant="primary" onClick={generate} disabled={!(topic || m.defaultTopic).trim()}>{m.generate}</ActionButton>
        </div>
      </Panel>
      {titles.length > 0 && (
        <Panel title={m.resultTitle} actions={<CopyButton text={titles.join("\n")} />}>
          <ol className="flex flex-col gap-2">
            {titles.map((title, index) => (
              <li key={title}>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(title)}
                  className="flex w-full items-start gap-3 rounded-md bg-zinc-50 px-4 py-3 text-left text-sm text-zinc-800 transition-colors hover:bg-brand/10 dark:bg-zinc-950/60 dark:text-zinc-200"
                >
                  <span className="font-mono text-brand">{index + 1}.</span>
                  <span>{title}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="text-xs text-zinc-400">{m.note}</p>
        </Panel>
      )}
    </div>
  );
}
