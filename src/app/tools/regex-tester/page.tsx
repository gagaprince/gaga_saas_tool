import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import RegexTesterTool from "./regex-tester-tool";

const tool = getToolBySlug("regex-tester")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <RegexTesterTool />
    </ToolShell>
  );
}
