import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TimestampConverterTool from "./timestamp-converter-tool";

const tool = getToolBySlug("timestamp-converter")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TimestampConverterTool />
    </ToolShell>
  );
}
