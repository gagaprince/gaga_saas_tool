import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextEncoderTool from "./text-encoder-tool";

const tool = getToolBySlug("text-encoder")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextEncoderTool />
    </ToolShell>
  );
}
