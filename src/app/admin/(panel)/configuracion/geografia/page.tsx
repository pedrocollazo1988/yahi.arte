import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, Badge, EmptyState } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Select } from "@/components/admin/forms";
import { deleteMunicipalityAction, deleteZoneAction, saveMunicipalityAction, saveZoneAction } from "@/app/admin/gestion-actions";
import { ListSearch } from "@/components/admin/list-tools";

export default async function GeographyPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("settings.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const provinces = await prisma.province.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { municipalities: { some: { name: { contains: q, mode: "insensitive" } } } }] } : undefined,
    include: { municipalities: { orderBy: { name: "asc" }, include: { _count: { select: { zones: true } } } }, zones: { orderBy: { name: "asc" }, include: { municipality: true } }, _count: { select: { municipalities: true, zones: true } } },
    orderBy: { code: "asc" }
  });
  const totalMunicipalities = provinces.reduce((sum, province) => sum + province._count.municipalities, 0);
  const totalZones = provinces.reduce((sum, province) => sum + province._count.zones, 0);

  return (
    <div>
      <AdminPageHeader
        eyebrow={adminT(locale, "group.settings")}
        title={adminT(locale, "settings.geography")}
        text={locale === "es" ? "16 divisiones territoriales y 168 municipios de Cuba, listos para checkout, eventos y clientes." : "16 Cuban territories and 168 municipalities, ready for checkout, events and customers."}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <AdminCard><p className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">{adminT(locale, "settings.provinces")}</p><p className="mt-1 font-serif text-3xl">{provinces.length}</p></AdminCard>
        <AdminCard><p className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">{adminT(locale, "settings.municipalities")}</p><p className="mt-1 font-serif text-3xl">{totalMunicipalities}</p></AdminCard>
        <AdminCard><p className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">{adminT(locale, "settings.zones")}</p><p className="mt-1 font-serif text-3xl">{totalZones}</p></AdminCard>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        <AdminCard>
          <details>
            <summary className="cursor-pointer font-serif text-xl">{locale === "es" ? "Añadir municipio" : "Add municipality"}</summary>
            <form action={saveMunicipalityAction} className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={locale === "es" ? "Provincia" : "Province"}><Select name="provinceId" required>{provinces.map((province) => <option key={province.id} value={province.id}>{province.name}</option>)}</Select></Field>
              <Field label={locale === "es" ? "Nombre" : "Name"}><Input name="name" required /></Field>
              <div className="sm:col-span-2"><button type="submit" className={buttonClass}>{locale === "es" ? "Crear municipio" : "Create municipality"}</button></div>
            </form>
          </details>
        </AdminCard>
        <AdminCard>
          <details>
            <summary className="cursor-pointer font-serif text-xl">{locale === "es" ? "Añadir zona de envío" : "Add shipping zone"}</summary>
            <form action={saveZoneAction} className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={locale === "es" ? "Provincia" : "Province"}><Select name="provinceId" required>{provinces.map((province) => <option key={province.id} value={province.id}>{province.name}</option>)}</Select></Field>
              <Field label={locale === "es" ? "Municipio" : "Municipality"}><Select name="municipalityId" defaultValue=""><option value="">—</option>{provinces.flatMap((province) => province.municipalities.map((municipality) => <option key={municipality.id} value={municipality.id}>{province.name} · {municipality.name}</option>))}</Select></Field>
              <Field label={locale === "es" ? "Nombre de zona" : "Zone name"}><Input name="name" required /></Field>
              <Field label={locale === "es" ? "Envío (USD)" : "Shipping (USD)"}><Input name="shippingFee" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <Field label={locale === "es" ? "Días estimados" : "Estimated days"}><Input name="estimatedDays" type="number" min="1" defaultValue="2" /></Field>
              <Field label={locale === "es" ? "Pedido mínimo" : "Min order"}><Input name="minOrder" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <div className="sm:col-span-2"><Checkbox name="active" label={locale === "es" ? "Activa" : "Active"} defaultChecked /><button type="submit" className={`${buttonClass} mt-3`}>{locale === "es" ? "Crear zona" : "Create zone"}</button></div>
            </form>
          </details>
        </AdminCard>
      </div>

      <ListSearch action="/admin/configuracion/geografia" q={q} placeholder={locale === "es" ? "Provincia o municipio…" : "Province or municipality…"} />

      {provinces.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : (
        <div className="space-y-3">
          {provinces.map((province) => (
            <details key={province.id} className="group rounded-2xl border border-ink/8 bg-white dark:border-white/10 dark:bg-night-raised">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                <div>
                  <p className="font-serif text-xl">{province.name}</p>
                  <p className="text-[11px] text-muted dark:text-white/55">{province.code} · {province.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{province._count.municipalities} municipios</Badge>
                  <Badge tone="info">{province._count.zones} zonas</Badge>
                </div>
              </summary>
              <div className="grid gap-2 border-t border-ink/8 p-4 dark:border-white/10 sm:grid-cols-2 lg:grid-cols-3">
                {province.municipalities.map((municipality) => (
                  <div key={municipality.id} className="rounded-xl bg-ivory px-3 py-2 text-sm dark:bg-white/5">
                    <div className="flex items-center justify-between gap-2"><span>{municipality.name}</span><span className="text-[10px] text-muted dark:text-white/50">{municipality._count.zones} zonas</span></div>
                    <details className="mt-1">
                      <summary className="cursor-pointer text-[10px] font-semibold text-copper">{locale === "es" ? "Editar" : "Edit"}</summary>
                      <form action={saveMunicipalityAction} className="mt-2 space-y-2">
                        <input type="hidden" name="id" value={municipality.id} />
                        <input type="hidden" name="provinceId" value={province.id} />
                        <Field label={locale === "es" ? "Nombre" : "Name"}><Input name="name" defaultValue={municipality.name} required /></Field>
                        <button type="submit" className={buttonGhostClass}>{locale === "es" ? "Guardar" : "Save"}</button>
                      </form>
                      <form action={deleteMunicipalityAction} className="mt-1"><input type="hidden" name="id" value={municipality.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Eliminar" : "Delete"}</button></form>
                    </details>
                  </div>
                ))}
              </div>
              <div className="border-t border-ink/8 p-4 dark:border-white/10">
                <h3 className="font-serif text-lg">{locale === "es" ? "Zonas de envío" : "Shipping zones"}</h3>
                {province.zones.length === 0 ? <p className="mt-2 text-xs text-muted">{locale === "es" ? "Sin zonas." : "No zones."}</p> : (
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {province.zones.map((zone) => (
                      <div key={zone.id} className="rounded-xl border border-ink/8 p-3 text-xs dark:border-white/10">
                        <div className="flex items-center justify-between gap-2"><span className="font-semibold">{zone.name}</span><span className="text-muted">{formatPrice(Number(zone.shippingFeeUsd))} · {zone.estimatedDays}d</span></div>
                        <p className="mt-1 text-[10px] text-muted">{zone.municipality?.name ?? "—"} · {zone.active ? (locale === "es" ? "Activa" : "Active") : (locale === "es" ? "Inactiva" : "Inactive")}</p>
                        <details className="mt-1">
                          <summary className="cursor-pointer text-[10px] font-semibold text-copper">{locale === "es" ? "Editar" : "Edit"}</summary>
                          <form action={saveZoneAction} className="mt-2 space-y-2">
                            <input type="hidden" name="id" value={zone.id} />
                            <input type="hidden" name="provinceId" value={province.id} />
                            <Field label={locale === "es" ? "Nombre" : "Name"}><Input name="name" defaultValue={zone.name} required /></Field>
                            <Field label={locale === "es" ? "Municipio" : "Municipality"}><Select name="municipalityId" defaultValue={zone.municipalityId ?? ""}><option value="">—</option>{province.municipalities.map((municipality) => <option key={municipality.id} value={municipality.id}>{municipality.name}</option>)}</Select></Field>
                            <Field label={locale === "es" ? "Envío (USD)" : "Shipping (USD)"}><Input name="shippingFee" type="number" min="0" step="0.01" defaultValue={Number(zone.shippingFeeUsd)} /></Field>
                            <Field label={locale === "es" ? "Días" : "Days"}><Input name="estimatedDays" type="number" min="1" defaultValue={zone.estimatedDays} /></Field>
                            <Field label={locale === "es" ? "Pedido mínimo" : "Min order"}><Input name="minOrder" type="number" min="0" step="0.01" defaultValue={Number(zone.minOrderUsd)} /></Field>
                            <Checkbox name="active" label={locale === "es" ? "Activa" : "Active"} defaultChecked={zone.active} />
                            <button type="submit" className={buttonGhostClass}>{locale === "es" ? "Guardar" : "Save"}</button>
                          </form>
                          <form action={deleteZoneAction} className="mt-1"><input type="hidden" name="id" value={zone.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Eliminar" : "Delete"}</button></form>
                        </details>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
