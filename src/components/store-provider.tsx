"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useCustomer } from "@/components/customer-provider";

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
};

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

  useEffect(() => {
    setCart(read("yahi-cart-v1", []));
    setWishlist(read("yahi-wishlist-v1", []));
    setOrders(read("yahi-orders-v1", []));
    setSpecialDates(read("yahi-dates-v1", []));
    setMounted(true);
  }, []);

  useEffect(() => { if (mounted) localStorage.setItem("yahi-cart-v1", JSON.stringify(cart)); }, [cart, mounted]);
  useEffect(() => { if (mounted) localStorage.setItem("yahi-wishlist-v1", JSON.stringify(wishlist)); }, [wishlist, mounted]);
  useEffect(() => { if (mounted) localStorage.setItem("yahi-orders-v1", JSON.stringify(orders)); }, [orders, mounted]);
  useEffect(() => { if (mounted) localStorage.setItem("yahi-dates-v1", JSON.stringify(specialDates)); }, [specialDates, mounted]);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const { requireAuth } = useCustomer();
  const add = useCallback(async (item: Omit<CartItem, "qty"> & { qty?: number }) => {
    if (!(await requireAuth())) return false;
    const qty = item.qty ?? 1;
    setCart((current) => {
      const found = current.find((c) => c.key === item.key);
      if (found) return current.map((c) => (c.key === item.key ? { ...c, qty: c.qty + qty } : c));
      return [...current, { ...item, qty }];
    });
    setCartOpen(true);
    return true;
  }, [requireAuth]);

  const remove = useCallback((key: string) => setCart((c) => c.filter((i) => i.key !== key)), []);
  const setQty = useCallback((key: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((i) => i.key !== key) : c.map((i) => (i.key === key ? { ...i, qty } : i))));
  }, []);
  const clear = useCallback(() => setCart([]), []);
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
    count, subtotal, wishlist, toggleWish, hasWish, orders, addOrder, specialDates, addSpecialDate, removeSpecialDate, toast, notify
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
