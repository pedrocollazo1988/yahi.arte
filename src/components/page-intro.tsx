import { ArrowRight, Sparkles } from "lucide-react";
import type { IconName, Tone } from "@/data";
import { tr, ui, type Locale } from "@/lib/i18n";
import { Artwork, Orchid } from "@/components/artwork";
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
  compact = false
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
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-ivory dark:border-ivory/10 dark:bg-night">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_8%_0%,rgba(169,80,47,0.08),transparent_34%),radial-gradient(circle_at_92%_18%,rgba(231,199,181,0.28),transparent_30%)] dark:bg-[radial-gradient(circle_at_8%_0%,rgba(216,142,103,0.09),transparent_34%),radial-gradient(circle_at_92%_18%,rgba(231,199,181,0.06),transparent_30%)]" aria-hidden />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-champagne/60 to-transparent" aria-hidden />

      <Container className={cn("relative", compact ? "py-8 sm:py-10" : "py-10 sm:py-14 lg:py-16")}>
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-muted dark:text-ivory/50">
            <LocalLink href="/" className="transition hover:text-copper">{tr(ui.nav.home, locale)}</LocalLink>
            {breadcrumb.map((crumb) => (
              <span key={`${crumb.label}-${crumb.href ?? "current"}`} className="inline-flex items-center gap-2">
                <span aria-hidden>/</span>
                {crumb.href ? <LocalLink href={crumb.href} className="transition hover:text-copper">{crumb.label}</LocalLink> : <span className="text-ink dark:text-ivory">{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}

        <div className={visual || imageUrl ? "grid items-start gap-10 lg:grid-cols-[1.08fr_0.92fr]" : ""}>
          <div data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-orchid/20 bg-orchid-soft/60 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-orchid dark:border-ivory/15 dark:bg-ivory/5 dark:text-champagne">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden /> {eyebrow}
            </span>
            <h1 className={cn("mt-5 max-w-3xl font-serif leading-[0.96] tracking-[-0.025em] text-ink dark:text-ivory", compact ? "text-3xl sm:text-4xl" : "text-[2.7rem] sm:text-5xl lg:text-[4.2rem]")}>
              {title}
            </h1>
            {text && <p className={cn("mt-5 max-w-[62ch] leading-relaxed text-muted dark:text-ivory/65", compact ? "text-sm" : "text-base")}>{text}</p>}
            {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
            {children && <div className="mt-7">{children}</div>}
          </div>

          {(visual || imageUrl) && <PageIntroMedia locale={locale} visual={visual} imageUrl={imageUrl} imageAlt={imageAlt} />}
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
      <div data-reveal style={{ animationDelay: "120ms" }} className="relative mx-auto hidden w-full max-w-md lg:block">
        <div className="relative grid grid-cols-2 gap-3">
          <Artwork icon={visual.icons[0]} tone={visual.tones[0]} label={visual.badge} className="aspect-[4/5] rounded-[1.75rem] border border-champagne/25 shadow-soft" />
          <div className="mt-8 space-y-3">
            <Artwork icon={visual.icons[1]} tone={visual.tones[1]} label={visual.badge} className="aspect-square rounded-[1.35rem] border border-champagne/25 shadow-soft" />
            <div className="rounded-2xl border border-ivory/10 bg-ink p-4 text-ivory shadow-soft">
              <p className="text-[9px] uppercase tracking-[0.22em] text-ivory/50">{visual.badge}</p>
              {visual.stat && <p className="mt-1 font-serif text-3xl leading-none">{visual.stat}</p>}
              {visual.statLabel && <p className="mt-1 text-[10px] leading-tight text-ivory/60">{visual.statLabel}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div data-reveal style={{ animationDelay: "120ms" }} className="relative mx-auto w-full max-w-[30rem] lg:max-w-[26rem]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] border border-ink/10 bg-paper shadow-[0_28px_70px_-38px_rgba(17,17,17,0.55)] sm:aspect-[4/3] lg:aspect-[5/6] dark:border-ivory/15 dark:bg-night-raised">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={imageAlt || visual?.badge || "Yahi@rte"}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" aria-hidden />
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ivory/60 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-5 text-ivory sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-champagne">{visual?.badge}</p>
          {visual?.stat && <p className="mt-1 font-serif text-4xl leading-none sm:text-5xl">{visual.stat}</p>}
          {visual?.statLabel && <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-ivory/65">{visual.statLabel}</p>}
        </div>
      </div>
      <span className="absolute -bottom-4 left-5 inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-ivory px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink shadow-card dark:border-ivory/15 dark:bg-night-raised dark:text-ivory">
        <Sparkles className="h-3 w-3 text-copper" strokeWidth={1.5} aria-hidden /> {locale === "es" ? "Hecho a mano" : "Handmade"}
      </span>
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
    <section data-reveal lang={locale} className="relative overflow-hidden rounded-card bg-ink px-6 py-10 text-ivory sm:px-10 lg:px-12">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-orchid/25 blur-3xl animate-pulse-soft" />
        <div className="absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-champagne/15 blur-3xl" />
        <Orchid className="absolute -bottom-12 right-8 h-48 w-auto text-ivory/10" />
      </div>
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          {eyebrow && <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-champagne">{eyebrow}</p>}
          <h2 className="mt-2 font-serif text-3xl leading-[1.05] sm:text-4xl">{title}</h2>
          {text && <p className="mt-2 text-sm leading-relaxed text-ivory/65">{text}</p>}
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

