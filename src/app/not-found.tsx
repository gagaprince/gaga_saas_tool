import Link from "next/link";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { localizedHref } from "@/i18n/routing";

// 全局 404：语言段非法或未匹配路由时渲染，需要自带 html/body 骨架
export default function GlobalNotFound() {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="flex min-h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          页面不存在 / Page not found
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          你访问的页面已下线或地址有误。
        </p>
        <Link
          href={localizedHref("/", DEFAULT_LOCALE)}
          className="text-sm text-brand hover:underline"
        >
          返回首页 / Back to home
        </Link>
      </body>
    </html>
  );
}
