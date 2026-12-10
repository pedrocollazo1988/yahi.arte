"use client";

import { useEffect, useRef } from "react";

// Cajita de regalo que sale de la mano del logo, camina por la barra hasta el final, se da la vuelta
// y vuelve a entrar en la mano (Pedro, dic 2026). Solo decoración: no recibe clics, los lectores de
// pantalla la ignoran y se queda quieta si el sistema pide menos movimiento.
// Va dentro de la fila de la cabecera; el logo lleva data-gift-anchor para saber dónde está la mano.
export function WalkingGift() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const row = el?.parentElement;
    const anchor = row?.querySelector<HTMLElement>("[data-gift-anchor]");
    if (!el || !row || !anchor) return;
    // Imagen visible del logo (en modo oscuro se muestra otra versión).
    const visibleLogo = () => Array.from(anchor.querySelectorAll<HTMLElement>("img")).find((img) => img.offsetWidth > 0) ?? anchor;
    const place = () => {
      const logo = visibleLogo();
      const r = row.getBoundingClientRect();
      const l = logo.getBoundingClientRect();
      const giftW = 29;
      // La mano del logo queda abajo, algo a la derecha del centro.
      const startX = l.left - r.left + l.width * 0.5 - giftW / 2;
      const handY = l.top - r.top + l.height * 0.88; // dónde apoya en la mano
      el.style.setProperty("--gift-start", `${Math.round(startX)}px`);
      el.style.setProperty("--gift-hand", `${Math.round(handY - r.height)}px`); // negativo: por encima del suelo
      el.style.setProperty("--gift-end", `${Math.round(r.width - giftW - 8)}px`);
      el.dataset.ready = "1";
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(row);
    observer.observe(anchor);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="walking-gift pointer-events-none absolute bottom-0 left-0 z-20" aria-hidden>
      <div className="walking-gift-turn">
        <svg viewBox="0 0 40 44" className="walking-gift-body h-8 w-auto text-primary dark:text-champagne" fill="none">
          <g className="walking-gift-leg-a" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M14 36 L12 42" />
          </g>
          <g className="walking-gift-leg-b" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M26 36 L28 42" />
          </g>
          <rect x="6" y="16" width="28" height="21" rx="3" fill="currentColor" />
          <rect x="4" y="12" width="32" height="7" rx="2.5" fill="currentColor" />
          <rect x="18" y="12" width="4" height="25" className="fill-ivory dark:fill-night" />
          <rect x="4" y="14.5" width="32" height="2.5" className="fill-ivory/70 dark:fill-night/70" />
          <path d="M20 12 C14 4 8 6 11 10 C12.5 12 16 12 20 12 Z" fill="currentColor" />
          <path d="M20 12 C26 4 32 6 29 10 C27.5 12 24 12 20 12 Z" fill="currentColor" />
          <circle cx="20" cy="11.5" r="2.2" className="fill-ivory dark:fill-night" />
          <circle cx="13" cy="25" r="1.6" className="fill-ivory dark:fill-night" />
          <circle cx="27" cy="25" r="1.6" className="fill-ivory dark:fill-night" />
          <path d="M14.5 29.5 Q16.5 31.5 18 29.8" className="stroke-ivory dark:stroke-night" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
