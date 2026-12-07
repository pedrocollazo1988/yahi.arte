import { ArrowRight } from "lucide-react";
import type { IconName, Tone } from "@/data";
import { tr, ui, type Locale } from "@/lib/i18n";
import { Artwork, Orchid } from "@/components/artwork";
import { BrandEmblem } from "@/components/logo";
import { ButtonLink, Container } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { cn } from "@/lib/utils";

export type PageIntroVisual = {
  icons: [IconName, IconName];
  tones: [Tone, Tone];
  badge: string;
  stat?: string;
  statLabel?: string;
};

type Crumb = { label: string; href?: string };

export function PageIntro({
  locale,
  eyebrow,
  title,
  text,
  breadcrumb,
  actions,
  visual,
  imageUrl,
  imageAlt,
  children,
  compact = false,
  showLogo = false
}: {
  locale: Locale;
  eyebrow: string;
  title: string;
  text?: string;
  breadcrumb?: Crumb[];
  actions?: React.ReactNode;
  visual?: PageIntroVisual;
  imageUrl?: string;
  imageAlt?: string;
  children?: React.ReactNode;
  compact?: boolean;
  showLogo?: boolean;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-ivory texture dark:border-ivory/10 dark:bg-night">
      <Orchid className="pointer-events-none absolute -right-10 -top-10 hidden h-72 w-auto text-forest/[0.05] lg:block dark:text-ivory/[0.05]" strokeWidth={0.9} />
      <Container className={cn("relative", compact ? "py-8 sm:py-10" : "py-10 sm:py-14 lg:py-16")}>
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-[11px] text-muted dark:text-ivory/50">
            <LocalLink href="/" className="transition hover:text-mauve-deep dark:hover:text-champagne">{tr(ui.nav.home, locale)}</LocalLink>
            {breadcrumb.map((crumb) => (
              <span key={`${crumb.label}-${crumb.href ?? "current"}`} className="inline-flex items-center gap-2">
                <span aria-hidden className="text-mauve/40">/</span>
                {crumb.href ? <LocalLink href={crumb.href} className="transition hover:text-mauve-deep dark:hover:text-champagne">{crumb.label}</LocalLink> : <span className="text-ink dark:text-ivory">{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}

        <div className={visual || imageUrl ? "grid items-center gap-10 lg:grid-cols-12 lg:gap-12" : ""}>
          <div data-reveal className={visual || imageUrl ? "lg:col-span-6" : ""}>
            {showLogo && <BrandEmblem className="mb-6 h-24 w-auto sm:h-28 lg:h-32" />}
            <span className="eyebrow text-mauve-deep dark:text-champagne">{eyebrow}</span>
            <h1 className={cn("mt-4 max-w-2xl font-serif font-medium leading-[1.04] tracking-[-0.02em] text-ink dark:text-ivory", compact ? "text-3xl sm:text-4xl" : "text-[clamp(2.3rem,5vw,3.9rem)]")}>
              {title}
            </h1>
            {text && <p className={cn("mt-4 max-w-reading leading-relaxed text-muted dark:text-ivory/65", compact ? "text-sm" : "text-[15px] sm:text-base")}>{text}</p>}
            {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
            {children && <div className="mt-7">{children}</div>}
          </div>

          {(visual || imageUrl) && (
            <div data-reveal className="lg:col-span-6">
              <PageIntroMedia locale={locale} visual={visual} imageUrl={imageUrl} imageAlt={imageAlt} />
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

function PageIntroMedia({
  locale,
  visual,
  imageUrl,
  imageAlt
}: {
  locale: Locale;
  visual?: PageIntroVisual;
  imageUrl?: string;
  imageAlt?: string;
}) {
  if (!imageUrl) {
    if (!visual) return null;
    return (
      <div className="relative mx-auto hidden w-full max-w-md lg:block">
        <div className="grid grid-cols-2 gap-4">
          <Artwork icon={visual.icons[0]} tone={visual.tones[0]} label={visual.badge} className="aspect-[4/5] overflow-hidden rounded-card border border-line shadow-card" />
          <div className="mt-10 space-y-4">
            <Artwork icon={visual.icons[1]} tone={visual.tones[1]} label={visual.badge} className="aspect-square overflow-hidden rounded-card border border-line shadow-card" />
            <div className="rounded-card border border-line bg-plum p-4 text-ivory shadow-card">
              <p className="eyebrow-plain text-ivory/60">{visual.badge}</p>
              {visual.stat && <p className="mt-2 font-serif text-3xl leading-none">{visual.stat}</p>}
              {visual.statLabel && <p className="mt-1 text-[10px] uppercase leading-tight tracking-[0.14em] text-ivory/60">{visual.statLabel}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[32rem] lg:max-w-none">
      <span className="pointer-events-none absolute -left-3 -top-3 hidden h-20 w-20 border-l border-t border-champagne/60 sm:block" aria-hidden />
      <div className="relative aspect-[5/4] overflow-hidden rounded-card border border-line bg-sand shadow-card lg:aspect-[5/4] dark:border-ivory/10 dark:bg-night-raised">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={imageAlt || visual?.badge || "Yahi@rte"}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full photo-warm object-cover"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-plum/90 via-plum/40 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-ivory">
          <div>
            {visual?.badge && <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/85">{visual.badge}</p>}
            {visual?.stat && <p className="mt-1 font-serif text-4xl leading-none [text-shadow:0_1px_12px_rgba(17,24,20,.35)]">{visual.stat}</p>}
            {visual?.statLabel && <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-ivory/80">{visual.statLabel}</p>}
          </div>
          <span className="logo-emblem h-12 w-12 text-ivory/70" aria-hidden />
        </div>
      </div>
      <p className="mt-3 text-[11px] italic text-muted dark:text-ivory/45">{locale === "es" ? "Hecho a mano en La Habana." : "Handmade in Havana."}</p>
    </div>
  );
}

export function PageCta({
  locale,
  eyebrow,
  title,
  text,
  primary,
  secondary
}: {
  locale: Locale;
  eyebrow?: string;
  title: string;
  text?: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section data-reveal lang={locale} className="relative overflow-hidden bg-plum px-6 py-10 text-ivory sm:px-10 lg:px-12">
      <Orchid className="pointer-events-none absolute -bottom-12 right-8 h-52 w-auto text-ivory/[0.07]" strokeWidth={1} />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow-plain text-champagne">{eyebrow}</p>}
          <h2 className="mt-3 font-serif text-3xl leading-[1.06] sm:text-4xl">{title}</h2>
          {text && <p className="mt-3 text-sm leading-relaxed text-ivory/65">{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={primary.href} variant="light">
            {primary.label} <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
          {secondary && <ButtonLink href={secondary.href} variant="glass">{secondary.label}</ButtonLink>}
        </div>
      </div>
    </section>
  );
}
