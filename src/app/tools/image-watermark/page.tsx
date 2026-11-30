import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageWatermarkTool from "./image-watermark-tool";

const tool = getToolBySlug("image-watermark")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageWatermarkTool />
    </ToolShell>
  );
}
