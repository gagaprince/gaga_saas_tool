"use client";

import { useMemo, useState } from "react";
import { ActionButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { UNIT_GROUPS, convertUnit, formatNumber } from "@/lib/calc";

export default function UnitConverterTool() {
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

  return (
    <div className="flex flex-col gap-5">
      <Panel title="单位类型">
        <div className="flex flex-wrap gap-2">
          {UNIT_GROUPS.map((item) => (
            <ActionButton key={item.id} variant={item.id === groupId ? "primary" : "ghost"} onClick={() => switchGroup(item.id)}>
              {item.name}
            </ActionButton>
          ))}
        </div>
      </Panel>
      <Panel title={`${group.name}换算（基准单位：${group.base}）`}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label="数值">
            <input type="number" value={value} onChange={(e) => setValue(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label="从">
            <select value={fromId} onChange={(e) => setFromId(e.target.value)} className={inputClass}>
              {group.units.map((unit) => (
                <option key={unit.id} value={unit.id}>{unit.name}</option>
              ))}
            </select>
          </Field>
          <ActionButton
            onClick={() => {
              setFromId(toId);
              setToId(fromId);
            }}
          >
            互换
          </ActionButton>
          <Field label="到">
            <select value={toId} onChange={(e) => setToId(e.target.value)} className={inputClass}>
              {group.units.map((unit) => (
                <option key={unit.id} value={unit.id}>{unit.name}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
          {formatNumber(Number(value) || 0)} {group.units.find((u) => u.id === fromId)?.name} ={" "}
          {formatNumber(result ?? 0, 6)} {group.units.find((u) => u.id === toId)?.name}
        </div>
      </Panel>
    </div>
  );
}
