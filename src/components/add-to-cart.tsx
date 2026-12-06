"use client";

import { Plus, Check } from "lucide-react";
import { useState } from "react";
import { useStore, type CartItem } from "@/components/store-provider";
import { ui, tr, type Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export function AddToCart({
  item, locale, className, label, mobileLabel
}: {
  item: Omit<CartItem, "qty">;
  locale: Locale;
  className?: string;
  label?: string;
  mobileLabel?: string;
}) {
  const { add, notify } = useStore();
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function handle() {
    if (pending) return;
    setPending(true);
    const added = await add(item);
    setPending(false);
    if (!added) return;
    notify(tr(ui.common.added, locale));
    track("add_to_cart", { item_id: item.id, item_name: item.name, value: item.price, currency: "USD" });
    setDone(true);
    window.setTimeout(() => setDone(false), 1600);
  }

  return (
    <button type="button" onClick={handle} disabled={pending}
      className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-orchid px-5 py-2.5 text-sm font-semibold text-ivory shadow-[0_12px_28px_-18px_rgba(168,50,109,.9)] transition hover:bg-orchid-hover active:bg-orchid-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orchid disabled:opacity-60", className)}>
      {done ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
      {done ? (
        tr(ui.common.added, locale)
      ) : (
        <>
          <span className={mobileLabel ? "sm:hidden" : undefined}>{mobileLabel ?? label ?? tr(ui.common.addToCart, locale)}</span>
          {mobileLabel && <span className="hidden sm:inline">{label ?? tr(ui.common.addToCart, locale)}</span>}
        </>
      )}
    </button>
  );
}
