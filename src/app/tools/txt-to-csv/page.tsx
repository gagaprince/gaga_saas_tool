import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TxtToCsvTool from "./txt-to-csv-tool";

const tool = getToolBySlug("txt-to-csv")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TxtToCsvTool />
    </ToolShell>
  );
}
