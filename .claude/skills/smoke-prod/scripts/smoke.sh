#!/usr/bin/env bash
# Smoke test del build standalone, como corre en producción.
#
#   smoke.sh [start]   build + copia de assets + servidor en un puerto libre + chequeos HTTP
#   smoke.sh check     solo los chequeos HTTP contra el servidor ya levantado
#   smoke.sh stop      baja el servidor que levantó este script
#
# Variables:
#   SITE_URL    valor de NEXT_PUBLIC_SITE_URL para el build (default: el dominio de Vercel, como el CI)
#   SKIP_BUILD  =1 para reusar el build existente
set -u

root="$(git rev-parse --show-toplevel)"
cd -- "$root" || exit 1
state="$(cd -- "$(git rev-parse --git-path smoke-prod | xargs dirname)" && pwd)/smoke-prod"
mkdir -p "$state"

SITE_URL="${SITE_URL:-https://portafolio-daseg.vercel.app}"
SITE_URL="${SITE_URL%/}"

# Puertos que no se usan: el 3000 (dev) y los reservados por otros proyectos en el VPS.
FORBIDDEN=" 3000 3010 3011 3020 3021 3030 3031 4000 4001 4173 5174 5433 5435 5436 5437 5678 9010 9011 "

free_port() {
  local p
  for p in $(seq 3040 3099); do
    case "$FORBIDDEN" in *" $p "*) continue ;; esac
    ss -Htln "sport = :$p" 2>/dev/null | grep -q . && continue
    echo "$p"
    return 0
  done
  return 1
}

stop() {
  if [ -f "$state/pid" ]; then
    kill "$(cat "$state/pid")" 2>/dev/null && echo "Servidor detenido (pid $(cat "$state/pid"))."
    rm -f "$state/pid" "$state/port"
  else
    echo "No hay servidor levantado por smoke.sh."
  fi
}

fails=0
pass() { printf '  OK    %s\n' "$1"; }
fail() { printf '  FALLA %s\n' "$1"; fails=$((fails + 1)); }

# expect_status <ruta> <código esperado>: sigue hasta 5 redirecciones para detectar bucles 307.
expect_status() {
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' -L --max-redirs 5 "$base$1")"
  if [ "$code" = "$2" ]; then pass "$1 → $code"; else fail "$1 → $code (esperado $2; 000 suele ser bucle de redirecciones)"; fi
}

expect_body() {
  if curl -s -L --max-redirs 5 "$base$1" | grep -qF -- "$2"; then pass "$1 contiene $2"; else fail "$1 no contiene $2"; fi
}

check() {
  local port
  port="$(cat "$state/port" 2>/dev/null)" || { echo "No hay servidor levantado: corré smoke.sh start"; exit 1; }
  base="http://localhost:$port"
  echo "Chequeos contra $base (NEXT_PUBLIC_SITE_URL=$(cat "$state/site_url"))"
  local site
  site="$(cat "$state/site_url")"

  expect_status / 200
  expect_status /en 200
  expect_status /proyectos/margenx 200
  expect_status /en/projects/margenx 200
  expect_status /proyectos/allmart 200
  expect_status /proyectos/plataforma-logistica 200
  expect_status /proyectos/no-existe 404
  expect_status /proyectos/congreso-unab 404
  expect_status /en/projects/no-existe 404
  expect_status /sitemap.xml 200
  expect_status /robots.txt 200
  # Las OG del idioma por defecto viven en /es/... (el proxy las excluye de la reescritura).
  expect_status /es/opengraph-image 200
  expect_status /en/opengraph-image 200
  expect_status /es/proyectos/margenx/opengraph-image 200
  # Ojo: Next sirve la OG en la ruta interna, sin localizar (/en/proyectos/..., no /en/projects/...).
  expect_status /en/proyectos/margenx/opengraph-image 200

  # Las og:image que anuncian las páginas tienen que responder (sacando el dominio del build).
  local page og
  for page in / /en /proyectos/margenx /en/projects/margenx; do
    og="$(curl -s -L "$base$page" | grep -oE 'property="og:image" content="[^"]+' | sed -E 's#.*content="https?://[^/]+##')"
    if [ -n "$og" ]; then expect_status "$og" 200; else fail "$page no tiene og:image"; fi
  done
  expect_status /stack-icons.svg 200
  expect_status /cv/dario-gimenez-cv-es.pdf 200

  # Assets de _next/static servidos (falla típica si no se copió .next/static).
  local asset
  asset="$(curl -s "$base/" | grep -oE '/_next/static/[^"]+\.(css|js)' | head -n1)"
  if [ -n "$asset" ]; then expect_status "$asset" 200; else fail "no se encontró ningún asset de /_next/static en la home"; fi

  # Una captura optimizada por next/image.
  expect_status "/_next/image?url=%2Fwork%2Fmargenx%2Flanding.webp&w=1200&q=75" 200

  # SEO con la URL incrustada en el build.
  expect_body / "rel=\"canonical\" href=\"$site"
  expect_body / 'hrefLang="en"'
  expect_body /sitemap.xml "$site/en/projects/margenx"
  expect_body /robots.txt "$site/sitemap.xml"

  # Contenido que no tiene que aparecer.
  local body
  for page in / /en /proyectos/allmart /en/projects/allmart /sitemap.xml; do
    body="$(curl -sf -L --max-redirs 5 "$base$page")" || { fail "$page no respondió"; continue; }
    if printf '%s' "$body" | grep -qiE 'allmartbazar|congreso|UNaB Logistics'; then
      fail "$page menciona allmartbazar o el Congreso"
    else
      pass "$page sin allmartbazar ni el Congreso"
    fi
  done

  echo
  if [ "$fails" -eq 0 ]; then echo "Smoke OK. Servidor en $base (pid $(cat "$state/pid")). Bajalo con: smoke.sh stop"; else echo "$fails chequeo(s) fallaron."; fi
  [ "$fails" -eq 0 ]
}

start() {
  stop >/dev/null
  if [ "${SKIP_BUILD:-0}" != "1" ]; then
    echo "Build con NEXT_PUBLIC_SITE_URL=$SITE_URL ..."
    NEXT_PUBLIC_SITE_URL="$SITE_URL" npm run build > "$state/build.log" 2>&1 || {
      tail -n 40 "$state/build.log"
      echo "El build falló (log completo: $state/build.log)."
      exit 1
    }
    tail -n 25 "$state/build.log"
  fi
  [ -f .next/standalone/server.js ] || { echo "No existe .next/standalone/server.js"; exit 1; }
  rm -rf .next/standalone/public .next/standalone/.next/static
  cp -r public .next/standalone/
  cp -r .next/static .next/standalone/.next/

  local port
  port="$(free_port)" || { echo "No hay puertos libres entre 3040 y 3099"; exit 1; }
  # HOSTNAME=0.0.0.0 como en el contenedor: con 127.0.0.1 hay bucle de 307 en las rutas con idioma.
  # setsid + </dev/null: que el servidor no herede la terminal (si no, el script nunca devuelve el control).
  (
    cd .next/standalone || exit 1
    PORT="$port" HOSTNAME=0.0.0.0 setsid node server.js </dev/null >"$state/server.log" 2>&1 &
    echo $! >"$state/pid"
  )
  echo "$port" > "$state/port"
  echo "$SITE_URL" > "$state/site_url"

  local i
  for i in $(seq 1 30); do
    curl -s -o /dev/null "http://localhost:$port/" && break
    sleep 0.5
  done
  check
}

case "${1:-start}" in
  start) start ;;
  check) check ;;
  stop) stop ;;
  *) echo "Uso: smoke.sh [start|check|stop]"; exit 1 ;;
esac
