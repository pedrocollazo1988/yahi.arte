"use client";

import { useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/components/store-provider";
import { cn } from "@/lib/utils";

const cache = new Map<string, string | null>();

const thumbKey = (item: CartItem) =>
  item.kind === "combo" && item.baseId ? "build:arma-tu-regalo" : `${item.kind}:${item.slug}`;

/** Busca (una vez por producto) la foto principal de cada línea del carrito. */
export function useCartThumbs(cart: CartItem[]) {
  const [, setVersion] = useState(0);
  const missing = useMemo(
    () => [...new Set(cart.filter((item) => !item.image && !(item.kind === "combo" && item.baseId)).map(thumbKey))].filter((key) => !cache.has(key)),
    [cart]
  );

  useEffect(() => {
    if (missing.length === 0) return;
    const products = missing.filter((key) => key.startsWith("product:")).map((key) => key.slice(8));
    const combos = missing.filter((key) => key.startsWith("combo:")).map((key) => key.slice(6));
    const params = new URLSearchParams();
    if (products.length) params.set("p", products.join(","));
    if (combos.length) params.set("c", combos.join(","));
    let active = true;
    fetch(`/api/cart/thumbs?${params}`)
      .then((response) => (response.ok ? response.json() : {}))
      .then((images: Record<string, string>) => {
        for (const key of missing) cache.set(key, images[key] ?? null);
        if (active) setVersion((value) => value + 1);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [missing]);

  return (item: CartItem) => item.image || (item.kind === "combo" && item.baseId ? "/hero/caja-regalo-hd.webp" : cache.get(thumbKey(item)) ?? null);
}

export function CartThumb({ src, name, className }: { src: string | null; name: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-field border border-line bg-sand font-serif text-xl text-primary dark:border-ivory/10 dark:bg-night-raised dark:text-champagne", className)}>
      {src && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden>{name.charAt(0)}</span>
      )}
    </span>
  );
}
