import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TaxCalculatorTool from "./tax-calculator-tool";

const tool = getToolBySlug("tax-calculator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><TaxCalculatorTool /></ToolShell>;
}
