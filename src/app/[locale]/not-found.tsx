import { headers } from "next/headers";
import { ui, tr } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui";
import { Orchid } from "@/components/artwork";

export default async function NotFound() {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const locale = pathname.startsWith("/en") ? "en" : "es";
  return (
    <div className="relative mx-auto flex max-w-xl flex-col items-center overflow-hidden px-4 py-24 text-center">
      <Orchid className="h-28 w-auto text-champagne/80" strokeWidth={1} />
      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-mauve-deep dark:text-champagne">404</p>
      <h1 className="mt-2 font-serif text-4xl text-ink dark:text-ivory">{tr(ui.errors.notFoundTitle, locale)}</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted dark:text-ivory/60">{tr(ui.errors.notFoundText, locale)}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">{tr(ui.errors.goHome, locale)}</ButtonLink>
        <ButtonLink href="/catalogo" variant="outline">{tr(ui.nav.catalog, locale)}</ButtonLink>
      </div>
    </div>
  );
}
