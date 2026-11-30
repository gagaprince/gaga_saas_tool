import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SaaS 小工具站",
    template: "%s | SaaS 小工具站",
  },
  description:
    "面向个人与小团队的在线工具箱：文本、图片、文档、开发、计算与营销创作工具，每个工具独立页面，开箱即用。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
