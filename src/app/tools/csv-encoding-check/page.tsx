import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import CsvEncodingCheckTool from "./csv-encoding-check-tool";

const tool = getToolBySlug("csv-encoding-check")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <CsvEncodingCheckTool />
    </ToolShell>
  );
}
