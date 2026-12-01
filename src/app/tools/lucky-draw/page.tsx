import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import LuckyDrawTool from "./lucky-draw-tool";

const tool = getToolBySlug("lucky-draw")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><LuckyDrawTool /></ToolShell>;
}
