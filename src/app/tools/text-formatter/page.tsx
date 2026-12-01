import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextFormatterTool from "./text-formatter-tool";

const tool = getToolBySlug("text-formatter")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><TextFormatterTool /></ToolShell>;
}
