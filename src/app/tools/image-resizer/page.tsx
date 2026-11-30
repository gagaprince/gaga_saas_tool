import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageResizerTool from "./image-resizer-tool";

const tool = getToolBySlug("image-resizer")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageResizerTool />
    </ToolShell>
  );
}
