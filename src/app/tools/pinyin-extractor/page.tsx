import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import PinyinExtractorTool from "./pinyin-extractor-tool";

const tool = getToolBySlug("pinyin-extractor")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <PinyinExtractorTool />
    </ToolShell>
  );
}
