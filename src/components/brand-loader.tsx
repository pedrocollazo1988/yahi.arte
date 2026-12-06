"use client";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";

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
    }, reduce ? 250 : 700);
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
            <m.span
              aria-hidden
              className="absolute -inset-10 rounded-full bg-orchid/10 blur-2xl"
              animate={reduce ? undefined : { scale: [0.8, 1.1, 0.95], opacity: [0.4, 0.75, 0.45] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <m.div
              initial={reduce ? false : { opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <Logo size="lg" className="h-24" />
            </m.div>
            <m.span
              aria-hidden
              className="mt-6 h-px w-24 origin-left bg-champagne"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduce ? 0.1 : 0.9, ease: "easeInOut" }}
            />
            <span className="mt-3 font-script text-lg text-orchid dark:text-champagne">Detalles con alma</span>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
