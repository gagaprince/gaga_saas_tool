import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import HashtagGeneratorTool from "./hashtag-generator-tool";

const tool = getToolBySlug("hashtag-generator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><HashtagGeneratorTool /></ToolShell>;
}
