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
      className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-btn bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition hover:scale-[1.04] hover:bg-forest-deep active:scale-[0.97] motion-reduce:transform-none active:bg-forest-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mauve disabled:opacity-60", className)}>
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
