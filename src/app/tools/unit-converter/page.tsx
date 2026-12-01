import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import UnitConverterTool from "./unit-converter-tool";

const tool = getToolBySlug("unit-converter")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><UnitConverterTool /></ToolShell>;
}
