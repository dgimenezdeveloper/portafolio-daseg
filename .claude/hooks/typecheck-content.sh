#!/usr/bin/env bash
# Stop: si hay cambios sin commitear en src/content/, corre `npm run typecheck` antes de que
# Claude dé el turno por terminado. El tipo Dict obliga a que es.ts y en.ts tengan los mismos
# campos y los mismos slugs, así que este es el control de paridad entre idiomas.
# Si falla, exit 2 => Claude sigue trabajando con el error a la vista.
set -u

input="$(cat)"
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd -- "$root" || exit 0

# Evitar bucles: si este Stop ya viene de un bloqueo anterior, no volver a bloquear.
active="$(printf '%s' "$input" | jq -r '.stop_hook_active // false' 2>/dev/null)"
[ "$active" = "true" ] && exit 0

changes="$(git status --porcelain -- src/content 2>/dev/null)"
[ -z "$changes" ] && exit 0

# No repetir el typecheck si el contenido no cambió desde la última corrida exitosa.
stamp="$(git rev-parse --git-path claude-typecheck-content.ok 2>/dev/null)"
hash="$({ git diff HEAD -- src/content; git ls-files --others --exclude-standard -z -- src/content | xargs -0 -r cat; } | sha1sum | cut -d' ' -f1)"
[ -n "$stamp" ] && [ -f "$stamp" ] && [ "$(cat "$stamp")" = "$hash" ] && exit 0

if out="$(timeout 110 npm run --silent typecheck 2>&1)"; then
  [ -n "$stamp" ] && printf '%s' "$hash" > "$stamp"
  exit 0
fi

printf 'Typecheck falló con cambios en src/content/ (¿es.ts y en.ts desparejos?):\n%s\n' "$(printf '%s' "$out" | tail -n 30)" >&2
exit 2
