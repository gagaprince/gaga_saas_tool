import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ImageToBase64Tool from "./image-to-base64-tool";

const tool = getToolBySlug("image-to-base64")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ImageToBase64Tool />
    </ToolShell>
  );
}
