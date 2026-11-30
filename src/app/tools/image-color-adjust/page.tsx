import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageColorAdjustTool from "./image-color-adjust-tool";

const tool = getToolBySlug("image-color-adjust")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageColorAdjustTool />
    </ToolShell>
  );
}
