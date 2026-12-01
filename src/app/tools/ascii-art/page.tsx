import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import AsciiArtTool from "./ascii-art-tool";

const tool = getToolBySlug("ascii-art")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><AsciiArtTool /></ToolShell>;
}
