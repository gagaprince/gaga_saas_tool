"use client";

import { useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { discountPrice, formatNumber } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { discountCalculatorMessages } from "./messages";

export default function DiscountCalculatorTool() {
  const { locale } = useI18n();
  const m = discountCalculatorMessages[locale];
  const [original, setOriginal] = useState("299");
  const [discount, setDiscount] = useState("8.5");

  const result = useMemo(
    () => discountPrice(Number(original) || 0, Number(discount)),
    [original, discount],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.infoTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.originalLabel}>
            <input type="number" value={original} onChange={(e) => setOriginal(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label={m.discountLabel}>
            <input type="number" step="0.1" min={0} max={10} value={discount} onChange={(e) => setDiscount(e.target.value)} className={`${inputClass} w-44`} />
          </Field>
        </div>
      </Panel>
      {!result && <ErrorText message={m.errorRange} />}
      {result && (
        <Panel title={m.resultTitle}>
          <StatGrid
            items={[
              { label: m.finalPrice, value: formatNumber(result.price) },
              { label: m.saved, value: formatNumber(result.saved) },
              { label: m.equivalent, value: `${formatNumber((Number(discount) / 10) * 100)}%` },
              { label: m.discountStrength, value: `${formatNumber(100 - Number(discount) * 10)}% off` },
            ]}
          />
        </Panel>
      )}
    </div>
  );
}
