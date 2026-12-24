# Antispam del formulario de contacto

El formulario recibía mensajes de campañas de venta masiva (por ejemplo, ofertas de "outreach" con link para
darse de baja) a pesar del campo trampa y del tiempo mínimo de llenado. Para cortarlos, el envío pasa por estas
barreras, en este orden (`src/app/[locale]/actions.ts`):

1. **Campo trampa** (`website`, oculto) y **tiempo mínimo de llenado** (2,5 s). Con Turnstile activo, un envío
   sin marca de tiempo también cuenta como bot (el formulario ya necesita JS para el widget).
2. **Validación de campos** (Zod) y **rate limit** por IP.
3. **Cloudflare Turnstile validado en el servidor**: la Server Action manda el token a
   `https://challenges.cloudflare.com/turnstile/v0/siteverify` con la clave secreta. Sin esto, un bot que postea
   directo a la acción se saltea el widget del navegador. Se exige solo si `TURNSTILE_SECRET_KEY` tiene valor.
4. **Filtro de spam masivo**: un mensaje con un link y una frase para darse de baja (`unsubscribe`, `opt out`,
   `darse de baja`…) se descarta. Es una regla angosta a propósito para no perder consultas reales.

A los bots (pasos 1 y 4) se les responde "enviado" sin mandar nada, para no darles señal. Si Turnstile falla,
la persona ve un error que le pide reintentar o escribir por WhatsApp.

## Crear las claves de Turnstile (una sola vez)

1. Entrá a <https://dash.cloudflare.com/> (la cuenta gratuita alcanza; el dominio **no** tiene que estar en
   Cloudflare).
2. Menú **Turnstile** → **Add widget**.
3. Nombre: `Portfolio contacto`. **Hostnames**: `dariogimenez.dev` y `www.dariogimenez.dev` (si querés probar en
   las previews de Vercel, agregá también ese dominio).
4. **Widget mode**: `Managed` (la mayoría de las personas no ve ningún desafío).
5. Guardá y copiá la **Site Key** (pública) y la **Secret Key** (privada, no la compartas ni la subas al repo).

## Cargarlas en Vercel

1. Proyecto en Vercel → **Settings** → **Environment Variables**.
2. Agregá, para **Production** (y **Preview** si sumaste el hostname de las previews):
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = la Site Key
   - `TURNSTILE_SECRET_KEY` = la Secret Key (marcala como **Sensitive**)
3. **Redeploy** del último deploy: la Site Key se incrusta en el build, así que sin redeploy no aparece el widget.

Cargá las dos juntas. Si solo está la secret, el servidor exige un token que el navegador no puede generar y
nadie puede enviar el formulario. Si solo está la site key, el widget aparece pero el servidor no lo valida.

## Probar

- Local: en `.env.local` usá las claves de prueba de Cloudflare (`1x00000000000000000000AA` y
  `1x0000000000000000000000000000000AA`), que siempre pasan.
- Producción: después del redeploy, mandá un mensaje real desde el celular y confirmá que llega el mail. En
  los logs de la función de Vercel aparecen las líneas `[contact] Turnstile rechazó el envío` y
  `[contact] Descartado por parecer spam masivo` cuando se frena algo.
