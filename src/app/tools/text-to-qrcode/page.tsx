import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import TextToQrcodeTool from "./text-to-qrcode-tool";

const tool = getToolBySlug("text-to-qrcode")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <TextToQrcodeTool />
    </ToolShell>
  );
}
