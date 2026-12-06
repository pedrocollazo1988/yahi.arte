"use client";

import { MessageCircle } from "lucide-react";
import { site } from "@/lib/site";
import { whatsappLink } from "@/lib/utils";
import { ui, tr, type Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

export function WhatsAppFloat({ locale }: { locale: Locale }) {
  return (
    <a
      href={whatsappLink(locale === "es" ? "Hola Yahi@rte, quiero información sobre un regalo." : "Hi Yahi@rte, I'd like information about a gift.")}
      target="_blank" rel="noopener noreferrer"
      aria-label={tr(ui.common.whatsapp, locale)}
      onClick={() => track("whatsapp_click", { placement: "floating" })}
      className="group fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 hidden h-14 w-14 place-items-center rounded-full bg-forest p-3.5 text-ivory shadow-card transition duration-200 hover:bg-forest-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne md:grid"
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-btn bg-ink px-3 py-2 text-xs font-medium text-ivory opacity-0 transition group-hover:opacity-100 lg:block">
        {tr(ui.common.whatsapp, locale)}
      </span>
    </a>
  );
}
