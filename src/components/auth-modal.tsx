"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useCustomer } from "@/components/customer-provider";
import { LoginForm } from "@/components/login-form";
import type { Locale } from "@/lib/i18n";

const copy = {
  es: { title: "Entra a Yahi@rte", lead: "Guarda favoritos y fechas especiales, y sigue tus pedidos. También puedes comprar sin cuenta.", close: "Cerrar", expired: "Tu sesión se cerró por inactividad. Vuelve a entrar para continuar." },
  en: { title: "Sign in to Yahi@rte", lead: "Keep favourites and special dates, and follow your orders. You can also shop without an account.", close: "Close", expired: "Your session closed after inactivity. Sign in again to continue." }
} as const;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Iniciar sesión, crear cuenta y recuperar contraseña en una ventana modal sobre la página actual
// (Pedro, dic 2026). Foco atrapado, se cierra con Esc o con la X, a pantalla completa en el móvil.
export function AuthModal({ locale }: { locale: Locale }) {
  const { authModal, closeAuth, flags, authenticated } = useCustomer();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const t = copy[locale];

  useEffect(() => {
    if (authModal.open && authenticated) closeAuth();
  }, [authModal.open, authenticated, closeAuth]);

  useEffect(() => {
    if (!authModal.open) return;
    opener.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("input:not([type=hidden]), button");
    window.setTimeout(() => first?.focus(), 40);

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") { event.preventDefault(); closeAuth(); return; }
      if (event.key !== "Tab" || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (opener.current instanceof HTMLElement) opener.current.focus();
    };
  }, [authModal.open, closeAuth]);

  if (!authModal.open) return null;

  const sep = authModal.next.includes("?") ? "&" : "?";
  const next = `${authModal.next}${sep}sesion=ok`;

  return (
    <div className="fixed inset-0 z-[90] flex items-stretch justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) closeAuth(); }}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative flex h-full w-full flex-col overflow-y-auto bg-paper p-5 shadow-soft sm:h-auto sm:max-h-[92vh] sm:max-w-md sm:rounded-card sm:p-7 dark:bg-night-soft"
      >
        <button type="button" onClick={closeAuth} aria-label={t.close} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-ink/60 transition hover:bg-clay/70 hover:text-ink dark:text-ivory/60 dark:hover:bg-ivory/10">
          <X className="h-5 w-5" />
        </button>
        <div className="mb-5 pr-10">
          <h2 id="auth-modal-title" className="font-serif text-2xl text-ink dark:text-ivory">{t.title}</h2>
          <p className="mt-1 text-sm text-muted dark:text-ivory/60">{t.lead}</p>
        </div>
        {authModal.notice === "expired" && (
          <p role="status" className="mb-4 rounded-btn border border-copper/30 bg-copper/10 px-3 py-2 text-xs text-ink dark:text-ivory">{t.expired}</p>
        )}
        <LoginForm
          key={`${authModal.mode}-${authModal.email}`}
          locale={locale}
          next={next}
          googleEnabled={flags.googleEnabled}
          emailEnabled={flags.emailEnabled}
          initialMode={authModal.mode}
          initialEmail={authModal.email}
        />
      </div>
    </div>
  );
}
