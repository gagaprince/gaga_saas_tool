"use client";

import { useState } from "react";
import { Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { formatNumber, percentChange, percentOf, whatPercent } from "@/lib/calc";

export default function PercentageCalculatorTool() {
  const [percent, setPercent] = useState("30");
  const [base, setBase] = useState("800");
  const [part, setPart] = useState("120");
  const [whole, setWhole] = useState("600");
  const [from, setFrom] = useState("500");
  const [to, setTo] = useState("650");

  const num = (value: string) => Number(value);
  const ratio = whatPercent(num(part), num(whole));
  const change = percentChange(num(from), num(to));

  return (
    <div className="flex flex-col gap-5">
      <Panel title="求一个数的百分之几">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="百分比（%）">
            <input type="number" value={percent} onChange={(e) => setPercent(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <span className="pb-2 text-sm text-zinc-400">% ×</span>
          <Field label="基数">
            <input type="number" value={base} onChange={(e) => setBase(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <span className="pb-2 text-sm text-zinc-400">=</span>
          <div className="rounded-md bg-brand/10 px-4 py-2 text-lg font-semibold tabular-nums text-brand">
            {formatNumber(percentOf(num(percent) || 0, num(base) || 0))}
          </div>
        </div>
      </Panel>

      <Panel title="A 是 B 的百分之几">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="A">
            <input type="number" value={part} onChange={(e) => setPart(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <span className="pb-2 text-sm text-zinc-400">÷</span>
          <Field label="B">
            <input type="number" value={whole} onChange={(e) => setWhole(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <span className="pb-2 text-sm text-zinc-400">=</span>
          <div className="rounded-md bg-brand/10 px-4 py-2 text-lg font-semibold tabular-nums text-brand">
            {ratio === null ? "B 不能为 0" : `${formatNumber(ratio)} %`}
          </div>
        </div>
      </Panel>

      <Panel title="百分比增减（从 A 到 B）">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="原值 A">
            <input type="number" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <Field label="现值 B">
            <input type="number" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <div className="rounded-md bg-brand/10 px-4 py-2 text-lg font-semibold tabular-nums text-brand">
            {change === null
              ? "原值不能为 0"
              : `${change >= 0 ? "增长" : "下降"} ${formatNumber(Math.abs(change))} %`}
          </div>
        </div>
        <p className="text-xs text-zinc-400">所有结果随输入实时更新，计算过程完全在本机完成。</p>
      </Panel>
    </div>
  );
}
