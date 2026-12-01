import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TableFilterDedupeTool from "./table-filter-dedupe-tool";

const tool = getToolBySlug("table-filter-dedupe")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TableFilterDedupeTool />
    </ToolShell>
  );
}
