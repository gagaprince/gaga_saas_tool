"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Field, Panel, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { HASHTAG_PLATFORMS, buildHashtags, type HashtagPlatform } from "@/lib/creative";

export default function HashtagGeneratorTool() {
  const [raw, setRaw] = useState("露营, 周末去哪儿, 户外装备, 小众景点");
  const [platform, setPlatform] = useState<HashtagPlatform>("xiaohongshu");

  const { tags, line } = useMemo(() => buildHashtags(raw, platform), [raw, platform]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="关键词（逗号、空格或换行分隔）">
        <ToolTextarea
          label={`识别到 ${tags.length} 个标签`}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          className="min-h-32"
        />
        <Field label="发布平台">
          <select value={platform} onChange={(e) => setPlatform(e.target.value as HashtagPlatform)} className={`${inputClass} w-48`}>
            {HASHTAG_PLATFORMS.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </Field>
      </Panel>
      <Panel
        title="生成结果"
        actions={
          <div className="flex gap-2">
            <CopyButton text={line} disabled={tags.length === 0} />
            <ActionButton onClick={() => navigator.clipboard?.writeText(tags.join("\n"))} disabled={tags.length === 0}>
              复制（每行一个）
            </ActionButton>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {tags.length ? tags.map((tag) => (
            <span key={tag} className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-sm text-brand">{tag}</span>
          )) : <p className="text-sm text-zinc-400">输入关键词后自动生成</p>}
        </div>
      </Panel>
    </div>
  );
}
