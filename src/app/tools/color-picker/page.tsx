import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ColorPickerTool from "./color-picker-tool";

const tool = getToolBySlug("color-picker")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ColorPickerTool />
    </ToolShell>
  );
}
