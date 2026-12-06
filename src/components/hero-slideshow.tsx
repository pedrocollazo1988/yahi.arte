"use client";

import Image from "next/image";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles, Star } from "lucide-react";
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
  const reduceMotion = useReducedMotion() ?? false;
  const touchStart = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "10%"]);
  const glowY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "28%"]);
  const stagger = { hidden: {}, show: { transition: { staggerChildren: reduceMotion ? 0 : 0.09, delayChildren: 0.12 } } };
  const rise = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.25 } } }
    : { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } } };

  const goTo = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [slides.length]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused || reduceMotion || slides.length < 2) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slides.length), 6500);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, slides.length]);

  if (slides.length === 0) return null;

  const words = title.trim().split(/\s+/);
  const accent = words.length > 1 ? words.pop() : "";
  const lead = words.join(" ");

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-ink text-ivory focus:outline-none"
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
      <m.div style={{ y: imageY }} className="absolute inset-0 scale-[1.06]">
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
            loading={slideIndex === 0 ? "eager" : "lazy"}
            quality={75}
            sizes="100vw"
            className={cn("object-cover transition-transform duration-[8000ms] ease-out", slideIndex === index ? "scale-105" : "scale-100")}
            style={{ objectPosition: slide.position ?? "center" }}
          />
        </div>
      ))}
      </m.div>

      <div className="absolute inset-0 bg-ink/45 lg:hidden" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/45 to-ink/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-ink/10" />
      <m.div style={{ y: glowY }} className="pointer-events-none absolute -right-20 top-1/4 h-96 w-96 rounded-full bg-orchid/20 blur-3xl" />
      <m.div style={{ y: glowY }} className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-champagne/15 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100svh-7rem)] max-w-7xl flex-col justify-end px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-24 lg:min-h-[calc(100svh-7rem)] lg:justify-center lg:px-8 lg:pb-28 lg:pt-24">
        <m.div variants={stagger} initial="hidden" animate="show" className="max-w-3xl">
          <m.span variants={rise} className="inline-flex items-center gap-2 rounded-full border border-ivory/25 bg-ink/25 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/90 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-champagne" /> {eyebrow}
          </m.span>

          <m.h1 variants={rise} className="mt-5 max-w-3xl font-serif text-[2.5rem] leading-[0.94] tracking-[-0.025em] text-ivory sm:mt-6 sm:text-6xl lg:text-[clamp(4rem,7vw,5.5rem)]">
            {lead}{accent ? <> <span className="mt-1 block font-script font-normal leading-[0.9] text-champagne [text-shadow:0_2px_10px_rgba(17,17,17,0.85),0_1px_2px_rgba(17,17,17,0.7)] sm:mt-0 sm:inline sm:leading-[0.94]">{accent}</span></> : null}
          </m.h1>

          <m.p variants={rise} className="mt-5 max-w-xl text-base leading-relaxed text-ivory/75 sm:mt-6">{text}</m.p>

          <m.div variants={rise} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={primaryHref} variant="light" className="px-7 py-3.5 text-sm">
              {primaryLabel} <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href={secondaryHref} variant="glass" className="px-7 py-3.5 text-sm">
              {secondaryLabel}
            </ButtonLink>
          </m.div>

          <m.div variants={rise} className="mt-8 flex flex-wrap items-center gap-2.5 sm:mt-10">
            {stats.map((stat, statIndex) => {
              const StatIcon = statIndex === 1 ? Star : statIndex === 2 ? Sparkles : Sparkles;
              return (
                <div key={`${stat.value}-${stat.label}`} className="inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-ink/30 px-3.5 py-2 backdrop-blur-sm">
                  <StatIcon className="h-3.5 w-3.5 text-champagne" aria-hidden />
                  <span className="font-serif text-lg leading-none text-ivory">{stat.value}</span>
                  <span className="text-[9px] uppercase leading-tight tracking-[0.14em] text-ivory/60">{stat.label}</span>
                </div>
              );
            })}
            <div className="hidden items-center gap-2 text-[11px] text-ivory/60 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-champagne" /> {badge}
            </div>
          </m.div>
        </m.div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pb-5 sm:px-6 lg:px-8">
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
                  "h-1 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
                  slideIndex === index ? "w-12 bg-champagne" : "w-5 bg-ivory/30 hover:bg-ivory/60"
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[10px] font-medium tracking-[0.2em] text-ivory/55 sm:inline">
              {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? (locale === "es" ? "Reproducir carrusel" : "Play carousel") : (locale === "es" ? "Pausar carrusel" : "Pause carousel")}
              aria-pressed={paused}
              className="grid h-11 w-11 place-items-center rounded-full border border-ivory/25 bg-ivory/10 text-ivory backdrop-blur transition hover:border-ivory/60 hover:bg-ivory/20"
            >
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={previous}
              aria-label={locale === "es" ? "Slide anterior" : "Previous slide"}
              className="grid h-11 w-11 place-items-center rounded-full border border-ivory/25 bg-ivory/10 text-ivory backdrop-blur transition hover:border-ivory/60 hover:bg-ivory/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={locale === "es" ? "Slide siguiente" : "Next slide"}
              className="grid h-11 w-11 place-items-center rounded-full border border-ivory/25 bg-ivory/10 text-ivory backdrop-blur transition hover:border-ivory/60 hover:bg-ivory/20"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>


      <p className="sr-only" aria-live="polite">
        {`${index + 1} / ${slides.length}: ${slides[index].alt}`}
      </p>
    </section>
  );
}
