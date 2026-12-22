# Mudanza de Vercel al VPS de DonWeb

Objetivo: servir dariogimenez.dev desde el VPS (Docker + Nginx del host, HTTPS con Let's Encrypt)
sin cortar el sitio, y recién al final dar de baja Vercel.

No toca ningún contenedor existente. El portfolio usa solo `127.0.0.1:3040`.

## 1. En el VPS (usuario deploy, SSH puerto 5371)

```bash
git clone https://github.com/dgimenezdeveloper/portafolio-daseg.git ~/apps/portafolio-daseg
cd ~/apps/portafolio-daseg
cp .env.example .env.production
# Completar: NEXT_PUBLIC_SITE_URL=https://dariogimenez.dev, RESEND_API_KEY,
# CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL="Portfolio <web@dariogimenez.dev>",
# NEXT_PUBLIC_UMAMI_WEBSITE_ID, NEXT_PUBLIC_UMAMI_DOMAINS=dariogimenez.dev
docker compose --env-file .env.production up -d --build
curl -sI http://127.0.0.1:3040/ | head -1     # tiene que dar 200
```

## 2. Probar antes de tocar el DNS

Desde tu PC, con un túnel SSH (no cambia nada público):

```bash
ssh -p 5371 -L 3040:127.0.0.1:3040 deploy@IP_DEL_VPS
# y abrir http://localhost:3040
```

Revisar portada, /en, un proyecto y la descarga de los dos CV.

## 3. Nginx y certificado

```bash
sudo cp deploy/nginx/dariogimenez.dev.conf /etc/nginx/sites-available/dariogimenez.dev
# Dejar activo solo el primer bloque (puerto 80) hasta tener el certificado.
sudo ln -s /etc/nginx/sites-available/dariogimenez.dev /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

El certificado se pide cuando el DNS ya apunta al VPS (paso 4). En Cloudflare, el registro
tiene que estar en "DNS only" (nube gris) mientras certbot valida; después se puede volver a
"Proxied" con SSL en modo **Full (strict)**.

```bash
sudo certbot certonly --webroot -w /var/www/certbot -d dariogimenez.dev -d www.dariogimenez.dev
# Activar los bloques 443 y recargar
sudo nginx -t && sudo systemctl reload nginx
```

## 4. Cambio de DNS (Cloudflare)

- `A dariogimenez.dev → IP_DEL_VPS` y `CNAME www → dariogimenez.dev`.
- No tocar los registros MX/TXT de Cloudflare Email Routing ni los de Resend (SPF/DKIM):
  si se borran, deja de llegar el correo a contacto@ y deja de salir el del formulario.
- Bajar el TTL a 5 minutos un día antes ayuda a volver atrás rápido.

## 5. Verificar en producción

- https://dariogimenez.dev y https://www.dariogimenez.dev (redirige) con candado.
- Formulario desde la PC y desde el celular: llega el mail de web@dariogimenez.dev.
- Umami cuenta la visita. Lighthouse en móvil.
- `docker compose logs -f portfolio` sin errores.

## 6. Recién después: Vercel

Dejar Vercel andando una semana como respaldo y después quitar el dominio del proyecto en Vercel
y archivarlo. Volver atrás = cambiar el registro A de Cloudflare a Vercel.

## Actualizar el sitio

```bash
cd ~/apps/portafolio-daseg && git pull && docker compose --env-file .env.production up -d --build
```
