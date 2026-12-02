"use client";

import { useMemo, useState } from "react";
import { ErrorText, Field, Panel, StatGrid, inputClass } from "@/components/ui/tool-ui";
import { validatePhone } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { phoneValidatorMessages } from "./messages";

export default function PhoneValidatorTool() {
  const { locale } = useI18n();
  const m = phoneValidatorMessages[locale];
  const [phone, setPhone] = useState("");
  const result = useMemo(() => (phone.trim() ? validatePhone(phone) : null), [phone]);

  const formatted = phone.trim().replace(/[\s-]/g, "");

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.inputTitle}>
        <Field label={m.inputLabel}>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={13}
            placeholder={m.placeholder}
            className={`${inputClass} w-full max-w-md font-mono tracking-wider`}
          />
        </Field>
      </Panel>
      {result && !result.valid && <ErrorText message={m.invalid} />}
      {result?.valid && (
        <Panel title={m.resultTitle}>
          <StatGrid
            items={[
              { label: m.resultLabel, value: m.validValue },
              { label: m.carrierLabel, value: result.carrier ? m.carrier[result.carrier] : "—" },
              { label: m.prefixLabel, value: formatted.slice(0, 3) },
              { label: m.formatLabel, value: `${formatted.slice(0, 3)} ${formatted.slice(3, 7)} ${formatted.slice(7)}` },
            ]}
          />
          <p className="text-xs text-zinc-400">{m.note}</p>
        </Panel>
      )}
    </div>
  );
}
