"use client";

import { useMemo, useState } from "react";
import { ActionButton, CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { buildRobotsTxt, type RobotsRule } from "@/lib/dev";
import { downloadText } from "@/lib/file";

export default function RobotsTxtGeneratorTool() {
  const [rules, setRules] = useState<RobotsRule[]>([
    { userAgent: "*", allow: ["/"], disallow: ["/admin", "/private"] },
  ]);
  const [crawlDelay, setCrawlDelay] = useState<number | null>(null);
  const [sitemap, setSitemap] = useState("https://example.com/sitemap.xml");

  const output = useMemo(
    () => buildRobotsTxt(rules, crawlDelay, sitemap),
    [rules, crawlDelay, sitemap],
  );

  const updateRule = (index: number, patch: Partial<RobotsRule>) => {
    setRules((prev) => prev.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)));
  };

  const toLines = (list: string[]) => list.join("\n");
  const fromLines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  return (
    <div className="flex flex-col gap-5">
      {rules.map((rule, index) => (
        <Panel
          key={index}
          title={`规则 ${index + 1}`}
          actions={
            rules.length > 1 ? (
              <ActionButton onClick={() => setRules((prev) => prev.filter((_, i) => i !== index))}>
                删除规则
              </ActionButton>
            ) : null
          }
        >
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            User-agent（* 表示所有爬虫）
            <input
              value={rule.userAgent}
              onChange={(e) => updateRule(index, { userAgent: e.target.value })}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <ToolTextarea
              label="Allow 允许路径（每行一条）"
              value={toLines(rule.allow)}
              onChange={(e) => updateRule(index, { allow: fromLines(e.target.value) })}
              className="min-h-28 font-mono"
            />
            <ToolTextarea
              label="Disallow 禁止路径（每行一条）"
              value={toLines(rule.disallow)}
              onChange={(e) => updateRule(index, { disallow: fromLines(e.target.value) })}
              className="min-h-28 font-mono"
            />
          </div>
        </Panel>
      ))}
      <Panel
        title="全局选项"
        actions={<ActionButton onClick={() => setRules((prev) => [...prev, { userAgent: "*", allow: [], disallow: [] }])}>
          新增规则
        </ActionButton>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            Crawl-delay 抓取间隔秒（留空不输出）
            <input
              type="number"
              min={0}
              value={crawlDelay ?? ""}
              onChange={(e) => setCrawlDelay(e.target.value === "" ? null : Math.max(0, Number(e.target.value) || 0))}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-300">
            Sitemap 地址（留空不输出）
            <input
              value={sitemap}
              onChange={(e) => setSitemap(e.target.value)}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        </div>
      </Panel>
      <Panel
        title="robots.txt 预览"
        actions={
          <div className="flex gap-2">
            <CopyButton text={output} />
            <ActionButton variant="primary" onClick={() => downloadText(output, "robots.txt", "text/plain;charset=utf-8")}>
              下载 robots.txt
            </ActionButton>
          </div>
        }
      >
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-50 p-3 font-mono text-sm leading-6 dark:bg-zinc-950/60">
          {output}
        </pre>
      </Panel>
    </div>
  );
}
