"use client";

import { useMemo, useState } from "react";
import { Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { circleArea, formatNumber, rectangleArea, trapezoidArea, triangleArea } from "@/lib/calc";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { areaCalculatorMessages } from "./messages";

type Shape = "rectangle" | "triangle" | "circle" | "trapezoid";

const SHAPES: Shape[] = ["rectangle", "triangle", "circle", "trapezoid"];

export default function AreaCalculatorTool() {
  const { locale } = useI18n();
  const m = areaCalculatorMessages[locale];
  const [shape, setShape] = useState<Shape>("rectangle");
  const [a, setA] = useState("6");
  const [b, setB] = useState("4");
  const [c, setC] = useState("3");

  const area = useMemo(() => {
    const x = Number(a) || 0;
    const y = Number(b) || 0;
    const z = Number(c) || 0;
    switch (shape) {
      case "rectangle":
        return rectangleArea(x, y);
      case "triangle":
        return triangleArea(x, y);
      case "circle":
        return circleArea(x);
      case "trapezoid":
        return trapezoidArea(x, y, z);
    }
  }, [shape, a, b, c]);

  const fmt = (value: number) => formatNumber(value, 6, locale);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.shapeTitle}>
        <div className="flex flex-wrap gap-2">
          {SHAPES.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setShape(id)}
              className={`rounded-md border px-4 py-1.5 text-sm transition-colors ${
                shape === id
                  ? "border-brand bg-brand text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-brand/50 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {m.shapeName[id]}
            </button>
          ))}
        </div>
        <p className="font-mono text-xs text-zinc-400">{m.formula[shape]}</p>
      </Panel>
      <Panel title={m.paramsTitle}>
        <div className="flex flex-wrap items-end gap-4">
          {(shape === "rectangle" || shape === "triangle") && (
            <>
              <Field label={shape === "rectangle" ? m.length : m.base}>
                <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={`${inputClass} w-32`} />
              </Field>
              <Field label={m.height}>
                <input type="number" value={b} onChange={(e) => setB(e.target.value)} className={`${inputClass} w-32`} />
              </Field>
            </>
          )}
          {shape === "circle" && (
            <Field label={m.radius}>
              <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={`${inputClass} w-32`} />
            </Field>
          )}
          {shape === "trapezoid" && (
            <>
              <Field label={m.topBase}>
                <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={`${inputClass} w-28`} />
              </Field>
              <Field label={m.bottomBase}>
                <input type="number" value={b} onChange={(e) => setB(e.target.value)} className={`${inputClass} w-28`} />
              </Field>
              <Field label={m.height}>
                <input type="number" value={c} onChange={(e) => setC(e.target.value)} className={`${inputClass} w-28`} />
              </Field>
            </>
          )}
        </div>
      </Panel>
      <Panel title={m.resultTitle}>
        <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
          {formatMessage(m.resultValue, { value: fmt(area ?? 0) })}
        </div>
      </Panel>
    </div>
  );
}
