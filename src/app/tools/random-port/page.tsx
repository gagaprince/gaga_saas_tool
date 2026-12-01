import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import RandomPortTool from "./random-port-tool";

const tool = getToolBySlug("random-port")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <RandomPortTool />
    </ToolShell>
  );
}
