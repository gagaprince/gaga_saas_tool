"use client";

import { useMemo, useState } from "react";
import { ErrorText, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { formatNumber, simplifyRatio, solveProportion } from "@/lib/calc";

export default function RatioCalculatorTool() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("12");
  const [c, setC] = useState("5");
  const [ra, setRa] = useState("24");
  const [rb, setRb] = useState("36");

  const x = useMemo(() => solveProportion(Number(a) || 0, Number(b) || 0, Number(c) || 0), [a, b, c]);
  const simplified = useMemo(() => simplifyRatio(Number(ra), Number(rb)), [ra, rb]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="解比例：a : b = c : x">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="a"><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={`${inputClass} w-24`} /></Field>
          <span className="pb-2 text-zinc-400">:</span>
          <Field label="b"><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={`${inputClass} w-24`} /></Field>
          <span className="pb-2 text-zinc-400">=</span>
          <Field label="c"><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={`${inputClass} w-24`} /></Field>
          <span className="pb-2 text-zinc-400">:</span>
          <span className="pb-2 text-sm text-zinc-400">x</span>
        </div>
        {x === null ? (
          <ErrorText message="a 不能为 0" />
        ) : (
          <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
            x = {formatNumber(x, 6)}
          </div>
        )}
      </Panel>
      <Panel title="化简整数比">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="前项（正整数）"><input type="number" value={ra} onChange={(e) => setRa(e.target.value)} className={`${inputClass} w-28`} /></Field>
          <span className="pb-2 text-zinc-400">:</span>
          <Field label="后项（正整数）"><input type="number" value={rb} onChange={(e) => setRb(e.target.value)} className={`${inputClass} w-28`} /></Field>
        </div>
        {!simplified ? (
          <ErrorText message="两项都需为正整数" />
        ) : (
          <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
            {ra} : {rb} = {simplified.a} : {simplified.b}
            <span className="ml-3 text-sm font-normal text-zinc-400">（公约数 {simplified.divisor}）</span>
          </div>
        )}
      </Panel>
    </div>
  );
}
