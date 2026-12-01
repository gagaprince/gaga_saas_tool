import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import PlaceholderImageTool from "./placeholder-image-tool";

const tool = getToolBySlug("placeholder-image")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <PlaceholderImageTool />
    </ToolShell>
  );
}
