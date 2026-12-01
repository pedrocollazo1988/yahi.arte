"use client";

import { Plus, Check } from "lucide-react";
import { useState } from "react";
import { useStore, type CartItem } from "@/components/store-provider";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AddToCart({
  item, locale, className, label
}: {
  item: Omit<CartItem, "qty">;
  locale: Locale;
  className?: string;
  label?: string;
}) {
  const { add, notify } = useStore();
  const [done, setDone] = useState(false);

  function handle() {
    add(item);
    notify(tr(ui.common.added, locale));
    setDone(true);
    window.setTimeout(() => setDone(false), 1600);
  }

  return (
    <button type="button" onClick={handle}
      className={cn("inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne dark:bg-champagne dark:text-ink", className)}>
      {done ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
      {done ? tr(ui.common.added, locale) : label ?? tr(ui.common.addToCart, locale)}
    </button>
  );
}
