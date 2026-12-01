import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TableTemplateTool from "./table-template-tool";

const tool = getToolBySlug("table-template")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TableTemplateTool />
    </ToolShell>
  );
}
