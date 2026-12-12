"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useCustomer } from "@/components/customer-provider";
import { useLocale } from "@/components/locale";

export type CartItem = {
  key: string;
  id: string;
  kind: "product" | "combo";
  slug: string;
  name: string;
  price: number;
  qty: number;
  note?: string;
  tier?: string;
  /** Combos: "essential" | "special" | "premium". */
  tierKey?: "essential" | "special" | "premium";
  /** Regalo armado: base y extras elegidos (el servidor recalcula el precio). */
  baseId?: string;
  extras?: string[];
  /** Foto principal (miniatura en el carrito y en el pago). */
  image?: string;
};

/** El carrito de quien no tiene sesión se vacía a las 24 horas sin cambios (carrito abandonado). */
export const GUEST_CART_TTL_MS = 24 * 60 * 60 * 1000;

export type SavedOrder = {
  id: string;
  date: string;
  total: number;
  items: { name: string; qty: number; price: number }[];
  status: string;
  customer: string;
  orderType: string;
};

export type SpecialDate = { id: string; label: string; date: string };

type StoreContextValue = {
  mounted: boolean;
  cart: CartItem[];
  add: (item: Omit<CartItem, "qty"> & { qty?: number }) => Promise<boolean>;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  count: number;
  subtotal: number;
  wishlist: string[];
  toggleWish: (slug: string) => void;
  hasWish: (slug: string) => boolean;
  orders: SavedOrder[];
  addOrder: (order: SavedOrder) => void;
  specialDates: SpecialDate[];
  addSpecialDate: (d: Omit<SpecialDate, "id">) => void;
  removeSpecialDate: (id: string) => void;
  toast: string | null;
  notify: (message: string) => void;
  /** Momento en que caduca el carrito de invitado (null si hay sesión o está vacío). */
  cartExpiresAt: number | null;
  cartToken: string;
};

const StoreContext = createContext<StoreContextValue | null>(null);
const read = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [specialDates, setSpecialDates] = useState<SpecialDate[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartMeta, setCartMeta] = useState<{ updatedAt: number; token: string }>({ updatedAt: 0, token: "" });
  const { authenticated, loaded: sessionLoaded } = useCustomer();
  const currentLocale = useLocale();

  useEffect(() => {
    const meta = read<{ updatedAt?: number; token?: string }>("yahi-cart-meta-v1", {});
    setCartMeta({ updatedAt: Number(meta.updatedAt) || Date.now(), token: meta.token || crypto.randomUUID() });
    setCart(read("yahi-cart-v1", []));
    setWishlist(read("yahi-wishlist-v1", []));
    // Los pedidos ya no se guardan en el navegador (la cuenta y el enlace del pedido leen la base);
    // se borra la copia antigua para que no reaparezcan pedidos que ya no existen.
    try { window.localStorage.removeItem("yahi-orders-v1"); } catch {}
    setSpecialDates(read("yahi-dates-v1", []));
    setMounted(true);
  }, []);

  useEffect(() => { if (mounted) localStorage.setItem("yahi-cart-v1", JSON.stringify(cart)); }, [cart, mounted]);
  useEffect(() => { if (mounted && cartMeta.token) localStorage.setItem("yahi-cart-meta-v1", JSON.stringify(cartMeta)); }, [cartMeta, mounted]);
  useEffect(() => { if (mounted) localStorage.setItem("yahi-wishlist-v1", JSON.stringify(wishlist)); }, [wishlist, mounted]);
  useEffect(() => { if (mounted) localStorage.setItem("yahi-dates-v1", JSON.stringify(specialDates)); }, [specialDates, mounted]);

  // Con sesión iniciada, favoritos y fechas especiales se guardan también en la cuenta: al entrar se
  // juntan los del dispositivo con los de la base, y cada cambio se sube unos instantes después.
  const synced = useRef(false);
  useEffect(() => {
    if (!mounted || !sessionLoaded) return;
    if (!authenticated) { synced.current = false; return; }
    if (synced.current) return;
    let cancelled = false;
    void fetch("/api/customer/saved", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((server: { wishlist: string[]; dates: { id: string; label: string; date: string }[] } | null) => {
        if (cancelled || !server) return;
        const keyOf = (d: { label: string; date: string }) => `${d.label.toLowerCase()}|${d.date}`;
        setWishlist((local) => [...new Set([...server.wishlist, ...local])]);
        setSpecialDates((local) => {
          const seen = new Set(server.dates.map(keyOf));
          return [...server.dates, ...local.filter((d) => !seen.has(keyOf(d)))];
        });
        synced.current = true;
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [authenticated, sessionLoaded, mounted]);

  useEffect(() => {
    if (!mounted || !authenticated || !synced.current) return;
    const timer = window.setTimeout(() => {
      void fetch("/api/customer/saved", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wishlist, dates: specialDates.map(({ label, date }) => ({ label, date })) })
      }).catch(() => undefined);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [wishlist, specialDates, authenticated, mounted]);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const touch = useCallback(() => setCartMeta((meta) => ({ ...meta, updatedAt: Date.now() })), []);

  // Carrito abandonado de invitado: sin sesión y 24 h sin cambios, se vacía solo.
  useEffect(() => {
    if (!mounted || !sessionLoaded || authenticated) return;
    const check = () => {
      if (cart.length > 0 && cartMeta.updatedAt && Date.now() - cartMeta.updatedAt > GUEST_CART_TTL_MS) {
        setCart([]);
        setCartMeta({ updatedAt: Date.now(), token: crypto.randomUUID() });
        setToast(currentLocale === "es" ? "Tu carrito se vació porque pasaron 24 horas sin completar la compra." : "Your cart was emptied after 24 hours without checkout.");
        window.setTimeout(() => setToast(null), 5000);
      }
    };
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [mounted, sessionLoaded, authenticated, cart.length, cartMeta.updatedAt, currentLocale]);

  // Compra como invitado (Pedro, dic 2026): ya no hace falta iniciar sesión para añadir al carrito.
  const add = useCallback(async (item: Omit<CartItem, "qty"> & { qty?: number }) => {
    touch();
    const qty = item.qty ?? 1;
    setCart((current) => {
      const found = current.find((c) => c.key === item.key);
      if (found) return current.map((c) => (c.key === item.key ? { ...c, qty: c.qty + qty } : c));
      return [...current, { ...item, qty }];
    });
    setCartOpen(true);
    return true;
  }, [touch]);

  const remove = useCallback((key: string) => { touch(); setCart((c) => c.filter((i) => i.key !== key)); }, [touch]);
  const setQty = useCallback((key: string, qty: number) => {
    touch();
    setCart((c) => (qty <= 0 ? c.filter((i) => i.key !== key) : c.map((i) => (i.key === key ? { ...i, qty } : i))));
  }, [touch]);
  const clear = useCallback(() => { setCart([]); setCartMeta({ updatedAt: Date.now(), token: crypto.randomUUID() }); }, []);
  const toggleWish = useCallback((slug: string) => {
    setWishlist((w) => (w.includes(slug) ? w.filter((s) => s !== slug) : [...w, slug]));
  }, []);
  const addOrder = useCallback((order: SavedOrder) => setOrders((o) => [order, ...o]), []);
  const addSpecialDate = useCallback((d: Omit<SpecialDate, "id">) => {
    setSpecialDates((list) => [...list, { ...d, id: crypto.randomUUID() }]);
  }, []);
  const removeSpecialDate = useCallback((id: string) => setSpecialDates((l) => l.filter((d) => d.id !== id)), []);

  const count = useMemo(() => cart.reduce((n, i) => n + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((n, i) => n + i.qty * i.price, 0), [cart]);
  const hasWish = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const value: StoreContextValue = {
    mounted, cart, add, remove, setQty, clear, cartOpen,
    openCart: () => setCartOpen(true), closeCart: () => setCartOpen(false),
    count, subtotal, wishlist, toggleWish, hasWish, orders, addOrder, specialDates, addSpecialDate, removeSpecialDate, toast, notify,
    cartExpiresAt: !authenticated && cart.length > 0 && cartMeta.updatedAt ? cartMeta.updatedAt + GUEST_CART_TTL_MS : null,
    cartToken: cartMeta.token
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-ivory shadow-soft">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
