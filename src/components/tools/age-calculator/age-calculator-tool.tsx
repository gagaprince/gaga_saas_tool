"use client";

import { useEffect, useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { calcAge, formatDateInput, parseDateInput } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { ageCalculatorMessages } from "./messages";

export default function AgeCalculatorTool() {
  const { locale } = useI18n();
  const m = ageCalculatorMessages[locale];
  const [birthday, setBirthday] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const age = useMemo(() => {
    if (!now) return null;
    const date = parseDateInput(birthday);
    if (!date) return null;
    return calcAge(date, now);
  }, [birthday, now]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.birthdayTitle}>
        <Field label={m.birthdayLabel}>
          <input type="date" value={birthday} max={now ? formatDateInput(now) : undefined} onChange={(e) => setBirthday(e.target.value)} className={`${inputClass} w-48`} />
        </Field>
      </Panel>
      {birthday && !age && <ErrorText message={m.errorFuture} />}
      {age && (
        <Panel title={m.infoTitle}>
          <StatGrid
            items={[
              { label: m.yearsLabel, value: formatMessage(m.yearsValue, { count: age.years }) },
              { label: m.totalMonthsLabel, value: formatMessage(m.monthsValue, { count: age.totalMonths }) },
              { label: m.zodiacLabel, value: m.zodiac[age.zodiac] },
              { label: m.constellationLabel, value: m.constellation[age.constellation] },
              { label: m.nextBirthdayLabel, value: formatMessage(m.daysValue, { count: age.daysToNextBirthday }) },
              { label: m.remainderLabel, value: formatMessage(m.remainderValue, { months: age.months, days: age.days }) },
            ]}
          />
        </Panel>
      )}
    </div>
  );
}
