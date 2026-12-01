"use client";

import { useEffect, useMemo, useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { formatInZone, normalizeTimestamp, relativeTime } from "@/lib/dev";

type StampResult =
  | { date: Date; isMillis: boolean; beijing: string; utc: string; iso: string; relative: string }
  | { error: string }
  | null;

type DateResult =
  | { seconds: number; millis: number; beijing: string }
  | { error: string }
  | null;

export default function TimestampConverterTool() {
  const [now, setNow] = useState<Date | null>(null);
  const [stampInput, setStampInput] = useState("");
  const [dateInput, setDateInput] = useState("");

  useEffect(() => {
    const kickoff = window.setTimeout(() => setNow(new Date()), 0);
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearTimeout(kickoff);
      window.clearInterval(timer);
    };
  }, []);

  const stampResult = useMemo<StampResult>(() => {
    if (!now) return null;
    if (!stampInput.trim()) return null;
    const raw = Number(stampInput.trim());
    const normalized = normalizeTimestamp(raw);
    if (!normalized) return { error: "请输入合法的非负整数时间戳" };
    const date = new Date(normalized.seconds * 1000);
    if (Number.isNaN(date.getTime())) return { error: "时间戳超出可表示范围" };
    return {
      date,
      isMillis: normalized.isMillis,
      beijing: formatInZone(date, "Asia/Shanghai"),
      utc: formatInZone(date, "UTC"),
      iso: date.toISOString(),
      relative: relativeTime(date, now),
    };
  }, [stampInput, now]);

  const dateResult = useMemo<DateResult>(() => {
    if (!dateInput) return null;
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) return { error: "日期格式无法解析" };
    return {
      seconds: Math.floor(date.getTime() / 1000),
      millis: date.getTime(),
      beijing: formatInZone(date, "Asia/Shanghai"),
    };
  }, [dateInput]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="当前时间（每秒刷新）">
        {now && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
              <p className="text-xs text-zinc-400">秒级时间戳</p>
              <p className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {Math.floor(now.getTime() / 1000)}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
              <p className="text-xs text-zinc-400">毫秒时间戳</p>
              <p className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {now.getTime()}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
              <p className="text-xs text-zinc-400">北京时间</p>
              <p className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {formatInZone(now, "Asia/Shanghai")}
              </p>
            </div>
          </div>
        )}
      </Panel>

      <Panel
        title="时间戳 → 日期"
        actions={
          now ? (
            <ActionButton onClick={() => setStampInput(String(Math.floor(now.getTime() / 1000)))}>填入当前</ActionButton>
          ) : undefined
        }
      >
        <ToolTextarea
          label="自动识别秒级（10 位）或毫秒级（13 位）时间戳"
          value={stampInput}
          onChange={(e) => setStampInput(e.target.value)}
          placeholder="例如 1735574400 或 1735574400000"
          className="min-h-24"
        />
        {stampResult && "error" in stampResult && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
            {stampResult.error}
          </p>
        )}
        {stampResult && "date" in stampResult && (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">识别为</dt>
              <dd className="font-mono">{stampResult.isMillis ? "毫秒级" : "秒级"}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">相对时间</dt>
              <dd className="font-mono">{stampResult.relative}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">北京时间</dt>
              <dd className="font-mono text-zinc-800 dark:text-zinc-200">{stampResult.beijing}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">UTC</dt>
              <dd className="font-mono text-zinc-800 dark:text-zinc-200">{stampResult.utc}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800 sm:col-span-2">
              <dt className="text-zinc-400">ISO 8601</dt>
              <dd className="flex items-center gap-2 font-mono text-zinc-800 dark:text-zinc-200">
                {stampResult.iso}
                <CopyButton text={stampResult.iso} />
              </dd>
            </div>
          </dl>
        )}
      </Panel>

      <Panel title="日期 → 时间戳">
        <input
          type="datetime-local"
          step={1}
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          className="w-full max-w-sm rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <p className="text-xs text-zinc-400">按浏览器本地时区解析（你的设备时区）</p>
        {dateResult && "error" in dateResult && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
            {dateResult.error}
          </p>
        )}
        {dateResult && "seconds" in dateResult && (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">秒级时间戳</dt>
              <dd className="flex items-center gap-2 font-mono">
                {dateResult.seconds}
                <CopyButton text={String(dateResult.seconds)} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">毫秒时间戳</dt>
              <dd className="flex items-center gap-2 font-mono">
                {dateResult.millis}
                <CopyButton text={String(dateResult.millis)} />
              </dd>
            </div>
          </dl>
        )}
      </Panel>
    </div>
  );
}
