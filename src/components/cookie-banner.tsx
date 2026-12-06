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
    <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-4 right-4 z-50 rounded-2xl border border-line bg-ivory/95 p-4 shadow-soft backdrop-blur-md sm:bottom-4 sm:right-auto sm:max-w-sm dark:border-ivory/10 dark:bg-night-raised/95" role="dialog" aria-label={tr(ui.common.cookies, locale)}>
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-orchid" strokeWidth={1.5} aria-hidden />
        <div>
          <p className="text-xs leading-relaxed text-ink/80 dark:text-ivory/70">{tr(ui.cookieBanner.text, locale)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => decide("accepted")} className="min-h-11 rounded-full bg-orchid px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-orchid-hover">{tr(ui.cookieBanner.accept, locale)}</button>
            <button type="button" onClick={() => decide("declined")} className="min-h-11 rounded-full border border-line px-4 py-2 text-xs font-medium text-ink transition hover:border-orchid hover:bg-orchid-soft/40 dark:border-ivory/20 dark:text-ivory">{tr(ui.cookieBanner.reject, locale)}</button>
            <LocalLink href="/politicas/cookies" className="text-xs text-muted underline underline-offset-2 transition hover:text-orchid dark:text-ivory/50">{tr(ui.cookieBanner.more, locale)}</LocalLink>
          </div>
        </div>
      </div>
    </div>
  );
}
