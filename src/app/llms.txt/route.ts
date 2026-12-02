import { CATEGORIES, TOOLS, isToolAvailable, toolHref } from "@/config/tools";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { localizedHref } from "@/i18n/routing";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

// 面向大模型抓取的 llms.txt（https://llmstxt.org/），内容随注册表自动生成
export function GET() {
  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "## 工具分类",
    "",
  ];

  for (const category of CATEGORIES) {
    const tools = TOOLS.filter(
      (tool) => tool.category === category.slug && isToolAvailable(tool),
    );
    lines.push(`### ${category.name}`, "");
    for (const tool of tools) {
      lines.push(
        `- [${tool.name}](${SITE_URL}${localizedHref(toolHref(tool), DEFAULT_LOCALE)})：${tool.description}`,
      );
    }
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
