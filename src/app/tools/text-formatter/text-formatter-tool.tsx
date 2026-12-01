"use client";

import { useMemo, useState } from "react";
import { CopyButton, Panel, ToolTextarea } from "@/components/ui/tool-ui";
import { formatSocialText, type TextFormatOptions } from "@/lib/creative";

const OPTION_ITEMS: { key: keyof TextFormatOptions; label: string }[] = [
  { key: "trimEachLine", label: "去除每行首尾空格" },
  { key: "collapseBlankLines", label: "合并连续空行" },
  { key: "blankAfterLine", label: "每行后插入空行（适合小红书）" },
  { key: "indent", label: "段首全角缩进" },
  { key: "decorateTitle", label: "首行标题加 ✨ 装饰" },
];

export default function TextFormatterTool() {
  const [raw, setRaw] = useState("分享三个亲测好用的效率工具\n第一个是待办清单，帮我治好了拖延症\n第二个是番茄钟，专注时间翻倍\n第三个是这个小工具站，收藏就对了");
  const [options, setOptions] = useState<TextFormatOptions>({
    trimEachLine: true,
    collapseBlankLines: true,
    blankAfterLine: true,
    indent: false,
    decorateTitle: true,
  });

  const output = useMemo(() => formatSocialText(raw, options), [raw, options]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="排版选项">
        <div className="grid gap-2 sm:grid-cols-2">
          {OPTION_ITEMS.map((item) => (
            <label key={item.key} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={options[item.key]}
                onChange={(e) => setOptions((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                className="h-4 w-4 accent-brand"
              />
              {item.label}
            </label>
          ))}
        </div>
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="原始文案">
          <ToolTextarea label={`${Array.from(raw).length} 字`} value={raw} onChange={(e) => setRaw(e.target.value)} className="min-h-72" />
        </Panel>
        <Panel title="排版结果" actions={<CopyButton text={output} disabled={!output} />}>
          <pre className="min-h-72 whitespace-pre-wrap break-words rounded-md bg-zinc-50 p-3 font-sans text-sm leading-7 dark:bg-zinc-950/60">{output || "—"}</pre>
        </Panel>
      </div>
    </div>
  );
}
