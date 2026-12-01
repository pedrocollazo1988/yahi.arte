"use client";

import { useEffect, useRef, useState } from "react";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

const WARN_MS = 13 * 60 * 1000;
const LOGOUT_MS = 15 * 60 * 1000;
const TOUCH_MS = 60 * 1000;

export function SessionGuard({ locale }: { locale: Locale }) {
  const lastActivity = useRef(Date.now());
  const lastTouch = useRef(0);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const touch = () => {
      const now = Date.now();
      if (now - lastTouch.current < TOUCH_MS) return;
      lastTouch.current = now;
      fetch("/api/admin/session/touch", { method: "POST", credentials: "same-origin" }).catch(() => undefined);
    };

    const onActivity = () => {
      lastActivity.current = Date.now();
      setRemaining(null);
      touch();
    };

    const events: Array<keyof WindowEventMap> = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((event) => window.addEventListener(event, onActivity, { passive: true }));

    const timer = window.setInterval(() => {
      const idle = Date.now() - lastActivity.current;
      if (idle >= LOGOUT_MS) {
        window.location.assign("/admin/login?reason=idle");
        return;
      }
      if (idle >= WARN_MS) {
        setRemaining(Math.max(0, Math.ceil((LOGOUT_MS - idle) / 1000)));
      }
    }, 1000);

    return () => {
      events.forEach((event) => window.removeEventListener(event, onActivity));
      window.clearInterval(timer);
    };
  }, []);

  if (remaining === null) return null;

  const stay = () => {
    lastActivity.current = Date.now();
    lastTouch.current = Date.now();
    setRemaining(null);
    fetch("/api/admin/session/touch", { method: "POST", credentials: "same-origin" }).catch(() => undefined);
  };

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="idle-title">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-6 shadow-2xl dark:bg-[#171717]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-candy">Yahi@rte · 2FA</p>
        <h2 id="idle-title" className="mt-2 font-serif text-2xl text-ink dark:text-white">{adminT(locale, "auth.idleTitle")}</h2>
        <p className="mt-2 text-sm text-muted dark:text-white/60">{adminT(locale, "auth.idleText")}</p>
        <p className="mt-4 font-serif text-4xl text-candy">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</p>
        <button type="button" onClick={stay} className="mt-5 w-full rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-5 py-3 text-sm font-semibold text-white">
          {adminT(locale, "auth.continue")}
        </button>
      </div>
    </div>
  );
}
