"use client";

import { useMemo, useState } from "react";
import { Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { dateDiffDays, parseDateInput } from "@/lib/calc";

export default function DateDiffTool() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const result = useMemo(() => {
    const startDate = parseDateInput(start);
    const endDate = parseDateInput(end);
    if (!startDate || !endDate) return null;
    const days = dateDiffDays(startDate, endDate);
    const abs = Math.abs(days);
    return {
      days,
      weeks: Math.floor(abs / 7),
      remainDays: abs % 7,
      hours: abs * 24,
    };
  }, [start, end]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="选择两个日期">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="开始日期">
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
          </Field>
          <Field label="结束日期">
            <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </Panel>
      {result && (
        <Panel title="相差结果">
          <StatGrid
            items={[
              { label: result.days >= 0 ? "结束晚于开始（天）" : "结束早于开始（天）", value: Math.abs(result.days) },
              { label: "折合周数", value: `${result.weeks} 周 ${result.remainDays} 天` },
              { label: "折合小时", value: result.hours },
              { label: "方向", value: result.days >= 0 ? "向后" : "向前" },
            ]}
          />
        </Panel>
      )}
    </div>
  );
}
