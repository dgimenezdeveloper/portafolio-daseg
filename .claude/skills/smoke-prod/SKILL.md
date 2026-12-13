---
name: smoke-prod
description: Prueba el build standalone como en producción (NEXT_PUBLIC_SITE_URL definido, HOSTNAME=0.0.0.0, puerto libre distinto del 3000) con chequeos HTTP y un recorrido con Playwright en desktop y mobile, claro y oscuro. Uso: /smoke-prod [SITE_URL]
disable-model-invocation: true
argument-hint: "[SITE_URL]"
---

# Smoke test del build de producción

Argumento opcional: `$ARGUMENTS` = valor de `NEXT_PUBLIC_SITE_URL` para el build. Si no viene, se usa `https://portafolio-daseg.vercel.app` (lo mismo que el CI). Las `NEXT_PUBLIC_*` se incrustan en el build: para verificar el dominio final, pasalo acá.

## 1. Build, servidor y chequeos HTTP

```bash
SITE_URL=<url> .claude/skills/smoke-prod/scripts/smoke.sh start
```

El script:

- buildea con `NEXT_PUBLIC_SITE_URL` (el log queda en `.git/smoke-prod/build.log`)
- copia `public` y `.next/static` a `.next/standalone/`
- levanta `node server.js` con `HOSTNAME=0.0.0.0` en el primer puerto libre entre 3040 y 3099, salteando el 3000 y los reservados del VPS
- chequea:
  - las rutas en los dos idiomas y los 404
  - que no haya bucles de redirección
  - sitemap, robots, las imágenes OG y los assets de `/_next/static`
  - `next/image`
  - canonical y hreflang con la URL del build
  - que no queden menciones a contenido retirado

`smoke.sh check` repite los chequeos y `smoke.sh stop` baja el servidor. El servidor queda corriendo para el paso 2.

Si algo falla, mostrá el chequeo y las últimas líneas de `.git/smoke-prod/server.log`.

## 2. Recorrido con Playwright

Usá la URL que imprimió el script, `http://localhost:<puerto>`. En cada combinación:

- desktop 1440×900 y mobile 390×844
- tema oscuro (el default) y claro (con el botón del header)

recorré:

1. La home completa, haciendo scroll hasta el final:
   - el hero con la demo de MargenX (el slider recalcula y las barras viran a magenta bajo el 30 %)
   - Servicios, Clientes, Otros proyectos (con el hover de la preview en desktop), Stack, Trayectoria y Contacto
2. `/en` y el cambio de idioma desde el header.
3. Una página de proyecto con capturas (`/proyectos/margenx`), la de un work bajo NDA (`/proyectos/plataforma-logistica`, solo el diagrama) y un 404.
4. En mobile, el menú: abrir, navegar y cerrar con Escape.

En cada página revisá `browser_console_messages`: cero errores. Sacá capturas de lo que se vea mal y de las secciones que cambiaron.

No envíes el formulario de contacto contra el build local salvo que Darío lo pida. Sin `RESEND_API_KEY` solo imprime el mail en el log.

## 3. Cierre

- `smoke.sh stop`.
- Reportá una tabla con los chequeos HTTP y una lista de hallazgos del recorrido (página, viewport, tema, qué pasa y captura).
- Lighthouse, si Darío lo pide, siempre 3 corridas por página y la mediana.
