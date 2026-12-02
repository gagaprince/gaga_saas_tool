"use client";

import { useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/locale-provider";

export function ImageDropzone({
  onFiles,
  multiple = false,
  hint,
}: {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { t } = useI18n();

  const pickFiles = (files: FileList | null) => {
    if (!files) return;
    const images = [...files].filter((file) => file.type.startsWith("image/"));
    if (images.length > 0) onFiles(images);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pickFiles(e.dataTransfer.files);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
        dragging
          ? "border-brand bg-emerald-50/60 dark:bg-emerald-950/20"
          : "border-zinc-300 bg-zinc-50 hover:border-brand/60 dark:border-zinc-700 dark:bg-zinc-900/50"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="h-8 w-8 text-zinc-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
      </svg>
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
        {t.ui.imageDrop}
      </p>
      <p className="text-xs text-zinc-400">
        {hint ?? t.ui.imageHint}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          pickFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  display?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-300">
        {label}
        <span className="font-mono text-xs text-zinc-400">
          {display ?? value}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-brand"
      />
    </label>
  );
}

export function NumberField({
  label,
  value,
  min = 1,
  max,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  suffix?: string;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || min)}
        className="w-24 rounded-md border border-zinc-200 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900"
      />
      {suffix && <span className="text-xs text-zinc-400">{suffix}</span>}
    </label>
  );
}

export function ImagePreview({
  src,
  alt,
  checkerboard = false,
  children,
}: {
  src: string;
  alt: string;
  checkerboard?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={`flex max-h-[28rem] items-center justify-center overflow-auto rounded-md bg-zinc-50 p-4 dark:bg-zinc-950/60 ${
        checkerboard
          ? "[background-image:linear-gradient(45deg,#e4e4e7_25%,transparent_25%),linear-gradient(-45deg,#e4e4e7_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e4e4e7_75%),linear-gradient(-45deg,transparent_75%,#e4e4e7_75%)] [background-size:16px_16px] [background-position:0_0,0_8px,8px_-8px,-8px_0] dark:[background-image:linear-gradient(45deg,#27272a_25%,transparent_25%),linear-gradient(-45deg,#27272a_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#27272a_75%),linear-gradient(-45deg,transparent_75%,#27272a_75%)]"
          : ""
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="max-h-96 max-w-full object-contain" />
      {children}
    </div>
  );
}

export function FileMeta({
  name,
  width,
  height,
  size,
}: {
  name: string;
  width?: number;
  height?: number;
  size?: number;
}) {
  return (
    <p className="truncate text-xs text-zinc-400">
      {name}
      {width && height ? ` ｜ ${width} × ${height}` : ""}
      {size !== undefined ? ` ｜ ${formatSize(size)}` : ""}
    </p>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${
            value === option.value
              ? "bg-brand text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:text-brand dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
