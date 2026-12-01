"use client";

import { useEffect, useState } from "react";
import { Field, Panel, inputClass } from "@/components/ui/tool-ui";

interface Remain {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}

function diffTo(target: Date, now: Date): Remain {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  return { days, hours, minutes, seconds, passed: false };
}

export default function CountdownGeneratorTool() {
  const [target, setTarget] = useState("");
  const [title, setTitle] = useState("项目上线");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const kickoff = window.setTimeout(() => {
      const date = new Date();
      date.setDate(date.getDate() + 7);
      const pad = (value: number) => String(value).padStart(2, "0");
      setTarget(`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00`);
      setNow(new Date());
    }, 0);
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearTimeout(kickoff);
      window.clearInterval(timer);
    };
  }, []);

  const targetDate = target ? new Date(target) : null;
  const remain = targetDate && now && !Number.isNaN(targetDate.getTime()) ? diffTo(targetDate, now) : null;

  return (
    <div className="flex flex-col gap-5">
      <Panel title="倒计时设置">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="事件名称">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={`${inputClass} w-44`} />
          </Field>
          <Field label="目标时间">
            <input type="datetime-local" value={target} onChange={(e) => setTarget(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </Panel>
      {remain && (
        <Panel title={`距离「${title || "目标事件"}」还有`}>
          {remain.passed ? (
            <div className="py-6 text-center text-2xl font-bold text-brand">已到达 🎉</div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "天", value: remain.days },
                { label: "小时", value: remain.hours },
                { label: "分钟", value: remain.minutes },
                { label: "秒", value: remain.seconds },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-5 text-center dark:border-zinc-800 dark:bg-zinc-950/40">
                  <p className="font-mono text-3xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {String(item.value).padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">{item.label}</p>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-zinc-400">倒计时基于本机时间每秒刷新，关闭页面后不会保留。</p>
        </Panel>
      )}
    </div>
  );
}
