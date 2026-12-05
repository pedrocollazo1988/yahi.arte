"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Star } from "lucide-react";
import { ButtonLink } from "@/components/ui";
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
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const goTo = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [slides.length]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused || reduceMotion || slides.length < 2) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slides.length), 6500);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, slides.length]);

  if (slides.length === 0) return null;

  return (
    <section
      className="relative isolate overflow-hidden bg-ink text-white focus:outline-none"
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
    >
      {slides.map((slide, slideIndex) => (
        <div
          key={`${slide.src}-${slideIndex}`}
          className={cn("absolute inset-0 transition-opacity duration-1000 ease-out", slideIndex === index ? "opacity-100" : "opacity-0")}
          aria-hidden={slideIndex !== index}
        >
          <Image
            src={slide.src}
            alt={slideIndex === index ? slide.alt : ""}
            fill
            priority={slideIndex === 0}
            loading="eager"
            sizes="100vw"
            className={cn("object-cover transition-transform duration-[8000ms] ease-out", slideIndex === index ? "scale-105" : "scale-100")}
            style={{ objectPosition: slide.position ?? "center" }}
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/55 to-ink/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-ink/10" />
      <div className="pointer-events-none absolute -right-20 top-1/4 h-96 w-96 rounded-full bg-copper/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-copper-deep/30 blur-3xl" />

      <div className="relative mx-auto flex min-h-[560px] max-w-7xl flex-col justify-end px-4 pb-24 pt-16 sm:min-h-[620px] sm:px-6 sm:pb-28 sm:pt-24 lg:min-h-[760px] lg:justify-center lg:px-8 lg:pb-28 lg:pt-24">
        <div className="max-w-3xl animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/90 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-copper-glow" /> {eyebrow}
          </span>

          <h1 className="mt-5 max-w-3xl font-serif text-[2.35rem] leading-[0.98] tracking-[-0.02em] text-white sm:mt-6 sm:text-6xl lg:text-[5.2rem]">
            {title}
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:mt-6 sm:text-base">{text}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={primaryHref} className="px-7 py-3.5 text-sm shadow-[0_16px_40px_-12px_rgba(194,24,91,.85)]">
              {primaryLabel} <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href={secondaryHref} variant="glass" className="px-7 py-3.5 text-sm">
              {secondaryLabel}
            </ButtonLink>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-5 sm:mt-10 sm:flex sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-4 sm:pt-6">
            {stats.map((stat, statIndex) => (
              <div key={`${stat.value}-${stat.label}`}>
                <p className="flex items-center gap-1.5 font-serif text-xl text-white sm:text-3xl">
                  {stat.value}
                  {statIndex === 1 && <Star className="h-4 w-4 fill-copper-glow text-copper-glow" />}
                </p>
                <p className="mt-0.5 text-[9px] uppercase leading-tight tracking-[0.16em] text-white/55 sm:text-[10px] sm:tracking-[0.2em]">{stat.label}</p>
              </div>
            ))}
            <div className="hidden items-center gap-2 text-[11px] text-white/60 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-copper-glow" /> {badge}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pb-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2" role="tablist" aria-label={title}>
            {slides.map((slide, slideIndex) => (
              <button
                key={`dot-${slide.src}-${slideIndex}`}
                type="button"
                role="tab"
                aria-selected={slideIndex === index}
                aria-label={`${slideIndex + 1}. ${slide.alt}`}
                onClick={() => goTo(slideIndex)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                  slideIndex === index ? "w-10 bg-copper-glow" : "w-5 bg-white/35 hover:bg-white/60"
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-[10px] font-medium tracking-[0.2em] text-white/55 sm:inline">
              {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={previous}
              aria-label={locale === "es" ? "Slide anterior" : "Previous slide"}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:border-white/60 hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={locale === "es" ? "Slide siguiente" : "Next slide"}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:border-white/60 hover:bg-white/20"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 items-center gap-3 lg:flex" style={{ writingMode: "vertical-rl" }}>
        <span className="h-10 w-px bg-white/25" />
        <span className="text-[9px] uppercase tracking-[0.35em] text-white/45">{locale === "es" ? "La Habana · Cuba" : "Havana · Cuba"}</span>
      </div>

      <p className="sr-only" aria-live="polite">
        {`${index + 1} / ${slides.length}: ${slides[index].alt}`}
      </p>
    </section>
  );
}
