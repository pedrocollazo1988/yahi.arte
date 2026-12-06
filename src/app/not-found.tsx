"use client";

import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { Orchid } from "@/components/artwork";

export default function NotFound() {
  const pathname = usePathname() ?? "";
  const en = pathname.startsWith("/en");
  const href = en ? "/en" : "/es";
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ivory px-6 py-20 text-center dark:bg-night">
      <a href={href} className="absolute left-6 top-6 inline-flex items-center" aria-label="Yahi@rte">
        <Logo variant="wordmark" size="md" imageClassName="dark:invert" />
      </a>
      <Orchid className="h-28 w-auto text-champagne/80" strokeWidth={1} />
      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-mauve-deep dark:text-champagne">404</p>
      <h1 className="mt-2 font-serif text-4xl leading-tight text-ink dark:text-ivory">
        {en ? "We couldn't find this page" : "No encontramos esta página"}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted dark:text-ivory/60">
        {en
          ? "The link may have changed or the piece is no longer available. Go back home or browse the catalog."
          : "Puede que el enlace haya cambiado o que la pieza ya no esté disponible. Vuelve al inicio o explora el catálogo."}
      </p>
      {!en && (
        <p className="mt-1 text-xs text-muted dark:text-ivory/60">
          This page could not be found.{" "}
          <a className="text-mauve-deep underline hover:text-forest dark:text-champagne dark:hover:text-ivory" href="/en">Go to the English site</a>.
        </p>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <a href={href} className="btn btn-primary">{en ? "Go home" : "Ir al inicio"}</a>
        <a href={en ? "/en/catalogo" : "/es/catalogo"} className="btn btn-outline">{en ? "Catalog" : "Catálogo"}</a>
      </div>
    </main>
  );
}
