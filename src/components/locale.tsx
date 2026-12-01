"use client";

import Link from "next/link";
import { createContext, useContext } from "react";
import type { Locale } from "@/lib/i18n";

const LocaleContext = createContext<Locale>("es");

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function LocalLink({
  href,
  children,
  className,
  onClick,
  ...rest
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
} & Omit<React.ComponentProps<typeof Link>, "href" | "children" | "className" | "onClick">) {
  const locale = useLocale();
  const target = href.startsWith("/") ? `/${locale}${href === "/" ? "" : href}` : href;
  return (
    <Link href={target} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}
