"use client";

import { useEffect, useMemo, useState } from "react";
import { ActionButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { addDays, formatDateInput, parseDateInput } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { dateCalculatorMessages } from "./messages";

export default function DateCalculatorTool() {
  const { locale } = useI18n();
  const m = dateCalculatorMessages[locale];
  const [base, setBase] = useState("");
  const [amount, setAmount] = useState("100");
  const [unit, setUnit] = useState("day");
  const [direction, setDirection] = useState<"add" | "sub">("add");

  useEffect(() => {
    const timer = window.setTimeout(() => setBase(formatDateInput(new Date())), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(() => {
    const baseDate = parseDateInput(base);
    const value = Number(amount);
    if (!baseDate || !Number.isFinite(value)) return null;
    const signed = direction === "add" ? value : -value;
    const target =
      unit === "month"
        ? new Date(baseDate.getFullYear(), baseDate.getMonth() + signed, baseDate.getDate())
        : addDays(baseDate, signed * (unit === "week" ? 7 : 1));
    return { date: formatDateInput(target), weekday: m.weekdays[target.getDay()] };
  }, [base, amount, unit, direction]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.calcTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.baseLabel}>
            <input type="date" value={base} onChange={(e) => setBase(e.target.value)} className={inputClass} />
          </Field>
          <Field label={m.directionLabel}>
            <select value={direction} onChange={(e) => setDirection(e.target.value as "add" | "sub")} className={inputClass}>
              <option value="add">{m.directionAdd}</option>
              <option value="sub">{m.directionSub}</option>
            </select>
          </Field>
          <Field label={m.amountLabel}>
            <input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className={`${inputClass} w-28`} />
          </Field>
          <Field label={m.unitLabel}>
            <select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputClass}>
              <option value="day">{m.unitDay}</option>
              <option value="week">{m.unitWeek}</option>
              <option value="month">{m.unitMonth}</option>
            </select>
          </Field>
        </div>
      </Panel>
      {result && (
        <Panel title={m.resultTitle}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-brand/10 px-4 py-2 text-xl font-semibold tabular-nums text-brand">{result.date}</span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">{result.weekday}</span>
            <ActionButton onClick={() => setBase(result.date)}>{m.continueFromResult}</ActionButton>
          </div>
        </Panel>
      )}
    </div>
  );
}
