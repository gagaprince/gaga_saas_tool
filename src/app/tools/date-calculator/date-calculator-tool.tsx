"use client";

import { useEffect, useMemo, useState } from "react";
import { ActionButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { addDays, formatDateInput, parseDateInput } from "@/lib/calc";

const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

export default function DateCalculatorTool() {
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
    return { date: formatDateInput(target), weekday: WEEKDAYS[target.getDay()] };
  }, [base, amount, unit, direction]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="日期推算">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="基准日期">
            <input type="date" value={base} onChange={(e) => setBase(e.target.value)} className={inputClass} />
          </Field>
          <Field label="方向">
            <select value={direction} onChange={(e) => setDirection(e.target.value as "add" | "sub")} className={inputClass}>
              <option value="add">向后推</option>
              <option value="sub">向前推</option>
            </select>
          </Field>
          <Field label="数量">
            <input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className={`${inputClass} w-28`} />
          </Field>
          <Field label="单位">
            <select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputClass}>
              <option value="day">天</option>
              <option value="week">周</option>
              <option value="month">个月</option>
            </select>
          </Field>
        </div>
      </Panel>
      {result && (
        <Panel title="推算结果">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-brand/10 px-4 py-2 text-xl font-semibold tabular-nums text-brand">{result.date}</span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">{result.weekday}</span>
            <ActionButton onClick={() => setBase(result.date)}>以结果日期继续推算</ActionButton>
          </div>
        </Panel>
      )}
    </div>
  );
}
