"use client";

import { useMemo, useState } from "react";
import { Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { calcIncomeTax, formatNumber } from "@/lib/calc";

export default function TaxCalculatorTool() {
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
      <Panel title="月度收入与扣除（按年度综合所得汇算）">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="税前月收入（元）">
            <input type="number" value={monthlyGross} onChange={(e) => setMonthlyGross(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label="每月社保公积金（元）">
            <input type="number" value={monthlyInsurance} onChange={(e) => setMonthlyInsurance(e.target.value)} className={`${inputClass} w-40`} />
          </Field>
          <Field label="每月专项附加扣除（元）">
            <input type="number" value={monthlySpecial} onChange={(e) => setMonthlySpecial(e.target.value)} className={`${inputClass} w-44`} />
          </Field>
        </div>
        <p className="text-xs text-zinc-400">
          年度扣除合计 = 起征点 60000 元 + 社保公积金 {formatNumber(result.deduction - 60000)} 元
        </p>
      </Panel>
      <Panel title="估算结果">
        <StatGrid
          items={[
            { label: "年度应纳税所得额（元）", value: formatNumber(result.data.taxable) },
            { label: "适用税率 / 速算扣除数", value: `${result.data.rate * 100}% / ${formatNumber(result.data.deduction, 0)}` },
            { label: "年度个税（元）", value: formatNumber(result.data.annualTax) },
            { label: "月度个税（元）", value: formatNumber(result.data.monthlyTax) },
            { label: "年度税后收入（元）", value: formatNumber(result.data.annualAfterTax) },
            { label: "月度税后收入（元）", value: formatNumber(result.data.monthlyAfterTax) },
          ]}
        />
        <p className="text-xs text-zinc-400">
          简易估算：仅按工资薪金年度综合所得计算，不含年终奖单独计税、劳务报酬、经营所得等情形，实际以个税 App 汇算为准。
        </p>
      </Panel>
    </div>
  );
}
