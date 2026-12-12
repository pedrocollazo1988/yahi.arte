"use client";

import { CalendarPlus, Heart, MapPin, Package, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { Artwork } from "@/components/artwork";
import { AddToCart } from "@/components/add-to-cart";
import { CartThumb } from "@/components/cart-thumb";
import { OrderReviewForm } from "@/components/order-review-form";
import { OrderTicketActions } from "@/components/order-ticket-actions";
import { site } from "@/lib/site";
import { AccountSecurity } from "@/components/account-security";
import { AddressesPanel, ProfilePanel } from "@/components/account-profile";
import { statusLabel } from "@/lib/status-labels";
import { LocalLink } from "@/components/locale";
import type { IconName, Tone } from "@/data";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";

type WishProduct = { slug: string; name: string; price: number; icon: IconName; tone: Tone; imageUrl?: string };
type AccountOrder = { id: string; code: string; date: string; status: string; paymentStatus: string; total: number; items: { name: string; qty: number; image?: string | null }[]; ticketPath?: string | null; review?: "open" | "done" | null; proofs?: { id: string; fileUrl: string; status: string; createdAt: string }[] };
type AccountAddress = { id: string; label: string; address: string; reference: string | null; isDefault: boolean };
type AccountTab = "orders" | "wishlist" | "dates" | "profile" | "addresses" | "security";

export function AccountView({
  products,
  locale,
  profile,
  orders: serverOrders,
  addresses,
  security
}: {
  products: WishProduct[];
  locale: Locale;
  profile: { name: string | null; phone: string | null; email: string };
  orders: AccountOrder[];
  addresses: AccountAddress[];
  security: { hasPassword: boolean; email: string };
}) {
  const { wishlist, specialDates, addSpecialDate, removeSpecialDate, mounted } = useStore();
  const [tab, setTab] = useState<AccountTab>("orders");
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");
  const wanted = products.filter((p) => wishlist.includes(p.slug));
  const tabs = [
    { key: "orders" as const, label: tr(ui.account.orders, locale), icon: Package },
    { key: "wishlist" as const, label: tr(ui.account.wishlist, locale), icon: Heart },
    { key: "dates" as const, label: tr(ui.account.specialDates, locale), icon: CalendarPlus },
    { key: "profile" as const, label: locale === "es" ? "Mis datos" : "My details", icon: UserRound },
    { key: "addresses" as const, label: locale === "es" ? "Direcciones" : "Addresses", icon: MapPin },
    { key: "security" as const, label: tr(ui.account.security, locale), icon: ShieldCheck }
  ];
  // Solo los pedidos que existen en la base: la copia que guardaba el navegador dejaba pedidos
  // "fantasma" (por ejemplo, tras limpiar los registros) que ya no estaban en la tienda.
  const orders: AccountOrder[] = serverOrders;

  if (!mounted) return <p className="py-16 text-center text-sm text-muted dark:text-ivory/60">{tr(ui.common.loading, locale)}</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <nav
        role="tablist"
        aria-label={locale === "es" ? "Secciones de tu cuenta" : "Account sections"}
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-col"
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-btn px-3 py-2.5 text-xs transition sm:text-sm lg:justify-start",
              tab === t.key ? "bg-copper/10 font-medium text-mauve-deep dark:text-champagne" : "text-ink/70 hover:bg-ink/5 dark:text-ivory/60 dark:hover:bg-paper/5"
            )}
          >
            <t.icon className="h-4 w-4 shrink-0" />
            {t.label}
          </button>
        ))}
      </nav>

      <div>
        {tab === "security" && (
          <AccountSecurity locale={locale} hasPassword={security.hasPassword} email={security.email} />
        )}

        {tab === "profile" && <ProfilePanel locale={locale} name={profile.name} phone={profile.phone} email={profile.email} />}

        {tab === "addresses" && <AddressesPanel locale={locale} addresses={addresses} />}

        {tab === "orders" && (
          orders.length === 0 ? <p className="rounded-card border border-line p-8 text-center text-sm text-muted dark:border-ivory/10 dark:text-ivory/50">{tr(ui.account.noOrders, locale)}</p> : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="rounded-card border border-line bg-paper p-4 dark:border-ivory/10 dark:bg-night-raised">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-serif text-lg text-ink dark:text-ivory">{o.code}</p>
                    <span className="rounded-full bg-copper/10 px-3 py-1 text-xs font-semibold text-mauve-deep dark:text-champagne">{statusLabel(o.status, locale)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted dark:text-ivory/50">{new Date(o.date).toLocaleDateString(locale === "es" ? "es-ES" : "en-GB")} · {o.items.length} {tr(ui.common.items, locale)} · {formatPrice(o.total)}</p>
                  <ul className="mt-3 space-y-2 text-xs text-ink/75 dark:text-ivory/65">{o.items.map((i) => (
                    <li key={i.name} className="flex items-center gap-3">
                      <CartThumb src={i.image ?? null} name={i.name} className="h-11 w-11 text-base" />
                      <span className="min-w-0 flex-1 leading-snug">{i.qty}× {i.name}</span>
                    </li>
                  ))}</ul>
                  {o.review === "open" && <OrderReviewForm orderId={o.id} locale={locale} />}
                  {o.review === "done" && <p className="mt-3 text-xs font-medium text-success">{locale === "es" ? "Gracias por tu valoración. La publicaremos tras revisarla." : "Thanks for your review. We will publish it after checking it."}</p>}
                  {o.ticketPath && (
                    <OrderTicketActions
                      orderId={o.id}
                      code={o.code}
                      total={o.total}
                      ticketPath={o.ticketPath}
                      locale={locale}
                      whatsappPhone={site.whatsapp}
                      proofs={o.proofs}
                    />
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {tab === "wishlist" && (
          wanted.length === 0 ? <p className="rounded-card border border-line p-8 text-center text-sm text-muted dark:border-ivory/10 dark:text-ivory/50">{tr(ui.account.emptyWishlist, locale)}</p> : (
            <div className="space-y-4">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${locale === "es" ? "Mi lista de deseos en Yahi@rte" : "My Yahi@rte wishlist"}:\n${wanted.map((p) => `• ${p.name} (${formatPrice(p.price)}): ${site.url}/${locale}/producto/${p.slug}`).join("\n")}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-primary/40 dark:border-ivory/20 dark:text-ivory"
            >
              {locale === "es" ? "Compartir mi lista por WhatsApp" : "Share my list on WhatsApp"}
            </a>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wanted.map((p) => (
                <div key={p.slug} className="overflow-hidden rounded-card border border-line bg-paper dark:border-ivory/10 dark:bg-night-raised">
                  <LocalLink href={`/producto/${p.slug}`}><Artwork icon={p.icon} tone={p.tone} label={p.name} className="aspect-square w-full" /></LocalLink>
                  <div className="p-3">
                    <p className="font-serif text-base text-ink dark:text-ivory">{p.name}</p>
                    <p className="text-sm font-semibold text-mauve-deep dark:text-champagne">{formatPrice(p.price)}</p>
                    <AddToCart locale={locale} className="mt-2 w-full px-3 py-2 text-xs" item={{ key: `product-w-${p.slug}`, id: p.slug, kind: "product", slug: p.slug, name: p.name, price: p.price, image: p.imageUrl }} />
                  </div>
                </div>
              ))}
            </div>
            </div>
          )
        )}

        {tab === "dates" && (
          <div className="space-y-4">
            <form onSubmit={(e) => { e.preventDefault(); if (label && date) { addSpecialDate({ label, date }); setLabel(""); setDate(""); } }} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4 sm:flex-row dark:border-ivory/10 dark:bg-night-raised">
              <input required value={label} onChange={(e) => setLabel(e.target.value)} placeholder={tr(ui.account.dateLabel, locale)} className="w-full rounded-btn border border-ink/15 bg-transparent px-3 py-2 text-sm dark:border-ivory/10 dark:text-ivory" />
              <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-btn border border-ink/15 bg-transparent px-3 py-2 text-sm dark:border-ivory/10 dark:text-ivory" />
              <button type="submit" className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory">{tr(ui.account.addDate, locale)}</button>
            </form>
            {specialDates.length === 0 ? <p className="text-sm text-muted dark:text-ivory/50">{locale === "es" ? "Añade cumpleaños y aniversarios para recibir recordatorios." : "Add birthdays and anniversaries to get reminders."}</p> : (
              <ul className="space-y-2">
                {specialDates.map((d) => (
                  <li key={d.id} className="flex items-center justify-between rounded-btn border border-line bg-paper px-4 py-3 dark:border-ivory/10 dark:bg-night-raised">
                    <span className="text-sm text-ink dark:text-ivory">{d.label} · <span className="text-muted dark:text-ivory/50">{d.date}</span></span>
                    <button type="button" onClick={() => removeSpecialDate(d.id)} className="text-muted hover:text-red-500" aria-label={tr(ui.common.remove, locale)}><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
