"use client";

import { useEffect, useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { calcAge, formatDateInput, parseDateInput } from "@/lib/calc";

export default function AgeCalculatorTool() {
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
      <Panel title="出生日期">
        <Field label="选择公历出生日期">
          <input type="date" value={birthday} max={now ? formatDateInput(now) : undefined} onChange={(e) => setBirthday(e.target.value)} className={`${inputClass} w-48`} />
        </Field>
      </Panel>
      {birthday && !age && <ErrorText message="出生日期不能晚于今天" />}
      {age && (
        <Panel title="年龄信息">
          <StatGrid
            items={[
              { label: "周岁", value: `${age.years} 岁` },
              { label: "总月龄", value: `${age.totalMonths} 个月` },
              { label: "生肖", value: age.zodiac },
              { label: "星座", value: age.constellation },
              { label: "距下次生日", value: `${age.daysToNextBirthday} 天` },
              { label: "零头", value: `${age.months} 个月 ${age.days} 天` },
            ]}
          />
        </Panel>
      )}
    </div>
  );
}
