"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { LocalLink } from "@/components/locale";
import { cn } from "@/lib/utils";

export function FooterColumn({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-ivory/10 lg:border-0">
      <h3 className="m-0">
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex min-h-11 w-full items-center justify-between py-4 text-left lg:pointer-events-none lg:py-0">
          <span className="eyebrow-plain text-champagne/90">{title}</span>
          <ChevronDown className={cn("h-4 w-4 text-champagne transition lg:hidden", open && "rotate-180")} strokeWidth={1.5} aria-hidden />
        </button>
      </h3>
      <ul className={cn("space-y-2.5 pb-4 text-sm text-ivory/65 lg:mt-5 lg:block lg:pb-0", open ? "block" : "hidden")}>
        {items.map((item) => (
          <li key={item.href}>
            <LocalLink href={item.href} className="inline-block py-0.5 transition hover:text-ivory">{item.label}</LocalLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
