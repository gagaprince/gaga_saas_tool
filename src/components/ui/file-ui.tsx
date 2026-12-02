"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/i18n/locale-provider";

export function FileDropzone({
  onFiles,
  multiple = false,
  accept,
  hint,
}: {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { t } = useI18n();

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
        if (e.dataTransfer.files.length > 0) onFiles([...e.dataTransfer.files]);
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
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
        {t.ui.fileDrop}
      </p>
      {hint && <p className="text-xs text-zinc-400">{hint}</p>}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files) onFiles([...e.target.files]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
