import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageRoundedCornersTool from "./image-rounded-corners-tool";

const tool = getToolBySlug("image-rounded-corners")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageRoundedCornersTool />
    </ToolShell>
  );
}
