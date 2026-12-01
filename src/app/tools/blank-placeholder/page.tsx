import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import BlankPlaceholderTool from "./blank-placeholder-tool";

const tool = getToolBySlug("blank-placeholder")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><BlankPlaceholderTool /></ToolShell>;
}
