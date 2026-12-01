import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import PdfToImageTool from "./pdf-to-image-tool";

const tool = getToolBySlug("pdf-to-image")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <PdfToImageTool />
    </ToolShell>
  );
}
