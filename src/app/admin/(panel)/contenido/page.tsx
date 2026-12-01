import Link from "next/link";
import { ExternalLink, FileText, ImagePlus, Newspaper, Plus, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, Badge, EmptyState, StatCard } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { deleteContentAction, saveFaqAction, savePageAction, savePortfolioAction, savePostAction } from "@/app/admin/fase2-actions";

const tabs = ["pages", "blog", "portfolio", "faqs"] as const;
type Tab = (typeof tabs)[number];

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string; error?: string }> }) {
  await requirePermission("content.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const tab = (tabs.includes((params.tab ?? "") as Tab) ? params.tab : "pages") as Tab;

  const [pages, posts, portfolio, faqs] = await Promise.all([
    prisma.page.findMany({ orderBy: { updatedAt: "desc" }, take: 30 }),
    prisma.post.findMany({ orderBy: { updatedAt: "desc" }, take: 30 }),
    prisma.portfolioItem.findMany({ orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 30 }),
    prisma.faq.findMany({ orderBy: [{ pageKey: "asc" }, { position: "asc" }], take: 50 })
  ]);

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Contenido" : "Content"}
        title={es ? "Páginas, blog y portafolio" : "Pages, blog & portfolio"}
        text={es ? "Edita textos, publica artículos, organiza el portafolio y mantén las preguntas frecuentes." : "Edit copy, publish articles, organize the portfolio and maintain FAQs."}
        actions={<Link href="/admin/seo" className={buttonGhostClass}>{es ? "SEO y enlaces" : "SEO & links"} <ExternalLink className="h-3.5 w-3.5" /></Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Contenido guardado." : "Content saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo guardar. Revisa los campos obligatorios." : "Could not save. Check required fields."}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-4">
        <StatCard label={es ? "Páginas" : "Pages"} value={String(pages.length)} icon={<FileText className="h-4 w-4" />} />
        <StatCard label={es ? "Artículos" : "Posts"} value={String(posts.length)} icon={<Newspaper className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={es ? "Portafolio" : "Portfolio"} value={String(portfolio.length)} icon={<ImagePlus className="h-4 w-4" />} tone="success" />
        <StatCard label={es ? "Preguntas" : "FAQs"} value={String(faqs.length)} icon={<FileText className="h-4 w-4" />} tone="warning" />
      </section>

      <div className="mb-5 flex flex-wrap gap-1 rounded-full border border-ink/10 bg-white p-1 dark:border-white/10 dark:bg-white/5">
        {tabs.map((item) => (
          <Link key={item} href={`/admin/contenido?tab=${item}`} className={`rounded-full px-4 py-1.5 text-xs font-semibold ${tab === item ? "bg-copper-solid text-white" : "text-ink/60 dark:text-white/55"}`}>
            {item === "pages" ? (es ? "Páginas" : "Pages") : item === "blog" ? (es ? "Blog" : "Blog") : item === "portfolio" ? (es ? "Portafolio" : "Portfolio") : (es ? "Preguntas" : "FAQs")}
          </Link>
        ))}
      </div>

      {tab === "pages" && (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Nueva página" : "New page"}</h2>
            <form action={savePageAction} className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Título" : "Title"}><Input name="title" required /></Field>
              <Field label={es ? "Slug" : "Slug"}><Input name="slug" placeholder="sobre-nosotros" /></Field>
              <Field label={es ? "Idioma" : "Locale"}><Select name="locale" defaultValue="es"><option value="es">Español</option><option value="en">English</option></Select></Field>
              <Field label={es ? "Canonical" : "Canonical"}><Input name="canonical" placeholder="https://…" /></Field>
              <Field label={es ? "Contenido" : "Body"} className="sm:col-span-2"><Textarea name="body" className="min-h-40" /></Field>
              <Field label="SEO title"><Input name="seoTitle" /></Field>
              <Field label="SEO description"><Input name="seoDescription" /></Field>
              <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><Checkbox name="publish" label={es ? "Publicar" : "Publish"} /><Checkbox name="noindex" label="noindex" /></div>
              <div className="sm:col-span-2"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Guardar página" : "Save page"}</button></div>
            </form>
          </AdminCard>
          <div className="space-y-3">
            {pages.length === 0 ? <EmptyState title={es ? "Sin páginas" : "No pages"} /> : pages.map((page) => (
              <AdminCard key={page.id}>
                <div className="flex items-start justify-between gap-2">
                  <div><h3 className="font-serif text-lg">{page.title}</h3><p className="text-[11px] text-muted dark:text-white/50">/{page.slug} · {page.locale} · v{page.version}</p></div>
                  <Badge tone={page.publishedAt ? "success" : "neutral"}>{page.publishedAt ? (es ? "Publicada" : "Published") : (es ? "Borrador" : "Draft")}</Badge>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-[11px] font-semibold text-copper">{es ? "Editar página" : "Edit page"}</summary>
                  <form action={savePageAction} className="mt-3 grid gap-2 sm:grid-cols-2">
                    <input type="hidden" name="id" value={page.id} />
                    <Field label={es ? "Título" : "Title"}><Input name="title" defaultValue={page.title} required /></Field>
                    <Field label="Slug"><Input name="slug" defaultValue={page.slug} /></Field>
                    <Field label={es ? "Idioma" : "Locale"}><Select name="locale" defaultValue={page.locale}><option value="es">Español</option><option value="en">English</option></Select></Field>
                    <Field label="Canonical"><Input name="canonical" defaultValue={page.canonical ?? ""} /></Field>
                    <Field label={es ? "Contenido" : "Body"} className="sm:col-span-2"><Textarea name="body" defaultValue={page.directAnswer ?? ""} className="min-h-28" /></Field>
                    <Field label="SEO title"><Input name="seoTitle" defaultValue={page.seoTitle ?? ""} /></Field>
                    <Field label="SEO description"><Input name="seoDescription" defaultValue={page.seoDescription ?? ""} /></Field>
                    <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><Checkbox name="publish" label={es ? "Publicar" : "Publish"} defaultChecked={Boolean(page.publishedAt)} /><Checkbox name="noindex" label="noindex" defaultChecked={page.noindex} /></div>
                    <div className="flex items-center gap-2 sm:col-span-2"><button type="submit" className={buttonClass}>{es ? "Guardar" : "Save"}</button></div>
                  </form>
                </details>
                <form action={deleteContentAction} className="mt-2"><input type="hidden" name="type" value="page" /><input type="hidden" name="id" value={page.id} /><button type="submit" className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
              </AdminCard>
            ))}
          </div>
        </div>
      )}

      {tab === "blog" && (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Nuevo artículo" : "New post"}</h2>
            <form action={savePostAction} className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Título" : "Title"} className="sm:col-span-2"><Input name="title" required /></Field>
              <Field label="Slug"><Input name="slug" placeholder="ideas-para-regalar" /></Field>
              <Field label={es ? "Categoría" : "Category"}><Input name="category" /></Field>
              <Field label={es ? "Extracto" : "Excerpt"} className="sm:col-span-2"><Input name="excerpt" /></Field>
              <Field label={es ? "Contenido" : "Body"} className="sm:col-span-2"><Textarea name="body" className="min-h-48" required /></Field>
              <Field label={es ? "Imagen de portada (URL)" : "Cover image (URL)"} className="sm:col-span-2"><Input name="coverImage" /></Field>
              <Field label="SEO title"><Input name="seoTitle" /></Field>
              <Field label="SEO description"><Input name="seoDescription" /></Field>
              <div className="sm:col-span-2"><Checkbox name="publish" label={es ? "Publicar" : "Publish"} /><button type="submit" className={`${buttonClass} mt-3`}><Plus className="h-4 w-4" /> {es ? "Guardar artículo" : "Save post"}</button></div>
            </form>
          </AdminCard>
          <div className="space-y-3">
            {posts.length === 0 ? <EmptyState title={es ? "Sin artículos" : "No posts"} /> : posts.map((post) => (
              <AdminCard key={post.id}>
                <div className="flex items-start justify-between gap-2"><div><h3 className="font-serif text-lg">{post.title}</h3><p className="text-[11px] text-muted dark:text-white/50">/{post.slug} · {post.category ?? "—"}</p></div><Badge tone={post.status === "published" ? "success" : "neutral"}>{post.status}</Badge></div>
                <p className="mt-2 line-clamp-2 text-xs text-muted dark:text-white/55">{post.excerpt ?? post.body.slice(0, 160)}</p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-[11px] font-semibold text-copper">{es ? "Editar" : "Edit"}</summary>
                  <form action={savePostAction} className="mt-3 grid gap-2 sm:grid-cols-2">
                    <input type="hidden" name="id" value={post.id} />
                    <Field label={es ? "Título" : "Title"} className="sm:col-span-2"><Input name="title" defaultValue={post.title} required /></Field>
                    <Field label="Slug"><Input name="slug" defaultValue={post.slug} /></Field>
                    <Field label={es ? "Categoría" : "Category"}><Input name="category" defaultValue={post.category ?? ""} /></Field>
                    <Field label={es ? "Extracto" : "Excerpt"} className="sm:col-span-2"><Input name="excerpt" defaultValue={post.excerpt ?? ""} /></Field>
                    <Field label={es ? "Contenido" : "Body"} className="sm:col-span-2"><Textarea name="body" defaultValue={post.body} className="min-h-40" required /></Field>
                    <Field label={es ? "Portada (URL)" : "Cover (URL)"} className="sm:col-span-2"><Input name="coverImage" defaultValue={post.coverImage ?? ""} /></Field>
                    <Field label="SEO title"><Input name="seoTitle" defaultValue={post.seoTitle ?? ""} /></Field>
                    <Field label="SEO description"><Input name="seoDescription" defaultValue={post.seoDescription ?? ""} /></Field>
                    <div className="sm:col-span-2"><Checkbox name="publish" label={es ? "Publicar" : "Publish"} defaultChecked={post.status === "published"} /><button type="submit" className={`${buttonClass} mt-3`}>{es ? "Guardar" : "Save"}</button></div>
                  </form>
                </details>
                <form action={deleteContentAction} className="mt-2"><input type="hidden" name="type" value="post" /><input type="hidden" name="id" value={post.id} /><button type="submit" className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
              </AdminCard>
            ))}
          </div>
        </div>
      )}

      {tab === "portfolio" && (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Nuevo trabajo" : "New portfolio item"}</h2>
            <form action={savePortfolioAction} className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Título ES" : "Title ES"}><Input name="titleEs" required /></Field>
              <Field label={es ? "Título EN" : "Title EN"}><Input name="titleEn" /></Field>
              <Field label={es ? "Tipo de evento" : "Event type"}><Input name="eventType" required placeholder="boda, cumpleaños…" /></Field>
              <Field label={es ? "Estilo" : "Style"}><Input name="style" /></Field>
              <Field label={es ? "Colores" : "Colors"}><Input name="colors" /></Field>
              <Field label={es ? "Fecha" : "Date"}><Input type="date" name="eventDate" /></Field>
              <Field label={es ? "Portada (URL)" : "Cover (URL)"} className="sm:col-span-2"><Input name="coverUrl" required /></Field>
              <Field label="Instagram" className="sm:col-span-2"><Input name="instagramUrl" /></Field>
              <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><Checkbox name="featured" label={es ? "Destacado" : "Featured"} /><Checkbox name="clientPermission" label={es ? "Con permiso del cliente" : "Client permission"} /></div>
              <div className="sm:col-span-2"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Guardar trabajo" : "Save item"}</button></div>
            </form>
          </AdminCard>
          <div className="grid gap-3 sm:grid-cols-2">
            {portfolio.length === 0 ? <div className="sm:col-span-2"><EmptyState title={es ? "Sin portafolio" : "No portfolio"} /></div> : portfolio.map((item) => (
              <AdminCard key={item.id}>
                <div className="flex items-start justify-between gap-2"><div><h3 className="font-serif text-lg">{es ? item.titleEs : item.titleEn}</h3><p className="text-[11px] text-muted dark:text-white/50">{item.eventType} · {item.eventDate ? item.eventDate.toISOString().slice(0, 10) : "—"}</p></div>{item.featured && <Badge tone="info">{es ? "Destacado" : "Featured"}</Badge>}</div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-[11px] font-semibold text-copper">{es ? "Editar" : "Edit"}</summary>
                  <form action={savePortfolioAction} className="mt-3 space-y-2">
                    <input type="hidden" name="id" value={item.id} />
                    <Field label="Título ES"><Input name="titleEs" defaultValue={item.titleEs} required /></Field>
                    <Field label="Título EN"><Input name="titleEn" defaultValue={item.titleEn} /></Field>
                    <Field label={es ? "Tipo" : "Type"}><Input name="eventType" defaultValue={item.eventType} /></Field>
                    <Field label={es ? "Portada (URL)" : "Cover (URL)"}><Input name="coverUrl" defaultValue={item.coverUrl} required /></Field>
                    <Field label="Instagram"><Input name="instagramUrl" defaultValue={item.instagramUrl ?? ""} /></Field>
                    <Checkbox name="featured" label={es ? "Destacado" : "Featured"} defaultChecked={item.featured} />
                    <button type="submit" className={buttonClass}>{es ? "Guardar" : "Save"}</button>
                  </form>
                </details>
                <form action={deleteContentAction} className="mt-2"><input type="hidden" name="type" value="portfolio" /><input type="hidden" name="id" value={item.id} /><button type="submit" className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
              </AdminCard>
            ))}
          </div>
        </div>
      )}

      {tab === "faqs" && (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Nueva pregunta" : "New FAQ"}</h2>
            <form action={saveFaqAction} className="mt-4 space-y-3">
              <Field label={es ? "Tema" : "Topic"}><Input name="topic" /></Field>
              <Field label={es ? "Página" : "Page key"}><Input name="pageKey" placeholder="global, envios…" /></Field>
              <Field label={es ? "Pregunta" : "Question"}><Input name="question" required /></Field>
              <Field label={es ? "Respuesta" : "Answer"}><Textarea name="answer" required /></Field>
              <Field label={es ? "Posición" : "Position"}><Input name="position" type="number" min="0" step="1" defaultValue="0" /></Field>
              <button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Guardar pregunta" : "Save FAQ"}</button>
            </form>
          </AdminCard>
          <div className="space-y-3">
            {faqs.length === 0 ? <EmptyState title={es ? "Sin preguntas" : "No FAQs"} /> : faqs.map((faq) => (
              <AdminCard key={faq.id}>
                <p className="text-sm font-semibold">{faq.question}</p><p className="mt-1 text-xs text-muted dark:text-white/55">{faq.answer}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-[11px] font-semibold text-copper">{es ? "Editar" : "Edit"}</summary>
                  <form action={saveFaqAction} className="mt-2 space-y-2">
                    <input type="hidden" name="id" value={faq.id} />
                    <Field label={es ? "Tema" : "Topic"}><Input name="topic" defaultValue={faq.topic ?? ""} /></Field>
                    <Field label={es ? "Página" : "Page key"}><Input name="pageKey" defaultValue={faq.pageKey ?? ""} /></Field>
                    <Field label={es ? "Pregunta" : "Question"}><Input name="question" defaultValue={faq.question} required /></Field>
                    <Field label={es ? "Respuesta" : "Answer"}><Textarea name="answer" defaultValue={faq.answer} required /></Field>
                    <Field label={es ? "Posición" : "Position"}><Input name="position" type="number" defaultValue={faq.position} /></Field>
                    <button type="submit" className={buttonClass}>{es ? "Guardar" : "Save"}</button>
                  </form>
                </details>
                <form action={deleteContentAction} className="mt-2"><input type="hidden" name="type" value="faq" /><input type="hidden" name="id" value={faq.id} /><button type="submit" className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
              </AdminCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
