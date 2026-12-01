"use client";

import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";
import { LocalLink } from "@/components/locale";
import { ui, tr, type Locale } from "@/lib/i18n";

export function CookieBanner({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("yahi-cookie-consent")) setVisible(true);
  }, []);

  function decide(value: "accepted" | "declined") {
    localStorage.setItem("yahi-cookie-consent", value);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 max-w-sm rounded-2xl border border-ink/10 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-[#1a1a1a]" role="dialog" aria-label={tr(ui.common.cookies, locale)}>
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-candy" aria-hidden />
        <div>
          <p className="text-xs leading-relaxed text-ink/80 dark:text-white/70">{tr(ui.cookieBanner.text, locale)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => decide("accepted")} className="rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-4 py-2 text-xs font-semibold text-white">{tr(ui.cookieBanner.accept, locale)}</button>
            <button type="button" onClick={() => decide("declined")} className="rounded-full border border-ink/20 px-4 py-2 text-xs font-medium text-ink dark:border-white/20 dark:text-white">{tr(ui.cookieBanner.reject, locale)}</button>
            <LocalLink href="/politicas/cookies" className="text-xs text-muted underline underline-offset-2 hover:text-candy dark:text-white/50">{tr(ui.cookieBanner.more, locale)}</LocalLink>
          </div>
        </div>
      </div>
    </div>
  );
}
