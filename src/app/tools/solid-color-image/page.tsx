import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import SolidColorImageTool from "./solid-color-image-tool";

const tool = getToolBySlug("solid-color-image")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <SolidColorImageTool />
    </ToolShell>
  );
}
