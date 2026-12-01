import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TableSamplerTool from "./table-sampler-tool";

const tool = getToolBySlug("table-sampler")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TableSamplerTool />
    </ToolShell>
  );
}
