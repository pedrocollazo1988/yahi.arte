import Link from "next/link";
import { ArrowLeft, Banknote, Gift, MapPin, Plus, ShoppingBag, User } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { createManualOrderAction } from "@/app/admin/fase2-actions";

export default async function NewOrderPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission("orders.create");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;

  const [products, zones, slots, methods, customers] = await Promise.all([
    prisma.product.findMany({ where: { status: "ACTIVE", deletedAt: null }, orderBy: { nameEs: "asc" }, select: { id: true, nameEs: true, nameEn: true, sku: true, priceUsd: true, stock: true } }),
    prisma.zone.findMany({ where: { active: true }, include: { province: true, municipality: true }, orderBy: { name: "asc" } }),
    prisma.deliverySlot.findMany({ where: { active: true }, orderBy: { startTime: "asc" } }),
    prisma.paymentMethod.findMany({ where: { active: true }, orderBy: { position: "asc" } }),
    prisma.customer.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, take: 150, select: { id: true, name: true, phone: true, email: true } })
  ]);

  return (
    <div>
      <Link href="/admin/pedidos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-copper dark:text-white/55"><ArrowLeft className="h-3.5 w-3.5" /> {es ? "Pedidos" : "Orders"}</Link>
      <AdminPageHeader
        eyebrow={es ? "Ventas" : "Sales"}
        title={es ? "Nuevo pedido manual" : "New manual order"}
        text={es ? "Registra un pedido de tienda, WhatsApp o encargo especial con cliente, productos, zona, fecha y pago." : "Create a store, WhatsApp or special order with customer, products, zone, date and payment."}
      />

      {params.error && <div className="mb-4"><Notice tone="error">{params.error === "no-items" ? (es ? "Añade al menos un producto o concepto." : "Add at least one product or custom item.") : (es ? "No se pudo crear el pedido. Revisa nombre, teléfono y productos." : "Could not create the order. Check name, phone and products.")}</Notice></div>}

      <form action={createManualOrderAction} className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><User className="h-4 w-4 text-copper" /> {es ? "Cliente" : "Customer"}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Cliente existente (opcional)" : "Existing customer (optional)"} className="sm:col-span-2">
                <Select name="customerId" defaultValue=""><option value="">{es ? "Crear / usar datos de abajo" : "Create / use details below"}</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.phone}</option>)}</Select>
              </Field>
              <Field label={es ? "Nombre" : "Name"}><Input name="buyerName" required /></Field>
              <Field label={es ? "Teléfono" : "Phone"}><Input name="buyerPhone" required placeholder="+53…" /></Field>
              <Field label={es ? "Email" : "Email"}><Input name="buyerEmail" type="email" /></Field>
              <div className="flex items-end"><Checkbox name="consent" label={es ? "Acepta WhatsApp" : "WhatsApp consent"} /></div>
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><Gift className="h-4 w-4 text-copper" /> {es ? "Productos" : "Products"}</h2>
            <p className="mt-1 text-xs text-muted dark:text-white/55">{es ? "Elige hasta cuatro productos y sus cantidades. El total se calcula al guardar." : "Choose up to four products and quantities. The total is calculated on save."}</p>
            <div className="mt-4 space-y-3">
              {[0, 1, 2, 3].map((index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_100px]">
                  <Field label={`${es ? "Producto" : "Product"} ${index + 1}`}>
                    <Select name="productId" defaultValue="">
                      <option value="">{es ? "— Sin producto —" : "— No product —"}</option>
                      {products.map((product) => <option key={product.id} value={product.id}>{product.sku} · {es ? product.nameEs : product.nameEn} · {formatPrice(Number(product.priceUsd))}</option>)}
                    </Select>
                  </Field>
                  <Field label={es ? "Cantidad" : "Quantity"}><Input name="quantity" type="number" min="0" step="1" defaultValue={index === 0 ? 1 : 0} /></Field>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-dashed border-ink/15 p-3 dark:border-white/15">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted dark:text-white/50">{es ? "Concepto personalizado" : "Custom item"}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_120px_100px]">
                <Field label={es ? "Descripción" : "Description"}><Input name="customItemName" placeholder={es ? "Tarjeta, globo, montaje…" : "Card, balloon, setup…"} /></Field>
                <Field label={es ? "Precio" : "Price"}><Input name="customItemPrice" type="number" min="0" step="0.01" defaultValue="0" /></Field>
                <Field label={es ? "Cantidad" : "Quantity"}><Input name="customItemQuantity" type="number" min="1" step="1" defaultValue="1" /></Field>
              </div>
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><MapPin className="h-4 w-4 text-copper" /> {es ? "Entrega" : "Delivery"}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Tipo" : "Type"}><Select name="orderType" defaultValue="SELF"><option value="SELF">{es ? "Para mí" : "For myself"}</option><option value="GIFT">{es ? "Regalo" : "Gift"}</option><option value="ABROAD">{es ? "Desde el exterior" : "From abroad"}</option></Select></Field>
              <Field label={es ? "Fecha de entrega" : "Delivery date"}><Input type="date" name="deliveryDate" /></Field>
              <Field label={es ? "Zona / envío" : "Zone / shipping"} className="sm:col-span-2">
                <Select name="zoneId" defaultValue=""><option value="">{es ? "Sin zona / recoger" : "No zone / pickup"}</option>{zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.municipality?.name ?? zone.province.name} · {zone.name} · {formatPrice(Number(zone.shippingFeeUsd))}</option>)}</Select>
              </Field>
              <Field label={es ? "Franja horaria" : "Time slot"}><Select name="slotId" defaultValue=""><option value="">{es ? "Sin franja" : "No slot"}</option>{slots.map((slot) => <option key={slot.id} value={slot.id}>{slot.name} · {slot.startTime}–{slot.endTime}</option>)}</Select></Field>
              <Field label={es ? "Envío manual (USD)" : "Manual shipping (USD)"} hint={es ? "Solo si no eliges zona." : "Only if no zone is selected."}><Input name="shipping" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <Field label={es ? "Dirección" : "Address"} className="sm:col-span-2"><Input name="address" placeholder={es ? "Calle, número, referencia" : "Street, number, reference"} /></Field>
              <Field label={es ? "Nombre de quien recibe" : "Recipient name"}><Input name="recipientName" /></Field>
              <Field label={es ? "Teléfono de quien recibe" : "Recipient phone"}><Input name="recipientPhone" /></Field>
            </div>
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><Banknote className="h-4 w-4 text-copper" /> {es ? "Pago y totales" : "Payment & totals"}</h2>
            <div className="mt-4 space-y-3">
              <Field label={es ? "Método de pago" : "Payment method"}><Select name="methodId" defaultValue=""><option value="">{es ? "Sin pago registrado" : "No payment yet"}</option>{methods.map((method) => <option key={method.id} value={method.id}>{es ? method.nameEs : method.nameEn}</option>)}</Select></Field>
              <Field label={es ? "Descuento (USD)" : "Discount (USD)"}><Input name="discount" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <Checkbox name="paid" label={es ? "Marcar como pagado" : "Mark as paid"} />
              <Field label={es ? "Nota interna" : "Internal note"}><Textarea name="notesInternal" className="min-h-20" /></Field>
              <Field label={es ? "Nota para el cliente" : "Customer note"}><Textarea name="notesCustomer" className="min-h-20" /></Field>
            </div>
            <button type="submit" className={`${buttonClass} mt-4 w-full`}><Plus className="h-4 w-4" /> {es ? "Crear pedido" : "Create order"}</button>
            <Link href="/admin/pedidos" className={`${buttonGhostClass} mt-2 w-full`}>{es ? "Cancelar" : "Cancel"}</Link>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><ShoppingBag className="h-4 w-4 text-copper" /> {es ? "Productos activos" : "Active products"}</h2>
            <div className="mt-3 max-h-72 space-y-1 overflow-y-auto text-xs">
              {products.slice(0, 40).map((product) => <div key={product.id} className="flex justify-between gap-2 rounded-lg bg-ivory px-2 py-1.5 dark:bg-white/5"><span className="truncate">{es ? product.nameEs : product.nameEn}</span><span className="shrink-0 text-muted">{formatPrice(Number(product.priceUsd))}</span></div>)}
            </div>
          </AdminCard>
        </aside>
      </form>
    </div>
  );
}
