"use client";

import { m, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LogoAnimado } from "@/components/LogoAnimado";
import { ButtonLink } from "@/components/ui";
import styles from "./hero-left-animated.module.css";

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
  stats: HeroStat[];
};

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroLeftAnimated({
  locale,
  eyebrow,
  title,
  text,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  stats
}: Props) {
  const reduceMotion = useReducedMotion() ?? false;
  const words = title.trim().split(/\s+/);
  const accent = words.length > 1 ? words.pop() ?? "" : "";
  const lead = words.join(" ");

  const container = {
    hidden: {},
    show: {
      transition: {
        delayChildren: 0.4,
        staggerChildren: 0.15
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease }
    }
  };

  return (
    <m.div
      className="relative z-10 lg:col-span-5"
      data-hero-left
      initial={reduceMotion ? false : "hidden"}
      animate="show"
      variants={container}
    >
      <div className={styles.emblem} aria-hidden="true">
        <LogoAnimado
          size="var(--emblem-size)"
          speed={1.2}
          drawColor="var(--color-mauve)"
          ink="var(--color-primary)"
        />
      </div>

      <div className={styles.content}>
        <m.span data-hero-reveal variants={item} className="eyebrow text-mauve-deep dark:text-champagne">
          {eyebrow}
        </m.span>

        <m.h1
          data-hero-reveal
          variants={item}
          aria-label={title}
          className="mt-5 text-pretty font-serif text-[clamp(2.5rem,7.4vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.022em] text-ink dark:text-ivory"
        >
          {lead}
          {accent ? (
            <>{" "}
              <span className="font-script font-normal leading-[0.9] text-primary dark:text-champagne">
                {accent}
              </span>
            </>
          ) : null}
        </m.h1>

        <m.p
          data-hero-reveal
          variants={item}
          className="mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base dark:text-ivory/65"
        >
          {text}
        </m.p>

        <m.div data-hero-reveal variants={item} className="mt-7 flex flex-col gap-3 sm:flex-row">
          <m.div className="flex flex-1 sm:flex-none">
            <ButtonLink href={primaryHref} className="w-full px-6 sm:w-auto">
              {primaryLabel} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </m.div>
          <m.div className="flex flex-1 sm:flex-none">
            <ButtonLink href={secondaryHref} variant="outline" className="w-full px-6 sm:w-auto">
              {secondaryLabel}
            </ButtonLink>
          </m.div>
        </m.div>

        {stats.length > 0 && (
          <m.div
            data-hero-reveal
            variants={item}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 dark:border-ivory/10"
          >
            {stats.map((stat) => (
              <span key={`${stat.value}-${stat.label}`} className="inline-flex items-baseline gap-1.5">
                <span className="font-serif text-xl leading-none text-ink dark:text-ivory">{stat.value}</span>
                <span className="max-w-[7rem] text-[10px] uppercase leading-tight tracking-[0.12em] text-muted dark:text-ivory/50">{stat.label}</span>
              </span>
            ))}
          </m.div>
        )}
      </div>

      <noscript>
        <style>{`[data-hero-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <span className="sr-only">
        {locale === "es" ? "Emblema decorativo de Yahi@rte" : "Yahi@rte decorative emblem"}
      </span>
    </m.div>
  );
}
