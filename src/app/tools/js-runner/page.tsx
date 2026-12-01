import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import JsRunnerTool from "./js-runner-tool";

const tool = getToolBySlug("js-runner")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <JsRunnerTool />
    </ToolShell>
  );
}
