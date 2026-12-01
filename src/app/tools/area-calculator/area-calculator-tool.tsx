"use client";

import { useMemo, useState } from "react";
import { Field, Panel, inputClass } from "@/components/ui/tool-ui";
import { circleArea, formatNumber, rectangleArea, trapezoidArea, triangleArea } from "@/lib/calc";

type Shape = "rectangle" | "triangle" | "circle" | "trapezoid";

const SHAPES: { id: Shape; name: string; formula: string }[] = [
  { id: "rectangle", name: "矩形", formula: "面积 = 长 × 宽" },
  { id: "triangle", name: "三角形", formula: "面积 = 底 × 高 ÷ 2" },
  { id: "circle", name: "圆形", formula: "面积 = π × 半径²" },
  { id: "trapezoid", name: "梯形", formula: "面积 =（上底 + 下底）× 高 ÷ 2" },
];

export default function AreaCalculatorTool() {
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

  const current = SHAPES.find((item) => item.id === shape)!;

  return (
    <div className="flex flex-col gap-5">
      <Panel title="图形">
        <div className="flex flex-wrap gap-2">
          {SHAPES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setShape(item.id)}
              className={`rounded-md border px-4 py-1.5 text-sm transition-colors ${
                shape === item.id
                  ? "border-brand bg-brand text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-brand/50 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="font-mono text-xs text-zinc-400">{current.formula}</p>
      </Panel>
      <Panel title="参数（单位统一即可，如米）">
        <div className="flex flex-wrap items-end gap-4">
          {(shape === "rectangle" || shape === "triangle") && (
            <>
              <Field label={shape === "rectangle" ? "长" : "底"}>
                <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={`${inputClass} w-32`} />
              </Field>
              <Field label="高">
                <input type="number" value={b} onChange={(e) => setB(e.target.value)} className={`${inputClass} w-32`} />
              </Field>
            </>
          )}
          {shape === "circle" && (
            <Field label="半径">
              <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={`${inputClass} w-32`} />
            </Field>
          )}
          {shape === "trapezoid" && (
            <>
              <Field label="上底">
                <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={`${inputClass} w-28`} />
              </Field>
              <Field label="下底">
                <input type="number" value={b} onChange={(e) => setB(e.target.value)} className={`${inputClass} w-28`} />
              </Field>
              <Field label="高">
                <input type="number" value={c} onChange={(e) => setC(e.target.value)} className={`${inputClass} w-28`} />
              </Field>
            </>
          )}
        </div>
      </Panel>
      <Panel title="计算结果">
        <div className="rounded-md bg-brand/10 px-4 py-3 text-lg font-semibold tabular-nums text-brand">
          面积 = {formatNumber(area, 6)} 平方单位
        </div>
      </Panel>
    </div>
  );
}
