import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import CorsTesterTool from "./cors-tester-tool";

const tool = getToolBySlug("cors-tester")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <CorsTesterTool />
    </ToolShell>
  );
}
