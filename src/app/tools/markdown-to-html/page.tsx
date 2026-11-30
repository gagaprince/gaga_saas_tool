import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import MarkdownToHtmlTool from "./markdown-to-html-tool";

const tool = getToolBySlug("markdown-to-html")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <MarkdownToHtmlTool />
    </ToolShell>
  );
}
