"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { AuthMode } from "@/components/login-password";
import { useLocale } from "@/components/locale";

type CustomerInfo = { authenticated: boolean; email: string | null; name: string | null };

export type AuthModalState = { open: boolean; mode: AuthMode; email: string; next: string; notice?: "expired" | null };

type CustomerContextValue = CustomerInfo & {
  loaded: boolean;
  refresh: () => Promise<boolean>;
  requireAuth: (nextPath?: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  /** Abre el modal de acceso (iniciar sesión, crear cuenta o recuperar contraseña). */
  openAuth: (options?: { mode?: AuthMode; email?: string; next?: string; notice?: "expired" | null }) => void;
  closeAuth: () => void;
  authModal: AuthModalState;
  flags: { googleEnabled: boolean; emailEnabled: boolean };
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
  const [flags, setFlags] = useState({ googleEnabled: false, emailEnabled: true });
  const [authModal, setAuthModal] = useState<AuthModalState>({ open: false, mode: "login", email: "", next: "" });
  const searchParams = useSearchParams();
  const lastActivity = useRef(Date.now());

  const refresh = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/customer/session", { cache: "no-store" });
      const data = (await response.json()) as { authenticated: boolean; email: string | null; name: string | null; idleMs?: number; googleEnabled?: boolean; emailEnabled?: boolean };
      setInfo({ authenticated: data.authenticated, email: data.email, name: data.name });
      setFlags({ googleEnabled: Boolean(data.googleEnabled), emailEnabled: data.emailEnabled !== false });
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

  // Al terminar el acceso, el servidor vuelve a la misma página con ?sesion=ok: se cierra el modal.
  useEffect(() => {
    if (searchParams?.get("sesion") !== "ok") return;
    setAuthModal((current) => ({ ...current, open: false }));
    void refresh();
    const params = new URLSearchParams(searchParams.toString());
    params.delete("sesion");
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  }, [searchParams, pathname, refresh, router]);

  const openAuth = useCallback((options?: { mode?: AuthMode; email?: string; next?: string; notice?: "expired" | null }) => {
    const here = `${pathname || `/${locale}`}${searchParams?.toString() ? `?${searchParams.toString()}` : ""}`;
    setAuthModal({ open: true, mode: options?.mode ?? "login", email: options?.email ?? "", next: options?.next ?? here, notice: options?.notice ?? null });
  }, [locale, pathname, searchParams]);

  const closeAuth = useCallback(() => setAuthModal((current) => ({ ...current, open: false })), []);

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
      openAuth(nextPath ? { next: nextPath } : undefined);
      return false;
    },
    [info.authenticated, openAuth, refresh]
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
          openAuth({ notice: "expired" });
        });
      }
    }, 30_000);
    return () => {
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, mark));
      window.clearInterval(timer);
    };
  }, [info.authenticated, idleMs, openAuth]);

  const value = useMemo(
    () => ({ ...info, loaded, refresh, requireAuth, signOut, openAuth, closeAuth, authModal, flags }),
    [info, loaded, refresh, requireAuth, signOut, openAuth, closeAuth, authModal, flags]
  );

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) throw new Error("useCustomer must be used inside CustomerProvider");
  return context;
}
