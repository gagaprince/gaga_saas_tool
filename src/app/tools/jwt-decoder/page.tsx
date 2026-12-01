import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import JwtDecoderTool from "./jwt-decoder-tool";

const tool = getToolBySlug("jwt-decoder")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <JwtDecoderTool />
    </ToolShell>
  );
}
