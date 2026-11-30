import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageRotateTool from "./image-rotate-tool";

const tool = getToolBySlug("image-rotate")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageRotateTool />
    </ToolShell>
  );
}
