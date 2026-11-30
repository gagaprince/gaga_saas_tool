import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import FaviconGeneratorTool from "./favicon-generator-tool";

const tool = getToolBySlug("favicon-generator")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <FaviconGeneratorTool />
    </ToolShell>
  );
}
