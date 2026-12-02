"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Locale } from "./config";
import type { CommonMessages } from "./messages/zh-CN/common";
import { localizedHref } from "./routing";

interface LocaleContextValue {
  locale: Locale;
  t: CommonMessages;
  /** 给站内链接加当前语言前缀 */
  locHref: (path: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: CommonMessages;
  children: ReactNode;
}) {
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      t: messages,
      locHref: (path: string) => localizedHref(path, locale),
    }),
    [locale, messages],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useI18n(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useI18n 必须在 <LocaleProvider> 内使用");
  }
  return context;
}
