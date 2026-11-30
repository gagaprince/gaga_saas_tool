import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextMergerTool from "./text-merger-tool";

const tool = getToolBySlug("text-merger")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextMergerTool />
    </ToolShell>
  );
}
