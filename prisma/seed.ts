import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { cubaProvinces } from "../src/data/cuba-geo";
import { categories, combos, guides, occasions, portfolio, products, recipients, services, testimonials } from "../src/data";
import { defaultGoogleReviewsConfig, defaultSections, googleReviewsSettingKey } from "../src/lib/site-content";

const prisma = new PrismaClient();

const MODULES = [
  "dashboard",
  "orders",
  "deliveries",
  "payments",
  "catalog",
  "combos",
  "inventory",
  "events",
  "customers",
  "marketing",
  "content",
  "seo",
  "reports",
  "communications",
  "team",
  "settings",
  "system",
  "audit"
] as const;

const ACTIONS = ["view", "create", "edit", "delete", "export", "approve"] as const;

const SPECIAL_PERMISSIONS = [
  ["costs.view", "Ver costos y márgenes"],
  ["prices.edit", "Cambiar precios"],
  ["payments.confirm", "Confirmar pagos"],
  ["refunds.issue", "Emitir reembolsos"],
  ["customers.export", "Exportar clientes"],
  ["exchange.edit", "Cambiar tasa USD/CUP"],
  ["content.publish", "Publicar contenido"],
  ["users.manage", "Gestionar usuarios"],
  ["audit.export", "Exportar auditoría"],
  ["backups.restore", "Restaurar copias de seguridad"]
] as const;

const key = (module: string, action: string) => `${module}.${action}`;

const allKeys = [
  ...MODULES.flatMap((module) => ACTIONS.map((action) => key(module, action))),
  ...SPECIAL_PERMISSIONS.map(([permission]) => permission)
];

const roleKeys: Record<string, string[]> = {
  OWNER: allKeys,
  ADMIN: allKeys.filter((permission) => !["exchange.edit", "backups.restore", "team.delete", "system.create", "system.edit", "system.delete"].includes(permission)),
  SALES: [
    "dashboard.view",
    "orders.view", "orders.create", "orders.edit", "orders.export", "orders.approve",
    "deliveries.view", "deliveries.create", "deliveries.edit", "deliveries.export", "deliveries.approve",
    "payments.view", "payments.create", "payments.edit", "payments.export", "payments.approve",
    "catalog.view", "combos.view", "inventory.view",
    "events.view", "events.create", "events.edit",
    "customers.view", "customers.create", "customers.edit",
    "marketing.view", "content.view", "seo.view",
    "reports.view", "reports.export",
    "communications.view", "communications.create", "communications.edit",
    "payments.confirm"
  ],
  EVENTS: [
    "dashboard.view", "orders.view", "deliveries.view",
    "payments.view", "payments.create", "payments.edit",
    "catalog.view", "combos.view", "inventory.view",
    "events.view", "events.create", "events.edit", "events.delete", "events.export", "events.approve",
    "customers.view", "customers.create", "customers.edit", "customers.export",
    "marketing.view", "content.view", "seo.view",
    "reports.view", "reports.export",
    "communications.view", "communications.create", "communications.edit",
    "costs.view", "payments.confirm"
  ],
  INVENTORY: [
    "dashboard.view", "orders.view", "deliveries.view", "payments.view",
    "catalog.view", "catalog.create", "catalog.edit", "catalog.delete",
    "combos.view",
    "inventory.view", "inventory.create", "inventory.edit", "inventory.delete", "inventory.export", "inventory.approve",
    "events.view", "customers.view", "marketing.view", "content.view", "seo.view",
    "reports.view", "reports.export", "communications.view", "costs.view"
  ],
  MARKETING: [
    "dashboard.view", "orders.view", "deliveries.view", "payments.view",
    "catalog.view", "catalog.create", "catalog.edit",
    "combos.view", "combos.create", "combos.edit",
    "inventory.view", "events.view",
    "customers.view", "customers.create", "customers.edit", "customers.export",
    "marketing.view", "marketing.create", "marketing.edit", "marketing.delete", "marketing.export", "marketing.approve",
    "content.view", "content.create", "content.edit", "content.delete", "content.export", "content.approve",
    "seo.view", "seo.create", "seo.edit", "seo.delete", "seo.export", "seo.approve",
    "reports.view", "reports.export",
    "communications.view", "communications.create", "communications.edit", "communications.delete", "communications.export", "communications.approve",
    "prices.edit", "content.publish"
  ],
  SUPPORT: [
    "dashboard.view",
    "orders.view", "orders.create", "orders.edit",
    "deliveries.view", "payments.view",
    "catalog.view", "combos.view", "inventory.view",
    "events.view", "events.create", "events.edit",
    "customers.view", "customers.create", "customers.edit",
    "marketing.view", "content.view", "seo.view", "reports.view",
    "communications.view", "communications.create", "communications.edit", "communications.delete", "communications.export", "communications.approve"
  ],
  READONLY: [
    "dashboard.view", "orders.view", "deliveries.view", "payments.view",
    "catalog.view", "combos.view", "inventory.view", "events.view",
    "customers.view", "marketing.view", "content.view", "seo.view",
    "reports.view", "communications.view", "settings.view"
  ]
};

const roleSeed = [
  ["OWNER", "Propietario", "Owner", "Control total del negocio y del panel."],
  ["ADMIN", "Administrador", "Administrator", "Gestiona la operación diaria y el equipo."],
  ["SALES", "Ventas y pedidos", "Sales & orders", "Pedidos, pagos y entregas."],
  ["EVENTS", "Eventos", "Events", "Solicitudes, presupuestos y montajes."],
  ["INVENTORY", "Inventario", "Inventory", "Productos, stock, proveedores y activos."],
  ["MARKETING", "Marketing y contenido", "Marketing & content", "Campañas, contenido, SEO y analítica."],
  ["SUPPORT", "Atención al cliente", "Customer support", "Bandeja, incidencias y clientes."],
  ["READONLY", "Solo lectura", "Read only", "Consulta sin modificar datos."]
] as const;

async function seedPermissions() {
  for (const module of MODULES) {
    for (const action of ACTIONS) {
      await prisma.permission.upsert({
        where: { key: key(module, action) },
        update: { module, action },
        create: { key: key(module, action), module, action }
      });
    }
  }
  for (const [permission, description] of SPECIAL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: permission },
      update: { module: "special", action: "special", description },
      create: { key: permission, module: "special", action: "special", description }
    });
  }
}

async function seedRoles() {
  const permissions = await prisma.permission.findMany();
  const byKey = new Map(permissions.map((permission) => [permission.key, permission.id]));
  const roles = new Map<string, string>();
  for (const [roleKey, nameEs, nameEn, description] of roleSeed) {
    const role = await prisma.role.upsert({
      where: { key: roleKey },
      update: { nameEs, nameEn, description },
      create: { key: roleKey, nameEs, nameEn, description, isSystem: true }
    });
    roles.set(roleKey, role.id);
    for (const permission of roleKeys[roleKey] ?? []) {
      const permissionId = byKey.get(permission);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: { allowed: true },
        create: { roleId: role.id, permissionId, allowed: true }
      });
    }
  }
  return roles;
}

async function seedUsers(roles: Map<string, string>) {
  const ownerEmail = process.env.ADMIN_EMAIL ?? "admin@yahi-arte.com";
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (process.env.NODE_ENV === "production" && !configuredPassword) {
    throw new Error("ADMIN_PASSWORD es obligatorio para sembrar en producción");
  }
  const ownerPassword = configuredPassword ?? "YahiAdmin2026!";
  if (ownerPassword.length < 10) throw new Error("ADMIN_PASSWORD debe tener al menos 10 caracteres");
  const ownerRole = roles.get("OWNER");
  if (!ownerRole) throw new Error("Falta el rol OWNER");

  const owner = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: { roleId: ownerRole, status: "ACTIVE" },
    create: {
      email: ownerEmail,
      name: "Propietaria Yahi@rte",
      passwordHash: await bcrypt.hash(ownerPassword, 12),
      roleId: ownerRole,
      locale: "ES",
      theme: "SYSTEM",
      status: "ACTIVE"
    }
  });

  if (process.env.SEED_DEMO !== "true" || process.env.NODE_ENV === "production") {
    return { owner, demoUsers: [] as { email: string; role: string }[] };
  }

  const demo = [
    ["administrador@yahi-arte.com", "Administración", "ADMIN"],
    ["ventas@yahi-arte.com", "Ventas", "SALES"],
    ["eventos@yahi-arte.com", "Eventos", "EVENTS"],
    ["inventario@yahi-arte.com", "Inventario", "INVENTORY"],
    ["marketing@yahi-arte.com", "Marketing", "MARKETING"],
    ["atencion@yahi-arte.com", "Atención al cliente", "SUPPORT"],
    ["lectura@yahi-arte.com", "Contador", "READONLY"]
  ] as const;
  const passwordHash = await bcrypt.hash("Demo2026!", 12);
  for (const [email, name, roleKey] of demo) {
    const roleId = roles.get(roleKey);
    if (!roleId) continue;
    await prisma.user.upsert({
      where: { email },
      update: { roleId, status: "ACTIVE" },
      create: { email, name, passwordHash, roleId, locale: "ES", theme: "SYSTEM", status: "ACTIVE", isDemo: true }
    });
  }
  return { owner, demoUsers: demo.map(([email, , role]) => ({ email, role })) };
}

async function seedGeography() {
  for (const province of cubaProvinces) {
    const row = await prisma.province.upsert({
      where: { code: province.code },
      update: { name: province.name, slug: province.slug },
      create: { code: province.code, name: province.name, slug: province.slug }
    });
    for (const municipality of province.municipalities) {
      await prisma.municipality.upsert({
        where: { provinceId_slug: { provinceId: row.id, slug: municipality.slug } },
        update: { name: municipality.name },
        create: { provinceId: row.id, name: municipality.name, slug: municipality.slug }
      });
    }
  }
  return { provinces: await prisma.province.count(), municipalities: await prisma.municipality.count() };
}

async function seedSettings() {
  const settings = [
    ["business", { name: "Yahi@rte Decoración & Eventos", email: "yahiarte02@gmail.com", phone: "+53 5 3221563", address: "Artemisa, Cuba", whatsapp: "+53 5 3221563", instagram: "https://www.instagram.com/yahiarte/", hours: "Lun–Sáb, 9:00–18:00" }],
    ["currency", { base: "USD", quote: "CUP", rate: 350, rounding: "nearest", lastUpdated: new Date().toISOString() }],
    ["notifications", { newOrder: true, paymentReview: true, newEvent: true, lowStock: true, channel: "panel" }],
    ["maintenance", { enabled: false, message: "Estamos actualizando la tienda. Volvemos pronto." }],
    ["appearance", { accent: "candy", serif: "Playfair Display", sans: "Inter" }]
  ] as const;
  for (const [key, value] of settings) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  const rate = await prisma.exchangeRate.findFirst({ where: { base: "USD", quote: "CUP" } });
  if (!rate) await prisma.exchangeRate.create({ data: { base: "USD", quote: "CUP", rate: 350 } });

  const methods = [
    ["transfermovil", "Transfermóvil", "Transfermóvil", "Transfiere a la cuenta y sube el comprobante.", true, 0],
    ["enzona", "EnZona", "EnZona", "Paga desde EnZona y comparte el comprobante.", true, 2.5],
    ["zelle", "Zelle", "Zelle", "Envía por Zelle y adjunta la captura.", true, 0],
    ["cash", "Efectivo contra entrega", "Cash on delivery", "Paga en efectivo al recibir.", true, 0],
    ["cash_store", "Efectivo en el local", "Cash at store", "Paga en efectivo al recoger.", true, 0],
    ["tropipay", "Tropipay", "Tropipay", "Enlace de pago seguro por pedido.", false, 3.5]
  ] as const;
  for (const [key, nameEs, nameEn, instructions, active, commissionPct] of methods) {
    await prisma.paymentMethod.upsert({
      where: { key },
      update: { nameEs, nameEn, instructions, active, commissionPct },
      create: { key, nameEs, nameEn, instructions, active, commissionPct }
    });
  }

  const slots = [
    ["Mañana", "09:00", "12:00", 20],
    ["Tarde", "13:00", "17:00", 20],
    ["Noche", "17:00", "20:00", 12]
  ] as const;
  for (const [name, startTime, endTime, capacity] of slots) {
    const existing = await prisma.deliverySlot.findFirst({ where: { name } });
    if (!existing) await prisma.deliverySlot.create({ data: { name, startTime, endTime, capacity } });
  }

  const couriers = [
    ["Mensajero Centro", "+53 5555 1001", 2.5],
    ["Mensajero Oeste", "+53 5555 1002", 3]
  ] as const;
  for (const [name, phone, costPerDeliveryUsd] of couriers) {
    const existing = await prisma.courier.findFirst({ where: { name } });
    if (!existing) await prisma.courier.create({ data: { name, phone, costPerDeliveryUsd } });
  }

  const feeByProvince: Record<string, { fee: number; days: number }> = {
    "la-habana": { fee: 3, days: 1 },
    matanzas: { fee: 6, days: 2 },
    "villa-clara": { fee: 8, days: 3 },
    camaguey: { fee: 9, days: 3 },
    "santiago-de-cuba": { fee: 10, days: 3 },
    "pinar-del-rio": { fee: 8, days: 2 }
  };
  for (const [slug, config] of Object.entries(feeByProvince)) {
    const province = await prisma.province.findUnique({ where: { slug }, include: { municipalities: true } });
    if (!province) continue;
    for (const municipality of province.municipalities) {
      await prisma.zone.upsert({
        where: { municipalityId_name: { municipalityId: municipality.id, name: "Entrega estándar" } },
        update: { shippingFeeUsd: config.fee, estimatedDays: config.days, active: true },
        create: { provinceId: province.id, municipalityId: municipality.id, name: "Entrega estándar", shippingFeeUsd: config.fee, estimatedDays: config.days, active: true }
      });
    }
  }
}

async function seedCatalog() {
  const categoryMap = new Map<string, string>();
  for (const [index, category] of categories.entries()) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { nameEs: category.name.es, nameEn: category.name.en, position: index },
      create: { slug: category.slug, nameEs: category.name.es, nameEn: category.name.en, position: index }
    });
    categoryMap.set(category.slug, row.id);
  }

  const occasionMap = new Map<string, string>();
  for (const [index, occasion] of occasions.entries()) {
    const row = await prisma.occasion.upsert({
      where: { slug: occasion.slug },
      update: { nameEs: occasion.name.es, nameEn: occasion.name.en, position: index },
      create: { slug: occasion.slug, nameEs: occasion.name.es, nameEn: occasion.name.en, position: index }
    });
    occasionMap.set(occasion.slug, row.id);
  }

  const recipientMap = new Map<string, string>();
  for (const [index, recipient] of recipients.entries()) {
    const row = await prisma.recipient.upsert({
      where: { slug: recipient.slug },
      update: { nameEs: recipient.name.es, nameEn: recipient.name.en, position: index },
      create: { slug: recipient.slug, nameEs: recipient.name.es, nameEn: recipient.name.en, position: index }
    });
    recipientMap.set(recipient.slug, row.id);
  }

  for (const product of products) {
    const categoryId = categoryMap.get(product.category);
    if (!categoryId) continue;
    const row = await prisma.product.upsert({
      where: { sku: product.code },
      update: {
        nameEs: product.name.es,
        nameEn: product.name.en,
        priceUsd: product.price,
        stock: product.stock,
        status: product.stock > 0 ? "ACTIVE" : "SOLD_OUT",
        isDemo: true
      },
      create: {
        slug: product.slug,
        sku: product.code,
        nameEs: product.name.es,
        nameEn: product.name.en,
        shortEs: product.short.es,
        shortEn: product.short.en,
        descriptionEs: product.description.es,
        descriptionEn: product.description.en,
        priceUsd: product.price,
        compareAtUsd: product.compareAt,
        stock: product.stock,
        lowStockThreshold: 8,
        status: product.stock > 0 ? "ACTIVE" : "SOLD_OUT",
        categoryId,
        prepDays: product.prepDays,
        measures: product.measures.es,
        contents: product.contents.es,
        publishedAt: new Date(),
        isDemo: true
      }
    });
    for (const occasion of product.occasions) {
      const occasionId = occasionMap.get(occasion);
      if (occasionId) await prisma.productOccasion.upsert({ where: { productId_occasionId: { productId: row.id, occasionId } }, update: {}, create: { productId: row.id, occasionId } });
    }
    for (const recipient of product.recipients) {
      const recipientId = recipientMap.get(recipient);
      if (recipientId) await prisma.productRecipient.upsert({ where: { productId_recipientId: { productId: row.id, recipientId } }, update: {}, create: { productId: row.id, recipientId } });
    }
    for (const tagName of product.tags) {
      const tagSlug = tagName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const tag = await prisma.tag.upsert({ where: { slug: tagSlug }, update: { nameEs: tagName, nameEn: tagName }, create: { slug: tagSlug, nameEs: tagName, nameEn: tagName } });
      await prisma.productTag.upsert({ where: { productId_tagId: { productId: row.id, tagId: tag.id } }, update: {}, create: { productId: row.id, tagId: tag.id } });
    }
  }

  const productRows = await prisma.product.findMany({ select: { id: true, nameEs: true, priceUsd: true, costUsd: true } });
  const byName = new Map(productRows.map((product) => [product.nameEs, product]));
  for (const combo of combos) {
    const row = await prisma.combo.upsert({
      where: { slug: combo.slug },
      update: {
        nameEs: combo.name.es,
        nameEn: combo.name.en,
        priceUsd: combo.prices.special,
        priceEssentialUsd: combo.prices.essential,
        pricePremiumUsd: combo.prices.premium,
        icon: combo.icon,
        tone: combo.tone,
        visible: true,
        isDemo: true
      },
      create: {
        slug: combo.slug,
        nameEs: combo.name.es,
        nameEn: combo.name.en,
        descriptionEs: combo.description.es,
        descriptionEn: combo.description.en,
        level: "special",
        pricingMode: "fixed",
        priceUsd: combo.prices.special,
        priceEssentialUsd: combo.prices.essential,
        pricePremiumUsd: combo.prices.premium,
        icon: combo.icon,
        tone: combo.tone,
        visible: true,
        isDemo: true
      }
    });
    for (const item of combo.items) {
      const product = byName.get(item.es);
      if (!product) continue;
      const existing = await prisma.comboItem.findFirst({ where: { comboId: row.id, productId: product.id } });
      if (!existing) await prisma.comboItem.create({ data: { comboId: row.id, productId: product.id, quantity: 1 } });
    }
  }

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: { nameEs: service.name.es, nameEn: service.name.en, priceFromUsd: service.priceFrom, icon: service.icon, tone: service.tone },
      create: {
        slug: service.slug,
        nameEs: service.name.es,
        nameEn: service.name.en,
        shortEs: service.short.es,
        shortEn: service.short.en,
        descriptionEs: service.description.es,
        descriptionEn: service.description.en,
        includes: service.includes.map((item) => item.es),
        priceFromUsd: service.priceFrom,
        icon: service.icon,
        tone: service.tone
      }
    });
  }

  for (const item of portfolio) {
    const existing = await prisma.portfolioItem.findFirst({ where: { titleEs: item.title.es } });
    if (!existing) {
      await prisma.portfolioItem.create({
        data: {
          titleEs: item.title.es,
          titleEn: item.title.en,
          eventType: item.type,
          style: item.style,
          colors: item.color,
          coverUrl: "/logo-mark.png",
          clientPermission: true,
          visible: true
        }
      });
    }
  }

  for (const testimonial of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { name: testimonial.name } });
    if (!existing) {
      await prisma.testimonial.create({
        data: { name: testimonial.name, event: testimonial.event.es, quote: testimonial.quote.es, rating: testimonial.rating, status: "approved", featured: true }
      });
    }
  }
}

async function seedContentSections() {
  for (const section of defaultSections) {
    await prisma.siteSection.upsert({
      where: { pageKey_sectionKey: { pageKey: section.pageKey, sectionKey: section.sectionKey } },
      update: {},
      create: {
        pageKey: section.pageKey,
        sectionKey: section.sectionKey,
        eyebrowEs: section.eyebrowEs,
        eyebrowEn: section.eyebrowEn,
        titleEs: section.titleEs,
        titleEn: section.titleEn,
        textEs: section.textEs,
        textEn: section.textEn,
        ctaLabelEs: section.ctaLabelEs,
        ctaLabelEn: section.ctaLabelEn,
        ctaHref: section.ctaHref,
        imageUrl: section.imageUrl,
        settings: section.settings as Prisma.InputJsonValue,
        position: section.position,
        visible: section.visible ?? true
      }
    });
  }
}

async function seedBlogPosts() {
  for (const [index, guide] of guides.slice(0, 6).entries()) {
    const body = guide.sections.map((section) => `## ${section.h.es}\n\n${section.p.es}`).join("\n\n");
    await prisma.post.upsert({
      where: { slug: guide.slug },
      update: {},
      create: {
        slug: guide.slug,
        title: guide.title.es,
        excerpt: guide.excerpt.es,
        body,
        category: "Guías",
        status: "published",
        publishedAt: new Date(guide.date),
        seoTitle: guide.title.es,
        seoDescription: guide.excerpt.es,
        coverImage: index % 2 === 0 ? "/logo-mark.png" : null
      }
    });
  }
}

async function seedGoogleReviewsConfig() {
  const existing = await prisma.setting.findUnique({ where: { key: googleReviewsSettingKey } });
  if (!existing) {
    await prisma.setting.create({
      data: {
        key: googleReviewsSettingKey,
        value: {
          ...defaultGoogleReviewsConfig,
          placeName: "Yahi@rte Decoración & Eventos",
          lastSyncedAt: null
        }
      }
    });
  }
}

async function seedDemoData(ownerId: string) {
  if (process.env.NODE_ENV === "production") return;
  const paymentMethod = await prisma.paymentMethod.findUnique({ where: { key: "transfermovil" } });
  const slot = await prisma.deliverySlot.findFirst({ where: { name: "Tarde" } });
  const havana = await prisma.province.findUnique({ where: { slug: "la-habana" }, include: { municipalities: true } });
  const municipalities = havana?.municipalities ?? [];
  const productRows = await prisma.product.findMany({ take: 8, orderBy: { createdAt: "asc" } });
  if (!paymentMethod || !slot || municipalities.length === 0 || productRows.length === 0) return;

  const customerSeed = [
    ["Marta Pérez", "marta@example.com", "+53 5555 2001", "gifts"],
    ["Carlos Ruiz", "carlos@example.com", "+53 5555 2002", "events"],
    ["Ana Gómez", "ana@example.com", "+53 5555 2003", "both"],
    ["Luis Fernández", "luis@example.com", "+53 5555 2004", "gifts"],
    ["Yamila Torres", "yamila@example.com", "+53 5555 2005", "events"]
  ] as const;
  const customers = [];
  for (const [name, email, phone, type] of customerSeed) {
    let customer = await prisma.customer.findFirst({ where: { phone } });
    if (!customer) {
      customer = await prisma.customer.create({
        data: { name, email, phone, type, isDemo: true, consentEmail: true, consentWhatsapp: true, consentAt: new Date(), source: "demo" }
      });
    }
    customers.push(customer);
  }

  const statuses = ["PENDING", "PAYMENT_REVIEW", "PAID", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "DELIVERED", "CANCELLED", "PAID", "PAID", "DELIVERED"] as const;
  for (let index = 0; index < 12; index += 1) {
    const code = `DEMO-${String(index + 1).padStart(4, "0")}`;
    const existing = await prisma.order.findUnique({ where: { code } });
    if (existing) continue;
    const customer = customers[index % customers.length];
    const status = statuses[index];
    const paymentStatus = status === "PAID" || status === "PREPARING" || status === "READY" || status === "OUT_FOR_DELIVERY" || status === "DELIVERED" ? "PAID" : status === "PAYMENT_REVIEW" ? "REVIEW" : status === "CANCELLED" ? "REFUNDED" : "PENDING";
    const chosen = [productRows[index % productRows.length], productRows[(index + 2) % productRows.length]];
    const items = chosen.map((product, itemIndex) => ({ product, quantity: itemIndex === 0 ? 1 : 2 }));
    const subtotal = items.reduce((total, item) => total + Number(item.product.priceUsd) * item.quantity, 0);
    const shipping = 3;
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - (11 - index));
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + (index % 5) - 1);
    const order = await prisma.order.create({
      data: {
        code,
        customerId: customer.id,
        buyerName: customer.name,
        buyerEmail: customer.email,
        buyerPhone: customer.phone,
        recipientName: index % 3 === 0 ? "Destinatario sorpresa" : customer.name,
        recipientPhone: customer.phone,
        address: `Calle ${100 + index}, ${municipalities[index % municipalities.length].name}`,
        provinceId: havana?.id,
        municipalityId: municipalities[index % municipalities.length].id,
        deliveryDate,
        slotId: slot.id,
        orderType: index % 3 === 0 ? "GIFT" : index % 5 === 0 ? "ABROAD" : "SELF",
        channel: index % 4 === 0 ? "WHATSAPP" : "WEB",
        status,
        paymentStatus,
        subtotalUsd: subtotal,
        shippingUsd: shipping,
        totalUsd: subtotal + shipping,
        costUsd: items.reduce((total, item) => total + Number(item.product.costUsd ?? 0) * item.quantity, 0),
        notesInternal: index === 1 ? "Confirmar comprobante por WhatsApp." : null,
        isDemo: true,
        createdAt,
        items: { create: items.map((item) => ({ productId: item.product.id, name: item.product.nameEs, quantity: item.quantity, unitPriceUsd: item.product.priceUsd, costUsd: item.product.costUsd ?? 0 })) },
        history: { create: { toStatus: status, note: "Pedido de demostración", notifyCustomer: false } }
      }
    });
    if (paymentStatus === "PAID") {
      await prisma.payment.create({ data: { orderId: order.id, methodId: paymentMethod.id, amountUsd: subtotal + shipping, status: "PAID", paidAt: createdAt } });
    }
    if (paymentStatus === "REVIEW") {
      await prisma.paymentProof.create({ data: { orderId: order.id, fileUrl: "/logo-mark.png", status: "pending" } });
    }
  }

  const eventSeed = [
    ["Boda íntima en Vedado", "boda", 45, "QUOTE_SENT", 1800],
    ["Quinceañero en Miramar", "quinceanero", 80, "CONFIRMED", 2600],
    ["Baby shower en Playa", "baby-shower", 30, "NEW", 900],
    ["Cumpleaños corporativo", "corporativo", 60, "CONTACTED", 1500],
    ["Bautizo familiar", "bautizo", 25, "LOST", 700]
  ] as const;
  for (const [index, [title, type, guests, status, budget]] of eventSeed.entries()) {
    const code = `EV-${String(index + 1).padStart(4, "0")}`;
    const existing = await prisma.eventRequest.findUnique({ where: { code } });
    if (existing) continue;
    const customer = customers[index % customers.length];
    const municipality = municipalities[(index + 2) % municipalities.length];
    const date = new Date();
    date.setDate(date.getDate() + 14 + index * 7);
    const request = await prisma.eventRequest.create({
      data: {
        code,
        customerId: customer.id,
        contactName: customer.name,
        email: customer.email ?? "evento@example.com",
        phone: customer.phone,
        eventType: type,
        eventDate: date,
        place: `Salón ${title}`,
        municipalityId: municipality.id,
        guests,
        style: "Elegante y cálido",
        colors: "Champán, blanco y verde",
        budgetUsd: budget,
        status,
        priority: index === 0 ? "high" : "medium",
        isDemo: true,
        notes: "Solicitud de demostración."
      }
    });
    if (status === "CONFIRMED" || status === "QUOTE_SENT") {
      const event = await prisma.event.create({
        data: {
          requestId: request.id,
          customerId: customer.id,
          date,
          startTime: "10:00",
          endTime: "18:00",
          venue: `Salón ${title}`,
          municipalityId: municipality.id,
          guests,
          status: status === "CONFIRMED" ? "confirmed" : "tentative",
          totalUsd: budget,
          depositUsd: budget * 0.3,
          balanceUsd: budget * 0.7
        }
      });
      if (status === "QUOTE_SENT") {
        await prisma.quote.create({
          data: {
            eventId: event.id,
            status: "SENT",
            validUntil: new Date(Date.now() + 7 * 86400000),
            subtotalUsd: budget,
            totalUsd: budget,
            items: { create: [{ description: "Montaje integral", quantity: 1, unitPriceUsd: budget }] }
          }
        });
      }
    }
  }

  const tasks = [
    ["Confirmar pago de DEMO-0002", "Revisar comprobante de Transfermóvil.", "HIGH"],
    ["Preparar ramo de orquídeas", "Pedido DEMO-0004 para entrega en la tarde.", "MEDIUM"],
    ["Llamar a Marta por boda", "Confirmar número de invitados.", "URGENT"],
    ["Actualizar fotos de portafolio", "Subir fotos del último montaje.", "LOW"]
  ] as const;
  for (const [title, description, priority] of tasks) {
    const existing = await prisma.task.findFirst({ where: { title } });
    if (!existing) await prisma.task.create({ data: { title, description, priority, assigneeId: ownerId, createdById: ownerId } });
  }

  const notificationCount = await prisma.notification.count({ where: { userId: ownerId } });
  if (notificationCount === 0) {
    await prisma.notification.createMany({
      data: [
        { userId: ownerId, type: "order", title: "Nuevo pedido DEMO-0002", body: "Pago por confirmar", href: "/admin/pedidos" },
        { userId: ownerId, type: "event", title: "Nueva solicitud de evento", body: "Baby shower en Playa", href: "/admin/eventos" },
        { userId: ownerId, type: "stock", title: "Stock bajo", body: "Hay productos por debajo del umbral", href: "/admin/catalogo/productos" }
      ]
    });
  }

  const auditCount = await prisma.auditLog.count();
  if (auditCount === 0) {
    await prisma.auditLog.create({
      data: { userId: ownerId, actorEmail: "seed@yahi-arte.com", module: "system", action: "seed", entity: "demo", after: { note: "Datos de demostración cargados" } }
    });
  }
}

async function main() {
  console.log("Sembrando permisos y roles…");
  await seedPermissions();
  const roles = await seedRoles();
  console.log("Sembrando usuarios…");
  const { owner, demoUsers } = await seedUsers(roles);
  console.log("Sembrando geografía de Cuba…");
  const geo = await seedGeography();
  console.log(`  ${geo.provinces} provincias / ${geo.municipalities} municipios`);
  console.log("Sembrando ajustes, pagos, zonas y catálogo…");
  await seedSettings();
  await seedCatalog();
  console.log("Sembrando contenido editable, blog y reseñas de Google…");
  await seedContentSections();
  await seedBlogPosts();
  await seedGoogleReviewsConfig();
  if (process.env.SEED_DEMO === "true" && process.env.NODE_ENV !== "production") {
    console.log("Sembrando datos de demostración…");
    await seedDemoData(owner.id);
  }
  console.log("Seed completado.");
  console.log(`Acceso propietario: ${owner.email}`);
  if (demoUsers.length) console.log(`Usuarios demo: ${demoUsers.map((user) => `${user.email} (${user.role})`).join(", ")} · contraseña Demo2026!`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
