"use client";

import { useState } from "react";
import { Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { formatNumber, percentChange, percentOf, whatPercent } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { percentageCalculatorMessages } from "./messages";

export default function PercentageCalculatorTool() {
  const { locale } = useI18n();
  const m = percentageCalculatorMessages[locale];
  const [percent, setPercent] = useState("30");
  const [base, setBase] = useState("800");
  const [part, setPart] = useState("120");
  const [whole, setWhole] = useState("600");
  const [from, setFrom] = useState("500");
  const [to, setTo] = useState("650");

  const num = (value: string) => Number(value);
  const fmt = (value: number) => formatNumber(value, 2, locale);
  const ratio = whatPercent(num(part), num(whole));
  const change = percentChange(num(from), num(to));

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.percentOfTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.percentLabel}>
            <input type="number" value={percent} onChange={(e) => setPercent(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <span className="pb-2 text-sm text-zinc-400">% ×</span>
          <Field label={m.baseLabel}>
            <input type="number" value={base} onChange={(e) => setBase(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <span className="pb-2 text-sm text-zinc-400">=</span>
          <div className="rounded-md bg-brand/10 px-4 py-2 text-lg font-semibold tabular-nums text-brand">
            {fmt(percentOf(num(percent) || 0, num(base) || 0))}
          </div>
        </div>
      </Panel>

      <Panel title={m.whatPercentTitle}>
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
            {ratio === null ? m.baseZero : `${fmt(ratio)} %`}
          </div>
        </div>
      </Panel>

      <Panel title={m.changeTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.fromLabel}>
            <input type="number" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <Field label={m.toLabel}>
            <input type="number" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputClass} w-32`} />
          </Field>
          <div className="rounded-md bg-brand/10 px-4 py-2 text-lg font-semibold tabular-nums text-brand">
            {change === null
              ? m.fromZero
              : formatMessage(m.changeResult, { direction: change >= 0 ? m.increase : m.decrease, value: fmt(Math.abs(change)) })}
          </div>
        </div>
        <p className="text-xs text-zinc-400">{m.hint}</p>
      </Panel>
    </div>
  );
}
