import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextEncryptionTool from "./text-encryption-tool";

const tool = getToolBySlug("text-encryption")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextEncryptionTool />
    </ToolShell>
  );
}
