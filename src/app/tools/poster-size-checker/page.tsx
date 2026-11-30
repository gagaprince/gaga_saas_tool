import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import PosterSizeCheckerTool from "./poster-size-checker-tool";

const tool = getToolBySlug("poster-size-checker")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <PosterSizeCheckerTool />
    </ToolShell>
  );
}
