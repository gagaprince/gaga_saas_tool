import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import DiscountCalculatorTool from "./discount-calculator-tool";

const tool = getToolBySlug("discount-calculator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><DiscountCalculatorTool /></ToolShell>;
}
