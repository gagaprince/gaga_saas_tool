import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import ShuffleLinesTool from "./shuffle-lines-tool";

const tool = getToolBySlug("shuffle-lines")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ShuffleLinesTool />
    </ToolShell>
  );
}
