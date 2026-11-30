import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextDiffTool from "./text-diff-tool";

const tool = getToolBySlug("text-diff")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextDiffTool />
    </ToolShell>
  );
}
