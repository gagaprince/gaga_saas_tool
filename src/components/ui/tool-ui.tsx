"use client";

import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useI18n } from "@/i18n/locale-provider";

const buttonBase =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const buttonVariants = {
  primary:
    "bg-brand text-white hover:bg-brand/90 active:bg-brand/80",
  ghost:
    "border border-zinc-200 bg-white text-zinc-700 hover:border-brand/50 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-brand/60 dark:hover:text-brand",
} as const;

export const inputClass =
  "rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-brand/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300 ${className}`}>
      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
      {children}
    </label>
  );
}

export function ActionButton({
  variant = "ghost",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants;
}) {
  return (
    <button
      type="button"
      className={`${buttonBase} ${buttonVariants[variant]} ${className}`}
      {...props}
    />
  );
}

export function Panel({
  title,
  children,
  actions,
}: {
  title?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3">
          {title && (
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {title}
            </h2>
          )}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function ToolTextarea({
  label,
  ...props
}: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <textarea
        spellCheck={false}
        className="min-h-44 w-full resize-y rounded-md border border-zinc-200 bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-brand/50 focus:bg-white dark:border-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-100 dark:focus:bg-zinc-950"
        {...props}
      />
    </label>
  );
}

export function CopyButton({
  text,
  disabled,
}: {
  text: string;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ActionButton onClick={handleCopy} disabled={disabled || !text}>
      {copied ? t.ui.copied : t.ui.copy}
    </ActionButton>
  );
}

export function StatGrid({
  items,
}: {
  items: { label: string; value: number | string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40"
        >
          <span className="text-xs text-zinc-400">{item.label}</span>
          <span className="text-xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ErrorText({ message }: { message: string }) {
  return (
    <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
      {message}
    </p>
  );
}
