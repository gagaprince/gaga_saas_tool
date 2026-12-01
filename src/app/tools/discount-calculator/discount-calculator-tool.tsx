"use client";

import { useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { discountPrice, formatNumber } from "@/lib/calc";

export default function DiscountCalculatorTool() {
  const [original, setOriginal] = useState("299");
  const [discount, setDiscount] = useState("8.5");

  const result = useMemo(
    () => discountPrice(Number(original) || 0, Number(discount)),
    [original, discount],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title="折扣信息">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="原价（元）">
            <input type="number" value={original} onChange={(e) => setOriginal(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label="折扣（折，如 8.5 表示 85%）">
            <input type="number" step="0.1" min={0} max={10} value={discount} onChange={(e) => setDiscount(e.target.value)} className={`${inputClass} w-44`} />
          </Field>
        </div>
      </Panel>
      {!result && <ErrorText message="折扣需在 0–10 之间" />}
      {result && (
        <Panel title="计算结果">
          <StatGrid
            items={[
              { label: "折后价（元）", value: formatNumber(result.price) },
              { label: "节省（元）", value: formatNumber(result.saved) },
              { label: "相当于原价", value: `${formatNumber((Number(discount) / 10) * 100)}%` },
              { label: "折扣力度", value: `${formatNumber(100 - Number(discount) * 10)}% off` },
            ]}
          />
        </Panel>
      )}
    </div>
  );
}
