import type { Metadata } from "next";
import { ToolShell } from "@/components/tool-shell";
import { getToolBySlug } from "@/config/tools";
import QrcodePdfTool from "./qrcode-pdf-tool";

const tool = getToolBySlug("qrcode-pdf")!;

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
};

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <QrcodePdfTool />
    </ToolShell>
  );
}
