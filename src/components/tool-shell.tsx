import Link from "next/link";
import { getCategory, type ToolMeta } from "@/config/tools";
import { CATEGORY_THEME } from "@/config/tool-icons";

export function ToolShell({
  tool,
  children,
}: {
  tool: ToolMeta;
  children: React.ReactNode;
}) {
  const category = getCategory(tool.category);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <nav
        aria-label="面包屑"
        className="mb-5 flex items-center gap-1.5 text-sm text-zinc-400"
      >
        <Link href="/" className="transition-colors hover:text-brand">
          全部工具
        </Link>
        <span>/</span>
        <span className="text-zinc-500 dark:text-zinc-400">{tool.name}</span>
      </nav>

      <header className="mb-7 flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {tool.name}
          </h1>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs ${CATEGORY_THEME[tool.category].tile}`}
          >
            {category.name}
          </span>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {tool.description}
        </p>
      </header>

      {children}
    </div>
  );
}
