import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader, Badge, EmptyState } from "@/components/admin/ui";
import { ListSearch } from "@/components/admin/list-tools";

export default async function GeographyPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("settings.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const provinces = await prisma.province.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { municipalities: { some: { name: { contains: q, mode: "insensitive" } } } }] } : undefined,
    include: { municipalities: { orderBy: { name: "asc" }, include: { _count: { select: { zones: true } } } }, _count: { select: { municipalities: true, zones: true } } },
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

      <ListSearch action="/admin/configuracion/geografia" q={q} placeholder={locale === "es" ? "Provincia o municipio…" : "Province or municipality…"} />

      {provinces.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : (
        <div className="space-y-3">
          {provinces.map((province) => (
            <details key={province.id} className="group rounded-2xl border border-ink/8 bg-white dark:border-white/10 dark:bg-[#171717]">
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
                  <div key={municipality.id} className="flex items-center justify-between rounded-xl bg-ivory px-3 py-2 text-sm dark:bg-white/5">
                    <span>{municipality.name}</span>
                    <span className="text-[10px] text-muted dark:text-white/50">{municipality._count.zones} zonas</span>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
