"use client";

import { useMemo, useState } from "react";
import { Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { calcIncomeTax, formatNumber } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { taxCalculatorMessages } from "./messages";

export default function TaxCalculatorTool() {
  const { locale } = useI18n();
  const m = taxCalculatorMessages[locale];
  const fmt = (value: number, digits = 2) => formatNumber(value, digits, locale);
  const [monthlyGross, setMonthlyGross] = useState("15000");
  const [monthlyInsurance, setMonthlyInsurance] = useState("2000");
  const [monthlySpecial, setMonthlySpecial] = useState("1000");

  const result = useMemo(() => {
    const gross = (Number(monthlyGross) || 0) * 12;
    const deduction = 60000 + (Number(monthlyInsurance) || 0) * 12 + (Number(monthlySpecial) || 0) * 12;
    return { data: calcIncomeTax(gross, deduction), gross, deduction };
  }, [monthlyGross, monthlyInsurance, monthlySpecial]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.monthlyGross}>
            <input type="number" value={monthlyGross} onChange={(e) => setMonthlyGross(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label={m.monthlyInsurance}>
            <input type="number" value={monthlyInsurance} onChange={(e) => setMonthlyInsurance(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
          <Field label={m.monthlySpecial}>
            <input type="number" value={monthlySpecial} onChange={(e) => setMonthlySpecial(e.target.value)} className={`${inputClass} w-44`} />
          </Field>
        </div>
        <p className="text-xs text-zinc-400">
          {formatMessage(m.deductionLine, { amount: fmt(result.deduction - 60000) })}
        </p>
      </Panel>
      <Panel title={m.resultTitle}>
        <StatGrid
          items={[
            { label: m.taxable, value: fmt(result.data.taxable) },
            { label: m.rateAndDeduction, value: `${result.data.rate * 100}% / ${fmt(result.data.deduction, 0)}` },
            { label: m.annualTax, value: fmt(result.data.annualTax) },
            { label: m.monthlyTax, value: fmt(result.data.monthlyTax) },
            { label: m.annualAfterTax, value: fmt(result.data.annualAfterTax) },
            { label: m.monthlyAfterTax, value: fmt(result.data.monthlyAfterTax) },
          ]}
        />
        <p className="text-xs text-zinc-400">{m.note}</p>
      </Panel>
    </div>
  );
}
