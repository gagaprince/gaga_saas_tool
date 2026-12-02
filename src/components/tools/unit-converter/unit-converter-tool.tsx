"use client";

import { useMemo, useState } from "react";
import { ActionButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { UNIT_GROUPS, convertUnit, formatNumber } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { unitConverterMessages } from "./messages";

export default function UnitConverterTool() {
  const { t, locale } = useI18n();
  const m = unitConverterMessages[locale];
  const fmt = (value: number, digits = 2) => formatNumber(value, digits, locale);
  const [groupId, setGroupId] = useState(UNIT_GROUPS[0].id);
  const group = UNIT_GROUPS.find((item) => item.id === groupId) ?? UNIT_GROUPS[0];
  const [fromId, setFromId] = useState(group.units[1].id);
  const [toId, setToId] = useState(group.units[0].id);
  const [value, setValue] = useState("1");

  const result = useMemo(() => {
    const from = group.units.find((unit) => unit.id === fromId);
    const to = group.units.find((unit) => unit.id === toId);
    if (!from || !to) return null;
    return convertUnit(Number(value) || 0, from.factor, to.factor);
  }, [group, fromId, toId, value]);

  const switchGroup = (nextId: string) => {
    const next = UNIT_GROUPS.find((item) => item.id === nextId);
    if (!next) return;
    setGroupId(nextId);
    setFromId(next.units[0].id);
    setToId(next.units[1].id);
  };

  const fromName = m.unitName[fromId] ?? fromId;
  const toName = m.unitName[toId] ?? toId;

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.groupTitle}>
        <div className="flex flex-wrap gap-2">
          {UNIT_GROUPS.map((item) => (
            <ActionButton key={item.id} variant={item.id === groupId ? "primary" : "ghost"} onClick={() => switchGroup(item.id)}>
              {m.groupName[item.id] ?? item.id}
            </ActionButton>
          ))}
        </div>
      </Panel>
      <Panel
        title={formatMessage(m.convertTitle, {
          group: m.groupName[group.id] ?? group.id,
          base: m.baseName[group.base] ?? group.base,
        })}
      >
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.valueLabel}>
            <input type="number" value={value} onChange={(e) => setValue(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label={t.ui.from}>
            <select value={fromId} onChange={(e) => setFromId(e.target.value)} className={inputClass}>
              {group.units.map((unit) => (
                <option key={unit.id} value={unit.id}>{m.unitName[unit.id] ?? unit.id}</option>
              ))}
            </select>
          </Field>
          <ActionButton
            onClick={() => {
              setFromId(toId);
              setToId(fromId);
            }}
          >
            {m.swap}
          </ActionButton>
          <Field label={t.ui.to}>
            <select value={toId} onChange={(e) => setToId(e.target.value)} className={inputClass}>
              {group.units.map((unit) => (
                <option key={unit.id} value={unit.id}>{m.unitName[unit.id] ?? unit.id}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
          {formatMessage(m.resultLine, {
            value: fmt(Number(value) || 0),
            from: fromName,
            result: fmt(result ?? 0, 6),
            to: toName,
          })}
        </div>
      </Panel>
    </div>
  );
}
