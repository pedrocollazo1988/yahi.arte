"use client";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { LogoAnimado } from "@/components/LogoAnimado";

const KEY = "yahi-brand-loaded";

export function BrandLoader() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (window.sessionStorage.getItem(KEY)) return;
    setShow(true);
    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem(KEY, "1");
      setShow(false);
    }, reduce ? 250 : 1150);
    return () => window.clearTimeout(timer);
  }, [reduce]);

  return (
    <AnimatePresence>
      {show && (
        <m.div
          role="status"
          aria-label="Cargando Yahi@rte"
          className="fixed inset-0 z-[100] grid place-items-center bg-ivory dark:bg-night"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <div className="relative flex flex-col items-center">
            <m.div
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <LogoAnimado size={132} speed={2.1} drawColor="var(--color-primary)" ink="var(--color-primary)" title="Yahi@rte Decoración & Eventos" />
            </m.div>
            <m.span
              aria-hidden
              className="mt-6 h-px w-24 origin-left bg-mauve/40"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduce ? 0.1 : 0.9, ease: "easeInOut" }}
            />
            <span className="mt-3 font-script text-lg text-primary dark:text-champagne">Detalles con alma</span>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
