import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import SrtAdjusterTool from "./srt-adjuster-tool";

const tool = getToolBySlug("srt-adjuster")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><SrtAdjusterTool /></ToolShell>;
}
