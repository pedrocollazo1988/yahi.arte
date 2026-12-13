"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ locale, compact = false }: { locale: "es" | "en"; compact?: boolean }) {
  const pathname = usePathname() || `/${locale}`;
  const targetFor = (value: "es" | "en") =>
    pathname.replace(/^\/(es|en)(?=\/|$)/, `/${value}`) || `/${value}`;
  // Cambio de idioma con carga completa de la página (Pedro, 12 dic 2026: en el móvil no cambiaba).
  // Una navegación del lado del cliente podía quedarse con la copia en caché de la otra versión;
  // así el servidor siempre entrega la página en el idioma pedido, con el resto de la ruta y la búsqueda.
  const go = (value: "es" | "en") => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.cookie = `NEXT_LOCALE=${value}; path=/; max-age=31536000; samesite=lax`;
    window.location.assign(`${targetFor(value)}${window.location.search}${window.location.hash}`);
  };

  if (compact) {
    const other = locale === "es" ? "en" : "es";
    return (
      <a
        href={targetFor(other)}
        hrefLang={other}
        lang={other}
        onClick={go(other)}
        className="grid h-11 w-11 place-items-center rounded-full border border-line bg-paper/70 text-xs font-semibold uppercase tracking-wider text-ink/70 transition hover:border-orchid/40 hover:text-mauve-deep dark:border-ivory/10 dark:bg-ivory/5 dark:text-ivory/70 dark:hover:text-ivory"
      >
        {other.toUpperCase()}
        <span className="sr-only">{locale === "es" ? " English" : " Español"}</span>
      </a>
    );
  }

  return (
    <div role="group" className="flex items-center rounded-full border border-line bg-paper/70 p-1 text-xs font-semibold uppercase tracking-wider dark:border-ivory/10 dark:bg-ivory/5" aria-label={locale === "es" ? "Idioma" : "Language"}>
      {(["es", "en"] as const).map((value) => (
        <a
          key={value}
          href={targetFor(value)}
          hrefLang={value}
          lang={value}
          onClick={locale === value ? (event) => event.preventDefault() : go(value)}
          aria-current={locale === value ? "page" : undefined}
          className={cn(
            "grid min-h-8 min-w-9 place-items-center rounded-full px-2 py-1 transition",
            locale === value ? "bg-orchid text-ivory" : "text-ink/60 hover:bg-orchid-soft/50 hover:text-ink dark:text-ivory/60 dark:hover:bg-ivory/10 dark:hover:text-ivory"
          )}
        >
          {value.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
