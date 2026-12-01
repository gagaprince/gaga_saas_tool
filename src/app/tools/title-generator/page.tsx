import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TitleGeneratorTool from "./title-generator-tool";

const tool = getToolBySlug("title-generator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><TitleGeneratorTool /></ToolShell>;
}
