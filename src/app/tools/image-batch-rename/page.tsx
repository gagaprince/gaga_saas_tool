import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageBatchRenameTool from "./image-batch-rename-tool";

const tool = getToolBySlug("image-batch-rename")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageBatchRenameTool />
    </ToolShell>
  );
}
