"use client";

import { useMemo, useRef, useState } from "react";
import { ActionButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";

const WHEEL_COLORS = ["#009a61", "#34b37f", "#65c9a1", "#99ddc2", "#0f7a51", "#4db88e"];

function cryptoInt(max: number): number {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % max;
}

export default function LuckyDrawTool() {
  const [raw, setRaw] = useState("一等奖：保温杯\n二等奖：笔记本\n三等奖：帆布袋\n谢谢参与\n再来一次\n神秘周边");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState("");
  const timerRef = useRef<number | null>(null);

  const prizes = useMemo(
    () => raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
    [raw],
  );
  const segment = prizes.length ? 360 / prizes.length : 0;

  const background = useMemo(() => {
    if (!prizes.length) return "none";
    const parts = prizes.map((_, i) => {
      const start = i * segment;
      return `${WHEEL_COLORS[i % WHEEL_COLORS.length]} ${start}deg ${start + segment}deg`;
    });
    return `conic-gradient(${parts.join(", ")})`;
  }, [prizes, segment]);

  const spin = () => {
    if (prizes.length < 2 || spinning) return;
    setSpinning(true);
    setWinner("");
    const index = cryptoInt(prizes.length);
    const targetCenter = index * segment + segment / 2;
    const current = rotation % 360;
    const delta = 360 * 6 - ((current + targetCenter) % 360);
    setRotation(rotation + delta);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setWinner(prizes[index]);
    }, 4200);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="奖品列表（每行一个，2–12 个）">
        <ToolTextarea label={`${prizes.length} 个奖项`} value={raw} onChange={(e) => setRaw(e.target.value)} className="min-h-64" />
        <ActionButton variant="primary" onClick={spin} disabled={prizes.length < 2 || spinning}>
          {spinning ? "抽奖中…" : "开始抽奖"}
        </ActionButton>
      </Panel>
      <Panel title="转盘">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-72 w-72">
            <span className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 border-x-8 border-t-[14px] border-x-transparent border-t-red-500" />
            <div
              className="relative h-full w-full overflow-hidden rounded-full border-4 border-white shadow-lg transition-transform duration-[4000ms] ease-[cubic-bezier(0.15,0.9,0.2,1)]"
              style={{ background, transform: `rotate(${rotation}deg)` }}
            >
              {prizes.map((prize, i) => (
                <span
                  key={`${prize}-${i}`}
                  className="absolute left-1/2 top-1/2 origin-left whitespace-nowrap text-xs font-medium text-white"
                  style={{ transform: `rotate(${i * segment + segment / 2}deg) translateX(28px)` }}
                >
                  {prize.length > 8 ? `${prize.slice(0, 8)}…` : prize}
                </span>
              ))}
            </div>
            <span className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" />
          </div>
          {winner && (
            <p className="rounded-full bg-brand/10 px-5 py-2 text-base font-semibold text-brand">
              🎉 抽中：{winner}
            </p>
          )}
          <p className="text-xs text-zinc-400">结果由 crypto 随机数决定，全程本地运行，刷新页面后记录不保留。</p>
        </div>
      </Panel>
    </div>
  );
}
