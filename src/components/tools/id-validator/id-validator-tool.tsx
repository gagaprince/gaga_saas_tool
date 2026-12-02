"use client";

import { useEffect, useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { validateIdCard } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { idValidatorMessages } from "./messages";

export default function IdValidatorTool() {
  const { locale } = useI18n();
  const m = idValidatorMessages[locale];
  const [id, setId] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const result = useMemo(
    () => (id.trim() && now !== null ? validateIdCard(id, now) : null),
    [id, now],
  );

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <Field label={m.inputLabel}>
          <input
            value={id}
            onChange={(e) => setId(e.target.value)}
            maxLength={18}
            placeholder={m.placeholder}
            className={`${inputClass} w-full max-w-md font-mono tracking-wider`}
          />
        </Field>
      </Panel>
      {result && !result.valid && <ErrorText message={(result.reasonCode && m.reason[result.reasonCode]) || m.genericError} />}
      {result?.valid && (
        <Panel title={m.resultTitle}>
          <StatGrid
            items={[
              { label: m.resultLabel, value: m.validValue },
              { label: m.provinceLabel, value: (result.provinceCode && m.province[result.provinceCode]) ?? "—" },
              { label: m.birthdayLabel, value: result.birthday ?? "—" },
              { label: m.genderLabel, value: result.gender ? (result.gender === "male" ? m.male : m.female) : "—" },
              { label: m.ageLabel, value: result.age ?? "—" },
            ]}
          />
          <p className="text-xs text-zinc-400">{m.note}</p>
        </Panel>
      )}
    </div>
  );
}
