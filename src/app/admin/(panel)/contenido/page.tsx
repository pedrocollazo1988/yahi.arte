import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Eye, EyeOff, ExternalLink, ImagePlus, LayoutTemplate, Newspaper, Pencil, Plus, RefreshCw, Star, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, AdminTable, Badge, EmptyState, StatCard } from "@/components/admin/ui";
import { statusLabel } from "@/lib/status-labels";
import { buttonClass, buttonGhostClass, Notice } from "@/components/admin/forms";
import { ListSearch, Pagination } from "@/components/admin/list-tools";
import { contentPages, contentPageLabel, pagePath as contentPath, sectionLabel, type ContentPageKey } from "@/lib/site-content";
import { getSiteSections } from "@/lib/content-store";
import { getGoogleReviewsConfig } from "@/lib/google-reviews";
import { BlogForm, PortfolioForm, SectionForm, ServiceForm, TestimonialForm } from "@/components/admin/content-forms";
import {
  deleteBlogPostAction,
  deleteGoogleReviewAction,
  deletePortfolioItemAction,
  deleteSectionAction,
  deleteServiceAction,
  deleteTestimonialAction,
  saveGoogleReviewsConfigAction,
  syncGoogleReviewsAction,
  toggleContentItemAction,
  toggleSectionAction
} from "@/app/admin/content-actions";

const PAGE_SIZE = 10;
const tabs = ["secciones", "servicios", "portafolio", "testimonios", "blog", "resenas"] as const;
const managedPages: Array<{ key: ContentPageKey; itemLabelEs?: string; itemLabelEn?: string; itemHref?: string; sectionKey?: string }> = [
  { key: "combos", itemLabelEs: "Combos", itemLabelEn: "Combos", itemHref: "/admin/combos" },
  { key: "services", itemLabelEs: "Servicios", itemLabelEn: "Services", itemHref: "/admin/contenido?tab=servicios" },
  { key: "portfolio", itemLabelEs: "Trabajos", itemLabelEn: "Portfolio", itemHref: "/admin/contenido?tab=portafolio" },
  { key: "blog", itemLabelEs: "Artículos", itemLabelEn: "Posts", itemHref: "/admin/contenido?tab=blog" },
  { key: "about", itemLabelEs: "Historia y equipo", itemLabelEn: "Story and team", sectionKey: "story" },
  { key: "build-gift", itemLabelEs: "Constructor", itemLabelEn: "Builder", sectionKey: "builder" },
  { key: "contact", itemLabelEs: "Datos y formulario", itemLabelEn: "Details and form", sectionKey: "info" }
];
type Tab = (typeof tabs)[number];

const tabLabel = (tab: Tab, es: boolean) =>
  tab === "secciones" ? (es ? "Páginas y secciones" : "Pages & sections")
    : tab === "servicios" ? (es ? "Servicios" : "Services")
      : tab === "portafolio" ? (es ? "Portafolio" : "Portfolio")
        : tab === "testimonios" ? (es ? "Testimonios" : "Testimonials")
          : tab === "blog" ? "Blog"
            : (es ? "Reseñas de Google" : "Google reviews");

const formatDate = (value: Date | null | undefined) => (value ? value.toISOString().slice(0, 10) : "—");

export default async function ContentPage({
  searchParams
}: {
  searchParams: Promise<{ tab?: string; page?: string; q?: string; pageKey?: string; edit?: string; editKey?: string; new?: string; saved?: string; error?: string }>;
}) {
  await requirePermission("content.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const tab = (tabs.includes((params.tab ?? "") as Tab) ? params.tab : "secciones") as Tab;
  const q = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const pageKey = (contentPages.some((item) => item.key === params.pageKey) ? params.pageKey : "home") as ContentPageKey;
  const editingId = params.edit?.trim();
  const editingKey = params.editKey?.trim();
  const isNew = params.new === "1";

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Contenido" : "Content"}
        title={es ? "Tienda editable" : "Editable store"}
        text={es ? "Gestiona textos, secciones, combos, servicios, portafolio, blog, sobre, arma tu regalo y contacto. Activa o desactiva cada bloque sin tocar código." : "Manage copy, sections, combos, services, portfolio, blog, about, gift builder and contact. Turn each block on or off without touching code."}
        actions={<Link href={`/${locale}`} target="_blank" className={buttonGhostClass}><ExternalLink className="h-3.5 w-3.5" /> {es ? "Ver tienda" : "View store"}</Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Cambios guardados." : "Changes saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo guardar. Revisa los campos obligatorios." : "Could not save. Check the required fields."}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-4">
        <StatCard label={es ? "Secciones" : "Sections"} value={String((await getSiteSections("home")).length)} icon={<LayoutTemplate className="h-4 w-4" />} />
        <StatCard label={es ? "Servicios" : "Services"} value={String(await prisma.service.count())} icon={<Star className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={es ? "Portafolio" : "Portfolio"} value={String(await prisma.portfolioItem.count())} icon={<ImagePlus className="h-4 w-4" />} tone="success" />
        <StatCard label={es ? "Artículos" : "Posts"} value={String(await prisma.post.count())} icon={<Newspaper className="h-4 w-4" />} tone="warning" />
      </section>

      <section className="mb-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl">{es ? "Páginas gestionables" : "Manageable pages"}</h2>
            <p className="text-xs text-muted dark:text-white/55">{es ? "Accesos directos a los textos, secciones y fichas de cada página." : "Direct access to each page's copy, sections and records."}</p>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {managedPages.map((item) => (
            <div key={item.key} className="rounded-xl border border-ink/10 bg-white p-3 dark:border-white/10 dark:bg-white/5">
              <p className="text-sm font-semibold text-ink dark:text-white">{contentPageLabel(item.key, locale)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <Link href={`/admin/contenido?tab=secciones&pageKey=${item.key}${item.sectionKey ? `&editKey=${item.sectionKey}` : ""}`} className="font-semibold text-copper">
                  {item.sectionKey ? (es ? "Editar bloque" : "Edit block") : (es ? "Secciones" : "Sections")}
                </Link>
                {item.itemHref && <Link href={item.itemHref} className="font-semibold text-copper">{es ? item.itemLabelEs : item.itemLabelEn}</Link>}
                <Link href={`/${locale}${contentPath(item.key)}`} target="_blank" className="inline-flex items-center gap-1 text-muted hover:text-copper dark:text-white/50">
                  {es ? "Ver" : "View"} <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mb-5 flex flex-wrap gap-1 rounded-full border border-ink/10 bg-white p-1 dark:border-white/10 dark:bg-white/5">
        {tabs.map((item) => (
          <Link key={item} href={`/admin/contenido?tab=${item}`} className={`rounded-full px-4 py-1.5 text-xs font-semibold ${tab === item ? "bg-copper-solid text-white" : "text-ink/60 dark:text-white/55"}`}>
            {tabLabel(item, es)}
          </Link>
        ))}
      </div>

      {tab === "secciones" && <SectionsTab locale={locale} pageKey={pageKey} q={q} page={page} editingId={editingId} editingKey={editingKey} isNew={isNew} />}
      {tab === "servicios" && <ServicesTab locale={locale} q={q} page={page} editingId={editingId} isNew={isNew} />}
      {tab === "portafolio" && <PortfolioTab locale={locale} q={q} page={page} editingId={editingId} isNew={isNew} />}
      {tab === "testimonios" && <TestimonialsTab locale={locale} q={q} page={page} editingId={editingId} isNew={isNew} />}
      {tab === "blog" && <BlogTab locale={locale} q={q} page={page} editingId={editingId} isNew={isNew} />}
      {tab === "resenas" && <GoogleTab locale={locale} q={q} page={page} />}
    </div>
  );
}

async function SectionsTab({ locale, pageKey, q, page, editingId, editingKey, isNew }: { locale: "es" | "en"; pageKey: ContentPageKey; q: string; page: number; editingId?: string; editingKey?: string; isNew: boolean }) {
  const es = locale === "es";
  const all = await getSiteSections(pageKey);
  const filtered = q ? all.filter((section) => `${section.title.es} ${section.title.en} ${section.sectionKey}`.toLowerCase().includes(q.toLowerCase())) : all;
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const editing = editingId ? all.find((section) => section.id === editingId) : editingKey ? all.find((section) => section.sectionKey === editingKey) : null;
  const publicPath = contentPath(pageKey);
  const pagePath = `/${locale}${publicPath === "/" ? "" : publicPath}`;

  return (
    <>
      <ListSearch action="/admin/contenido" q={q} placeholder={es ? "Buscar sección…" : "Search section…"}>
        <input type="hidden" name="tab" value="secciones" />
        <select name="pageKey" defaultValue={pageKey} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          {contentPages.map((item) => <option key={item.key} value={item.key}>{es ? item.labelEs : item.labelEn}</option>)}
        </select>
        <Link href={`/admin/contenido?tab=secciones&pageKey=${pageKey}&new=1`} className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Nueva" : "New"}</Link>
      </ListSearch>

      {(isNew || editing) && (
        <AdminCard className="mb-5">
          <h2 className="mb-4 font-serif text-xl">{editing ? (es ? "Editar sección" : "Edit section") : (es ? "Nueva sección" : "New section")}</h2>
          <SectionForm locale={locale} pageKey={pageKey} section={editing} newSection={isNew} blobEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} />
        </AdminCard>
      )}

      {rows.length === 0 ? <EmptyState title={es ? "Sin secciones" : "No sections"} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                <th className="px-4 py-3">{es ? "Sección" : "Section"}</th>
                <th className="px-4 py-3">{es ? "Título" : "Title"}</th>
                <th className="px-4 py-3">{es ? "Orden" : "Order"}</th>
                <th className="px-4 py-3">{es ? "Estado" : "Status"}</th>
                <th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {rows.map((section) => (
                <tr key={section.id ?? `${pageKey}-${section.sectionKey}`} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink dark:text-white">{sectionLabel(pageKey, section.sectionKey, locale)}</p>
                    <p className="text-xs text-muted dark:text-white/50">{section.sectionKey}{section.isDefault ? ` · ${es ? "por defecto" : "default"}` : ""}</p>
                  </td>
                  <td className="max-w-[22rem] px-4 py-3 text-xs text-ink/70 dark:text-white/60">{section.title.es || section.title.en || "—"}</td>
                  <td className="px-4 py-3 text-xs">{section.position}</td>
                  <td className="px-4 py-3"><Badge tone={section.visible ? "success" : "neutral"}>{section.visible ? (es ? "Visible" : "Visible") : (es ? "Oculto" : "Hidden")}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Link href={`/admin/contenido?tab=secciones&pageKey=${pageKey}&edit=${section.id ?? ""}&editKey=${section.sectionKey}`} className="inline-flex items-center gap-1 text-xs font-semibold text-copper"><Pencil className="h-3 w-3" /> {es ? "Editar" : "Edit"}</Link>
                      <form action={toggleSectionAction}><input type="hidden" name="id" value={section.id ?? ""} /><input type="hidden" name="pageKey" value={pageKey} /><input type="hidden" name="sectionKey" value={section.sectionKey} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 dark:text-white/60">{section.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{section.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>
                      {section.id && <form action={deleteSectionAction}><input type="hidden" name="id" value={section.id} /><input type="hidden" name="pageKey" value={pageKey} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>}
                      <Link href={pagePath} target="_blank" className="text-muted hover:text-copper dark:text-white/40" aria-label={es ? "Ver página" : "View page"}><ExternalLink className="h-3 w-3" /></Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/contenido" params={{ tab: "secciones", pageKey, q }} />
        </>
      )}
    </>
  );
}

async function ServicesTab({ locale, q, page, editingId, isNew }: { locale: "es" | "en"; q: string; page: number; editingId?: string; isNew: boolean }) {
  const es = locale === "es";
  const where: Prisma.ServiceWhereInput = q ? { OR: [{ nameEs: { contains: q } }, { nameEn: { contains: q } }, { slug: { contains: q } }] } : {};
  const [rows, total, editing] = await Promise.all([
    prisma.service.findMany({ where, orderBy: [{ position: "asc" }, { nameEs: "asc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.service.count({ where }),
    editingId ? prisma.service.findUnique({ where: { id: editingId } }) : Promise.resolve(null)
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <ListSearch action="/admin/contenido" q={q} placeholder={es ? "Buscar servicio…" : "Search service…"}>
        <input type="hidden" name="tab" value="servicios" />
        <Link href="/admin/contenido?tab=servicios&new=1" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Nuevo" : "New"}</Link>
      </ListSearch>
      {(isNew || editing) && (
        <AdminCard className="mb-5">
          <h2 className="mb-4 font-serif text-xl">{editing ? (es ? "Editar servicio" : "Edit service") : (es ? "Nuevo servicio" : "New service")}</h2>
          <ServiceForm locale={locale} service={editing} blobEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} />
        </AdminCard>
      )}
      {rows.length === 0 ? <EmptyState title={es ? "Sin servicios" : "No services"} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr><th className="px-4 py-3">{es ? "Servicio" : "Service"}</th><th className="px-4 py-3">{es ? "Desde" : "From"}</th><th className="px-4 py-3">{es ? "Orden" : "Order"}</th><th className="px-4 py-3">{es ? "Estado" : "Status"}</th><th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {rows.map((service) => (
                <tr key={service.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3"><p className="font-medium text-ink dark:text-white">{es ? service.nameEs : service.nameEn}</p><p className="text-xs text-muted dark:text-white/50">{service.slug}</p></td>
                  <td className="px-4 py-3 text-xs font-semibold">${Number(service.priceFromUsd)}</td>
                  <td className="px-4 py-3 text-xs">{service.position}</td>
                  <td className="px-4 py-3"><Badge tone={service.visible ? "success" : "neutral"}>{service.visible ? (es ? "Visible" : "Visible") : (es ? "Oculto" : "Hidden")}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Link href={`/admin/contenido?tab=servicios&edit=${service.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-copper"><Pencil className="h-3 w-3" /> {es ? "Editar" : "Edit"}</Link>
                      <form action={toggleContentItemAction}><input type="hidden" name="type" value="service" /><input type="hidden" name="tab" value="servicios" /><input type="hidden" name="id" value={service.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 dark:text-white/60">{service.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{service.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>
                      <form action={deleteServiceAction}><input type="hidden" name="id" value={service.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/contenido" params={{ tab: "servicios", q }} />
        </>
      )}
    </>
  );
}

async function PortfolioTab({ locale, q, page, editingId, isNew }: { locale: "es" | "en"; q: string; page: number; editingId?: string; isNew: boolean }) {
  const es = locale === "es";
  const where: Prisma.PortfolioItemWhereInput = q ? { OR: [{ titleEs: { contains: q } }, { titleEn: { contains: q } }, { eventType: { contains: q } }] } : {};
  const [rows, total, editing] = await Promise.all([
    prisma.portfolioItem.findMany({ where, orderBy: [{ featured: "desc" }, { position: "asc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.portfolioItem.count({ where }),
    editingId ? prisma.portfolioItem.findUnique({ where: { id: editingId } }) : Promise.resolve(null)
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <ListSearch action="/admin/contenido" q={q} placeholder={es ? "Buscar trabajo…" : "Search portfolio…"}>
        <input type="hidden" name="tab" value="portafolio" />
        <Link href="/admin/contenido?tab=portafolio&new=1" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Nuevo" : "New"}</Link>
      </ListSearch>
      {(isNew || editing) && (
        <AdminCard className="mb-5">
          <h2 className="mb-4 font-serif text-xl">{editing ? (es ? "Editar trabajo" : "Edit item") : (es ? "Nuevo trabajo" : "New item")}</h2>
          <PortfolioForm locale={locale} item={editing} />
        </AdminCard>
      )}
      {rows.length === 0 ? <EmptyState title={es ? "Sin trabajos" : "No portfolio"} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr><th className="px-4 py-3">{es ? "Trabajo" : "Item"}</th><th className="px-4 py-3">{es ? "Tipo" : "Type"}</th><th className="px-4 py-3">{es ? "Fecha" : "Date"}</th><th className="px-4 py-3">{es ? "Estado" : "Status"}</th><th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3"><p className="font-medium text-ink dark:text-white">{es ? item.titleEs : item.titleEn}</p><p className="text-xs text-muted dark:text-white/50">{item.style || "—"}{item.featured ? ` · ${es ? "destacado" : "featured"}` : ""}</p></td>
                  <td className="px-4 py-3 text-xs capitalize">{item.eventType}</td>
                  <td className="px-4 py-3 text-xs">{formatDate(item.eventDate)}</td>
                  <td className="px-4 py-3"><Badge tone={item.visible ? "success" : "neutral"}>{item.visible ? (es ? "Visible" : "Visible") : (es ? "Oculto" : "Hidden")}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Link href={`/admin/contenido?tab=portafolio&edit=${item.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-copper"><Pencil className="h-3 w-3" /> {es ? "Editar" : "Edit"}</Link>
                      <form action={toggleContentItemAction}><input type="hidden" name="type" value="portfolio" /><input type="hidden" name="tab" value="portafolio" /><input type="hidden" name="id" value={item.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 dark:text-white/60">{item.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{item.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>
                      <form action={deletePortfolioItemAction}><input type="hidden" name="id" value={item.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/contenido" params={{ tab: "portafolio", q }} />
        </>
      )}
    </>
  );
}

async function TestimonialsTab({ locale, q, page, editingId, isNew }: { locale: "es" | "en"; q: string; page: number; editingId?: string; isNew: boolean }) {
  const es = locale === "es";
  const where: Prisma.TestimonialWhereInput = q ? { OR: [{ name: { contains: q } }, { quote: { contains: q } }] } : {};
  const [rows, total, editing] = await Promise.all([
    prisma.testimonial.findMany({ where, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.testimonial.count({ where }),
    editingId ? prisma.testimonial.findUnique({ where: { id: editingId } }) : Promise.resolve(null)
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <ListSearch action="/admin/contenido" q={q} placeholder={es ? "Buscar testimonio…" : "Search testimonial…"}>
        <input type="hidden" name="tab" value="testimonios" />
        <Link href="/admin/contenido?tab=testimonios&new=1" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Nuevo" : "New"}</Link>
      </ListSearch>
      <div className="mb-4 rounded-2xl border border-copper/25 bg-copper/5 px-4 py-3 text-xs leading-5 text-ink/75 dark:text-white/70">
        {es
          ? "En la web solo se publican valoraciones reales: las que deja un cliente desde su cuenta cuando su pedido está entregado. Aquí llegan como pendientes; al aprobarlas salen en la portada y en las estrellas de los productos del pedido. Los testimonios creados a mano en el panel no se publican."
          : "Only real reviews are published: those left by customers from their account once their order is delivered. They arrive here as pending; approving one shows it on the home page and in the star ratings of the order's products. Testimonials created by hand in the panel are not published."}
      </div>
      {(isNew || editing) && (
        <AdminCard className="mb-5">
          <h2 className="mb-4 font-serif text-xl">{editing ? (es ? "Editar testimonio" : "Edit testimonial") : (es ? "Nuevo testimonio" : "New testimonial")}</h2>
          <TestimonialForm locale={locale} testimonial={editing} />
        </AdminCard>
      )}
      {rows.length === 0 ? <EmptyState title={es ? "Sin testimonios" : "No testimonials"} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr><th className="px-4 py-3">{es ? "Cliente" : "Customer"}</th><th className="px-4 py-3">{es ? "Testimonio" : "Quote"}</th><th className="px-4 py-3">{es ? "Nota" : "Rating"}</th><th className="px-4 py-3">{es ? "Estado" : "Status"}</th><th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3"><p className="font-medium text-ink dark:text-white">{item.name}</p><p className="text-xs text-muted dark:text-white/50">{item.event ?? "—"}</p><p className={`mt-0.5 text-[11px] font-semibold ${item.customerId ? "text-emerald-700 dark:text-emerald-300" : "text-muted dark:text-white/45"}`}>{item.customerId ? (es ? "Cliente real · desde su cuenta" : "Real customer · from account") : (es ? "Creado en el panel · no se publica" : "Created in panel · not published")}</p></td>
                  <td className="max-w-[22rem] px-4 py-3 text-xs text-ink/70 dark:text-white/60"><span className="line-clamp-2">{item.quote}</span></td>
                  <td className="px-4 py-3 text-xs font-semibold">{item.rating}/5</td>
                  <td className="px-4 py-3"><Badge tone={item.status === "approved" ? "success" : item.status === "hidden" ? "neutral" : "warning"}>{statusLabel(item.status, locale)}{item.featured ? ` · ${es ? "destacado" : "featured"}` : ""}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Link href={`/admin/contenido?tab=testimonios&edit=${item.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-copper"><Pencil className="h-3 w-3" /> {es ? "Editar" : "Edit"}</Link>
                      <form action={toggleContentItemAction}><input type="hidden" name="type" value="testimonial" /><input type="hidden" name="tab" value="testimonios" /><input type="hidden" name="id" value={item.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 dark:text-white/60">{item.status === "approved" ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{item.status === "approved" ? (es ? "Ocultar" : "Hide") : (es ? "Aprobar" : "Approve")}</button></form>
                      <form action={deleteTestimonialAction}><input type="hidden" name="id" value={item.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/contenido" params={{ tab: "testimonios", q }} />
        </>
      )}
    </>
  );
}

async function BlogTab({ locale, q, page, editingId, isNew }: { locale: "es" | "en"; q: string; page: number; editingId?: string; isNew: boolean }) {
  const es = locale === "es";
  const where: Prisma.PostWhereInput = q ? { OR: [{ title: { contains: q } }, { excerpt: { contains: q } }, { slug: { contains: q } }] } : {};
  const [rows, total, editing] = await Promise.all([
    prisma.post.findMany({ where, orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.post.count({ where }),
    editingId ? prisma.post.findUnique({ where: { id: editingId } }) : Promise.resolve(null)
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const now = new Date();

  return (
    <>
      <ListSearch action="/admin/contenido" q={q} placeholder={es ? "Buscar artículo…" : "Search post…"}>
        <input type="hidden" name="tab" value="blog" />
        <Link href="/admin/contenido?tab=blog&new=1" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Nuevo" : "New"}</Link>
      </ListSearch>
      {(isNew || editing) && (
        <AdminCard className="mb-5">
          <h2 className="mb-4 font-serif text-xl">{editing ? (es ? "Editar artículo" : "Edit post") : (es ? "Nuevo artículo" : "New post")}</h2>
          <BlogForm locale={locale} post={editing} />
        </AdminCard>
      )}
      {rows.length === 0 ? <EmptyState title={es ? "Sin artículos" : "No posts"} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr><th className="px-4 py-3">{es ? "Artículo" : "Post"}</th><th className="px-4 py-3">{es ? "Categoría" : "Category"}</th><th className="px-4 py-3">{es ? "Publicación" : "Publish"}</th><th className="px-4 py-3">{es ? "Estado" : "Status"}</th><th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {rows.map((post) => {
                const scheduled = post.status === "published" && post.publishedAt && post.publishedAt > now;
                return (
                  <tr key={post.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                    <td className="px-4 py-3"><p className="font-medium text-ink dark:text-white">{post.title}</p><p className="text-xs text-muted dark:text-white/50">/{post.slug}</p></td>
                    <td className="px-4 py-3 text-xs">{post.category ?? "—"}</td>
                    <td className="px-4 py-3 text-xs">{formatDate(post.publishedAt)}</td>
                    <td className="px-4 py-3"><Badge tone={post.status === "published" ? (scheduled ? "info" : "success") : "neutral"}>{scheduled ? (es ? "Programado" : "Scheduled") : statusLabel(post.status, locale)}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link href={`/admin/contenido?tab=blog&edit=${post.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-copper"><Pencil className="h-3 w-3" /> {es ? "Editar" : "Edit"}</Link>
                        <form action={toggleContentItemAction}><input type="hidden" name="type" value="post" /><input type="hidden" name="tab" value="blog" /><input type="hidden" name="id" value={post.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 dark:text-white/60">{post.status === "published" ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{post.status === "published" ? (es ? "Despublicar" : "Unpublish") : (es ? "Publicar" : "Publish")}</button></form>
                        <form action={deleteBlogPostAction}><input type="hidden" name="id" value={post.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/contenido" params={{ tab: "blog", q }} />
        </>
      )}
    </>
  );
}

async function GoogleTab({ locale, q, page }: { locale: "es" | "en"; q: string; page: number }) {
  const es = locale === "es";
  const config = await getGoogleReviewsConfig();
  const where: Prisma.GoogleReviewWhereInput = q ? { OR: [{ authorName: { contains: q } }, { text: { contains: q } }] } : {};
  const [rows, total] = await Promise.all([
    prisma.googleReview.findMany({ where, orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.googleReview.count({ where })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <div className="mb-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <AdminCard>
          <h2 className="font-serif text-xl">{es ? "Conexión con Google" : "Google connection"}</h2>
          <p className="mt-1 text-xs text-muted dark:text-white/55">{es ? "Conecta la ficha de Google Business Profile para mostrar reseñas reales en la portada." : "Connect your Google Business Profile to show real reviews on the home page."}</p>
          <form action={saveGoogleReviewsConfigAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="enabled" defaultChecked={config.enabled} className="h-4 w-4 accent-copper-solid" /> {es ? "Activar reseñas de Google" : "Enable Google reviews"}</label>
            <label className="text-xs font-semibold sm:col-span-2">{es ? "Place ID" : "Place ID"}<input name="placeId" defaultValue={config.placeId} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" /></label>
            <label className="text-xs font-semibold sm:col-span-2">{es ? "API key de Google Places" : "Google Places API key"}<input name="apiKey" type="password" placeholder={config.apiKey ? "•••••••• (dejar en blanco para mantener)" : ""} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" /></label>
            <label className="text-xs font-semibold">{es ? "Máximo de reseñas" : "Max reviews"}<input name="maxReviews" type="number" min="1" max="20" defaultValue={config.maxReviews} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" /></label>
            <label className="text-xs font-semibold">{es ? "Nota mínima" : "Min rating"}<input name="minRating" type="number" min="1" max="5" defaultValue={config.minRating} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" /></label>
            <div className="flex items-center gap-2 sm:col-span-2"><button type="submit" className={buttonClass}>{es ? "Guardar conexión" : "Save connection"}</button></div>
          </form>
        </AdminCard>
        <AdminCard>
          <h2 className="font-serif text-xl">{es ? "Última sincronización" : "Last sync"}</h2>
          <div className="mt-3 space-y-2 text-sm text-muted dark:text-white/60">
            <p>{es ? "Estado" : "Status"}: <Badge tone={config.enabled ? "success" : "neutral"}>{config.enabled ? (es ? "Activo" : "Active") : (es ? "Inactivo" : "Inactive")}</Badge></p>
            <p>{es ? "Ficha" : "Place"}: {config.placeName || "—"}</p>
            <p>{es ? "Nota media" : "Average rating"}: {config.rating ? `${config.rating} / 5` : "—"} {config.total ? `(${config.total})` : ""}</p>
            <p>{es ? "Sincronizado" : "Synced"}: {config.lastSyncedAt ? new Date(config.lastSyncedAt).toLocaleString(es ? "es-CU" : "en-US") : "—"}</p>
            {config.mapsUrl && <a href={config.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-copper">{es ? "Abrir ficha de Google" : "Open Google listing"} <ExternalLink className="h-3 w-3" /></a>}
          </div>
          <form action={syncGoogleReviewsAction} className="mt-4">
            <button type="submit" className={buttonClass}><RefreshCw className="h-4 w-4" /> {es ? "Sincronizar ahora" : "Sync now"}</button>
          </form>
          <p className="mt-3 text-xs leading-4 text-muted dark:text-white/50">{es ? "Las reseñas se actualizan en vivo cada hora y también se guardan en la base de datos como respaldo." : "Reviews refresh live every hour and are also cached in the database as a fallback."}</p>
        </AdminCard>
      </div>

      <ListSearch action="/admin/contenido" q={q} placeholder={es ? "Buscar reseña…" : "Search review…"}>
        <input type="hidden" name="tab" value="resenas" />
      </ListSearch>
      {rows.length === 0 ? <EmptyState title={es ? "Sin reseñas guardadas" : "No cached reviews"} text={es ? "Configura la conexión y pulsa Sincronizar ahora." : "Configure the connection and press Sync now."} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr><th className="px-4 py-3">{es ? "Autor" : "Author"}</th><th className="px-4 py-3">{es ? "Reseña" : "Review"}</th><th className="px-4 py-3">{es ? "Nota" : "Rating"}</th><th className="px-4 py-3">{es ? "Visible" : "Visible"}</th><th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {rows.map((review) => (
                <tr key={review.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3"><p className="font-medium text-ink dark:text-white">{review.authorName}</p><p className="text-xs text-muted dark:text-white/50">{review.relativeTime ?? formatDate(review.publishedAt)}</p></td>
                  <td className="max-w-[26rem] px-4 py-3 text-xs text-ink/70 dark:text-white/60"><span className="line-clamp-2">{review.text}</span></td>
                  <td className="px-4 py-3 text-xs font-semibold">{review.rating}/5</td>
                  <td className="px-4 py-3"><Badge tone={review.visible ? "success" : "neutral"}>{review.visible ? (es ? "Visible" : "Visible") : (es ? "Oculta" : "Hidden")}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <form action={toggleContentItemAction}><input type="hidden" name="type" value="google" /><input type="hidden" name="tab" value="resenas" /><input type="hidden" name="id" value={review.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 dark:text-white/60">{review.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{review.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>
                      <form action={deleteGoogleReviewAction}><input type="hidden" name="id" value={review.id} /><button type="submit" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/contenido" params={{ tab: "resenas", q }} />
        </>
      )}
    </>
  );
}
