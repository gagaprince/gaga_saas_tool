"use client";

import { useMemo, useState } from "react";
import { ActionButton, Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { REFERENCE_RATES, convertCurrency, formatNumber } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { currencyConverterMessages } from "./messages";

const CODES = Object.keys(REFERENCE_RATES);

export default function CurrencyConverterTool() {
  const { t, locale } = useI18n();
  const m = currencyConverterMessages[locale];
  const fmt = (value: number, digits = 2) => formatNumber(value, digits, locale);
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
      <Panel title={m.convertTitle}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={m.amountLabel}>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${inputClass} w-36`} />
          </Field>
          <Field label={t.ui.from}>
            <select value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass}>
              {CODES.map((code) => (
                <option key={code} value={code}>{code} {m.currencyName[code]}</option>
              ))}
            </select>
          </Field>
          <ActionButton onClick={swap}>{m.swap}</ActionButton>
          <Field label={t.ui.to}>
            <select value={to} onChange={(e) => setTo(e.target.value)} className={inputClass}>
              {CODES.map((code) => (
                <option key={code} value={code}>{code} {m.currencyName[code]}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
          {formatMessage(m.resultLine, { amount: fmt(Number(amount) || 0), from, result: fmt(result, 4), to })}
        </div>
        <p className="text-xs text-zinc-400">
          {formatMessage(m.rateLine, { from, rate: fmt(rates[from] / rates[to], 6), to })}
        </p>
      </Panel>

      <Panel title={m.ratesTitle}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CODES.filter((code) => code !== "CNY").map((code) => (
            <Field key={code} label={`${code} ${m.currencyName[code]}`}>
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
          {m.manualHint}
        </p>
      </Panel>
    </div>
  );
}
