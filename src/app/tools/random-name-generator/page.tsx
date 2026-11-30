import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import RandomNameGeneratorTool from "./random-name-generator-tool";

const tool = getToolBySlug("random-name-generator")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <RandomNameGeneratorTool />
    </ToolShell>
  );
}
