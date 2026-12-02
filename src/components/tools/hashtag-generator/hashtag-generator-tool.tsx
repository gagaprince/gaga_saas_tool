"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Field, Panel, ToolTextarea, inputClass } from "@/components/ui/tool-ui";
import { HASHTAG_PLATFORMS, buildHashtags, type HashtagPlatform } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { hashtagGeneratorMessages } from "./messages";

export default function HashtagGeneratorTool() {
  const { locale } = useI18n();
  const m = hashtagGeneratorMessages[locale];
  const [raw, setRaw] = useState("");
  const [platform, setPlatform] = useState<HashtagPlatform>("xiaohongshu");

  const effectiveRaw = raw || m.defaultKeywords;
  const { tags, line } = useMemo(() => buildHashtags(effectiveRaw, platform), [effectiveRaw, platform]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <ToolTextarea
          label={formatMessage(m.tagCount, { count: tags.length })}
          value={effectiveRaw}
          onChange={(e) => setRaw(e.target.value)}
          className="min-h-32"
        />
        <Field label={m.platformLabel}>
          <select value={platform} onChange={(e) => setPlatform(e.target.value as HashtagPlatform)} className={`${inputClass} w-48`}>
            {HASHTAG_PLATFORMS.map((item) => (
              <option key={item.id} value={item.id}>{m.platformName[item.id]}</option>
            ))}
          </select>
        </Field>
      </Panel>
      <Panel
        title={m.resultTitle}
        actions={
          <div className="flex gap-2">
            <CopyButton text={line} disabled={tags.length === 0} />
            <ActionButton onClick={() => navigator.clipboard?.writeText(tags.join("\n"))} disabled={tags.length === 0}>
              {m.copyLines}
            </ActionButton>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {tags.length ? tags.map((tag) => (
            <span key={tag} className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-sm text-brand">{tag}</span>
          )) : <p className="text-sm text-zinc-400">{m.empty}</p>}
        </div>
      </Panel>
    </div>
  );
}
