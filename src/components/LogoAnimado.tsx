"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./logo-animado.module.css";

export type LogoAnimadoProps = {
  size?: number | string;
  drawColor?: string;
  ink?: string;
  speed?: number;
  className?: string;
  title?: string;
};

const toCssSize = (size: number | string) => (typeof size === "number" ? `${size}px` : size);

export function LogoAnimado({
  size = 180,
  drawColor = "var(--mauve)",
  ink = "var(--primary)",
  speed = 1,
  className,
  title
}: LogoAnimadoProps) {
  const [ready, setReady] = useState(false);
  const pace = Number.isFinite(speed) && speed > 0 ? speed : 1;

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <svg
      viewBox="0 0 2493 2560"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
      data-ready={ready ? "true" : "false"}
      className={cn(styles.logo, className)}
      style={{
        width: toCssSize(size),
        height: "auto",
        "--logo-draw": drawColor,
        "--logo-ink": ink,
        "--logo-draw-duration": `${2.2 / pace}s`,
        "--logo-fill-delay": `${1.65 / pace}s`,
        "--logo-fill-duration": `${0.55 / pace}s`
      } as React.CSSProperties}
    >
      {title && <title>{title}</title>}
      <use
        href="/yahiarte-logo.svg#yahiarte"
        className={styles.outline}
        onLoad={() => setReady(true)}
      />
      <use
        href="/yahiarte-logo.svg#yahiarte"
        className={styles.fill}
        aria-hidden="true"
      />
    </svg>
  );
}
