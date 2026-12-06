import { Activity, BarChart3, Globe2, Link2, Plus, Search, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select } from "@/components/admin/forms";
import { deleteRedirectAction, runSeoAuditAction, saveAnalyticsAction, saveRedirectAction } from "@/app/admin/fase2-actions";

export default async function SeoPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("seo.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;

  const [redirects, audits, analytics, pixels, feeds] = await Promise.all([
    prisma.redirect.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.seoAudit.findMany({ orderBy: { checkedAt: "desc" }, take: 8 }),
    prisma.analyticsConfig.findMany({ orderBy: { provider: "asc" } }),
    prisma.pixel.findMany({ orderBy: { provider: "asc" } }),
    prisma.catalogFeed.findMany({ orderBy: { provider: "asc" } })
  ]);
  const latest = audits[0];
  const issues = Array.isArray(latest?.issues) ? (latest.issues as Array<{ url?: string; entity?: string; missing?: string[] }>) : [];
  const dateLabel = (value: Date) => new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value);

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Contenido" : "Content"}
        title={es ? "SEO y analítica" : "SEO & analytics"}
        text={es ? "Gestiona redirecciones, revisa metadatos y configura las herramientas de medición." : "Manage redirects, review metadata and configure measurement tools."}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "SEO actualizado." : "SEO updated."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo guardar. Revisa los datos." : "Could not save. Check the data."}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={es ? "Redirecciones" : "Redirects"} value={String(redirects.length)} icon={<Link2 className="h-4 w-4" />} />
        <StatCard label={es ? "Puntuación SEO" : "SEO score"} value={latest ? `${latest.score}/100` : "—"} icon={<Search className="h-4 w-4" />} tone={latest && latest.score >= 80 ? "success" : "warning"} />
        <StatCard label={es ? "Páginas con avisos" : "Pages with issues"} value={String(issues.length)} icon={<Activity className="h-4 w-4" />} tone="warning" />
        <StatCard label={es ? "Analítica activa" : "Active analytics"} value={String(analytics.filter((item) => item.enabled).length)} icon={<BarChart3 className="h-4 w-4" />} tone="copper-deep" />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Redirecciones" : "Redirects"}</h2><Link2 className="h-5 w-5 text-copper" /></div>
            <form action={saveRedirectAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label={es ? "Desde" : "From"} className="lg:col-span-2"><Input name="fromPath" required placeholder="/pagina-antigua" /></Field>
              <Field label={es ? "Hacia" : "To"} className="lg:col-span-2"><Input name="toPath" required placeholder="/pagina-nueva" /></Field>
              <Field label={es ? "Código" : "Code"}><Select name="statusCode" defaultValue="301"><option value="301">301</option><option value="302">302</option></Select></Field>
              <button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Crear" : "Create"}</button>
            </form>
            {redirects.length === 0 ? <p className="mt-4 text-sm text-muted dark:text-white/55">{es ? "No hay redirecciones." : "No redirects."}</p> : (
              <div className="mt-4 overflow-x-auto">
                <AdminTable>
                  <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55"><tr><th className="px-3 py-2">{es ? "Desde" : "From"}</th><th className="px-3 py-2">{es ? "Hacia" : "To"}</th><th className="px-3 py-2">Code</th><th className="px-3 py-2">{es ? "Visitas" : "Hits"}</th><th className="px-3 py-2" /></tr></thead>
                  <tbody className="divide-y divide-ink/5 dark:divide-white/5">
                    {redirects.map((redirect) => (
                      <tr key={redirect.id}>
                        <td className="px-3 py-2 font-mono text-xs">{redirect.fromPath}</td>
                        <td className="px-3 py-2 font-mono text-xs text-muted dark:text-white/55">{redirect.toPath}</td>
                        <td className="px-3 py-2 text-xs">{redirect.statusCode}</td>
                        <td className="px-3 py-2 text-xs">{redirect.hits}</td>
                        <td className="px-3 py-2">
                          <details>
                            <summary className="cursor-pointer text-[10px] font-semibold text-copper">{es ? "Editar" : "Edit"}</summary>
                            <form action={saveRedirectAction} className="mt-2 flex flex-wrap items-end gap-2">
                              <input type="hidden" name="id" value={redirect.id} />
                              <Field label={es ? "Desde" : "From"}><Input name="fromPath" defaultValue={redirect.fromPath} className="w-40" required /></Field>
                              <Field label={es ? "Hacia" : "To"}><Input name="toPath" defaultValue={redirect.toPath} className="w-40" required /></Field>
                              <Field label="Code"><Select name="statusCode" defaultValue={String(redirect.statusCode)} className="w-20"><option value="301">301</option><option value="302">302</option></Select></Field>
                              <button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button>
                            </form>
                            <form action={deleteRedirectAction} className="mt-1"><input type="hidden" name="id" value={redirect.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Eliminar redirección" : "Delete redirect"}</button></form>
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </AdminTable>
              </div>
            )}
          </AdminCard>

          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Auditoría de metadatos" : "Metadata audit"}</h2><form action={runSeoAuditAction}><button type="submit" className={buttonGhostClass}><Search className="h-3.5 w-3.5" /> {es ? "Ejecutar auditoría" : "Run audit"}</button></form></div>
            {latest ? (
              <div>
                <div className="flex items-center gap-3"><span className="font-serif text-4xl text-copper">{latest.score}</span><div><p className="text-sm font-semibold">{latest.score >= 80 ? (es ? "Buen estado" : "Good") : (es ? "Necesita mejoras" : "Needs work")}</p><p className="text-[11px] text-muted dark:text-white/50">{dateLabel(latest.checkedAt)} · {issues.length} {es ? "avisos" : "issues"}</p></div></div>
                <div className="mt-4 max-h-64 space-y-1 overflow-y-auto text-xs">
                  {issues.length === 0 ? <p className="text-muted">{es ? "Sin avisos." : "No issues."}</p> : issues.map((issue, index) => <div key={`${issue.url}-${index}`} className="flex justify-between gap-2 rounded-lg bg-ivory px-2 py-1.5 dark:bg-white/5"><span className="font-mono">{issue.url}</span><span className="text-muted">{issue.missing?.join(", ")}</span></div>)}
                </div>
              </div>
            ) : <EmptyState title={es ? "Sin auditorías" : "No audits"} text={es ? "Ejecuta la primera auditoría para revisar títulos y descripciones." : "Run the first audit to review titles and descriptions."} />}
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Analítica" : "Analytics"}</h2><Globe2 className="h-5 w-5 text-copper" /></div>
            <form action={saveAnalyticsAction} className="space-y-3">
              <Field label={es ? "Proveedor" : "Provider"}><Select name="provider" defaultValue={analytics[0]?.provider ?? "google"}><option value="google">Google Analytics</option><option value="meta">Meta Pixel</option><option value="tiktok">TikTok</option><option value="plausible">Plausible</option></Select></Field>
              <Field label="Tracking ID"><Input name="trackingId" defaultValue={analytics[0]?.trackingId ?? ""} placeholder="G-XXXXXXX" /></Field>
              <div className="space-y-2"><Checkbox name="enabled" label={es ? "Activa" : "Enabled"} defaultChecked={analytics[0]?.enabled ?? false} /><Checkbox name="consentRequired" label={es ? "Requiere consentimiento" : "Consent required"} defaultChecked={analytics[0]?.consentRequired ?? true} /></div>
              <button type="submit" className={buttonClass}>{es ? "Guardar analítica" : "Save analytics"}</button>
            </form>
            <div className="mt-4 divide-y divide-ink/5 text-xs dark:divide-white/5">
              {analytics.map((item) => <div key={item.id} className="flex justify-between py-2"><span>{item.provider} · {item.trackingId ?? "—"}</span><span className={item.enabled ? "text-emerald-600" : "text-muted"}>{item.enabled ? (es ? "Activa" : "On") : (es ? "Inactiva" : "Off")}</span></div>)}
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">Pixels</h2>
            {pixels.length === 0 ? <p className="mt-3 text-xs text-muted">{es ? "Sin pixels configurados." : "No pixels configured."}</p> : <div className="mt-3 divide-y divide-ink/5 text-xs dark:divide-white/5">{pixels.map((pixel) => <div key={pixel.id} className="flex justify-between py-2"><span>{pixel.provider}</span><span className="font-mono text-muted">{pixel.pixelId}</span></div>)}</div>}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Feeds de catálogo" : "Catalog feeds"}</h2>
            {feeds.length === 0 ? <p className="mt-3 text-xs text-muted">{es ? "Sin feeds." : "No feeds."}</p> : <div className="mt-3 divide-y divide-ink/5 text-xs dark:divide-white/5">{feeds.map((feed) => <div key={feed.id} className="flex justify-between py-2"><span>{feed.provider}</span><StatusBadge status={feed.status} locale={locale} /></div>)}</div>}
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
