import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import RobotsTxtGeneratorTool from "./robots-txt-generator-tool";

const tool = getToolBySlug("robots-txt-generator")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <RobotsTxtGeneratorTool />
    </ToolShell>
  );
}
