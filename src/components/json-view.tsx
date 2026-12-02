"use client";

import { useState, type ReactNode } from "react";
import { formatMessage } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-provider";

type JsonObject = Record<string, unknown>;

function isObjectLike(value: unknown): value is JsonObject | unknown[] {
  return typeof value === "object" && value !== null;
}

/* ---------------- 语法高亮 ---------------- */

const TOKEN_RE =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

const TOKEN_CLASS = {
  key: "text-sky-700 dark:text-sky-300",
  string: "text-emerald-700 dark:text-emerald-300",
  number: "text-amber-700 dark:text-amber-300",
  boolean: "text-violet-700 dark:text-violet-300",
  null: "text-zinc-500 dark:text-zinc-400",
} as const;

export function HighlightedJson({ code }: { code: string }) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      nodes.push(code.slice(lastIndex, index));
    }
    const [full, stringToken, colon, wordToken] = match;
    if (stringToken !== undefined) {
      nodes.push(
        <span key={index} className={colon ? TOKEN_CLASS.key : TOKEN_CLASS.string}>
          {stringToken}
        </span>,
      );
      if (colon) nodes.push(colon);
    } else if (wordToken !== undefined) {
      nodes.push(
        <span
          key={index}
          className={wordToken === "null" ? TOKEN_CLASS.null : TOKEN_CLASS.boolean}
        >
          {wordToken}
        </span>,
      );
    } else {
      nodes.push(
        <span key={index} className={TOKEN_CLASS.number}>
          {full}
        </span>,
      );
    }
    lastIndex = index + full.length;
  }
  if (lastIndex < code.length) nodes.push(code.slice(lastIndex));

  return <>{nodes}</>;
}

/* ---------------- 折叠树 ---------------- */

function PrimitiveValue({ value }: { value: unknown }) {
  if (value === null) {
    return <span className={TOKEN_CLASS.null}>null</span>;
  }
  if (typeof value === "string") {
    return (
      <span className={TOKEN_CLASS.string}>
        &quot;{value}&quot;
      </span>
    );
  }
  if (typeof value === "number") {
    return <span className={TOKEN_CLASS.number}>{String(value)}</span>;
  }
  if (typeof value === "boolean") {
    return <span className={TOKEN_CLASS.boolean}>{String(value)}</span>;
  }
  return <span>{String(value)}</span>;
}

function NodeKey({ name }: { name: string }) {
  return (
    <span className={TOKEN_CLASS.key}>
      &quot;{name}&quot;:
    </span>
  );
}

function Chevron({ collapsed }: { collapsed: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${
        collapsed ? "" : "rotate-90"
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4l4 4-4 4" />
    </svg>
  );
}

interface JsonNodeProps {
  name?: string;
  value: unknown;
  depth: number;
  defaultCollapsed: boolean;
}

function JsonNode({ name, value, depth, defaultCollapsed }: JsonNodeProps) {
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const indent = { paddingLeft: depth * 18 };

  if (!isObjectLike(value)) {
    return (
      <div className="flex items-start gap-1 break-all py-0.5" style={indent}>
        {name !== undefined && <NodeKey name={name} />}
        <PrimitiveValue value={value} />
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries: [string, unknown][] = isArray
    ? (value as unknown[]).map((item, index) => [String(index), item])
    : Object.entries(value as JsonObject);
  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";

  if (entries.length === 0) {
    return (
      <div className="flex items-start gap-1 break-all py-0.5" style={indent}>
        {name !== undefined && <NodeKey name={name} />}
        <span className="text-zinc-500">
          {openBracket}
          {closeBracket}
        </span>
      </div>
    );
  }

  return (
    <div style={indent}>
      <div className="flex items-center gap-1 py-0.5">
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="flex items-center gap-1 break-all rounded px-1 py-0.5 text-left font-mono text-sm text-zinc-900 transition-colors hover:bg-zinc-200/60 dark:text-zinc-100 dark:hover:bg-zinc-800/60"
          aria-expanded={!collapsed}
        >
          <Chevron collapsed={collapsed} />
          {name !== undefined && <NodeKey name={name} />}
          <span className="text-zinc-500">{openBracket}</span>
          {collapsed && (
            <>
              <span className="text-zinc-400">…</span>
              <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                {formatMessage(
                  isArray ? t.ui.jsonArrayItems : t.ui.jsonObjectFields,
                  { count: entries.length },
                )}
              </span>
            </>
          )}
        </button>
        {collapsed && <span className="text-zinc-500">{closeBracket}</span>}
      </div>
      {!collapsed &&
        entries.map(([childName, childValue]) => (
          <JsonNode
            key={childName}
            name={isArray ? undefined : childName}
            value={childValue}
            depth={depth + 1}
            defaultCollapsed={defaultCollapsed}
          />
        ))}
      {!collapsed && (
        <div className="py-0.5 text-zinc-500">{closeBracket}</div>
      )}
    </div>
  );
}

interface JsonTreeProps {
  data: unknown;
  defaultCollapsed: boolean;
  nonce: number;
}

export function JsonTree({ data, defaultCollapsed, nonce }: JsonTreeProps) {
  return (
    <div
      key={nonce}
      className="max-h-96 overflow-auto rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-950/60 dark:text-zinc-100"
    >
      <JsonNode value={data} depth={0} defaultCollapsed={defaultCollapsed} />
    </div>
  );
}
