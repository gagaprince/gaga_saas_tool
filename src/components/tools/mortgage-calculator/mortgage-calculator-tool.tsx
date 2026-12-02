"use client";

import { useMemo, useState } from "react";
import { Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { equalPaymentLoan, equalPrincipalLoan, formatNumber } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { mortgageCalculatorMessages } from "./messages";

export default function MortgageCalculatorTool() {
  const { locale } = useI18n();
  const m = mortgageCalculatorMessages[locale];
  const fmt = (value: number) => formatNumber(value, 2, locale);
  const [principal, setPrincipal] = useState("1000000");
  const [years, setYears] = useState("30");
  const [rate, setRate] = useState("3.95");

  const results = useMemo(() => {
    const p = Number(principal) || 0;
    const y = Number(years) || 0;
    const r = Number(rate) || 0;
    if (p <= 0 || y <= 0) return null;
    return {
      payment: equalPaymentLoan(p, r, y),
      principal: equalPrincipalLoan(p, r, y),
    };
  }, [principal, years, rate]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.conditionTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.principalLabel}>
            <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
          <Field label={m.yearsLabel}>
            <input type="number" value={years} onChange={(e) => setYears(e.target.value)} className={`${inputClass} w-28`} />
          </Field>
          <Field label={m.rateLabel}>
            <input type="number" step="0.01" value={rate} onChange={(e) => setRate(e.target.value)} className={`${inputClass} w-28`} />
          </Field>
        </div>
      </Panel>
      {results && (
        <>
          <Panel title={m.equalPaymentTitle}>
            <StatGrid
              items={[
                { label: m.monthlyPayment, value: fmt(results.payment.monthlyFirst) },
                { label: m.totalPayment, value: fmt(results.payment.totalPayment) },
                { label: m.totalInterest, value: fmt(results.payment.totalInterest) },
                { label: m.periods, value: `${Number(years) * 12} ${m.periodUnit}` },
              ]}
            />
          </Panel>
          <Panel title={m.equalPrincipalTitle}>
            <StatGrid
              items={[
                { label: m.firstMonth, value: fmt(results.principal.monthlyFirst) },
                { label: m.lastMonth, value: fmt(results.principal.monthlyLast) },
                { label: m.totalPayment, value: fmt(results.principal.totalPayment) },
                { label: m.totalInterest, value: fmt(results.principal.totalInterest) },
              ]}
            />
          </Panel>
          <p className="text-xs text-zinc-400">{m.note}</p>
        </>
      )}
    </div>
  );
}
