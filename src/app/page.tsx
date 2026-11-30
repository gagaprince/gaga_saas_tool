import { ToolNav } from "@/components/tool-nav";
import { CATEGORIES, TOOLS } from "@/config/tools";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="mb-10 flex flex-col gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
          全部工具
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-zinc-500 dark:text-zinc-400 sm:text-base">
          收录 {TOOLS.length} 个在线小工具，覆盖文本、图片、文档表格、
          开发辅助、生活计算与营销创作场景。优先选择纯浏览器本地处理的工具，
          数据不上传、打开即用。
        </p>
      </section>

      <ToolNav categories={CATEGORIES} tools={TOOLS} />
    </div>
  );
}
