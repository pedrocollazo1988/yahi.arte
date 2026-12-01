# Yahi@rte · Decoración & Eventos

Tienda online de regalos, combos y decoración de eventos en Cuba. Construida con Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS. Incluye **español e inglés en todas las páginas**, **tema día / noche / sistema**, carrito persistente, checkout, solicitud de eventos, buscador de regalo ideal, armador de combos, panel de administración y base SEO/GEO/PWA.

## Qué incluye

- **Tienda**: portada, catálogo con filtros (categoría, ocasión, destinatario, presupuesto), orden, buscador, ficha de producto, ofertas y combos con niveles Esencial / Especial / Premium.
- **Regalos**: buscador guiado de 4 pasos, armador de combo con precio en vivo, personalización con vista previa, lista de deseos y entrega programada.
- **Carrito y checkout**: carrito persistente en el dispositivo, cupón `HOLA5`, tres tipos de pedido (para mí / para regalar / desde el exterior), zonas y tarifas, métodos de pago locales (Tropipay, Transfermóvil, EnZona, Zelle, efectivo) y subida de comprobante (solo nombre de archivo en la demo).
- **Eventos**: formulario guiado en 4 pasos, consulta de disponibilidad, guardado de la solicitud y panel de seguimiento.
- **Panel de administración**: `/admin` con login propio, roles y permisos, 2FA, sesiones, dashboard, pedidos, entregas, pagos, productos, inventario, eventos, clientes, equipo, auditoría, configuración y geografía de Cuba. Interfaz bilingüe ES/EN y tema claro/oscuro/sistema.
- **Tema**: claro, oscuro y sistema con `next-themes` (sin parpadeo y respetando `prefers-color-scheme`).
- **Idiomas**: rutas `/es` y `/en`, selector en cabecera, `hreflang`, `lang` correcto y contenido bilingüe en datos y UI.
- **SEO/GEO**: metadatos únicos, canonical, Open Graph, Twitter Card, JSON-LD (LocalBusiness, WebSite, Product, BreadcrumbList, FAQPage, Service), `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, manifest PWA e imagen OG 1200×630.
- **Accesibilidad y rendimiento**: foco visible, enlace «Saltar al contenido», etiquetas, `alt`, botones ≥ 40 px, `prefers-reduced-motion`, JS inicial ~105–132 kB.

## Arranque local

```bash
npm install
npm run dev
# http://localhost:3000  → redirige a /es
```

Producción:

```bash
npm run build
npm start
```

## Variables de entorno

Copia `.env.example` a `.env.local` y ajusta:

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Dominio público (canonical, sitemap, OG). |
| `NEXT_PUBLIC_WHATSAPP` | Número con código de país, sin `+`. |
| `NEXT_PUBLIC_EMAIL` | Correo de contacto. |
| `NEXT_PUBLIC_INSTAGRAM` / `NEXT_PUBLIC_FACEBOOK` | Redes sociales. |
| `NEXT_PUBLIC_CUP_RATE` | Tasa USD → CUP mostrada al cliente. |
| `DATABASE_URL` | Base de datos. SQLite en local; Postgres (Neon/Supabase) en Vercel. |
| `AUTH_SECRET` | Secreto de sesiones y tokens. Genera uno con `openssl rand -base64 32`. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Cuenta propietaria creada por `npm run db:seed`. |
| `SEED_DEMO` | `true` crea los usuarios y datos de demostración. |
| `RESEND_API_KEY` / `EMAIL_FROM` | Correo transaccional del panel. |
| `BREVO_API_KEY` | Opcional: email marketing. |
| `BLOB_READ_WRITE_TOKEN` | Opcional: subida de imágenes a Vercel Blob. |
| `CRON_SECRET` | Protección de tareas programadas de Vercel. |

> El panel usa Prisma y una base de datos real. En Vercel configura `DATABASE_URL` de Postgres. El build solo genera el cliente y compila; antes del primer uso ejecuta `npm run db:deploy` y `npm run db:seed` contra la base de producción para crear las tablas, la propietaria y los roles.

## Despliegue en Vercel

El proyecto ya incluye `vercel.json` y está preparado para Vercel. El despliegue real requiere una cuenta/token de Vercel (no hay credenciales en este entorno).

**Opción A · CLI**

```bash
npm i -g vercel
vercel login
vercel link
vercel env add NEXT_PUBLIC_SITE_URL
vercel env add NEXT_PUBLIC_WHATSAPP
vercel --prod
```

**Opción B · GitHub + Vercel**

1. Sube el repositorio a GitHub.
2. En Vercel: **Add New → Project → Import Git Repository**.
3. Framework: **Next.js** (detectado automáticamente).
4. Añade las variables de entorno de `.env.example`.
5. Deploy. Cada push a la rama conectada genera un preview.

**Checklist post-deploy**

- Configura `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL` y `ADMIN_PASSWORD` en Vercel.
- Con la URL de producción en `DATABASE_URL`, ejecuta `npm run db:deploy` y `npm run db:seed` una vez.
- Actualiza `NEXT_PUBLIC_SITE_URL` con el dominio final y vuelve a desplegar.
- Añade el dominio en **Settings → Domains**.
- Si el preview tiene Deployment Protection, crea un **Protection Bypass** para QA automatizado.
- Verifica `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` y `/opengraph-image`.
- Envía el sitemap a Google Search Console y Bing Webmaster Tools.

## Idiomas

- Rutas: `/es/...` y `/en/...`.
- El middleware redirige `/` y rutas sin idioma a `/es` (o `/en` según `Accept-Language`).
- Todos los textos viven en `src/lib/i18n.ts` (UI) y `src/data/index.ts` (catálogo, combos, servicios, FAQ, políticas y guías) con pares `{ es, en }`.
- Para añadir un idioma: agrega el código en `locales`, completa los pares y crea la carpeta de contenido.

## Tema día / noche / sistema

`src/components/theme-provider.tsx` usa `next-themes` con `attribute="class"` y `defaultTheme="system"`. El selector de cabecera permite día, noche y sistema; la preferencia se guarda en el dispositivo.

## Panel de administración

Ruta: `/admin`. Es independiente del sitio público, tiene `noindex` y no comparte cabecera ni carrito.

**Primer acceso**

```bash
npm run db:seed
# admin@yahi-arte.com / YahiAdmin2026!  (cámbialos con ADMIN_EMAIL y ADMIN_PASSWORD)
```

Con `SEED_DEMO=true` se crean además usuarios de demostración (`Demo2026!`) para cada rol.

**Incluye**

- Login con contraseña, bloqueo por intentos, recuperación por correo, 2FA TOTP y códigos de recuperación.
- Sesiones en base de datos, cierre por inactividad y cierre remoto.
- Roles: propietario, administración, ventas, eventos, inventario, marketing, atención al cliente y solo lectura. Permisos por módulo y página «sin permiso».
- Dashboard con ventas, embudo de eventos, entregas del día, tareas y stock bajo.
- Pedidos: listado, filtros, búsqueda, detalle, cambio de estado, pago y exportación CSV.
- Productos e inventario: alta, edición, imágenes, variantes, movimientos y stock.
- Eventos: solicitudes, estados, presupuestos, anticipos y tareas.
- Clientes, equipo, auditoría, configuración, moneda/tasa y geografía de Cuba (16 provincias, 168 municipios y zonas de entrega).
- Perfil: datos, contraseña, 2FA y sesiones activas.
- Idioma ES/EN y tema claro/oscuro/sistema, con preferencia guardada.

Las secciones de la fase 2 (entregas, pagos, marketing, contenido, reportes y comunicaciones) ya aparecen en la navegación con su control de acceso y una pantalla de «fase 2»; se completan sobre la misma base.

## Datos y contenido

- Catálogo de ejemplo: 12 productos, 6 combos, 6 servicios, 8 montajes de portafolio, 6 testimonios, 10 preguntas frecuentes, 5 políticas y 3 guías.
- El logo oficial vive en `public/logo.png`, con los recortes `public/logo-wordmark.png` (cabecera y pie) y `public/logo-mark.png` (marca floral). Los iconos de la app y de la PWA se generan desde `src/app/icon.png`, `src/app/apple-icon.png`, `public/icon-192.png` y `public/icon-512.png`. Para cambiar la identidad, sustituye esos PNG manteniendo los nombres y las proporciones.
- Los datos de contacto son marcadores de posición (`[DIRECCIÓN]`, `[WHATSAPP]`). Cámbialos antes de publicar.

## Estructura

```
prisma/
  schema.prisma          # usuarios, roles, catálogo, pedidos, eventos, geografía
  seed.ts                # propietaria, roles, demo y datos iniciales
src/
  app/
    [locale]/            # páginas bilingües (SSG)
    admin/               # panel: login, dashboard y módulos
    api/                 # pedidos, eventos, newsletter, contacto, sesión
    layout.tsx           # html/body y sincronización de idioma
  components/admin/      # shell, tablas, formularios y acciones del panel
  lib/                   # auth, permisos, auditoría, Prisma, i18n, SEO
  middleware.ts          # idioma público y protección de /admin
```

## Rutina mensual SEO / GEO

1. Revisa si la marca aparece en respuestas de asistentes de IA (ChatGPT, Perplexity, Gemini).
2. Valida el JSON-LD con Rich Results Test y Schema Validator.
3. Actualiza precios, disponibilidad y preguntas frecuentes.
4. Revisa `sitemap.xml` y Search Console (cobertura, Core Web Vitals).
5. Añade una guía nueva por ocasión o zona y enlázala desde catálogo y servicios.

## Siguientes pasos recomendados

- Completar las pantallas de fase 2: entregas, pagos, marketing, contenido, reportes y comunicaciones.
- Pasarelas de pago reales (Tropipay/QvaPay) con verificación de firma.
- Vercel Blob o R2 para imágenes y comprobantes.
- Brevo/Resend para correos transaccionales y flujos de carrito abandonado.
- GA4/PostHog con los eventos del documento de producto.
- Programar copias de seguridad de la base de datos y rotar `AUTH_SECRET`.

---

Hecho para Yahi@rte Decoración & Eventos. Los textos legales son borradores de ejemplo y deben validarse antes de publicar.
