"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Antes usaba AnimatePresence en modo "wait": la página nueva esperaba a que la vieja terminara de
// desvanecerse (≈0,5 s por toque), y en el móvil el menú se sentía lento (Pedro, 12 dic 2026).
// Ahora la página nueva entra al momento con un fundido corto por CSS y, mientras el servidor
// responde, una barra fina arriba confirma que el toque se recibió.
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div key={pathname} className="page-enter">{children}</div>;
}

/** Barra de progreso: aparece al tocar un enlace interno y se va cuando cambia la ruta. */
export function NavProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setState((current) => (current === "loading" ? "done" : current));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 350);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      window.clearTimeout(timer.current);
      setState("loading");
      // Por si la navegación se cancela: nunca dejar la barra colgada.
      timer.current = window.setTimeout(() => setState("idle"), 8000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (state === "idle") return null;
  return <div aria-hidden className={`nav-progress ${state === "done" ? "nav-progress-done" : ""}`} />;
}
