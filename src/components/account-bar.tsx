"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";

const copy = {
  es: { hi: "Sesión iniciada como", signOut: "Cerrar sesión", closing: "Cerrando…" },
  en: { hi: "Signed in as", signOut: "Sign out", closing: "Signing out…" }
} as const;

export function AccountBar({
  locale,
  email,
  name,
  avatarUrl
}: {
  locale: Locale;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}) {
  const t = copy[locale];
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await fetch("/api/customer/logout", { method: "POST" });
    router.push(`/${locale}`);
    router.refresh();
  }

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-paper px-4 py-3 dark:border-ivory/10 dark:bg-night-raised">
      <div className="flex items-center gap-3">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-copper/15 text-sm font-semibold text-mauve-deep dark:text-champagne">
            {(name ?? email).slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="text-sm">
          <p className="text-xs uppercase tracking-[0.2em] text-muted dark:text-ivory/50">{t.hi}</p>
          <p className="font-medium text-ink dark:text-ivory">{name ?? email}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={signOut}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/5 disabled:opacity-60 dark:border-ivory/10 dark:text-ivory dark:hover:bg-paper/5"
      >
        <LogOut className="h-4 w-4" aria-hidden />
        {busy ? t.closing : t.signOut}
      </button>
    </div>
  );
}
