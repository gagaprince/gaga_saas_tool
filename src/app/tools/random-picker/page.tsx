import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import RandomPickerTool from "./random-picker-tool";

const tool = getToolBySlug("random-picker")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><RandomPickerTool /></ToolShell>;
}
