# Portfolio de Darío Giménez

Sitio personal bilingüe (ES/EN) de Darío Sebastián Giménez, desarrollador full-stack y cofundador de [Folkode](https://www.folkode.com.ar). Muestra servicios para empresas, casos de clientes, proyectos, trayectoria y un formulario de contacto con backend propio.

## Stack

- **Next.js 16** (App Router, `output: "standalone"`), React 19, TypeScript
- **Tailwind CSS 4** con tokens propios en `src/app/globals.css`
- **next-intl** para ruteo por idioma: español en `/`, inglés en `/en` (rutas localizadas: `/proyectos/[slug]` ↔ `/en/projects/[slug]`)
- **next-themes**: modo oscuro por defecto, con opción a claro
- Tipografías self-hosted: Archivo (títulos, ancho expandido), Schibsted Grotesk (texto) y JetBrains Mono (solo el log de la demo)
- **Zod** + **Resend** para el contacto (Server Action)
- **Vitest** para tests

## Estructura

```
src/
  app/
    [locale]/            páginas por idioma (home, proyectos/[slug], 404, imágenes OG)
    sitemap.ts robots.ts icon.svg apple-icon.png
  components/            secciones, header, flujo animado del hero, formulario
  content/               TODO el texto del sitio: es.ts y en.ts (tipados por types.ts)
  i18n/                  configuración de next-intl
  lib/
    contact/             esquema Zod, antispam, rate limit y envío de mail
    seo.ts site.ts og.tsx
  proxy.ts               detección de idioma y redirecciones (antes "middleware")
public/
  cv/                    CVs en PDF (ES y EN), exportados de Google Docs
  work/                  capturas optimizadas en WebP (sin datos personales)
```

## Demo en vivo del hero

`src/components/MarginDemo.tsx` reproduce la lógica de MargenX con datos de ejemplo: al subir el precio de un insumo se recalculan en cascada solo las recetas que lo usan, y las que caen debajo del margen mínimo (30 %) disparan la alerta, como el webhook de n8n del producto real. Se reproduce sola una vez cuando el navegador queda libre después de cargar; con "reducir movimiento" no se anima. Es accesible por teclado y anuncia las alertas a lectores de pantalla.

## Íconos del stack

Salen de un sprite externo (`public/stack-icons.svg`) para no inflar el HTML. Si cambia la lista del stack: `npm run icons`.

## Editar contenido

Todo el texto está en `src/content/es.ts` y `src/content/en.ts`. Cada proyecto es un objeto en `works`; el `slug` tiene que ser igual en los dos idiomas. Las imágenes van en `public/work/<slug>/` en WebP de hasta 1600 px de ancho.

Reglas de contenido: datos defendibles (desarrollo profesional con clientes desde 2025, sin "Senior" ni métricas infladas). El proyecto de logística está bajo NDA: nunca nombrar al cliente ni mostrar capturas.

## Desarrollo

Con VS Code: **Reopen in Container** (`.devcontainer/`, Node LTS). Sin contenedor:

```bash
cp .env.example .env.local
npm ci
npm run dev        # http://localhost:3000
npm run lint && npm run typecheck && npm test
```

Sin `RESEND_API_KEY`, en desarrollo el formulario imprime el mail en la consola en lugar de enviarlo.

## Contacto y antispam

- Validación con Zod en el servidor (los mensajes de error se muestran en el idioma del visitante).
- Honeypot invisible + tiempo mínimo de llenado (2,5 s). A los bots se les responde "enviado" sin mandar nada.
- Rate limit en memoria: 5 envíos cada 10 minutos por IP. Detrás de Nginx hace falta `proxy_set_header X-Real-IP $remote_addr;`. Si algún día corren varias réplicas, mover el límite a Redis.
- El HTML del mail escapa todo lo que escribe el visitante.
- El formulario funciona también sin JavaScript (Server Action con mejora progresiva).

## SEO

Metadata por página e idioma, `canonical` + `hreflang` (`es-AR`, `en`, `x-default`), imágenes Open Graph generadas en el build, JSON-LD `Person` + `ProfessionalService` (y `CreativeWork` en cada proyecto), `sitemap.xml` con alternativas de idioma y `robots.txt`. Definí `NEXT_PUBLIC_SITE_URL` con el dominio final **antes del build**.

## Analítica

Umami Cloud, sin cookies. Se activa con `NEXT_PUBLIC_UMAMI_WEBSITE_ID`. Eventos medidos con `data-umami-event`: clics en contacto, WhatsApp, email, LinkedIn, GitHub, descargas de CV y envío del formulario.

## Producción (standalone)

```bash
npm run build
cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
cd .next/standalone && PORT=3000 HOSTNAME=0.0.0.0 node server.js
```

> **Importante:** arrancá el servidor standalone con `HOSTNAME=0.0.0.0` (dentro del contenedor). Con `HOSTNAME=127.0.0.1` las rutas con idioma entran en un bucle de redirecciones 307. Para no exponer el puerto, publicalo en el host como `127.0.0.1:<puerto>:3000` en docker-compose.

## Licencias

Schibsted Grotesk, Archivo y JetBrains Mono bajo SIL Open Font License (`src/fonts/OFL-LICENSE*.txt`). Íconos de [Simple Icons](https://simpleicons.org) (CC0).
