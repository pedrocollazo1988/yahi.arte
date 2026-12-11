"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Pone la foto real en los <img data-defer-src> cuando se acercan a la pantalla.
export function DeferredImages() {
  const pathname = usePathname();

  useEffect(() => {
    const load = (img: HTMLImageElement) => {
      const srcset = img.dataset.deferSrcset;
      const src = img.dataset.deferSrc;
      if (srcset) img.srcset = srcset;
      if (src) img.src = src;
      img.removeAttribute("data-defer-src");
      img.removeAttribute("data-defer-srcset");
    };
    const pending = () => Array.from(document.querySelectorAll<HTMLImageElement>("img[data-defer-src]"));
    if (!("IntersectionObserver" in window)) { pending().forEach(load); return; }
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        load(entry.target as HTMLImageElement);
      }
    }, { rootMargin: "600px 0px" });
    const watch = () => pending().forEach((img) => io.observe(img));
    watch();
    // Las secciones que llegan después (carruseles, contenido diferido) también se vigilan,
    // agrupando los cambios en un solo repaso por fotograma.
    let frame = 0;
    const mo = new MutationObserver(() => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; watch(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); if (frame) window.cancelAnimationFrame(frame); };
  }, [pathname]);

  return null;
}
