"use client";

import { useMemo, useState } from "react";
import { Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { dateDiffDays, parseDateInput } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { dateDiffMessages } from "./messages";

export default function DateDiffTool() {
  const { locale } = useI18n();
  const m = dateDiffMessages[locale];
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
      <Panel title={m.pickTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.startLabel}>
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
          </Field>
          <Field label={m.endLabel}>
            <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </Panel>
      {result && (
        <Panel title={m.resultTitle}>
          <StatGrid
            items={[
              { label: result.days >= 0 ? m.endLater : m.endEarlier, value: Math.abs(result.days) },
              { label: m.resultTitle, value: formatMessage(m.weeksValue, { weeks: result.weeks, days: result.remainDays }) },
              { label: m.hoursLabel, value: result.hours },
              { label: m.directionLabel, value: result.days >= 0 ? m.directionFuture : m.directionPast },
            ]}
          />
        </Panel>
      )}
    </div>
  );
}
