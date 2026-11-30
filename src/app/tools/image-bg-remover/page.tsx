import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageBgRemoverTool from "./image-bg-remover-tool";

const tool = getToolBySlug("image-bg-remover")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageBgRemoverTool />
    </ToolShell>
  );
}
