import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextCleanerTool from "./text-cleaner-tool";

const tool = getToolBySlug("text-cleaner")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextCleanerTool />
    </ToolShell>
  );
}
