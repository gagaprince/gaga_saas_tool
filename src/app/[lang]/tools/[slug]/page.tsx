import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolShell } from "@/components/tool-shell";
import {
  TOOLS,
  getToolBySlug,
  isToolAvailable,
} from "@/config/tools";
import { TOOL_COMPONENTS } from "@/config/tool-components";
import { LOCALES, isLocale, type Locale } from "@/i18n/config";
import { localizeToolMeta } from "@/i18n/localize";
import { buildToolMetadata } from "@/lib/seo";

// 五语言 × 已上线工具全部预渲染；待服务端与未知 slug 走 notFound
export function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    TOOLS.filter(isToolAvailable).map((tool) => ({
      lang,
      slug: tool.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/tools/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const tool = getToolBySlug(slug);
  if (!tool || !isToolAvailable(tool)) return {};
  return buildToolMetadata(localizeToolMeta(tool, lang), lang);
}

export default async function ToolPage({
  params,
}: PageProps<"/[lang]/tools/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;

  const tool = getToolBySlug(slug);
  if (!tool || !isToolAvailable(tool)) notFound();

  const ToolComponent = TOOL_COMPONENTS[slug];
  if (!ToolComponent) notFound();

  return (
    <ToolShell tool={localizeToolMeta(tool, locale)} locale={locale}>
      <ToolComponent />
    </ToolShell>
  );
}
