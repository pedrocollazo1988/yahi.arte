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
      className={cn("grid h-9 w-9 place-items-center rounded-full border border-ink/10 bg-white/80 backdrop-blur transition hover:border-copper-dark dark:border-white/15 dark:bg-black/30", className)}>
      <Heart className={cn("h-4 w-4", active ? "fill-copper-dark text-copper-dark" : "text-ink/60 dark:text-white/60")} aria-hidden />
    </button>
  );
}
