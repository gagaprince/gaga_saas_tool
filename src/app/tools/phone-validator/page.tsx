import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import PhoneValidatorTool from "./phone-validator-tool";

const tool = getToolBySlug("phone-validator")!;

export const metadata: Metadata = { title: tool.name, description: tool.description };

export default function Page() {
  return <ToolShell tool={tool}><PhoneValidatorTool /></ToolShell>;
}
