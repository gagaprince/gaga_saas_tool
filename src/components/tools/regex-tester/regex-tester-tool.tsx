"use client";

import { useMemo, useState, type ReactNode } from "react";
import { CopyButton, ErrorText, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { useI18n } from "@/i18n/locale-provider";
import { formatMessage } from "@/i18n/dictionaries";
import { regexTesterMessages } from "./messages";

interface MatchItem {
  text: string;
  index: number;
  groups: string[];
}

type RegexResult =
  | { matches: MatchItem[]; replaced: string; regexSource: string }
  | { error: string }
  | null;

export default function RegexTesterTool() {
  const { locale } = useI18n();
  const m = regexTesterMessages[locale];
  const flagOptions = useMemo(
    () => [
      { flag: "g", label: m.flagG },
      { flag: "i", label: m.flagI },
      { flag: "m", label: m.flagM },
      { flag: "s", label: m.flagS },
      { flag: "u", label: m.flagU },
    ],
    [m],
  );
  const [pattern, setPattern] = useState("(\\w+)@(\\w+\\.\\w+)");
  const [flags, setFlags] = useState<Set<string>>(new Set(["g"]));
  const [sample, setSample] = useState("");
  const [replacement, setReplacement] = useState("");

  const effectiveSample = sample || m.defaultSample;
  const effectiveReplacement = replacement || m.defaultReplacement;

  const result = useMemo<RegexResult>(() => {
    if (!pattern) return null;
    try {
      const flagText = [...flags].sort().join("");
      const regex = new RegExp(pattern, flagText);
      const matches: MatchItem[] = [];
      if (flagText.includes("g")) {
        for (const match of effectiveSample.matchAll(regex)) {
          matches.push({
            text: match[0],
            index: match.index ?? 0,
            groups: match.slice(1),
          });
        }
      } else {
        const match = regex.exec(effectiveSample);
        if (match) {
          matches.push({ text: match[0], index: match.index, groups: match.slice(1) });
        }
      }
      return {
        matches,
        replaced: effectiveSample.replace(regex, effectiveReplacement),
        regexSource: `/${pattern}/${flagText}`,
      };
    } catch (err) {
      return { error: err instanceof Error ? err.message : m.errorInvalid };
    }
  }, [pattern, flags, effectiveSample, effectiveReplacement, m]);

  const toggleFlag = (flag: string) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(flag)) next.delete(flag);
      else next.add(flag);
      return next;
    });
  };

  const highlighted = useMemo<ReactNode[]>(() => {
    if (!result || !("matches" in result) || result.matches.length === 0) {
      return [effectiveSample];
    }
    const nodes: ReactNode[] = [];
    let cursor = 0;
    result.matches.forEach((match, i) => {
      if (match.index > cursor) nodes.push(effectiveSample.slice(cursor, match.index));
      nodes.push(
        <mark key={`${match.index}-${i}`} className="rounded bg-amber-200 px-0.5 text-zinc-900 dark:bg-amber-500/40 dark:text-amber-100">
          {match.text}
        </mark>,
      );
      cursor = match.index + match.text.length;
    });
    if (cursor < effectiveSample.length) nodes.push(effectiveSample.slice(cursor));
    return nodes;
  }, [result, effectiveSample]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title={m.patternTitle}>
        <div className="flex items-center gap-2">
          <span className="font-mono text-lg text-zinc-400">/</span>
          <input
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
            placeholder={m.patternPlaceholder}
          />
          <span className="font-mono text-lg text-zinc-400">/</span>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {flagOptions.map((item) => (
            <label key={item.flag} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={flags.has(item.flag)}
                onChange={() => toggleFlag(item.flag)}
                className="h-4 w-4 accent-brand"
              />
              {item.label}
            </label>
          ))}
        </div>
        {result && "error" in result && <ErrorText message={result.error} />}
        {result && "regexSource" in result && (
          <p className="font-mono text-xs text-zinc-400">{formatMessage(m.currentPattern, { pattern: result.regexSource })}</p>
        )}
      </Panel>

      <Panel title={m.sampleTitle}>
        <ToolTextarea
          label={m.sampleLabel}
          value={effectiveSample}
          onChange={(e) => setSample(e.target.value)}
          className="min-h-36"
        />
        <div className="whitespace-pre-wrap break-all rounded-md border border-zinc-200 bg-zinc-50 p-3 font-mono text-sm leading-7 dark:border-zinc-800 dark:bg-zinc-950/60">
          {highlighted}
        </div>
      </Panel>

      {result && "matches" in result && (
        <Panel title={formatMessage(m.matchTitle, { count: result.matches.length })}>
          {result.matches.length === 0 ? (
            <p className="text-sm text-zinc-400">{m.noMatch}</p>
          ) : (
            <div className="overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400">
                    <th className="px-4 py-2 font-medium">#</th>
                    <th className="px-4 py-2 font-medium">{m.colMatch}</th>
                    <th className="px-4 py-2 font-medium">{m.colIndex}</th>
                    <th className="px-4 py-2 font-medium">{m.colGroups}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.matches.map((match, index) => (
                    <tr key={index} className="border-t border-zinc-100 dark:border-zinc-800">
                      <td className="px-4 py-2 text-zinc-400">{index + 1}</td>
                      <td className="px-4 py-2 font-mono">{match.text}</td>
                      <td className="px-4 py-2 font-mono text-zinc-500">{match.index}</td>
                      <td className="px-4 py-2 font-mono text-zinc-500">
                        {match.groups.length ? match.groups.join(" | ") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}

      {result && "replaced" in result && (
        <Panel title={m.replaceTitle} actions={<CopyButton text={result.replaced} />}>
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            {m.replaceWith}
            <input
              value={effectiveReplacement}
              onChange={(e) => setReplacement(e.target.value)}
              className="w-48 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
            <span className="text-xs text-zinc-400">{m.replaceHint}</span>
          </label>
          <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 dark:bg-zinc-950/60">
            {result.replaced}
          </pre>
        </Panel>
      )}
    </div>
  );
}
