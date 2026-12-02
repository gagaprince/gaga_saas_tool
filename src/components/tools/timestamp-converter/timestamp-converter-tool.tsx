"use client";

import { useEffect, useMemo, useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { formatInZone, normalizeTimestamp, relativeTime, type RelativeTimeInfo } from "@/lib/dev";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { timestampConverterMessages } from "./messages";

type StampResult =
  | { date: Date; isMillis: boolean; beijing: string; utc: string; iso: string; relative: RelativeTimeInfo }
  | { error: string }
  | null;

type DateResult =
  | { seconds: number; millis: number; beijing: string }
  | { error: string }
  | null;

export default function TimestampConverterTool() {
  const { locale } = useI18n();
  const m = timestampConverterMessages[locale];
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
    if (!normalized) return { error: m.errorInvalidStamp };
    const date = new Date(normalized.seconds * 1000);
    if (Number.isNaN(date.getTime())) return { error: m.errorOutOfRange };
    return {
      date,
      isMillis: normalized.isMillis,
      beijing: formatInZone(date, "Asia/Shanghai", locale),
      utc: formatInZone(date, "UTC", locale),
      iso: date.toISOString(),
      relative: relativeTime(date, now),
    };
  }, [stampInput, now, locale, m]);

  const dateResult = useMemo<DateResult>(() => {
    if (!dateInput) return null;
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) return { error: m.errorBadDate };
    return {
      seconds: Math.floor(date.getTime() / 1000),
      millis: date.getTime(),
      beijing: formatInZone(date, "Asia/Shanghai", locale),
    };
  }, [dateInput, locale, m]);

  const formatRelative = (info: RelativeTimeInfo) =>
    formatMessage(info.direction === "future" ? m.relativeFuture : m.relativePast, {
      value: info.value,
      unit: m.relativeUnit[info.unit],
    });

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.nowTitle}>
        {now && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
              <p className="text-xs text-zinc-400">{m.secondsLabel}</p>
              <p className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {Math.floor(now.getTime() / 1000)}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
              <p className="text-xs text-zinc-400">{m.millisLabel}</p>
              <p className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {now.getTime()}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
              <p className="text-xs text-zinc-400">{m.beijingLabel}</p>
              <p className="font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {formatInZone(now, "Asia/Shanghai", locale)}
              </p>
            </div>
          </div>
        )}
      </Panel>

      <Panel
        title={m.stampToDateTitle}
        actions={
          now ? (
            <ActionButton onClick={() => setStampInput(String(Math.floor(now.getTime() / 1000)))}>{m.fillNow}</ActionButton>
          ) : undefined
        }
      >
        <ToolTextarea
          label={m.stampInputLabel}
          value={stampInput}
          onChange={(e) => setStampInput(e.target.value)}
          placeholder={m.stampPlaceholder}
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
              <dt className="text-zinc-400">{m.detectedAs}</dt>
              <dd className="font-mono">{stampResult.isMillis ? m.unitMillis : m.unitSeconds}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">{m.relativeLabel}</dt>
              <dd className="font-mono">{formatRelative(stampResult.relative)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">{m.beijingLabel}</dt>
              <dd className="font-mono text-zinc-800 dark:text-zinc-200">{stampResult.beijing}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">{m.utcLabel}</dt>
              <dd className="font-mono text-zinc-800 dark:text-zinc-200">{stampResult.utc}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800 sm:col-span-2">
              <dt className="text-zinc-400">{m.isoLabel}</dt>
              <dd className="flex items-center gap-2 font-mono text-zinc-800 dark:text-zinc-200">
                {stampResult.iso}
                <CopyButton text={stampResult.iso} />
              </dd>
            </div>
          </dl>
        )}
      </Panel>

      <Panel title={m.dateToStampTitle}>
        <input
          type="datetime-local"
          step={1}
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          className="w-full max-w-sm rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <p className="text-xs text-zinc-400">{m.dateInputHint}</p>
        {dateResult && "error" in dateResult && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
            {dateResult.error}
          </p>
        )}
        {dateResult && "seconds" in dateResult && (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">{m.secondsLabel}</dt>
              <dd className="flex items-center gap-2 font-mono">
                {dateResult.seconds}
                <CopyButton text={String(dateResult.seconds)} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 py-1.5 text-sm dark:border-zinc-800">
              <dt className="text-zinc-400">{m.millisLabel}</dt>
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
