"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BAIDU_TONGJI_ID } from "@/lib/seo";

declare global {
  interface Window {
    _hmt?: unknown[][];
  }
}

// 百度统计接入：ID 为空时不渲染任何内容；首次 PV 由 hm.js 自动上报，
// 客户端路由切换时手动补报，保证单页应用的工具页浏览都被统计。
export function BaiduAnalytics() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (!BAIDU_TONGJI_ID) return;
    window._hmt = window._hmt ?? [];
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window._hmt.push(["_trackPageView", pathname]);
  }, [pathname]);

  if (!BAIDU_TONGJI_ID) return null;

  return (
    <Script
      id="baidu-tongji"
      src={`https://hm.baidu.com/hm.js?${BAIDU_TONGJI_ID}`}
      strategy="afterInteractive"
    />
  );
}
