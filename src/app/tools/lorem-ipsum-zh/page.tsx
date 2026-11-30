import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import LoremIpsumTool from "./lorem-ipsum-zh-tool";

const tool = getToolBySlug("lorem-ipsum-zh")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <LoremIpsumTool />
    </ToolShell>
  );
}
