import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import GradientGeneratorTool from "./gradient-generator-tool";

const tool = getToolBySlug("gradient-generator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><GradientGeneratorTool /></ToolShell>;
}
