// Cajita de regalo que camina por la parte baja de la barra de navegación (Pedro, dic 2026).
// Es solo decoración: no recibe clics, los lectores de pantalla la ignoran y se queda quieta
// si el sistema pide menos movimiento.
export function WalkingGift() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-9 overflow-hidden" aria-hidden>
      <div className="walking-gift absolute bottom-0 left-0">
        <div className="walking-gift-turn">
          <svg viewBox="0 0 40 44" className="walking-gift-body h-8 w-auto text-primary dark:text-champagne" fill="none">
            {/* patitas */}
            <g className="walking-gift-leg-a" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M14 36 L12 42" />
            </g>
            <g className="walking-gift-leg-b" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M26 36 L28 42" />
            </g>
            {/* caja */}
            <rect x="6" y="16" width="28" height="21" rx="3" fill="currentColor" />
            <rect x="4" y="12" width="32" height="7" rx="2.5" fill="currentColor" />
            {/* cinta */}
            <rect x="18" y="12" width="4" height="25" className="fill-ivory dark:fill-night" />
            <rect x="4" y="14.5" width="32" height="2.5" className="fill-ivory/70 dark:fill-night/70" />
            {/* lazo */}
            <path d="M20 12 C14 4 8 6 11 10 C12.5 12 16 12 20 12 Z" fill="currentColor" />
            <path d="M20 12 C26 4 32 6 29 10 C27.5 12 24 12 20 12 Z" fill="currentColor" />
            <circle cx="20" cy="11.5" r="2.2" className="fill-ivory dark:fill-night" />
            {/* carita */}
            <circle cx="13" cy="25" r="1.6" className="fill-ivory dark:fill-night" />
            <circle cx="27" cy="25" r="1.6" className="fill-ivory dark:fill-night" />
            <path d="M14.5 29.5 Q16.5 31.5 18 29.8" className="stroke-ivory dark:stroke-night" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
