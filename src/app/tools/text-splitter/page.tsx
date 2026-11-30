import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextSplitterTool from "./text-splitter-tool";

const tool = getToolBySlug("text-splitter")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextSplitterTool />
    </ToolShell>
  );
}
