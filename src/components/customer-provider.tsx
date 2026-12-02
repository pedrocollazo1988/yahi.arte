"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "@/components/locale";

type CustomerInfo = { authenticated: boolean; email: string | null; name: string | null };

type CustomerContextValue = CustomerInfo & {
  loaded: boolean;
  refresh: () => Promise<boolean>;
  requireAuth: (nextPath?: string) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const CustomerContext = createContext<CustomerContextValue | null>(null);

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "touchstart", "scroll", "mousemove"] as const;

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const [info, setInfo] = useState<CustomerInfo>({ authenticated: false, email: null, name: null });
  const [loaded, setLoaded] = useState(false);
  const [idleMs, setIdleMs] = useState(45 * 60 * 1000);
  const lastActivity = useRef(Date.now());

  const refresh = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/customer/session", { cache: "no-store" });
      const data = (await response.json()) as { authenticated: boolean; email: string | null; name: string | null; idleMs?: number };
      setInfo({ authenticated: data.authenticated, email: data.email, name: data.name });
      if (typeof data.idleMs === "number" && data.idleMs > 0) setIdleMs(data.idleMs);
      return data.authenticated === true;
    } catch {
      setInfo({ authenticated: false, email: null, name: null });
      return false;
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, pathname]);

  const signOut = useCallback(async () => {
    await fetch("/api/customer/logout", { method: "POST" });
    setInfo({ authenticated: false, email: null, name: null });
    router.refresh();
  }, [router]);

  const requireAuth = useCallback(
    async (nextPath?: string) => {
      if (info.authenticated) return true;
      // La sesión puede no haber terminado de cargar al pulsar; confirma antes de expulsar.
      if (await refresh()) return true;
      const target = nextPath ?? pathname ?? `/${locale}`;
      router.push(`/${locale}/entrar?next=${encodeURIComponent(target)}`);
      return false;
    },
    [info.authenticated, locale, pathname, refresh, router]
  );

  useEffect(() => {
    if (!info.authenticated) return;
    const mark = () => {
      lastActivity.current = Date.now();
    };
    ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, mark, { passive: true }));
    const timer = window.setInterval(() => {
      if (Date.now() - lastActivity.current >= idleMs) {
        window.clearInterval(timer);
        void fetch("/api/customer/logout", { method: "POST" }).finally(() => {
          setInfo({ authenticated: false, email: null, name: null });
          router.push(`/${locale}/entrar?expired=1&next=${encodeURIComponent(pathname || `/${locale}`)}`);
        });
      }
    }, 30_000);
    return () => {
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, mark));
      window.clearInterval(timer);
    };
  }, [info.authenticated, idleMs, locale, pathname, router]);

  const value = useMemo(
    () => ({ ...info, loaded, refresh, requireAuth, signOut }),
    [info, loaded, refresh, requireAuth, signOut]
  );

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) throw new Error("useCustomer must be used inside CustomerProvider");
  return context;
}
