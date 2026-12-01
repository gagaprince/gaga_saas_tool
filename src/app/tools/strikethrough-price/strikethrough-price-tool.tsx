"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { buildPromoPrice, strikethroughText } from "@/lib/creative";

export default function StrikethroughPriceTool() {
  const [original, setOriginal] = useState("¥299");
  const [current, setCurrent] = useState("¥199");

  const strike = useMemo(() => strikethroughText(original), [original]);
  const promo = useMemo(() => buildPromoPrice(original, current), [original, current]);
  const html = original ? `<s>${original}</s>${current ? `　<span style="color:#e11d48;font-weight:600">${current}</span>` : ""}` : "";

  return (
    <div className="flex flex-col gap-5">
      <Panel title="价格信息">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="原价（加删除线）">
            <input value={original} onChange={(e) => setOriginal(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
          <Field label="现价 / 促销价">
            <input value={current} onChange={(e) => setCurrent(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
        </div>
      </Panel>
      <Panel title="效果预览">
        <p className="text-lg">
          {strike && <span className="text-zinc-400">{strike}</span>}
          {current && <span className="ml-3 font-semibold text-red-500">{current}</span>}
        </p>
      </Panel>
      <Panel title="划线价文本（评论区/聊天可用）" actions={<CopyButton text={strike} disabled={!strike} />}>
        <p className="break-all rounded-md bg-zinc-50 p-3 font-mono text-sm dark:bg-zinc-950/60">{strike || "—"}</p>
        <p className="text-xs text-zinc-400">基于 Unicode 组合字符 U+0336 实现，部分老旧设备可能不显示删除线。</p>
      </Panel>
      <Panel title="促销文案" actions={<CopyButton text={promo} disabled={!promo} />}>
        <p className="rounded-md bg-zinc-50 p-3 text-sm dark:bg-zinc-950/60">{promo || "—"}</p>
      </Panel>
      <Panel title="HTML 代码（网页/详情页可用）" actions={<CopyButton text={html} disabled={!html} />}>
        <pre className="overflow-x-auto rounded-md bg-zinc-50 p-3 font-mono text-sm dark:bg-zinc-950/60">{html || "—"}</pre>
      </Panel>
    </div>
  );
}
