"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

// Botón «Volver arriba» fijo a la derecha, encima del botón de WhatsApp (escritorio)
// y de la barra inferior (móvil). Aparece al bajar más de una pantalla.
export function BackToTop({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function goTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  }

  const label = locale === "es" ? "Volver arriba" : "Back to top";
  return (
    <button
      type="button"
      onClick={goTop}
      aria-label={label}
      title={label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed right-4 z-40 grid h-12 w-12 place-items-center rounded-full border border-line bg-paper/95 text-primary shadow-card backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none dark:border-ivory/15 dark:bg-night-raised/95 dark:text-champagne dark:hover:bg-primary dark:hover:text-white bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:right-5 md:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] ${visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <ArrowUp className="h-5 w-5" aria-hidden />
    </button>
  );
}
