import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageMosaicTool from "./image-mosaic-tool";

const tool = getToolBySlug("image-mosaic")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageMosaicTool />
    </ToolShell>
  );
}
