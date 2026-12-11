"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarCheck, ChevronLeft, ChevronRight, Gift, HandHeart, Pause, Play } from "lucide-react";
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

// Portada a sangre completa. La foto ocupa todo el ancho y un velo lila
// sostiene el texto. Al entrar, la escena se monta una sola vez (ver .hero-*
// en globals.css): la foto se asienta, el velo barre de izquierda a derecha,
// el titular sube por una máscara y la palabra manuscrita se escribe.
export function HeroSlideshow({
  locale, eyebrow, title, text, primaryLabel, primaryHref, secondaryLabel, secondaryHref, badge, stats, slides
}: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Las demás fotos del carrusel se piden cuando la página ya terminó de cargar,
  // para que la primera (la que se ve al entrar) no compita por la conexión.
  const [restReady, setRestReady] = useState(false);
  const touchStart = useRef<number | null>(null);
  const es = locale === "es";

  const goTo = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [slides.length]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (restReady) return;
    const ready = () => window.setTimeout(() => setRestReady(true), 1500);
    if (document.readyState === "complete") { const t = ready(); return () => window.clearTimeout(t); }
    let t = 0;
    const onLoad = () => { t = ready(); };
    window.addEventListener("load", onLoad, { once: true });
    return () => { window.removeEventListener("load", onLoad); window.clearTimeout(t); };
  }, [restReady]);

  useEffect(() => {
    if (index !== 0) setRestReady(true);
  }, [index]);

  useEffect(() => {
    if (paused || slides.length < 2 || !restReady) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slides.length), 6000);
    return () => window.clearTimeout(timer);
  }, [index, paused, slides.length, restReady]);

  if (slides.length === 0) return null;

  const words = title.trim().split(/\s+/);
  const accent = words.length > 1 ? words.pop() ?? "" : "";
  const leadWords = words;

  const perks = [
    { icon: HandHeart, label: badge || (es ? "Hecho a mano" : "Handmade") },
    { icon: Gift, label: es ? "Listo para regalar" : "Gift-ready" },
    { icon: CalendarCheck, label: es ? "Entrega programada" : "Scheduled delivery" }
  ];

  const control = "grid h-11 w-11 place-items-center rounded-full border border-plum/15 bg-paper/80 text-plum backdrop-blur transition hover:bg-paper dark:border-ivory/20 dark:bg-night/70 dark:text-ivory dark:hover:bg-night";

  return (
    <section
      className="hero-stage relative isolate flex min-h-[clamp(600px,calc(100svh-10rem),780px)] overflow-hidden bg-champagne-soft text-ink dark:bg-night dark:text-ivory"
      aria-roledescription={es ? "carrusel" : "carousel"}
      aria-label={title}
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
      <div className="hero-photo absolute inset-x-0 top-0 -z-20 h-[58%] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[64%]">
        {slides.map((slide, slideIndex) => (
          <div
            key={`${slide.src}-${slideIndex}`}
            className={cn("absolute inset-0 transition-opacity duration-1000 ease-out", slideIndex === index ? "opacity-100" : "opacity-0")}
            aria-hidden={slideIndex !== index}
          >
            {(slideIndex === 0 || restReady) && <Image
              src={slide.src}
              alt={slideIndex === index ? slide.alt : ""}
              fill
              priority={slideIndex === 0}
              fetchPriority={slideIndex === 0 ? "high" : "low"}
              loading={slideIndex === 0 ? "eager" : "lazy"}
              quality={60}
              sizes="(min-width: 1024px) 64vw, (min-width: 640px) 72vw, 100vw"
              className="hero-gift object-cover"
              style={{ objectPosition: slide.position ?? "center" }}
            />}
          </div>
        ))}
      </div>

      <div className="hero-veil pointer-events-none absolute inset-0 -z-10" aria-hidden />

      {/* Destellos sobre la caja: aparecen tras la entrada y titilan suave. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[58%] lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[60%]" aria-hidden>
        {[
          { top: "14%", left: "22%", size: 22, d: "2.1s" },
          { top: "30%", left: "78%", size: 16, d: "2.5s" },
          { top: "64%", left: "12%", size: 14, d: "2.8s" },
          { top: "72%", left: "70%", size: 24, d: "2.3s" },
          { top: "8%", left: "58%", size: 12, d: "3s" }
        ].map((spark, sparkIndex) => (
          <svg key={sparkIndex} className="hero-spark absolute text-white" style={{ top: spark.top, left: spark.left, width: spark.size, height: spark.size, ["--d" as string]: spark.d }} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c.8 6.4 4.8 10.6 12 12-7.2 1.4-11.2 5.6-12 12-.8-6.4-4.8-10.6-12-12 7.2-1.4 11.2-5.6 12-12Z" />
          </svg>
        ))}
      </div>

      <div className="mx-auto flex w-full max-w-[84rem] items-end px-4 pb-24 pt-[min(52vh,22rem)] sm:px-6 sm:pb-24 lg:items-center lg:px-8 lg:pb-20 lg:pt-12">
        <div className="max-w-[36rem]">
          <span className="hero-fade eyebrow text-gold dark:text-champagne" style={{ ["--d" as string]: ".35s" }}>{eyebrow}</span>

          <h1 className="mt-4 font-serif text-[clamp(2.6rem,6.4vw,4.8rem)] font-medium leading-[1.02] tracking-[-0.02em] text-ink dark:text-ivory">
            <span className="sr-only">{title}</span>
            <span aria-hidden className="block">
              {leadWords.map((word, wordIndex) => (
                <span key={`${word}-${wordIndex}`} className="hero-mask">
                  <span className="hero-rise" style={{ ["--d" as string]: `${0.5 + wordIndex * 0.09}s` }}>{word}</span>
                </span>
              ))}
            </span>
            {accent ? (
              <span aria-hidden className="relative mt-1 inline-block pr-6">
                <span className="hero-write block font-script text-[1.3em] font-normal leading-[1.1] text-plum dark:text-champagne">{accent}</span>
                <svg className="hero-swash absolute -bottom-2 left-1 h-5 w-[92%] text-gold/70 dark:text-champagne/70" viewBox="0 0 300 24" preserveAspectRatio="none" fill="none">
                  <path d="M3 17c46-9 104-13 162-9 39 3 76 7 132-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" pathLength={1} />
                </svg>
              </span>
            ) : null}
          </h1>

          <p className="hero-fade mt-6 max-w-md text-base leading-relaxed text-ink/75 sm:text-[17px] dark:text-ivory/75" style={{ ["--d" as string]: "1.25s" }}>{text}</p>

          <div className="hero-fade mt-7 flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "1.4s" }}>
            <ButtonLink href={primaryHref} className="w-full px-7 sm:w-auto">
              {primaryLabel} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href={secondaryHref} variant="outline" className="w-full bg-paper/70 px-7 backdrop-blur sm:w-auto dark:bg-night/50">
              {secondaryLabel}
            </ButtonLink>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {perks.map(({ icon: Icon, label }, perkIndex) => (
              <li key={label} className="hero-fade flex items-center gap-2.5" style={{ ["--d" as string]: `${1.6 + perkIndex * 0.12}s` }}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-plum shadow-card dark:bg-night-raised dark:text-champagne">
                  <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden />
                </span>
                <span className="text-sm font-medium text-ink/85 dark:text-ivory/85">{label}</span>
              </li>
            ))}
          </ul>

          {stats.length > 0 && (
            <div className="hero-fade mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2" style={{ ["--d" as string]: "1.9s" }}>
              {stats.map((stat) => (
                <span key={`${stat.value}-${stat.label}`} className="inline-flex items-baseline gap-1.5">
                  <span className="font-serif text-xl leading-none">{stat.value}</span>
                  <span className="text-xs text-ink/70 dark:text-ivory/60">{stat.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="hero-fade absolute inset-x-4 bottom-5 flex items-center justify-between gap-3 sm:inset-x-6 lg:bottom-8 lg:left-auto lg:right-28 lg:justify-end lg:gap-5" style={{ ["--d" as string]: "2s" }}>
          <div className="flex items-center gap-1.5" role="tablist" aria-label={title}>
            {slides.map((slide, slideIndex) => (
              <button
                key={`dot-${slide.src}-${slideIndex}`}
                type="button"
                role="tab"
                aria-selected={slideIndex === index}
                aria-label={`${slideIndex + 1}. ${slide.alt}`}
                onClick={() => goTo(slideIndex)}
                className="grid h-8 place-items-center px-0.5"
              >
                <span className={cn("block h-1 rounded-full transition-all duration-300", slideIndex === index ? "w-8 bg-plum dark:bg-champagne" : "w-3 bg-plum/30 hover:bg-plum/60 dark:bg-ivory/40")} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? (es ? "Reproducir carrusel" : "Play carousel") : (es ? "Pausar carrusel" : "Pause carousel")}
              aria-pressed={paused}
              className={control}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button type="button" onClick={previous} aria-label={es ? "Foto anterior" : "Previous photo"} className={control}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={next} aria-label={es ? "Foto siguiente" : "Next photo"} className={control}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {`${index + 1} / ${slides.length}: ${slides[index].alt}`}
      </p>
    </section>
  );
}
