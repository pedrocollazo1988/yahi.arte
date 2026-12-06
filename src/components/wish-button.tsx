"use client";

import { Heart } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { cn } from "@/lib/utils";
import { ui, tr, type Locale } from "@/lib/i18n";

export function WishButton({ slug, locale, className }: { slug: string; locale: Locale; className?: string }) {
  const { hasWish, toggleWish, mounted, notify } = useStore();
  const active = mounted && hasWish(slug);
  return (
    <button type="button" onClick={() => { const adding = !active; toggleWish(slug); if (adding) notify(tr(ui.common.wishAdded, locale)); }}
      aria-pressed={active} aria-label={tr(ui.account.wishlist, locale)}
      className={cn("grid h-11 w-11 place-items-center rounded-btn border border-line bg-paper/95 transition hover:border-mauve hover:bg-mauve-soft/50 dark:border-ivory/15 dark:bg-night/80", className)}>
      <Heart key={active ? "active" : "idle"} className={cn("h-4 w-4", active ? "heart-pop fill-mauve text-mauve" : "text-ink/55 dark:text-ivory/60")} strokeWidth={1.5} aria-hidden />
    </button>
  );
}
