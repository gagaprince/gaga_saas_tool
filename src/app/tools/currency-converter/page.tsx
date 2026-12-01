import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import CurrencyConverterTool from "./currency-converter-tool";

const tool = getToolBySlug("currency-converter")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><CurrencyConverterTool /></ToolShell>;
}
