import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextCaseConverterTool from "./text-case-converter-tool";

const tool = getToolBySlug("text-case-converter")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextCaseConverterTool />
    </ToolShell>
  );
}
