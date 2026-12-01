import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import CountdownGeneratorTool from "./countdown-generator-tool";

const tool = getToolBySlug("countdown-generator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><CountdownGeneratorTool /></ToolShell>;
}
