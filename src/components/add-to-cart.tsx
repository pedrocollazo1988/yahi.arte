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
      className={cn("inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-candy/25 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-candy dark:from-[#FF6BB5] dark:via-[#F472B6] dark:to-[#A78BFA]", className)}>
      {done ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
      {done ? tr(ui.common.added, locale) : label ?? tr(ui.common.addToCart, locale)}
    </button>
  );
}
