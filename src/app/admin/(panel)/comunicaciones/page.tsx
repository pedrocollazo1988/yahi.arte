import Link from "next/link";
import { MessageCircle, Send, Inbox, Plus, Mail, Phone, Users, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, Badge, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { statusLabel } from "@/lib/status-labels";
import { deleteTemplateAction, saveInboxThreadAction, saveTemplateAction, sendInboxMessageAction, updateInboxThreadAction } from "@/app/admin/fase2-actions";

export default async function CommunicationsPage({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string; error?: string }> }) {
  await requirePermission("communications.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const tab = params.tab === "templates" ? "templates" : "inbox";

  const [threads, users, customers, emailTemplates, whatsAppTemplates, stats] = await Promise.all([
    prisma.inboxThread.findMany({
      orderBy: { lastMessageAt: "desc" },
      take: 30,
      include: { customer: true, assignee: true, messages: { orderBy: { sentAt: "desc" }, take: 4, include: { author: true } } }
    }),
    prisma.user.findMany({ where: { status: "ACTIVE" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.customer.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, take: 120, select: { id: true, name: true, phone: true } }),
    prisma.emailTemplate.findMany({ orderBy: { updatedAt: "desc" }, take: 30 }),
    prisma.whatsAppTemplate.findMany({ orderBy: { name: "asc" }, take: 30 }),
    Promise.all([
      prisma.inboxThread.count({ where: { status: "open" } }),
      prisma.inboxThread.count({ where: { status: "pending" } }),
      prisma.inboxThread.count({ where: { status: "closed" } }),
      prisma.inboxMessage.count({ where: { sentAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } })
    ])
  ]);
  const [open, pending, closed, todayMessages] = stats;
  const dateLabel = (value: Date) => new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value);

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Comunicaciones" : "Communications"}
        title={es ? "Bandeja y plantillas" : "Inbox & templates"}
        text={es ? "Centraliza WhatsApp y email, responde desde el panel y reutiliza plantillas bilingües." : "Centralize WhatsApp and email, reply from the panel and reuse bilingual templates."}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Comunicación guardada." : "Communication saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo guardar. Revisa los campos." : "Could not save. Check the fields."}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-4">
        <StatCard label={es ? "Abiertas" : "Open"} value={String(open)} icon={<Inbox className="h-4 w-4" />} />
        <StatCard label={es ? "Pendientes" : "Pending"} value={String(pending)} icon={<MessageCircle className="h-4 w-4" />} tone="warning" />
        <StatCard label={es ? "Cerradas" : "Closed"} value={String(closed)} icon={<Send className="h-4 w-4" />} tone="neutral" />
        <StatCard label={es ? "Mensajes hoy" : "Messages today"} value={String(todayMessages)} icon={<Users className="h-4 w-4" />} tone="success" />
      </section>

      <div className="mb-5 flex gap-1 rounded-full border border-ink/10 bg-white p-1 dark:border-white/10 dark:bg-white/5">
        <Link href="/admin/comunicaciones" className={`rounded-full px-4 py-1.5 text-xs font-semibold ${tab === "inbox" ? "bg-copper-solid text-white" : "text-ink/60 dark:text-white/55"}`}>{es ? "Bandeja" : "Inbox"}</Link>
        <Link href="/admin/comunicaciones?tab=templates" className={`rounded-full px-4 py-1.5 text-xs font-semibold ${tab === "templates" ? "bg-copper-solid text-white" : "text-ink/60 dark:text-white/55"}`}>{es ? "Plantillas" : "Templates"}</Link>
      </div>

      {tab === "inbox" ? (
        <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            {threads.length === 0 ? <EmptyState title={es ? "Bandeja vacía" : "Empty inbox"} text={es ? "Crea una conversación para empezar a registrar mensajes." : "Create a conversation to start logging messages."} /> : threads.map((thread) => (
              <AdminCard key={thread.id}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-serif text-xl">{thread.subject}</h2><StatusBadge status={thread.status} locale={locale} /><StatusBadge status={thread.channel} locale={locale} /></div>
                    <p className="mt-1 text-[11px] text-muted dark:text-white/50">{thread.customer?.name ?? "—"} · {thread.customer?.phone ?? "—"} · {thread.assignee?.name ?? (es ? "Sin asignar" : "Unassigned")} · {dateLabel(thread.lastMessageAt)}</p>
                  </div>
                  <form action={updateInboxThreadAction} className="flex items-end gap-2">
                    <input type="hidden" name="id" value={thread.id} />
                    <Select name="status" defaultValue={thread.status} className="h-8 w-28 text-[10px]"><option value="open">{statusLabel("open", locale)}</option><option value="pending">{statusLabel("pending", locale)}</option><option value="closed">{statusLabel("closed", locale)}</option></Select>
                    <Select name="assigneeId" defaultValue={thread.assigneeId ?? ""} className="h-8 w-32 text-[10px]"><option value="">{es ? "Sin asignar" : "Unassigned"}</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</Select>
                    <button type="submit" className="text-[10px] font-semibold text-copper">{es ? "Guardar" : "Save"}</button>
                  </form>
                </div>

                <div className="mt-4 space-y-2 rounded-xl bg-ivory p-3 dark:bg-white/5">
                  {[...thread.messages].reverse().map((message) => (
                    <div key={message.id} className={`rounded-xl px-3 py-2 text-xs ${message.direction === "outbound" ? "ml-6 bg-copper/10 text-ink dark:bg-copper/15 dark:text-white" : "mr-6 bg-white dark:bg-white/10"}`}>
                      <p className="leading-5">{message.body}</p>
                      <p className="mt-1 text-[10px] text-muted dark:text-white/45">{message.direction === "outbound" ? (es ? "Salida" : "Outbound") : (es ? "Entrada" : "Inbound")} · {message.author?.name ?? "—"} · {dateLabel(message.sentAt)}</p>
                    </div>
                  ))}
                </div>

                <form action={sendInboxMessageAction} className="mt-3 flex items-end gap-2">
                  <input type="hidden" name="threadId" value={thread.id} />
                  <Field label={es ? "Responder" : "Reply"} className="flex-1"><Input name="body" required placeholder={es ? "Escribe una respuesta interna…" : "Write an internal reply…"} /></Field>
                  <button type="submit" className={buttonClass}><Send className="h-4 w-4" /> {es ? "Enviar" : "Send"}</button>
                </form>
              </AdminCard>
            ))}
          </div>

          <aside className="space-y-5">
            <AdminCard>
              <h2 className="font-serif text-xl">{es ? "Nueva conversación" : "New conversation"}</h2>
              <form action={saveInboxThreadAction} className="mt-3 space-y-3">
                <Field label={es ? "Canal" : "Channel"}><Select name="channel" defaultValue="whatsapp"><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="instagram">Instagram</option></Select></Field>
                <Field label={es ? "Asunto" : "Subject"}><Input name="subject" required /></Field>
                <Field label={es ? "Cliente" : "Customer"}><Select name="customerId" defaultValue=""><option value="">{es ? "Sin cliente" : "No customer"}</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.phone}</option>)}</Select></Field>
                <Field label={es ? "Asignar a" : "Assign to"}><Select name="assigneeId" defaultValue=""><option value="">{es ? "Sin asignar" : "Unassigned"}</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</Select></Field>
                <Field label={es ? "Primer mensaje" : "First message"}><Textarea name="body" required /></Field>
                <button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Crear conversación" : "Create conversation"}</button>
              </form>
            </AdminCard>
            <AdminCard>
              <h2 className="font-serif text-xl">{es ? "Canales" : "Channels"}</h2>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-ivory px-3 py-2 dark:bg-white/5"><span className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-copper" /> WhatsApp</span><span className="text-muted">{threads.filter((thread) => thread.channel === "whatsapp").length}</span></div>
                <div className="flex items-center justify-between rounded-xl bg-ivory px-3 py-2 dark:bg-white/5"><span className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-copper" /> Email</span><span className="text-muted">{threads.filter((thread) => thread.channel === "email").length}</span></div>
              </div>
            </AdminCard>
          </aside>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Nueva plantilla" : "New template"}</h2>
            <form action={saveTemplateAction} className="mt-3 space-y-3">
              <Field label={es ? "Tipo" : "Type"}><Select name="type" defaultValue="whatsapp"><option value="whatsapp">WhatsApp</option><option value="email">Email</option></Select></Field>
              <Field label={es ? "Clave" : "Key"}><Input name="key" placeholder="order-ready" /></Field>
              <Field label={es ? "Nombre" : "Name"}><Input name="name" required /></Field>
              <Field label={es ? "Asunto (email)" : "Subject (email)"}><Input name="subject" /></Field>
              <Field label={es ? "Idioma" : "Locale"}><Select name="locale" defaultValue="es"><option value="es">Español</option><option value="en">English</option></Select></Field>
              <Field label={es ? "Cuerpo" : "Body"}><Textarea name="body" required className="min-h-32" /></Field>
              <Field label={es ? "Estado" : "Status"}><Select name="status" defaultValue="draft"><option value="draft">{statusLabel("draft", locale)}</option><option value="approved">{statusLabel("approved", locale)}</option></Select></Field>
              <button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Guardar plantilla" : "Save template"}</button>
            </form>
          </AdminCard>
          <div className="space-y-4">
            <AdminCard>
              <h2 className="font-serif text-xl">WhatsApp</h2>
              <div className="mt-3 space-y-2">
                {whatsAppTemplates.length === 0 ? <p className="text-xs text-muted">{es ? "Sin plantillas." : "No templates."}</p> : whatsAppTemplates.map((template) => (
                  <div key={template.id} className="rounded-xl border border-ink/8 p-3 dark:border-white/10">
                    <div className="flex items-start justify-between gap-2"><div><p className="text-sm font-semibold">{template.name}</p><p className="text-[10px] font-mono text-muted">{template.key} · {statusLabel(template.status, locale)}</p></div><form action={deleteTemplateAction}><input type="hidden" name="type" value="whatsapp" /><input type="hidden" name="id" value={template.id} /><button type="submit" className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></form></div>
                    <p className="mt-2 whitespace-pre-wrap text-xs text-ink/70 dark:text-white/60">{template.body}</p>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-[10px] font-semibold text-copper">{es ? "Editar plantilla" : "Edit template"}</summary>
                      <form action={saveTemplateAction} className="mt-2 space-y-2">
                        <input type="hidden" name="type" value="whatsapp" />
                        <Field label="Clave"><Input name="key" defaultValue={template.key} required /></Field>
                        <Field label={es ? "Nombre" : "Name"}><Input name="name" defaultValue={template.name} required /></Field>
                        <Field label={es ? "Cuerpo" : "Body"}><Textarea name="body" defaultValue={template.body} required className="min-h-24" /></Field>
                        <Field label={es ? "Estado" : "Status"}><Select name="status" defaultValue={template.status}><option value="draft">{statusLabel("draft", locale)}</option><option value="approved">{statusLabel("approved", locale)}</option></Select></Field>
                        <button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button>
                      </form>
                    </details>
                  </div>
                ))}
              </div>
            </AdminCard>
            <AdminCard>
              <h2 className="font-serif text-xl">Email</h2>
              <div className="mt-3 space-y-2">
                {emailTemplates.length === 0 ? <p className="text-xs text-muted">{es ? "Sin plantillas." : "No templates."}</p> : emailTemplates.map((template) => (
                  <div key={template.id} className="rounded-xl border border-ink/8 p-3 dark:border-white/10">
                    <div className="flex items-start justify-between gap-2"><div><p className="text-sm font-semibold">{template.name}</p><p className="text-[10px] text-muted">{template.key} · {template.locale} · {template.subject}</p></div><form action={deleteTemplateAction}><input type="hidden" name="type" value="email" /><input type="hidden" name="id" value={template.id} /><button type="submit" className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></form></div>
                    <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-xs text-ink/70 dark:text-white/60">{template.html.replaceAll("<", " <")}</p>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-[10px] font-semibold text-copper">{es ? "Editar plantilla" : "Edit template"}</summary>
                      <form action={saveTemplateAction} className="mt-2 space-y-2">
                        <input type="hidden" name="type" value="email" />
                        <Field label="Clave"><Input name="key" defaultValue={template.key} required /></Field>
                        <Field label={es ? "Nombre" : "Name"}><Input name="name" defaultValue={template.name} required /></Field>
                        <Field label={es ? "Asunto" : "Subject"}><Input name="subject" defaultValue={template.subject} /></Field>
                        <Field label={es ? "Idioma" : "Locale"}><Select name="locale" defaultValue={template.locale}><option value="es">Español</option><option value="en">English</option></Select></Field>
                        <Field label={es ? "Cuerpo" : "Body"}><Textarea name="body" defaultValue={template.html} required className="min-h-24" /></Field>
                        <button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button>
                      </form>
                    </details>
                  </div>
                ))}
              </div>
            </AdminCard>
          </div>
        </div>
      )}
    </div>
  );
}
