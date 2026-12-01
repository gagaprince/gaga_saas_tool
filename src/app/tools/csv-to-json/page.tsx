import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import CsvToJsonTool from "./csv-to-json-tool";

const tool = getToolBySlug("csv-to-json")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <CsvToJsonTool />
    </ToolShell>
  );
}
