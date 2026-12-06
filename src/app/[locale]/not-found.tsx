import { ui, tr } from "@/lib/i18n";
import { ButtonLink, OrchidDivider } from "@/components/ui";

export default function NotFound() {
  const locale = "es" as const;
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <OrchidDivider />
      <h1 className="mt-6 font-serif text-3xl text-ink dark:text-ivory">{tr(ui.errors.notFoundTitle, locale)}</h1>
      <p className="mt-3 text-sm text-muted dark:text-ivory/60">{tr(ui.errors.notFoundText, locale)}</p>
      <div className="mt-6 flex gap-3">
        <ButtonLink href="/">{tr(ui.errors.goHome, locale)}</ButtonLink>
        <ButtonLink href="/catalogo" variant="outline">{tr(ui.nav.catalog, locale)}</ButtonLink>
      </div>
    </div>
  );
}
