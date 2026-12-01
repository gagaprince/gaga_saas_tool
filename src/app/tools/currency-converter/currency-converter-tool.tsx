"use client";

import { useMemo, useState } from "react";
import { ActionButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { REFERENCE_RATES, convertCurrency, formatNumber } from "@/lib/calc";

const CODES = Object.keys(REFERENCE_RATES);

export default function CurrencyConverterTool() {
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("CNY");
  const [rates, setRates] = useState<Record<string, number>>(() =>
    Object.fromEntries(Object.entries(REFERENCE_RATES).map(([code, item]) => [code, item.rate])),
  );

  const result = useMemo(() => {
    const value = Number(amount) || 0;
    return convertCurrency(value, rates[from], rates[to]);
  }, [amount, from, to, rates]);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="flex flex-col gap-5">
      <Panel title="汇率换算">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="金额">
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label="从">
            <select value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass}>
              {CODES.map((code) => (
                <option key={code} value={code}>{code} {REFERENCE_RATES[code].name}</option>
              ))}
            </select>
          </Field>
          <ActionButton onClick={swap}>互换</ActionButton>
          <Field label="到">
            <select value={to} onChange={(e) => setTo(e.target.value)} className={inputClass}>
              {CODES.map((code) => (
                <option key={code} value={code}>{code} {REFERENCE_RATES[code].name}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
          {formatNumber(Number(amount) || 0)} {from} ≈ {formatNumber(result, 4)} {to}
        </div>
        <p className="text-xs text-zinc-400">
          1 {from} = {formatNumber(rates[from] / rates[to], 6)} {to}
        </p>
      </Panel>

      <Panel title="参考汇率（1 单位外币折合人民币，可手动修改）">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CODES.filter((code) => code !== "CNY").map((code) => (
            <Field key={code} label={`${code} ${REFERENCE_RATES[code].name}`}>
              <input
                type="number"
                step="0.0001"
                value={rates[code]}
                onChange={(e) => setRates((prev) => ({ ...prev, [code]: Number(e.target.value) || 0 }))}
                className={inputClass}
              />
            </Field>
          ))}
        </div>
        <p className="text-xs text-amber-600 dark:text-amber-400">
          内置为手工维护的参考汇率，非实时行情；实时汇率需要服务端行情接口，已列入后续排期。
        </p>
      </Panel>
    </div>
  );
}
