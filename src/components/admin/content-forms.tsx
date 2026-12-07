import type { PortfolioItem, Post, Service, Testimonial } from "@prisma/client";
import { Save, X } from "lucide-react";
import Link from "next/link";
import type { SiteSection } from "@/lib/content-store";
import { contentPages, sectionCatalog, type ContentPageKey } from "@/lib/site-content";
import { tr, ui } from "@/lib/i18n";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Select, Textarea } from "@/components/admin/forms";
import { MediaUpload } from "@/components/admin/media-upload";
import { saveBlogPostAction, savePortfolioItemAction, saveSectionAction, saveServiceAction, saveTestimonialAction } from "@/app/admin/content-actions";

const es = (locale: "es" | "en") => locale === "es";
const setting = (settings: Record<string, unknown>, key: string) => settings[key];
const arr = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
const builderLine = (item: { id?: string; nameEs?: string; nameEn?: string; labelEs?: string; labelEn?: string; price?: number; visible?: boolean }) =>
  [item.id ?? "", item.nameEs ?? item.labelEs ?? "", item.nameEn ?? item.labelEn ?? "", item.price ?? 0, item.visible === false ? "0" : "1"].join(" | ");

export function SectionForm({
  locale,
  pageKey,
  section,
  newSection = false,
  blobEnabled = false
}: {
  locale: "es" | "en";
  pageKey: ContentPageKey;
  section?: SiteSection | null;
  newSection?: boolean;
  blobEnabled?: boolean;
}) {
  const spanish = es(locale);
  const settings = section?.settings ?? {};
  const stats = arr<{ value?: string; labelEs?: string; labelEn?: string }>(setting(settings, "stats"));
  const slides = arr<{ src?: string; altEs?: string; altEn?: string; position?: string }>(setting(settings, "slides"));
  const trust = arr<{ textEs?: string; textEn?: string }>(setting(settings, "items"));
  const cards = arr<{ titleEs?: string; titleEn?: string; textEs?: string; textEn?: string; href?: string; icon?: string; tone?: string; imageUrl?: string }>(setting(settings, "cards"));
  const steps = arr<{ es?: string; en?: string; textEs?: string; textEn?: string }>(setting(settings, "steps"));
  const tiers = arr<{ labelEs?: string; labelEn?: string; textEs?: string; textEn?: string }>(setting(settings, "tiers"));
  const builderBases = arr<{ id?: string; nameEs?: string; nameEn?: string; labelEs?: string; labelEn?: string; price?: number; visible?: boolean }>(setting(settings, "bases"));
  const builderExtras = arr<{ id?: string; nameEs?: string; nameEn?: string; labelEs?: string; labelEn?: string; price?: number; visible?: boolean }>(setting(settings, "extras"));
  const team = arr<{ titleEs?: string; titleEn?: string; textEs?: string; textEn?: string }>(setting(settings, "team"));
  const aboutStats = arr<{ value?: string; labelEs?: string; labelEn?: string }>(setting(settings, "stats"));
  const values = arr<{ titleEs?: string; titleEn?: string; textEs?: string; textEn?: string }>(setting(settings, "items"));
  const faqItems = arr<{ qEs?: string; qEn?: string; aEs?: string; aEn?: string }>(setting(settings, "items"));
  const sectionKey = section?.sectionKey ?? "";
  const showStats = sectionKey === "hero";
  const showSlides = pageKey === "home" && sectionKey === "hero";
  const showContact = pageKey === "contact" && sectionKey === "info";
  const showValues = pageKey === "about" && sectionKey === "values";
  const showFaq = pageKey === "faq" && sectionKey === "list";
  const showTrust = sectionKey === "trust";
  const showAboutStat = pageKey === "home" && sectionKey === "about";
  const showCards = sectionKey === "cards";
  const showSteps = sectionKey === "process" || (pageKey === "services" && sectionKey === "steps");
  const showTiers = pageKey === "combos" && sectionKey === "hero";
  const showBuilder = pageKey === "build-gift" && sectionKey === "builder";
  const showAboutTeam = pageKey === "about" && sectionKey === "story";
  const showSource = sectionKey === "testimonials";
  const showLimit = ["featured", "combos", "services", "portfolio", "blog", "testimonials"].includes(sectionKey);
  const options = sectionCatalog[pageKey] ?? [];

  return (
    <form action={saveSectionAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={section?.id ?? ""} />
      <input type="hidden" name="pageKey" value={pageKey} />
      <Field label={spanish ? "Página" : "Page"}>
        <Select name="pageKeyDisplay" defaultValue={pageKey} disabled>
          {contentPages.map((page) => <option key={page.key} value={page.key}>{spanish ? page.labelEs : page.labelEn}</option>)}
        </Select>
      </Field>
      <Field label={spanish ? "Clave de sección" : "Section key"} hint={spanish ? "Ej.: hero, trust, cards, zone, process. Usa una clave nueva para una sección libre." : "E.g. hero, trust, cards, zone, process. Use a new key for a custom section."}>
        <Input name="sectionKey" list="section-keys" defaultValue={sectionKey} placeholder="hero" required readOnly={Boolean(section && !newSection)} />
        <datalist id="section-keys">{options.map((option) => <option key={option.key} value={option.key}>{spanish ? option.labelEs : option.labelEn}</option>)}</datalist>
      </Field>
      <Field label="Eyebrow ES"><Input name="eyebrowEs" defaultValue={section?.eyebrow.es ?? ""} /></Field>
      <Field label="Eyebrow EN"><Input name="eyebrowEn" defaultValue={section?.eyebrow.en ?? ""} /></Field>
      <Field label={spanish ? "Título ES" : "Title ES"}><Input name="titleEs" defaultValue={section?.title.es ?? ""} /></Field>
      <Field label={spanish ? "Título EN" : "Title EN"}><Input name="titleEn" defaultValue={section?.title.en ?? ""} /></Field>
      <Field label={spanish ? "Texto ES" : "Text ES"} className="sm:col-span-2"><Textarea name="textEs" defaultValue={section?.text.es ?? ""} className="min-h-24" /></Field>
      <Field label={spanish ? "Texto EN" : "Text EN"} className="sm:col-span-2"><Textarea name="textEn" defaultValue={section?.text.en ?? ""} className="min-h-24" /></Field>
      <Field label={spanish ? "Botón ES" : "Button ES"}><Input name="ctaLabelEs" defaultValue={section?.ctaLabel.es ?? ""} /></Field>
      <Field label={spanish ? "Botón EN" : "Button EN"}><Input name="ctaLabelEn" defaultValue={section?.ctaLabel.en ?? ""} /></Field>
      <Field label={spanish ? "Enlace del botón" : "Button link"}><Input name="ctaHref" defaultValue={section?.ctaHref ?? ""} placeholder="/catalogo" /></Field>
      <div className="sm:col-span-2">
        <MediaUpload
          blobEnabled={blobEnabled}
          name="imageUrl"
          kind="image"
          defaultValue={section?.imageUrl}
          label={spanish ? "Imagen de la sección" : "Section image"}
          hint={spanish ? "Se usa como portada visual de la página. Sube una foto horizontal o vertical en buena calidad; se optimiza al mostrarse." : "Used as the page's visual cover. Upload a high-quality horizontal or vertical photo; it is optimized on delivery."}
        />
      </div>
      <Field label={spanish ? "Posición" : "Position"}><Input name="position" type="number" defaultValue={section?.position ?? 10} /></Field>
      <div className="flex items-center gap-4 pt-6"><Checkbox name="visible" label={spanish ? "Sección visible" : "Section visible"} defaultChecked={section?.visible ?? true} /></div>

      <details className="sm:col-span-2 rounded-2xl border border-ink/10 bg-ivory/40 p-3 dark:border-white/10 dark:bg-white/[0.03]">
        <summary className="cursor-pointer text-xs font-semibold text-ink/70 dark:text-white/70">{spanish ? "Opciones avanzadas" : "Advanced options"}</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {showStats && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Cifras de la portada" : "Hero stats"}</p>
          {[1, 2, 3].map((index) => {
            const item = stats[index - 1] ?? {};
            return (
              <div key={index} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <Field label={`Valor ${index}`}><Input name={`statValue${index}`} defaultValue={item.value ?? ""} placeholder="500+" /></Field>
                <Field label={`Etiqueta ES ${index}`}><Input name={`statLabelEs${index}`} defaultValue={item.labelEs ?? ""} /></Field>
                <Field label={`Etiqueta EN ${index}`}><Input name={`statLabelEn${index}`} defaultValue={item.labelEn ?? ""} /></Field>
              </div>
            );
          })}
          {showSlides && (
            <Field
              label={spanish ? "Slides del hero (una por línea)" : "Hero slides (one per line)"}
              hint={spanish ? "Formato: URL | alt ES | alt EN | posición. Si lo dejas vacío se usan las imágenes por defecto." : "Format: URL | alt ES | alt EN | position. Leave empty to use the default images."}
              className="sm:col-span-2"
            >
              <Textarea
                name="heroSlides"
                defaultValue={slides.map((slide) => [slide.src, slide.altEs, slide.altEn, slide.position].filter(Boolean).join(" | ")).join("\n")}
                className="min-h-28 font-mono text-xs"
                placeholder="/hero/flores.jpg | Ramo de flores | Flower bouquet | center 45%"
              />
            </Field>
          )}
        </div>
      )}

      {showContact && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Datos de contacto" : "Contact details"}</p>
          <Field label="WhatsApp"><Input name="contactWhatsapp" defaultValue={String(setting(settings, "whatsapp") ?? "")} placeholder="5355555555" /></Field>
          <Field label={spanish ? "Correo" : "Email"}><Input name="contactEmail" type="email" defaultValue={String(setting(settings, "email") ?? "")} /></Field>
          <Field label={spanish ? "Dirección" : "Address"}><Input name="contactAddress" defaultValue={String(setting(settings, "address") ?? "")} /></Field>
          <Field label={spanish ? "Mapa (URL embed)" : "Map (embed URL)"}><Input name="contactMapUrl" defaultValue={String(setting(settings, "mapUrl") ?? "")} /></Field>
          <Field label={spanish ? "Horario ES" : "Hours ES"}><Input name="contactHoursEs" defaultValue={String(setting(settings, "hoursEs") ?? "")} /></Field>
          <Field label={spanish ? "Horario EN" : "Hours EN"}><Input name="contactHoursEn" defaultValue={String(setting(settings, "hoursEn") ?? "")} /></Field>
        </div>
      )}

      {showValues && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Valores" : "Values"}</p>
          {[1, 2, 3, 4].map((index) => {
            const item = values[index - 1] ?? {};
            return (
              <div key={index} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <Field label={`Título ES ${index}`}><Input name={`valueTitleEs${index}`} defaultValue={item.titleEs ?? ""} /></Field>
                <Field label={`Título EN ${index}`}><Input name={`valueTitleEn${index}`} defaultValue={item.titleEn ?? ""} /></Field>
                <Field label={`Texto ES ${index}`}><Input name={`valueTextEs${index}`} defaultValue={item.textEs ?? ""} /></Field>
                <Field label={`Texto EN ${index}`}><Input name={`valueTextEn${index}`} defaultValue={item.textEn ?? ""} /></Field>
              </div>
            );
          })}
        </div>
      )}

      {showFaq && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 dark:border-white/10">
          <p className="text-xs font-semibold">{spanish ? "Preguntas y respuestas" : "Questions and answers"}</p>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((index) => {
            const item = faqItems[index - 1] ?? {};
            return (
              <div key={index} className="grid gap-2 rounded-xl bg-ivory/60 p-3 sm:grid-cols-2 dark:bg-white/5">
                <Field label={`Pregunta ES ${index}`}><Input name={`faqQEs${index}`} defaultValue={item.qEs ?? ""} /></Field>
                <Field label={`Pregunta EN ${index}`}><Input name={`faqQEn${index}`} defaultValue={item.qEn ?? ""} /></Field>
                <Field label={`Respuesta ES ${index}`}><Textarea name={`faqAEs${index}`} defaultValue={item.aEs ?? ""} className="min-h-20" /></Field>
                <Field label={`Respuesta EN ${index}`}><Textarea name={`faqAEn${index}`} defaultValue={item.aEn ?? ""} className="min-h-20" /></Field>
              </div>
            );
          })}
        </div>
      )}

      {showAboutStat && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Dato destacado" : "Highlight stat"}</p>
          <Field label={spanish ? "Valor" : "Value"}><Input name="aboutStat" defaultValue={String(setting(settings, "stat") ?? "")} placeholder="500+" /></Field>
          <Field label="Etiqueta ES"><Input name="aboutStatLabelEs" defaultValue={String(setting(settings, "statLabelEs") ?? "")} /></Field>
          <Field label="Etiqueta EN"><Input name="aboutStatLabelEn" defaultValue={String(setting(settings, "statLabelEn") ?? "")} /></Field>
        </div>
      )}

      {showTrust && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Ventajas" : "Benefits"}</p>
          {[1, 2, 3, 4].map((index) => {
            const item = trust[index - 1] ?? {};
            return (
              <div key={index} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <Field label={`Texto ES ${index}`}><Input name={`trustEs${index}`} defaultValue={item.textEs ?? ""} /></Field>
                <Field label={`Texto EN ${index}`}><Input name={`trustEn${index}`} defaultValue={item.textEn ?? ""} /></Field>
              </div>
            );
          })}
        </div>
      )}

      {showCards && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Tarjetas grandes" : "Large cards"}</p>
          {[1, 2].map((index) => {
            const item = cards[index - 1] ?? {};
            return (
              <div key={index} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <Field label={`Título ES ${index}`}><Input name={`cardTitleEs${index}`} defaultValue={item.titleEs ?? ""} /></Field>
                <Field label={`Título EN ${index}`}><Input name={`cardTitleEn${index}`} defaultValue={item.titleEn ?? ""} /></Field>
                <Field label={`Texto ES ${index}`}><Input name={`cardTextEs${index}`} defaultValue={item.textEs ?? ""} /></Field>
                <Field label={`Texto EN ${index}`}><Input name={`cardTextEn${index}`} defaultValue={item.textEn ?? ""} /></Field>
                <Field label={spanish ? "Enlace" : "Link"}><Input name={`cardHref${index}`} defaultValue={item.href ?? ""} placeholder="/catalogo" /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Icon"><Input name={`cardIcon${index}`} defaultValue={item.icon ?? "gift"} /></Field>
                  <Field label="Tone"><Input name={`cardTone${index}`} defaultValue={item.tone ?? "champagne"} /></Field>
                </div>
                <div className="sm:col-span-2">
                  <MediaUpload blobEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} name={`cardImageUrl${index}`} kind="image" defaultValue={item.imageUrl ?? undefined} label={spanish ? "Imagen de la tarjeta (opcional)" : "Card image (optional)"} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showSteps && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Pasos del proceso" : "Process steps"}</p>
          {[1, 2, 3, 4, 5].map((index) => {
            const item = steps[index - 1] ?? {};
            return (
              <div key={index} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <Field label={`Paso ES ${index}`}><Input name={`stepEs${index}`} defaultValue={item.es ?? ""} /></Field>
                <Field label={`Paso EN ${index}`}><Input name={`stepEn${index}`} defaultValue={item.en ?? ""} /></Field>
                <Field label={`Texto ES ${index}`}><Input name={`stepTextEs${index}`} defaultValue={item.textEs ?? ""} /></Field>
                <Field label={`Texto EN ${index}`}><Input name={`stepTextEn${index}`} defaultValue={item.textEn ?? ""} /></Field>
              </div>
            );
          })}
        </div>
      )}

      {showTiers && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-3 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-3">{spanish ? "Niveles de combo" : "Gift set tiers"}</p>
          {[1, 2, 3].map((index) => {
            const fallback = [
              { label: tr(ui.combos.essential, locale), text: tr(ui.combos.tierEssentialText, locale) },
              { label: tr(ui.combos.special, locale), text: tr(ui.combos.tierSpecialText, locale) },
              { label: tr(ui.combos.premium, locale), text: tr(ui.combos.tierPremiumText, locale) }
            ][index - 1];
            const item = tiers[index - 1] ?? {};
            return (
              <div key={index} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <Field label={`Nivel ES ${index}`}><Input name={`tierLabelEs${index}`} defaultValue={item.labelEs ?? fallback.label} /></Field>
                <Field label={`Nivel EN ${index}`}><Input name={`tierLabelEn${index}`} defaultValue={item.labelEn ?? fallback.label} /></Field>
                <Field label={`Texto ES ${index}`}><Input name={`tierTextEs${index}`} defaultValue={item.textEs ?? fallback.text} /></Field>
                <Field label={`Texto EN ${index}`}><Input name={`tierTextEn${index}`} defaultValue={item.textEn ?? fallback.text} /></Field>
              </div>
            );
          })}
        </div>
      )}

      {showBuilder && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 dark:border-white/10">
          <p className="text-xs font-semibold">{spanish ? "Constructor de regalo" : "Gift builder"}</p>
          <Field
            label={spanish ? "Bases (una por línea)" : "Bases (one per line)"}
            hint={spanish ? "Formato: id | Nombre ES | Nombre EN | Precio | visible (1/0)." : "Format: id | Name ES | Name EN | Price | visible (1/0)."}
          >
            <Textarea name="builderBases" defaultValue={builderBases.map(builderLine).join("\n")} className="min-h-24 font-mono text-xs" placeholder="box | Caja clásica | Classic box | 12 | 1" />
          </Field>
          <Field
            label={spanish ? "Extras (uno por línea)" : "Extras (one per line)"}
            hint={spanish ? "Formato: id | Nombre ES | Nombre EN | Precio | visible (1/0)." : "Format: id | Name ES | Name EN | Price | visible (1/0)."}
          >
            <Textarea name="builderExtras" defaultValue={builderExtras.map(builderLine).join("\n")} className="min-h-40 font-mono text-xs" placeholder="p1 | Ramo de orquídeas | Orchid bouquet | 35 | 1" />
          </Field>
        </div>
      )}

      {showAboutTeam && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 dark:border-white/10">
          <p className="text-xs font-semibold sm:col-span-2">{spanish ? "Equipo y cifras de Sobre Yahi@rte" : "About team and figures"}</p>
          {[1, 2, 3].map((index) => {
            const item = team[index - 1] ?? {};
            return (
              <div key={`team-${index}`} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted dark:text-white/50">{spanish ? "Tarjeta" : "Card"} {index}</p>
                <Field label={`Título ES ${index}`}><Input name={`teamTitleEs${index}`} defaultValue={item.titleEs ?? ""} /></Field>
                <Field label={`Título EN ${index}`}><Input name={`teamTitleEn${index}`} defaultValue={item.titleEn ?? ""} /></Field>
                <Field label={`Texto ES ${index}`}><Textarea name={`teamTextEs${index}`} defaultValue={item.textEs ?? ""} className="min-h-16" /></Field>
                <Field label={`Texto EN ${index}`}><Textarea name={`teamTextEn${index}`} defaultValue={item.textEn ?? ""} className="min-h-16" /></Field>
              </div>
            );
          })}
          <p className="mt-1 text-xs font-semibold sm:col-span-2">{spanish ? "Cifras" : "Figures"}</p>
          {[1, 2, 3].map((index) => {
            const item = aboutStats[index - 1] ?? {};
            return (
              <div key={`stat-${index}`} className="grid gap-2 rounded-xl bg-ivory/60 p-3 dark:bg-white/5">
                <Field label={`Valor ${index}`}><Input name={`aboutStatValue${index}`} defaultValue={item.value ?? ""} placeholder="500+" /></Field>
                <Field label={`Etiqueta ES ${index}`}><Input name={`aboutStatLabelEs${index}`} defaultValue={item.labelEs ?? ""} /></Field>
                <Field label={`Etiqueta EN ${index}`}><Input name={`aboutStatLabelEn${index}`} defaultValue={item.labelEn ?? ""} /></Field>
              </div>
            );
          })}
        </div>
      )}

      {showSource && (
        <div className="grid gap-3 rounded-2xl border border-ink/10 p-3 sm:col-span-2 sm:grid-cols-3 dark:border-white/10">
          <Field label={spanish ? "Origen" : "Source"}>
            <Select name="source" defaultValue={String(setting(settings, "source") ?? "google")}>
              <option value="google">Google</option>
              <option value="manual">{spanish ? "Manuales" : "Manual"}</option>
              <option value="both">{spanish ? "Ambos" : "Both"}</option>
            </Select>
          </Field>
          <Field label={spanish ? "Máximo" : "Max"}><Input name="limit" type="number" min="1" max="12" defaultValue={Number(setting(settings, "limit") ?? 3)} /></Field>
          <div className="flex items-center pt-6"><Checkbox name="showGoogleBadge" label={spanish ? "Mostrar sello de Google" : "Show Google badge"} defaultChecked={Boolean(setting(settings, "showGoogleBadge") ?? true)} /></div>
        </div>
      )}

      {showLimit && !showSource && (
        <Field label={spanish ? "Elementos a mostrar" : "Items to show"}><Input name="limit" type="number" min="1" max="24" defaultValue={Number(setting(settings, "limit") ?? 3)} /></Field>
      )}

        </div>
      </details>

      <div className="flex items-center gap-2 sm:col-span-2">
        <button type="submit" className={buttonClass}><Save className="h-4 w-4" /> {spanish ? "Guardar sección" : "Save section"}</button>
        <Link href={`/admin/contenido?tab=secciones&pageKey=${pageKey}`} className={buttonGhostClass}><X className="h-3.5 w-3.5" /> {spanish ? "Cancelar" : "Cancel"}</Link>
      </div>
    </form>
  );
}

export function ServiceForm({ locale, service, blobEnabled = false }: { locale: "es" | "en"; service?: Service | null; blobEnabled?: boolean }) {
  const spanish = es(locale);
  const includes = Array.isArray(service?.includes) ? (service?.includes as string[]).join("\n") : "";
  return (
    <form action={saveServiceAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={service?.id ?? ""} />
      <Field label={spanish ? "Nombre ES" : "Name ES"}><Input name="nameEs" defaultValue={service?.nameEs ?? ""} required /></Field>
      <Field label={spanish ? "Nombre EN" : "Name EN"}><Input name="nameEn" defaultValue={service?.nameEn ?? ""} /></Field>
      <Field label="Slug"><Input name="slug" defaultValue={service?.slug ?? ""} placeholder="bodas" /></Field>
      <Field label={spanish ? "Precio desde (USD)" : "Price from (USD)"}><Input name="priceFromUsd" type="number" min="0" step="0.01" defaultValue={Number(service?.priceFromUsd ?? 0)} /></Field>
      <Field label={spanish ? "Resumen ES" : "Short ES"}><Input name="shortEs" defaultValue={service?.shortEs ?? ""} /></Field>
      <Field label={spanish ? "Resumen EN" : "Short EN"}><Input name="shortEn" defaultValue={service?.shortEn ?? ""} /></Field>
      <Field label={spanish ? "Descripción ES" : "Description ES"} className="sm:col-span-2"><Textarea name="descriptionEs" defaultValue={service?.descriptionEs ?? ""} className="min-h-24" /></Field>
      <Field label={spanish ? "Descripción EN" : "Description EN"} className="sm:col-span-2"><Textarea name="descriptionEn" defaultValue={service?.descriptionEn ?? ""} className="min-h-24" /></Field>
      <Field label={spanish ? "Qué incluye (una línea por elemento)" : "Includes (one per line)"} className="sm:col-span-2"><Textarea name="includes" defaultValue={includes} className="min-h-24" /></Field>
      <div className="sm:col-span-2">
        <MediaUpload blobEnabled={blobEnabled} name="imageUrl" kind="image" defaultValue={service?.imageUrl ?? undefined} label={spanish ? "Imagen del servicio" : "Service image"} hint={spanish ? "Se recorta a 16:10 en la tarjeta sin deformarse." : "Cropped to 16:10 in the card without distortion."} />
      </div>
      <Field label="Icon"><Input name="icon" defaultValue={service?.icon ?? "sparkles"} /></Field>
      <Field label="Tone"><Input name="tone" defaultValue={service?.tone ?? "sand"} /></Field>
      <Field label={spanish ? "Posición" : "Position"}><Input name="position" type="number" defaultValue={service?.position ?? 0} /></Field>
      <div className="flex items-center pt-6"><Checkbox name="visible" label={spanish ? "Visible" : "Visible"} defaultChecked={service?.visible ?? true} /></div>
      <Field label="SEO title"><Input name="seoTitle" defaultValue={service?.seoTitle ?? ""} /></Field>
      <Field label="SEO description"><Input name="seoDescription" defaultValue={service?.seoDescription ?? ""} /></Field>
      <div className="flex items-center gap-2 sm:col-span-2">
        <button type="submit" className={buttonClass}><Save className="h-4 w-4" /> {spanish ? "Guardar servicio" : "Save service"}</button>
        <Link href="/admin/contenido?tab=servicios" className={buttonGhostClass}><X className="h-3.5 w-3.5" /> {spanish ? "Cancelar" : "Cancel"}</Link>
      </div>
    </form>
  );
}

export function PortfolioForm({ locale, item }: { locale: "es" | "en"; item?: PortfolioItem | null }) {
  const spanish = es(locale);
  return (
    <form action={savePortfolioItemAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <Field label={spanish ? "Título ES" : "Title ES"}><Input name="titleEs" defaultValue={item?.titleEs ?? ""} required /></Field>
      <Field label={spanish ? "Título EN" : "Title EN"}><Input name="titleEn" defaultValue={item?.titleEn ?? ""} /></Field>
      <Field label={spanish ? "Tipo de evento" : "Event type"}><Input name="eventType" defaultValue={item?.eventType ?? ""} placeholder="boda" required /></Field>
      <Field label={spanish ? "Estilo" : "Style"}><Input name="style" defaultValue={item?.style ?? ""} /></Field>
      <Field label={spanish ? "Colores" : "Colors"}><Input name="colors" defaultValue={item?.colors ?? ""} /></Field>
      <Field label={spanish ? "Fecha" : "Date"}><Input type="date" name="eventDate" defaultValue={item?.eventDate ? item.eventDate.toISOString().slice(0, 10) : ""} /></Field>
      <Field label={spanish ? "Portada (URL)" : "Cover (URL)"} className="sm:col-span-2"><Input name="coverUrl" defaultValue={item?.coverUrl ?? ""} placeholder="/logo-mark.png" /></Field>
      <Field label="Instagram" className="sm:col-span-2"><Input name="instagramUrl" defaultValue={item?.instagramUrl ?? ""} /></Field>
      <Field label={spanish ? "Posición" : "Position"}><Input name="position" type="number" defaultValue={item?.position ?? 0} /></Field>
      <div className="flex flex-wrap items-center gap-4 pt-6">
        <Checkbox name="visible" label={spanish ? "Visible" : "Visible"} defaultChecked={item?.visible ?? true} />
        <Checkbox name="featured" label={spanish ? "Destacado" : "Featured"} defaultChecked={item?.featured ?? false} />
        <Checkbox name="clientPermission" label={spanish ? "Con permiso" : "Client permission"} defaultChecked={item?.clientPermission ?? false} />
      </div>
      <div className="flex items-center gap-2 sm:col-span-2">
        <button type="submit" className={buttonClass}><Save className="h-4 w-4" /> {spanish ? "Guardar trabajo" : "Save item"}</button>
        <Link href="/admin/contenido?tab=portafolio" className={buttonGhostClass}><X className="h-3.5 w-3.5" /> {spanish ? "Cancelar" : "Cancel"}</Link>
      </div>
    </form>
  );
}

export function TestimonialForm({ locale, testimonial }: { locale: "es" | "en"; testimonial?: Testimonial | null }) {
  const spanish = es(locale);
  return (
    <form action={saveTestimonialAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={testimonial?.id ?? ""} />
      <Field label={spanish ? "Nombre" : "Name"}><Input name="name" defaultValue={testimonial?.name ?? ""} required /></Field>
      <Field label={spanish ? "Evento" : "Event"}><Input name="event" defaultValue={testimonial?.event ?? ""} /></Field>
      <Field label={spanish ? "Testimonio" : "Quote"} className="sm:col-span-2"><Textarea name="quote" defaultValue={testimonial?.quote ?? ""} className="min-h-24" required /></Field>
      <Field label={spanish ? "Valoración" : "Rating"}><Input name="rating" type="number" min="1" max="5" defaultValue={testimonial?.rating ?? 5} /></Field>
      <Field label={spanish ? "Estado" : "Status"}>
        <Select name="status" defaultValue={testimonial?.status ?? "pending"}>
          <option value="pending">{spanish ? "Pendiente" : "Pending"}</option>
          <option value="approved">{spanish ? "Aprobado" : "Approved"}</option>
          <option value="hidden">{spanish ? "Oculto" : "Hidden"}</option>
        </Select>
      </Field>
      <div className="flex items-center pt-6"><Checkbox name="featured" label={spanish ? "Destacado" : "Featured"} defaultChecked={testimonial?.featured ?? false} /></div>
      <div className="flex items-center gap-2 sm:col-span-2">
        <button type="submit" className={buttonClass}><Save className="h-4 w-4" /> {spanish ? "Guardar testimonio" : "Save testimonial"}</button>
        <Link href="/admin/contenido?tab=testimonios" className={buttonGhostClass}><X className="h-3.5 w-3.5" /> {spanish ? "Cancelar" : "Cancel"}</Link>
      </div>
    </form>
  );
}

export function BlogForm({ locale, post }: { locale: "es" | "en"; post?: Post | null }) {
  const spanish = es(locale);
  const status = post ? (post.status === "published" && post.publishedAt && post.publishedAt > new Date() ? "scheduled" : post.status) : "draft";
  const dateValue = post?.publishedAt ? new Date(post.publishedAt.getTime() - post.publishedAt.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
  return (
    <form action={saveBlogPostAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <Field label={spanish ? "Título" : "Title"} className="sm:col-span-2"><Input name="title" defaultValue={post?.title ?? ""} required /></Field>
      <Field label="Slug"><Input name="slug" defaultValue={post?.slug ?? ""} placeholder="ideas-para-regalar" /></Field>
      <Field label={spanish ? "Categoría" : "Category"}><Input name="category" defaultValue={post?.category ?? ""} /></Field>
      <Field label={spanish ? "Extracto" : "Excerpt"} className="sm:col-span-2"><Input name="excerpt" defaultValue={post?.excerpt ?? ""} /></Field>
      <Field label={spanish ? "Contenido" : "Body"} className="sm:col-span-2"><Textarea name="body" defaultValue={post?.body ?? ""} className="min-h-48" required /></Field>
      <Field label={spanish ? "Portada (URL)" : "Cover (URL)"} className="sm:col-span-2"><Input name="coverImage" defaultValue={post?.coverImage ?? ""} /></Field>
      <Field label={spanish ? "Estado" : "Status"}>
        <Select name="status" defaultValue={status}>
          <option value="draft">{spanish ? "Borrador" : "Draft"}</option>
          <option value="published">{spanish ? "Publicado" : "Published"}</option>
          <option value="scheduled">{spanish ? "Programado" : "Scheduled"}</option>
        </Select>
      </Field>
      <Field label={spanish ? "Fecha y hora de publicación" : "Publish date and time"}><Input name="publishedAt" type="datetime-local" defaultValue={dateValue} /></Field>
      <Field label="SEO title"><Input name="seoTitle" defaultValue={post?.seoTitle ?? ""} /></Field>
      <Field label="SEO description"><Input name="seoDescription" defaultValue={post?.seoDescription ?? ""} /></Field>
      <div className="flex items-center gap-2 sm:col-span-2">
        <button type="submit" className={buttonClass}><Save className="h-4 w-4" /> {spanish ? "Guardar artículo" : "Save post"}</button>
        <Link href="/admin/contenido?tab=blog" className={buttonGhostClass}><X className="h-3.5 w-3.5" /> {spanish ? "Cancelar" : "Cancel"}</Link>
      </div>
    </form>
  );
}
