"use client";

import { useMemo, useState } from "react";
import { Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { equalPaymentLoan, equalPrincipalLoan, formatNumber } from "@/lib/calc";

export default function MortgageCalculatorTool() {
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
      <Panel title="贷款条件">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="贷款总额（元）">
            <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
          <Field label="贷款年限（年）">
            <input type="number" value={years} onChange={(e) => setYears(e.target.value)} className={`${inputClass} w-28`} />
          </Field>
          <Field label="年利率（%）">
            <input type="number" step="0.01" value={rate} onChange={(e) => setRate(e.target.value)} className={`${inputClass} w-28`} />
          </Field>
        </div>
      </Panel>
      {results && (
        <>
          <Panel title="等额本息（每月还款固定）">
            <StatGrid
              items={[
                { label: "每月还款（元）", value: formatNumber(results.payment.monthlyFirst) },
                { label: "还款总额（元）", value: formatNumber(results.payment.totalPayment) },
                { label: "利息总额（元）", value: formatNumber(results.payment.totalInterest) },
                { label: "还款期数", value: `${Number(years) * 12} 期` },
              ]}
            />
          </Panel>
          <Panel title="等额本金（本金固定、利息递减）">
            <StatGrid
              items={[
                { label: "首月还款（元）", value: formatNumber(results.principal.monthlyFirst) },
                { label: "末月还款（元）", value: formatNumber(results.principal.monthlyLast) },
                { label: "还款总额（元）", value: formatNumber(results.principal.totalPayment) },
                { label: "利息总额（元）", value: formatNumber(results.principal.totalInterest) },
              ]}
            />
          </Panel>
          <p className="text-xs text-zinc-400">结果为理论测算值，未计入 LPR 浮动、提前还款与手续费，实际以银行核算为准。</p>
        </>
      )}
    </div>
  );
}
