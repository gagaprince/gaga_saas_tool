import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import DateCalculatorTool from "./date-calculator-tool";

const tool = getToolBySlug("date-calculator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><DateCalculatorTool /></ToolShell>;
}
