import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import PaletteGeneratorTool from "./palette-generator-tool";

const tool = getToolBySlug("palette-generator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><PaletteGeneratorTool /></ToolShell>;
}
