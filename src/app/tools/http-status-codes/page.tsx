import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import HttpStatusCodesTool from "./http-status-codes-tool";

const tool = getToolBySlug("http-status-codes")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <HttpStatusCodesTool />
    </ToolShell>
  );
}
