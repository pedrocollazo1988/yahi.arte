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
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="relative overflow-hidden border-b border-ink/8 bg-ivory dark:border-white/10 dark:bg-[#0d0d0d]">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full bg-copper/15 blur-3xl animate-pulse-soft dark:bg-copper/10" />
        <div className="absolute -right-24 top-10 h-80 w-80 rounded-full bg-copper-deep/10 blur-3xl animate-float-slow dark:bg-copper/10" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-copper/40 to-transparent" />
      </div>

      <Container className={cn("relative", compact ? "py-8 sm:py-10" : "py-10 sm:py-14 lg:py-16")}>
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-muted dark:text-white/50">
            <LocalLink href="/" className="transition hover:text-copper">{tr(ui.nav.home, locale)}</LocalLink>
            {breadcrumb.map((crumb) => (
              <span key={`${crumb.label}-${crumb.href ?? "current"}`} className="inline-flex items-center gap-2">
                <span aria-hidden>/</span>
                {crumb.href ? <LocalLink href={crumb.href} className="transition hover:text-copper">{crumb.label}</LocalLink> : <span className="text-ink dark:text-white">{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}

        <div className={visual ? "grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr]" : ""}>
          <div data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-copper/25 bg-copper/8 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-copper dark:border-white/15 dark:bg-white/5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> {eyebrow}
            </span>
            <h1 className={cn("mt-5 max-w-3xl font-serif leading-[0.98] tracking-[-0.02em] text-ink dark:text-white", compact ? "text-3xl sm:text-4xl" : "text-[2.6rem] sm:text-5xl lg:text-6xl")}>
              {title}
            </h1>
            {text && <p className={cn("mt-5 max-w-2xl leading-relaxed text-muted dark:text-white/60", compact ? "text-sm" : "text-sm sm:text-base")}>{text}</p>}
            {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
            {children && <div className="mt-7">{children}</div>}
          </div>

          {visual && <PageIntroVisual locale={locale} visual={visual} />}
        </div>
      </Container>
    </section>
  );
}

function PageIntroVisual({ locale, visual }: { locale: Locale; visual: PageIntroVisual }) {
  return (
    <div data-reveal style={{ animationDelay: "120ms" }} className="relative mx-auto hidden w-full max-w-md lg:block">
      <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-copper/20 via-transparent to-copper-deep/10 blur-2xl" aria-hidden />
      <div className="relative grid grid-cols-2 gap-3">
        <Artwork icon={visual.icons[0]} tone={visual.tones[0]} label={visual.badge} className="aspect-[4/5] rounded-[2rem] shadow-soft animate-float-slow" />
        <div className="mt-8 space-y-3">
          <Artwork icon={visual.icons[1]} tone={visual.tones[1]} label={visual.badge} className="aspect-square rounded-[1.5rem] shadow-soft" />
          <div className="rounded-2xl border border-white/10 bg-ink p-4 text-white shadow-soft">
            <p className="text-[9px] uppercase tracking-[0.22em] text-white/50">{visual.badge}</p>
            {visual.stat && <p className="mt-1 font-serif text-3xl leading-none">{visual.stat}</p>}
            {visual.statLabel && <p className="mt-1 text-[10px] leading-tight text-white/60">{visual.statLabel}</p>}
          </div>
        </div>
      </div>
      <span className="absolute -bottom-3 left-6 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-ink shadow-soft dark:bg-[#1a1a1a] dark:text-white">
        <Sparkles className="h-3 w-3 text-copper" aria-hidden /> {locale === "es" ? "Hecho a mano" : "Handmade"}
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
    <section data-reveal lang={locale} className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-white sm:px-10 lg:px-12">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-copper/30 blur-3xl animate-pulse-soft" />
        <div className="absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-copper-deep/25 blur-3xl" />
        <Orchid className="absolute -bottom-12 right-8 h-48 w-auto text-white/10" />
      </div>
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          {eyebrow && <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-copper-glow">{eyebrow}</p>}
          <h2 className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">{title}</h2>
          {text && <p className="mt-2 text-sm leading-relaxed text-white/65">{text}</p>}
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

