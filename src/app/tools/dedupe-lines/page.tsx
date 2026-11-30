import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import DedupeLinesTool from "./dedupe-lines-tool";

const tool = getToolBySlug("dedupe-lines")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <DedupeLinesTool />
    </ToolShell>
  );
}
