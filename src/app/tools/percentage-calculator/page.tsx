import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import PercentageCalculatorTool from "./percentage-calculator-tool";

const tool = getToolBySlug("percentage-calculator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><PercentageCalculatorTool /></ToolShell>;
}
