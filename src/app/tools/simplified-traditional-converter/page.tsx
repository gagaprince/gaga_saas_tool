import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import SimplifiedTraditionalTool from "./simplified-traditional-tool";

const tool = getToolBySlug("simplified-traditional-converter")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <SimplifiedTraditionalTool />
    </ToolShell>
  );
}
