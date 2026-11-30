import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import NicknameGeneratorTool from "./nickname-generator-tool";

const tool = getToolBySlug("nickname-generator")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <NicknameGeneratorTool />
    </ToolShell>
  );
}
