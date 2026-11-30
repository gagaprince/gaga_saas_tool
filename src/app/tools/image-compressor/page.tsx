import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageCompressorTool from "./image-compressor-tool";

const tool = getToolBySlug("image-compressor")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageCompressorTool />
    </ToolShell>
  );
}
