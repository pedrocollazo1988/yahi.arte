import Link from "next/link";
import { CreditCard, Hash, Mail, MapPinned, Palette, Settings, Store, Truck, Wallet } from "lucide-react";
import { saveDepositAction, savePersonalizationAction, togglePaymentMethodAction, togglePickupAction } from "@/app/admin/fase2-actions";
import { getDepositOption, getPersonalizationOptions } from "@/lib/store-options";
import { Notice } from "@/components/admin/forms";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader, Badge } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";
import { SmtpForm } from "@/components/admin/smtp-form";
import { getSmtpSettings } from "@/lib/smtp";
import { NumberingForm } from "@/components/admin/numbering-form";
import { getSeriesStatus } from "@/lib/order-number";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const auth = await requirePermission("settings.view");
  const locale = await getAdminLocale();
  const [settings, rateRow, paymentMethods, provinceCount, municipalityCount, zoneCount, pickups] = await Promise.all([
    prisma.setting.findMany(),
    prisma.exchangeRate.findFirst({ orderBy: { effectiveAt: "desc" } }),
    prisma.paymentMethod.findMany({ orderBy: { position: "asc" } }),
    prisma.province.count(),
    prisma.municipality.count(),
    prisma.zone.count(),
    prisma.pickupLocation.findMany({ orderBy: { name: "asc" } })
  ]);
  const canEditPayments = auth.permissionKeys.has("payments.edit");
  const deposit = await getDepositOption();
  const personalization = await getPersonalizationOptions();
  const canEditSettings = auth.permissionKeys.has("settings.edit");
  const smtp = await getSmtpSettings();
  const series = await getSeriesStatus();
  const canEditNumbering = ["OWNER", "ADMIN"].includes(auth.roleKey) && auth.permissionKeys.has("settings.edit");
  const business = (settings.find((item) => item.key === "business")?.value ?? {}) as { name?: string; email?: string; phone?: string; address?: string };
  const currency = (settings.find((item) => item.key === "currency")?.value ?? {}) as { rate?: number };
  const rate = Number(rateRow?.rate ?? currency.rate ?? 1);

  return (
    <div>
      <AdminPageHeader eyebrow={adminT(locale, "group.settings")} title={adminT(locale, "settings.title")} text={adminT(locale, "settings.subtitle")} />

      {saved === "pagos" && <div className="mb-4"><Notice tone="success">Guardado. La tienda ya muestra solo lo que está activo.</Notice></div>}
      {saved === "personalizacion" && <div className="mb-4"><Notice tone="success">Opciones de personalización guardadas.</Notice></div>}

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <AdminCard>
          <h2 className="flex items-center gap-2 font-serif text-xl"><Settings className="h-4 w-4 text-copper" /> {adminT(locale, "settings.business")}</h2>
          <p className="mt-1 text-xs text-muted dark:text-white/55">{adminT(locale, "settings.currency")} · {adminT(locale, "settings.exchangeRate")}</p>
          <div className="mt-5">
            <SettingsForm locale={locale} business={business} rate={rate} />
          </div>
        </AdminCard>

        <AdminCard className="xl:col-span-1">
          <h2 className="flex items-center gap-2 font-serif text-xl"><Mail className="h-4 w-4 text-copper" /> Envío de correos</h2>
          <p className="mt-1 text-xs text-muted dark:text-white/55">Desde aquí salen los códigos de acceso, los avisos de pedidos y el boletín. Con Gmail: servidor smtp.gmail.com, puerto 587.</p>
          <div className="mt-5">
            <SmtpForm host={smtp?.host ?? "smtp.gmail.com"} port={smtp?.port ?? 587} user={smtp?.user ?? business.email ?? "yahiarte02@gmail.com"} fromName={smtp?.fromName ?? "Yahi@rte"} hasPassword={Boolean(smtp?.passEnc)} />
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="flex items-center gap-2 font-serif text-xl"><Hash className="h-4 w-4 text-copper" /> Numeración de pedidos</h2>
          <p className="mt-1 text-xs text-muted dark:text-white/55">Consecutivo por año, asignado por el servidor al confirmar cada pedido (web y panel).</p>
          <div className="mt-5">
            <NumberingForm prefix={series.numbering.prefix} digits={series.numbering.digits} next={series.next} year={series.year} last={series.last} canEdit={canEditNumbering} />
          </div>
        </AdminCard>

        <div className="space-y-5 xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><Wallet className="h-4 w-4 text-copper" /> {adminT(locale, "settings.currency")}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs uppercase tracking-wide text-muted dark:text-white/50">Moneda base</p><p className="mt-1 font-semibold">USD</p></div>
              <div><p className="text-xs uppercase tracking-wide text-muted dark:text-white/50">Equivale a</p><p className="mt-1 font-semibold">CUP</p></div>
              <div className="col-span-2"><p className="text-xs uppercase tracking-wide text-muted dark:text-white/50">{adminT(locale, "settings.exchangeRate")}</p><p className="mt-1 font-serif text-2xl text-copper">1 USD = {rate.toFixed(2)} CUP</p></div>
            </div>
            <p className="mt-3 text-xs text-muted dark:text-white/50">{rateRow ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(rateRow.effectiveAt) : "—"}</p>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><CreditCard className="h-4 w-4 text-copper" /> {locale === "es" ? "Pagos y entrega en la tienda" : "Store payments and delivery"}</h2>
            <p className="mt-1 text-xs text-muted dark:text-white/55">{locale === "es"
              ? "Lo que desactives deja de verse en el carrito, al pagar, en las políticas (términos, envíos, devoluciones, privacidad), en las preguntas frecuentes y en el pie. No se borra nada: vuelve a activarlo cuando quieras."
              : "Anything you disable disappears from the cart, checkout, policies, FAQ and footer. Nothing is deleted: enable it again whenever you want."}</p>
            <div className="mt-4 space-y-2">
              {paymentMethods.map((method) => (
                <div key={method.id} className="flex items-center justify-between gap-3 rounded-xl border border-ink/8 px-3 py-2 text-sm dark:border-white/10">
                  <span className="min-w-0">{locale === "es" ? method.nameEs : method.nameEn}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Badge tone={method.active ? "success" : "neutral"}>{method.active ? (locale === "es" ? "Activo" : "Active") : (locale === "es" ? "Oculto" : "Hidden")}</Badge>
                    {canEditPayments && (
                      <form action={togglePaymentMethodAction}>
                        <input type="hidden" name="id" value={method.id} />
                        <input type="hidden" name="back" value="configuracion" />
                        <button type="submit" className="text-xs font-semibold text-copper hover:underline">{method.active ? (locale === "es" ? "Desactivar" : "Disable") : (locale === "es" ? "Activar" : "Enable")}</button>
                      </form>
                    )}
                  </span>
                </div>
              ))}
              {pickups.map((point) => (
                <div key={point.id} className="flex items-center justify-between gap-3 rounded-xl border border-ink/8 px-3 py-2 text-sm dark:border-white/10">
                  <span className="flex min-w-0 items-center gap-2"><Store className="h-3.5 w-3.5 shrink-0 text-copper" />{locale === "es" ? "Recogida en el local" : "Store pickup"}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Badge tone={point.active ? "success" : "neutral"}>{point.active ? (locale === "es" ? "Activa" : "Active") : (locale === "es" ? "Oculta" : "Hidden")}</Badge>
                    {canEditPayments && (
                      <form action={togglePickupAction}>
                        <input type="hidden" name="id" value={point.id} />
                        <button type="submit" className="text-xs font-semibold text-copper hover:underline">{point.active ? (locale === "es" ? "Desactivar" : "Disable") : (locale === "es" ? "Activar" : "Enable")}</button>
                      </form>
                    )}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted dark:text-white/50">{locale === "es"
              ? "«Efectivo contra entrega» se usa con envío a domicilio y «Efectivo en el local» con la recogida. En los textos de Contenido puedes escribir {{pagos}} para que salga la lista de métodos activos."
              : "“Cash on delivery” works with home delivery and “Cash at store” with pickup. In Content texts you can write {{pagos}} to show the active methods."}</p>
            <form action={saveDepositAction} className="mt-4 rounded-xl border border-ink/8 p-3 text-sm dark:border-white/10">
              <p className="font-semibold">{locale === "es" ? "Anticipo" : "Advance payment"}</p>
              <p className="mt-1 text-xs text-muted dark:text-white/55">{locale === "es" ? "Obligatorio en todas las compras de la tienda: el cliente paga ese % para confirmar y el resto al recibir. En alquileres y eventos el cliente puede elegirlo." : "Required on every store purchase; optional for rentals and events."}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="enabled" defaultChecked={deposit.enabled} disabled={!canEditPayments} className="h-4 w-4" />{locale === "es" ? "Ofrecer anticipo" : "Offer advance"}</label>
                <label className="flex items-center gap-2 text-xs">%<input type="number" name="percent" min={5} max={90} defaultValue={deposit.percent} disabled={!canEditPayments} className="w-20 rounded-lg border border-ink/10 bg-transparent px-2 py-1 dark:border-white/15" /></label>
                {canEditPayments && <button type="submit" className="text-xs font-semibold text-copper hover:underline">{locale === "es" ? "Guardar" : "Save"}</button>}
              </div>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><Palette className="h-4 w-4 text-copper" /> {locale === "es" ? "Personalización de regalos" : "Gift personalisation"}</h2>
            <p className="mt-1 text-xs text-muted dark:text-white/55">{locale === "es" ? "Opciones que el cliente elige en la ficha de productos, combos y «Arma tu regalo». Una opción por línea. En «Frase» el cliente también puede escribir la suya." : "Options customers pick on products, sets and the gift builder. One per line."}</p>
            <form action={savePersonalizationAction} className="mt-4 grid gap-3 sm:grid-cols-2">
              {([["colors", locale === "es" ? "Colores" : "Colours"], ["phrases", locale === "es" ? "Frases" : "Phrases"], ["designs", locale === "es" ? "Diseños" : "Designs"], ["themes", locale === "es" ? "Temáticas" : "Themes"]] as const).map(([key, label]) => (
                <label key={key} className="text-xs font-semibold">{label}
                  <textarea name={key} rows={6} defaultValue={personalization[key].join("\n")} disabled={!canEditSettings} className="mt-1 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 py-2 text-sm font-normal dark:border-white/10 dark:bg-white/5" />
                </label>
              ))}
              {canEditSettings && <button type="submit" className="justify-self-start rounded-xl bg-copper px-4 py-2 text-xs font-semibold text-white sm:col-span-2">{locale === "es" ? "Guardar opciones" : "Save options"}</button>}
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><MapPinned className="h-4 w-4 text-copper" /> {adminT(locale, "settings.geography")}</h2>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-ivory p-3 dark:bg-white/5"><p className="font-serif text-2xl">{provinceCount}</p><p className="text-xs text-muted dark:text-white/50">{adminT(locale, "settings.provinces")}</p></div>
              <div className="rounded-xl bg-ivory p-3 dark:bg-white/5"><p className="font-serif text-2xl">{municipalityCount}</p><p className="text-xs text-muted dark:text-white/50">{adminT(locale, "settings.municipalities")}</p></div>
              <div className="rounded-xl bg-ivory p-3 dark:bg-white/5"><p className="font-serif text-2xl">{zoneCount}</p><p className="text-xs text-muted dark:text-white/50">{adminT(locale, "settings.zones")}</p></div>
            </div>
            <Link href="/admin/configuracion/geografia" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-copper"><Truck className="h-3.5 w-3.5" /> {adminT(locale, "settings.geography")}</Link>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
