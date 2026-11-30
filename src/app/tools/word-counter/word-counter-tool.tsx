"use client";

import { useMemo, useState } from "react";
import { Panel, StatGrid, ToolTextarea } from "@/components/ui/tool-ui";
import { analyzeText } from "@/lib/text";

export default function WordCounterTool() {
  const [input, setInput] = useState("");
  const stats = useMemo(() => analyzeText(input), [input]);

  return (
    <div className="flex flex-col gap-5">
      <Panel title="输入文本">
        <ToolTextarea
          label="统计随输入实时更新"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="粘贴或输入文本，立即查看字数统计"
          className="min-h-56"
        />
      </Panel>
      <StatGrid
        items={[
          { label: "总字符数", value: stats.totalChars },
          { label: "不含空格字符", value: stats.charsNoSpaces },
          { label: "中文字符", value: stats.chineseChars },
          { label: "英文单词", value: stats.englishWords },
          { label: "数字", value: stats.numbers },
          { label: "标点符号", value: stats.punctuation },
          { label: "行数", value: stats.lines },
          { label: "段落数", value: stats.paragraphs },
        ]}
      />
    </div>
  );
}
