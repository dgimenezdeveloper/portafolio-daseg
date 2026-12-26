# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Portfolio personal bilingüe (ES/EN) de Darío Giménez. Next.js 16 App Router + React 19 + TypeScript, Tailwind CSS 4, next-intl, next-themes, Zod + Resend. Los comentarios y la documentación están en español rioplatense: mantené ese estilo.

## Comandos

```bash
npm ci                      # la primera vez: cp .env.example .env.local
npm run dev                 # http://localhost:3000
npm run lint                # eslint . (next core-web-vitals + typescript)
npm run typecheck           # tsc --noEmit
npm test                    # vitest run (tests/**/*.test.ts, entorno node)
npx vitest run tests/contact.test.ts -t "isLikelyBot"   # un archivo / un solo test
npm run format              # prettier (printWidth 120, ordena clases de Tailwind)
npm run icons               # regenera public/stack-icons.svg desde la lista de ids en scripts/build-icons.mjs
npm run build               # salida standalone
```

El CI (`.github/workflows/ci.yml`) corre lint → typecheck → test → build en cada PR y en cada push a `main`.

## Arquitectura

**El contenido no está en los mensajes de next-intl.** next-intl se usa solo para ruteo e idioma (`src/i18n/request.ts` devuelve `messages: {}`). Todo el texto del sitio vive en los diccionarios tipados `src/content/es.ts` y `src/content/en.ts`, ambos con el tipo `Dict` de `src/content/types.ts`; los componentes obtienen el texto con `getDict(locale)` / `getWork(locale, slug)` de `src/content/index.ts`. Agregar un campo de texto implica tocar `types.ts` y los dos archivos de idioma.

**Proyectos (`works`)**: cada entrada de `Dict.works` es un `Work`; el `slug` tiene que pertenecer a la unión `WorkSlug` y ser idéntico en los dos idiomas. `workSlugs` (derivado de `es`) alimenta `generateStaticParams` de `/proyectos/[slug]` y de su imagen OG, con `dynamicParams = false`: un slug desconocido da 404. Las capturas van en `public/work/<slug>/` en WebP de hasta 1600 px de ancho.

**Ruteo** (`src/i18n/routing.ts`): idiomas `es` (por defecto, sin prefijo) y `en` (`/en`), `localePrefix: "as-needed"`, rutas localizadas (`/proyectos/[slug]` ↔ `/en/projects/[slug]`). Para los links usá los helpers de `src/i18n/navigation.ts`. La detección de idioma corre en `src/proxy.ts` (el middleware renombrado de Next 16); su matcher excluye `api`, `_next`, archivos con extensión y las rutas `opengraph-image`. `src/app/[locale]/[...rest]/page.tsx` fuerza el 404 localizado. Las páginas llaman a `setRequestLocale(locale)` para el renderizado estático.

**SEO** centralizado en `src/lib/seo.ts` (`alternatesFor` arma canonical + hreflang `es-AR`/`en`/`x-default`; JSON-LD `Person`/`ProfessionalService`/`CreativeWork`) y `src/lib/site.ts` (URL del sitio y datos de contacto). Resolución de la URL: `NEXT_PUBLIC_SITE_URL` > `VERCEL_PROJECT_PRODUCTION_URL` > localhost, y queda fijada en el build. Las imágenes OG se generan por idioma y por proyecto con `src/lib/og.tsx`. `sitemap.ts` y `robots.ts` están en la raíz de `src/app/` (fuera de `[locale]`).

**Formulario de contacto**: Server Action `sendContact` en `src/app/[locale]/actions.ts`, con mejora progresiva (funciona sin JS). Flujo: honeypot + tiempo mínimo de llenado (a los bots se les responde `"sent"` sin enviar nada; con Turnstile activo, la falta de marca de tiempo también es bot) → esquema Zod (`src/lib/contact/schema.ts`, devuelve claves de campo para que los errores salgan en el idioma del visitante) → rate limit en memoria por IP (`rate-limit.ts`, 5 cada 10 min; lee `X-Real-IP`, válido solo con una réplica) → Cloudflare Turnstile validado en el servidor (`turnstile.ts`, solo si hay `TURNSTILE_SECRET_KEY`; widget en `src/components/Turnstile.tsx`) → filtro de spam masivo (`looksLikeBulkSpam`: link + frase para darse de baja) → `email.ts` (escapa todo lo que escribe el visitante; sin `RESEND_API_KEY` imprime el mail en consola). Los módulos de `src/lib/contact/` importan `server-only`; Vitest lo reemplaza por `tests/server-only-stub.ts`.

**Temas**: next-themes con `attribute="class"`, oscuro por defecto y sin seguir la preferencia del sistema. Tailwind 4 usa `@custom-variant dark (&:where(.dark, .dark *))`; los tokens de color son variables CSS en `src/app/globals.css` (`:root` = claro, `.dark` = oscuro, mapeadas con `@theme inline`). Todo color nuevo se define en los dos. Las animaciones tienen que respetar `prefers-reduced-motion` (ver el patrón existente en `globals.css` y `MarginDemo.tsx`).

**Tipografías** self-hosted en woff2 dentro de `src/fonts/`, cargadas con `next/font/local` en `src/app/[locale]/layout.tsx` (Archivo para títulos, Schibsted Grotesk para texto, JetBrains Mono solo para el log de la demo del hero).

**Íconos del stack**: salen de un sprite SVG externo (`public/stack-icons.svg`) generado desde `simple-icons`, no inline; `TechIcon` referencia los símbolos por id.

## Reglas de contenido

- Datos defendibles: desarrollo profesional con clientes desde 2025, sin "Senior" ni métricas infladas.
- El proyecto de logística (`plataforma-logistica`) está bajo NDA: nunca nombrar al cliente ni agregar capturas.
- `site.whatsapp` es el número personal; el de Folkode no va ahí.

## Producción

Build standalone: después de `npm run build`, copiar `public` y `.next/static` dentro de `.next/standalone/` y correr `node server.js` con `HOSTNAME=0.0.0.0`. Con `HOSTNAME=127.0.0.1` las rutas con idioma entran en un bucle de redirecciones 307.
