# Propuesta · Panel de administración Yahi@rte

**Estado:** fase 1 implementada en `/admin`. La demo de `/[locale]/admin` redirige al panel real.
**Punto de partida:** `/[locale]/admin` era una demo de solo lectura; no había login, roles, auditoría ni base de datos. El panel actual usa Prisma, sesiones en base de datos y permisos por rol, aislado del sitio público.

## 1. Arquitectura

- **Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind, PostgreSQL + Prisma, Zod.
- **Ruta:** `src/app/admin/**`, con layout propio (sin cabecera/pie públicos), `noindex` y `proxy.ts` de Next 16. El actual `/[locale]/admin` se elimina y redirige a `/admin`.
- **Auth:** email + contraseña (Argon2id), TOTP, códigos por correo y códigos de recuperación. Sesiones en base de datos, inactividad de 15 min con aviso a los 13, «recordarme», listado/cierre remoto y cierre global.
- **Datos:** Prisma + PostgreSQL (Neon, Supabase o Vercel Postgres). Validación Zod en servidor, transacciones para pedidos/stock/pagos y auditoría automática.
- **Archivos:** Vercel Blob; límite de tipo/tamaño, compresión WebP/AVIF y PDFs con la marca.
- **Correo:** Resend o Brevo para transaccionales; Brevo/Mailchimp para campañas. WhatsApp por enlace profundo y, si hay API Business, plantillas.
- **Seguridad:** CSRF, cookies SameSite, cabeceras CSP/HSTS/X-Frame-Options, saneado de HTML, rate limit, bloqueo temporal y registro de intentos.
- **Modo lento/offline:** borradores en IndexedDB/localStorage, autoguardado en servidor, reintentos y aviso al salir con cambios.
- **Idioma/tema:** diccionarios `es/en` del panel, preferencia por usuario y `next-themes` (claro/oscuro/sistema).

## 2. Mapa de pantallas

```text
/admin
  /login  /recuperar  /2fa  /invitacion
  /                                      Inicio
  /pedidos  /pedidos/nuevo  /pedidos/[id]  /pedidos/kanban  /pedidos/carritos
  /entregas  /entregas/calendario  /entregas/rutas  /entregas/mensajeros
  /entregas/zonas  /entregas/reglas
  /pagos  /pagos/comprobantes  /pagos/caja  /pagos/reembolsos
  /catalogo/productos  /catalogo/productos/[id]  /catalogo/productos/importar
  /catalogo/combos  /catalogo/combos/[id]  /catalogo/combos/constructor
  /catalogo/paquetes  /catalogo/inventario  /catalogo/inventario/movimientos
  /catalogo/inventario/proveedores  /catalogo/inventario/assets
  /catalogo/categorias  /catalogo/ocasiones  /catalogo/colecciones
  /catalogo/regalo-ideal
  /eventos  /eventos/[id]  /eventos/calendario  /eventos/presupuestos/[id]
  /eventos/planes  /eventos/servicios  /eventos/portafolio  /eventos/resenas
  /clientes  /clientes/[id]  /clientes/segmentos  /clientes/importar
  /marketing  /marketing/cupones  /marketing/promociones  /marketing/campanas
  /marketing/automatizaciones  /marketing/tarjetas  /marketing/puntos
  /marketing/banners
  /contenido  /contenido/paginas  /contenido/blog  /contenido/politicas
  /contenido/menus  /contenido/media  /contenido/faq
  /seo  /seo/paginas  /seo/redirecciones  /seo/feeds  /seo/auditoria
  /analitica  /analitica/eventos  /analitica/pixeles
  /reportes  /reportes/ventas  /reportes/rentabilidad  /reportes/clientes
  /reportes/eventos  /reportes/inventario  /reportes/marketing
  /reportes/entregas  /reportes/programados
  /comunicaciones  /comunicaciones/bandeja  /comunicaciones/suscriptores
  /comunicaciones/plantillas  /comunicaciones/whatsapp
  /equipo  /equipo/usuarios  /equipo/roles  /equipo/tareas
  /equipo/sesiones  /equipo/auditoria
  /configuracion  /configuracion/negocio  /configuracion/moneda
  /configuracion/zonas  /configuracion/pagos  /configuracion/notificaciones
  /configuracion/correo  /configuracion/integraciones  /configuracion/idiomas
  /configuracion/legal  /configuracion/mantenimiento  /configuracion/apariencia
  /sistema  /sistema/backups  /sistema/importar-exportar  /sistema/papelera
  /sistema/api  /sistema/errores  /sistema/salud
  /ayuda
```

Navegación: menú lateral agrupado y plegable; en móvil barra inferior con Inicio, Pedidos, Eventos y Crear, y el resto en cajón. Barra superior con buscador global, crear rápido, notificaciones, tareas, idioma, tema y usuario. Atajos `G+P`, `G+E`, `N`, `⌘/Ctrl+K`.

## 3. Roles y permisos

**Códigos:** `V` ver · `C` crear · `E` editar · `B` borrar · `X` exportar · `A` aprobar · `—` sin acceso · `V*` solo lo asignado.

| Módulo | Propietario | Administrador | Ventas | Eventos | Inventario | Marketing | Atención | Lectura |
|---|---|---|---|---|---|---|---|---|
| Inicio | V | V | V | V | V | V | V | V |
| Pedidos | VCEBXA | VCEBXA | VCEXA | V | V | V | VCE | V |
| Entregas | VCEBXA | VCEBXA | VCEXA | V | V | V | V | V |
| Pagos | VCEBXA | VCEBXA | VCEXA | VCE | V | V | V | V |
| Catálogo | VCEBXA | VCEBXA | V | V | VCEB | VCE | V | V |
| Combos | VCEBXA | VCEBXA | V | V | V | VCE | V | V |
| Inventario | VCEBXA | VCEBXA | V | V | VCEBXA | V | V | V |
| Eventos | VCEBXA | VCEBXA | VCE | VCEBXA | V | V | VCE | V |
| Clientes | VCEBXA | VCEBXA | VCE | VCEX | V | VCEX | VCE | V |
| Marketing | VCEBXA | VCEBXA | V | V | V | VCEBXA | V | V |
| Contenido | VCEBXA | VCEBXA | V | V | V | VCEBXA | V | V |
| SEO/analítica | VCEBXA | VCEBXA | V | V | V | VCEBXA | V | V |
| Reportes | VCEBXA | VCEBXA | VX | VX | VX | VX | V | V |
| Comunicaciones | VCEBXA | VCEBXA | VCE | VCE | V | VCEBXA | VCEBXA | V |
| Equipo | VCEBXA | VCE | — | — | — | — | — | — |
| Configuración | VCEBXA | VCEBXA | — | — | — | — | — | V |
| Sistema/auditoría | VCEBXA | VX | — | — | — | — | — | — |

**Permisos especiales** (por defecto; editables por rol):

| Permiso | Propietario | Admin | Ventas | Eventos | Inventario | Marketing | Atención |
|---|---|---|---|---|---|---|---|
| Ver costos y márgenes | ✓ | ✓ | — | ✓ (solo eventos) | ✓ | — | — |
| Cambiar precios | ✓ | ✓ | — | — | — | ✓ (con aprobación) | — |
| Confirmar pagos | ✓ | ✓ | ✓ | ✓ | — | — | — |
| Emitir reembolsos | ✓ (A) | ✓ (A) | — | — | — | — | — |
| Exportar clientes | ✓ | ✓ | — | — | — | — | — |
| Cambiar tasa USD/CUP | ✓ (A) | — | — | — | — | — | — |
| Publicar contenido | ✓ | ✓ | — | — | — | ✓ | — |
| Gestionar usuarios | ✓ | ✓ | — | — | — | — | — |
| Exportar auditoría | ✓ | ✓ | — | — | — | — | — |
| Restaurar backups | ✓ | — | — | — | — | — | — |

**Aprobaciones:** descuentos > 15 % o > 50 USD, reembolsos, cambio de tasa, cambios de precio > 10 %, borrado de pedidos pagados y acciones masivas. El umbral se configura en Ajustes. El `AuditLog` es inmutable: sin edición ni borrado, incluso para el propietario.

## 4. Modelo de datos

Convenciones: `id` CUID, `createdAt/updatedAt`, `deletedAt` para papelera, `createdById` en entidades editables, `@@index` en claves de búsqueda y `@@unique` en slugs/códigos.

### Seguridad y equipo
`User`, `Role`, `Permission`, `RolePermission`, `UserPermission`, `Session`, `TwoFactor`, `PasswordResetToken`, `LoginAttempt`, `AuditLog`, `ApprovalRequest`, `Notification`, `Task`, `Comment`, `SavedView`, `ReportSchedule`.

### Catálogo
`Category`, `Occasion`, `Recipient`, `BudgetTier`, `Tag`, `ProductTag`, `Collection`, `CollectionProduct`, `Product`, `ProductImage`, `ProductVariant`, `PersonalizationField`, `ProductRelation`, `ProductFaq`, `ProductZone`, `Combo`, `ComboItem`, `ComboBuilderRule`, `Service`, `PortfolioItem`, `Testimonial`, `Review`.

### Inventario
`Supplier`, `SupplierProduct`, `PurchaseOrder`, `PurchaseOrderItem`, `StockMovement`, `Asset`, `AssetReservation`, `StockCount`, `StockCountItem`.

### Ventas y pagos
`Customer`, `CustomerAddress`, `CustomerDate`, `Order`, `OrderItem`, `OrderStatusHistory`, `PaymentMethod`, `Payment`, `PaymentProof`, `Refund`, `CashClose`, `Coupon`, `CouponRedemption`, `GiftCard`, `GiftCardTransaction`, `LoyaltyAccount`, `LoyaltyTransaction`, `Referral`.

### Logística
`Province`, `Municipality`, `Zone`, `DeliverySlot`, `Courier`, `DeliveryRoute`, `DeliveryRouteOrder`, `BlockedDate`, `PickupLocation`.

### Eventos
`EventRequest`, `Event`, `Quote`, `QuoteItem`, `QuoteVersion`, `Contract`, `EventPayment`, `EventTask`, `EventCost`, `EventStaff`, `EventReview`.

### Marketing y comunicaciones
`Subscriber`, `Segment`, `Campaign`, `Automation`, `AutomationStep`, `EmailTemplate`, `WhatsAppTemplate`, `Banner`, `Popup`, `InboxThread`, `InboxMessage`, `Incident`.

### Contenido, SEO y analítica
`Page`, `Post`, `Policy`, `ContentBlock`, `Faq`, `Menu`, `MenuItem`, `MediaFile`, `Redirect`, `SeoAudit`, `CatalogFeed`, `AnalyticsConfig`, `Pixel`.

### Sistema
`Setting`, `ExchangeRate`, `WebhookEndpoint`, `ApiKey`, `ErrorLog`, `Backup`.

### Relaciones clave
- `Order` → `Customer`, `Municipality`, `DeliverySlot`, `Courier`; `OrderItem` → `Product`/`Combo`/`ProductVariant`.
- `ComboItem` → `Product`/`ProductVariant`; el stock del combo = mínimo de componentes disponibles.
- `EventRequest` → `Event` → `Quote`/`Contract`/`EventTask`/`EventCost`/`EventPayment`.
- `Zone` → `Province` + `Municipality`; `CustomerAddress`, `Order`, `EventRequest` y `PortfolioItem` referencian `Municipality`.
- `AuditLog` guarda `before/after` JSON, actor, IP, user-agent y módulo; sin `updatedAt` ni borrado.
- `Session` y `TwoFactor` se borran en cascada al eliminar el usuario; `AuditLog` conserva el `userId` histórico.

## 5. Geografía de Cuba

Dataset verificado con fuentes públicas (Wikipedia/ISO/Statoids, reconciliado con ONEI): **16 divisiones superiores** (15 provincias + Isla de la Juventud, `CU-99`) y **168 municipios**. Está en `src/data/cuba-geo.ts` para revisión y se sembrará en `Province`/`Municipality` en la fase 1.

- `Province`: `code` único (`CU-01`…`CU-16`, `CU-99`), `name`, `slug`.
- `Municipality`: `provinceId`, `name`, `slug`; `@@unique([provinceId, slug])` porque hay nombres repetidos entre provincias (p. ej. San Luis).
- `Zone` usa `municipalityId`; el selector público y del panel es provincia → municipio.
- `src/data/zones.ts` actual solo cubre 6 provincias y 15 municipios; se migra al dataset completo sin romper los slugs existentes.
- Los códigos de municipio no son oficiales/ISO; no se inventan. Si se necesitan, se añade `hasc` como campo externo documentado.

## 6. Fases

1. **Base:** Prisma/PostgreSQL, migraciones, seed de roles/permisos/geografía/demo, auth + 2FA + sesiones + auditoría, layout `/admin`, i18n/tema, cabeceras y rate limit.
2. **Pedidos, pagos y entregas:** listado/ficha/kanban, estados, comprobantes, reembolsos, caja, zonas, calendario, rutas y mensajeros.
3. **Catálogo, combos e inventario:** productos/variantes/personalización, importación, combos/márgenes, stock, proveedores, assets y reservas.
4. **Eventos y calendario:** solicitudes, presupuestos PDF, aceptación, anticipos, contratos, planificación, costos y reseñas.
5. **Clientes y marketing:** CRM, segmentos, cupones, campañas, automatizaciones, tarjetas de regalo, puntos y bandeja.
6. **Contenido, SEO y analítica:** CMS, páginas/blog/políticas, medios, SEO/GEO, redirecciones, feeds, GA4/PostHog y píxeles.
7. **Reportes, configuración y sistema:** reportes/exportaciones/programados, ajustes, moneda, integraciones, backups, papelera, salud y ayuda.

Cada fase termina con resumen de hecho/pendiente, cómo probarlo, migración y seed. Los datos de ejemplo se marcan `isDemo` y no se mezclan con datos reales.

## 7. Criterios de aceptación

- Cada rol ve y hace solo lo permitido; todo cambio sensible queda en auditoría.
- Pedido: recepción → pago/comprobante → preparación → entrega con foto → notificación al cliente.
- Combo: stock y margen calculados desde componentes; se avisa del componente limitante.
- Evento: solicitud → presupuesto PDF → aceptación → anticipo → planificación → reseña, sin doble reserva de fecha/material.
- Tasa USD/CUP, colección de temporada y banner editables sin ayuda técnica.
- Sesión cerrada por inactividad; modo noche/claro/sistema en todas las pantallas; ES/EN completos.
- Responsive real en móvil, tableta y escritorio; tablas con filtros, columnas, paginación, selección y exportación.
- Reportes exportables y programados por correo.

## 8. Decisiones que necesito antes de programar

1. **PostgreSQL:** ¿Neon, Supabase o Vercel Postgres? Recomiendo Neon o Supabase.
2. **Auth:** ¿Auth.js v5 + Prisma o auth propio? Recomiendo Auth.js v5 para sesiones/correo y TOTP propio.
3. **Correo:** ¿Resend, Brevo o ambos? Recomiendo Resend para transaccional y Brevo para campañas.
4. **Pagos:** empezar con métodos manuales configurables (Transfermóvil, EnZona, Zelle, efectivo) y dejar Tropipay/QvaPay para una integración posterior. ¿De acuerdo?
5. **Alcance de la fase 1:** ¿incluyo migración del catálogo actual (`src/data`) a Prisma y la web pública leyendo de BD con caché, o mantengo la web estática y el panel escribe sobre BD desde el inicio?
6. **Datos demo:** ¿los siembro en producción o solo en desarrollo/preview?

Con tu confirmación de estos seis puntos arranco la fase 1 y entrego migraciones, seed, `.env.example`, README, matriz de permisos y manual de uso.
