"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { buildPromoPrice, strikethroughText } from "@/lib/creative";
import { useI18n } from "@/i18n/locale-provider";
import { strikethroughPriceMessages } from "./messages";

export default function StrikethroughPriceTool() {
  const { locale } = useI18n();
  const m = strikethroughPriceMessages[locale];
  const [original, setOriginal] = useState("¥299");
  const [current, setCurrent] = useState("¥199");

  const strike = useMemo(() => strikethroughText(original), [original]);
  const promo = useMemo(() => buildPromoPrice(original, current, { original: m.originalTag, deal: m.dealTag }), [original, current, m]);
  const html = original ? `<s>${original}</s>${current ? `　<span style="color:#e11d48;font-weight:600">${current}</span>` : ""}` : "";

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.priceTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.originalLabel}>
            <input value={original} onChange={(e) => setOriginal(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
          <Field label={m.currentLabel}>
            <input value={current} onChange={(e) => setCurrent(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
        </div>
      </Panel>
      <Panel title={m.previewTitle}>
        <p className="text-lg">
          {strike && <span className="text-zinc-400">{strike}</span>}
          {current && <span className="ml-3 font-semibold text-red-500">{current}</span>}
        </p>
      </Panel>
      <Panel title={m.strikeTitle} actions={<CopyButton text={strike} disabled={!strike} />}>
        <p className="break-all rounded-md bg-zinc-50 p-3 font-mono text-sm dark:bg-zinc-950/60">{strike || "—"}</p>
        <p className="text-xs text-zinc-400">{m.unicodeNote}</p>
      </Panel>
      <Panel title={m.promoTitle} actions={<CopyButton text={promo} disabled={!promo} />}>
        <p className="rounded-md bg-zinc-50 p-3 text-sm dark:bg-zinc-950/60">{promo || "—"}</p>
      </Panel>
      <Panel title={m.htmlTitle} actions={<CopyButton text={html} disabled={!html} />}>
        <pre className="overflow-x-auto rounded-md bg-zinc-50 p-3 font-mono text-sm dark:bg-zinc-950/60">{html || "—"}</pre>
      </Panel>
    </div>
  );
}
