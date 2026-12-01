"use client";

import { useState } from "react";
import { ActionButton, CopyButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { TITLE_STYLES, generateTitles, type TitleStyle } from "@/lib/creative";

export default function TitleGeneratorTool() {
  const [topic, setTopic] = useState("副业搞钱");
  const [style, setStyle] = useState<TitleStyle>("number");
  const [count, setCount] = useState(4);
  const [titles, setTitles] = useState<string[]>([]);

  const generate = () => setTitles(generateTitles(topic, style, count));

  return (
    <div className="flex flex-col gap-5">
      <Panel title="选题设置">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="主题关键词">
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className={`${inputClass} w-56`} />
          </Field>
          <Field label="标题风格">
            <select value={style} onChange={(e) => setStyle(e.target.value as TitleStyle)} className={inputClass}>
              {TITLE_STYLES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
          <Field label="生成数量">
            <input type="number" min={1} max={4} value={count} onChange={(e) => setCount(Math.min(4, Math.max(1, Number(e.target.value) || 1)))} className={`${inputClass} w-24`} />
          </Field>
          <ActionButton variant="primary" onClick={generate} disabled={!topic.trim()}>生成标题</ActionButton>
        </div>
      </Panel>
      {titles.length > 0 && (
        <Panel title="标题候选（点击可复制单条）" actions={<CopyButton text={titles.join("\n")} />}>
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
          <p className="text-xs text-zinc-400">基于本地模板随机组合生成，可多次点击换一批，发布前建议结合平台调性人工微调。</p>
        </Panel>
      )}
    </div>
  );
}
