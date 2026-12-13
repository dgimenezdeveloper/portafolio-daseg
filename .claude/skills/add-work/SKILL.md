---
name: add-work
description: Agrega un trabajo nuevo al portfolio (works en es.ts y en.ts, slug en WorkSlug, capturas WebP ≤1600 px en public/work/<slug>/), revisando antes que las capturas y los alt no tengan datos personales. Uso: /add-work <slug> [rutas de capturas]
disable-model-invocation: true
argument-hint: <slug> [capturas...]
---

# Agregar un trabajo al portfolio

Argumentos: `$ARGUMENTS` (primero el slug en kebab-case, después las rutas de las capturas originales, si hay).

Leé antes `CLAUDE.md` (sección "Reglas de contenido") y mirá un work existente parecido en `src/content/es.ts` como modelo.

## 1. Datos del trabajo

Si falta algo, preguntáselo a Darío en una sola tanda. No inventes datos:

- `kind`: `client` o `project`
- nombre, qué es (una línea) y contexto (para quién y qué problema resuelve)
- `status` (uno de `WorkStatus` en `src/content/types.ts`), rol, período, stack
- `built`, y `next` si corresponde
- links: `live`, `repo`, `demo`
- si es un cliente bajo NDA

Reglas que no se negocian:

- Datos defendibles. Nada de "Senior", años de experiencia inflados ni métricas sin respaldo ("500+ usuarios", "100 % satisfechos"). Si Darío da una cifra, preguntá de dónde sale.
- **NDA**: `nda: true`, `shots: []`, sin `links` y sin nombre del cliente. No se crea `public/work/<slug>/` (un test lo controla). `plataforma-logistica` nunca lleva capturas.

## 2. Revisión de privacidad de las capturas (antes de convertir)

Abrí cada captura original con Read y revisala entera buscando:

- nombres y apellidos de personas (socios, clientes, empleados, usuarios logueados, autores de comentarios)
- DNI, CUIT, emails, teléfonos, direcciones, patentes, números de pedido o de tarjeta
- fotos de personas, firmas, avatares con foto
- URLs de entornos internos, tokens, IPs, paneles de admin con datos reales
- nombres de clientes de Folkode o de socios que no deban aparecer

Por cada captura, mostrale a Darío una tabla con: zona (descripción y coordenadas aproximadas `x,y,ancho,alto` en píxeles del original), qué dato es y la propuesta: **difuminar**, **recortar** o **descartar la captura**. Si no encontrás nada, decilo explícitamente.

**No conviertas nada hasta que Darío apruebe la propuesta.** Después generá una vista previa:

```bash
node .claude/skills/add-work/scripts/to-webp.mjs <slug> <original> --name <nombre> \
  --blur x,y,w,h [--blur ...] [--crop x,y,w,h] --preview
```

Abrí la vista previa con Read, verificá que el dato ya no se lea y mostrásela. Con su OK, corré el mismo comando sin `--preview`: escribe en `public/work/<slug>/` (WebP, ancho ≤ 1600 px, sin metadatos) e imprime el `Shot` con `width` y `height` reales.

## 3. Texto alternativo

Escribí el `alt` de cada captura en español y en inglés: qué pantalla es y qué muestra ("Back-office de Allmart: ficha de producto con stock y variantes").

- **Sin nombres de personas** ni datos de ninguna persona, aunque se vean en la imagen original.
- El nombre del producto o del cliente sí puede ir, salvo bajo NDA.
- Sin "imagen de" ni "captura de".

Antes de seguir, buscá en los alt nuevos palabras con mayúscula inicial que no sean el producto, el cliente o un término técnico, y confirmá que ninguna sea un nombre propio de persona.

## 4. Código

1. Agregá el slug a la unión `WorkSlug` en `src/content/types.ts`.
2. Agregá la entrada en `src/content/es.ts` y en `src/content/en.ts`, con el **mismo slug, el mismo orden, las mismas capturas, el mismo `status` y el mismo `nda`** (los tests de `tests/content.test.ts` lo controlan). El texto en español, en rioplatense.
3. Si el stack suma una tecnología nueva con ícono, agregá su id en `scripts/build-icons.mjs` y corré `npm run icons`.

## 5. Verificación

```bash
npm run lint && npm run typecheck && npm test
```

Después, con `npm run dev` y Playwright, abrí `/proyectos/<slug>`, `/en/projects/<slug>` y `/proyectos/<slug>/opengraph-image`. Revisá la home (sección Clientes u Otros proyectos, incluido el hover de la preview) en desktop y mobile, en claro y oscuro.

Mostrale el diff a Darío antes de commitear. Commit convencional en español, sin coautoría.
