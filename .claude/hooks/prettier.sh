#!/usr/bin/env bash
# PostToolUse (Edit|Write): formatea con Prettier (printWidth 120 + orden de clases de Tailwind)
# el archivo que se acaba de editar, si es del repo y Prettier lo soporta. Nunca falla.
#
# Ojo: corre en paralelo con el hook global de `eslint --fix`. Con la config de Next casi nunca
# hay autofixes, así que en la práctica no se pisan; si alguna vez pasa, `npm run format` lo arregla.
set -u

input="$(cat)"
file_path="$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty' 2>/dev/null)"
[ -z "$file_path" ] && exit 0
[ -f "$file_path" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
case "$file_path" in
  "$root"/*) ;;
  *) exit 0 ;;
esac
case "$file_path" in
  */node_modules/*|*/.next/*|*/package-lock.json) exit 0 ;;
  *.ts|*.tsx|*.js|*.mjs|*.cjs|*.jsx|*.css|*.md|*.json|*.yml|*.yaml) ;;
  *) exit 0 ;;
esac

prettier="$root/node_modules/.bin/prettier"
[ -x "$prettier" ] || exit 0

( cd -- "$root" && timeout 25 "$prettier" --write --log-level silent -- "$file_path" ) >/dev/null 2>&1
exit 0
