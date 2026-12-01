import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TableSumTool from "./table-sum-tool";

const tool = getToolBySlug("table-sum")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TableSumTool />
    </ToolShell>
  );
}
