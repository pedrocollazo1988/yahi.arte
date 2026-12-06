"use client";

import Image from "next/image";
import { m, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { Orchid } from "@/components/artwork";
import { cn } from "@/lib/utils";

export type HeroSlide = { src: string; alt: string; position?: string };
type HeroStat = { value: string; label: string };

type Props = {
  locale: "es" | "en";
  eyebrow: string;
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  badge: string;
  stats: HeroStat[];
  slides: HeroSlide[];
};

export function HeroSlideshow({
  locale, eyebrow, title, text, primaryLabel, primaryHref, secondaryLabel, secondaryHref, badge, stats, slides
}: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;
  const touchStart = useRef<number | null>(null);

  const goTo = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [slides.length]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused || reduceMotion || slides.length < 2) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slides.length), 7000);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, slides.length]);

  if (slides.length === 0) return null;

  const words = title.trim().split(/\s+/);
  const accent = words.length > 1 ? words.pop() ?? "" : "";
  const lead = words.join(" ");

  return (
    <section
      className="relative isolate overflow-hidden bg-ivory text-ink texture dark:bg-night"
      aria-roledescription={locale === "es" ? "carrusel" : "carousel"}
      aria-label={title}
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); next(); }
        if (event.key === "ArrowLeft") { event.preventDefault(); previous(); }
      }}
      onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (start === null) return;
        const end = event.changedTouches[0]?.clientX ?? start;
        if (Math.abs(end - start) > 48) (end < start ? next : previous)();
      }}
    >
      <Orchid className="pointer-events-none absolute -right-16 top-10 hidden h-[28rem] w-auto text-forest/[0.045] lg:block dark:text-ivory/[0.05]" strokeWidth={0.9} />

      <div className="mx-auto grid w-full max-w-[84rem] items-center gap-10 px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-10 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-20 lg:pt-14">
        <m.div
          initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 lg:col-span-5"
        >
          <span className="eyebrow text-mauve-deep dark:text-champagne">{eyebrow}</span>
          <h1 className="mt-5 text-pretty font-serif text-[clamp(2.5rem,7.4vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.022em] text-ink dark:text-ivory">
            {lead}{accent ? <>{" "}<span className="font-script font-normal leading-[0.9] text-primary dark:text-champagne">{accent}</span></> : null}
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base dark:text-ivory/65">{text}</p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={primaryHref} className="px-6">
              {primaryLabel} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href={secondaryHref} variant="outline" className="px-6">
              {secondaryLabel}
            </ButtonLink>
          </div>

          {stats.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 dark:border-ivory/10">
              {stats.map((stat) => (
                <span key={`${stat.value}-${stat.label}`} className="inline-flex items-baseline gap-1.5">
                  <span className="font-serif text-xl leading-none text-ink dark:text-ivory">{stat.value}</span>
                  <span className="max-w-[7rem] text-[10px] uppercase leading-tight tracking-[0.12em] text-muted dark:text-ivory/50">{stat.label}</span>
                </span>
              ))}
            </div>
          )}
        </m.div>

        <m.div
          initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-7"
        >
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            <span className="pointer-events-none absolute -left-3 -top-3 hidden h-24 w-24 border-l border-t border-champagne/50 sm:block" aria-hidden />
            <span className="pointer-events-none absolute -bottom-3 -right-3 hidden h-24 w-24 border-b border-r border-champagne/50 sm:block" aria-hidden />
            <figure className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-sand shadow-card sm:aspect-[16/11] lg:aspect-[6/5]">
                {slides.map((slide, slideIndex) => (
                  <div
                    key={`${slide.src}-${slideIndex}`}
                    className={cn("absolute inset-0 transition-opacity duration-700 ease-out", slideIndex === index ? "opacity-100" : "opacity-0")}
                    aria-hidden={slideIndex !== index}
                  >
                    <Image
                      src={slide.src}
                      alt={slideIndex === index ? slide.alt : ""}
                      fill
                      priority={slideIndex === 0}
                      loading={slideIndex === 0 ? "eager" : "lazy"}
                      quality={75}
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className={cn("photo-warm object-cover transition-transform duration-[6000ms] ease-out", slideIndex === index ? "scale-[1.02]" : "scale-100")}
                      style={{ objectPosition: slide.position ?? "center" }}
                    />
                  </div>
                ))}
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-plum/35 via-transparent to-transparent" aria-hidden />
                <span className="absolute left-4 top-4 inline-flex items-center rounded-pill border border-ivory/40 bg-plum/80 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-ivory">{badge || (locale === "es" ? "Hecho a mano" : "Handmade")}</span>

                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div className="flex items-center gap-1.5" role="tablist" aria-label={title}>
                    {slides.map((slide, slideIndex) => (
                      <button
                        key={`dot-${slide.src}-${slideIndex}`}
                        type="button"
                        role="tab"
                        aria-selected={slideIndex === index}
                        aria-label={`${slideIndex + 1}. ${slide.alt}`}
                        onClick={() => goTo(slideIndex)}
                        className={cn(
                          "h-0.5 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory",
                          slideIndex === index ? "w-10 bg-ivory" : "w-4 bg-ivory/45 hover:bg-ivory/75"
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaused((value) => !value)}
                      aria-label={paused ? (locale === "es" ? "Reproducir carrusel" : "Play carousel") : (locale === "es" ? "Pausar carrusel" : "Pause carousel")}
                      aria-pressed={paused}
                      className="grid h-11 w-11 place-items-center border border-ivory/40 bg-forest/80 text-ivory transition hover:bg-forest"
                    >
                      {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                    <button type="button" onClick={previous} aria-label={locale === "es" ? "Slide anterior" : "Previous slide"} className="grid h-11 w-11 place-items-center border border-ivory/40 bg-forest/80 text-ivory transition hover:bg-forest">
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={next} aria-label={locale === "es" ? "Slide siguiente" : "Next slide"} className="grid h-11 w-11 place-items-center border border-ivory/40 bg-forest/80 text-ivory transition hover:bg-forest">
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <figcaption className="mt-3 flex items-center justify-between gap-4 text-[11px] italic text-muted dark:text-ivory/45">
                <span>{slides[index]?.alt}</span>
                <span className="shrink-0 not-italic tracking-[0.18em]">{String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
              </figcaption>
            </figure>
          </div>
        </m.div>
      </div>

      <p className="sr-only" aria-live="polite">
        {`${index + 1} / ${slides.length}: ${slides[index].alt}`}
      </p>
    </section>
  );
}
