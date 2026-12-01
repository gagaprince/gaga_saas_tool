import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TableTransposeTool from "./table-transpose-tool";

const tool = getToolBySlug("table-transpose")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TableTransposeTool />
    </ToolShell>
  );
}
