#!/usr/bin/env bash
# PreToolUse: el proyecto de logística está bajo NDA, así que public/work/plataforma-logistica/
# no tiene que existir. Bloquea cualquier escritura ahí (Edit/Write) y cualquier comando de
# Bash que mencione esa ruta. Exit 2 => Claude Code cancela la herramienta y muestra stderr.
set -u

input="$(cat)"
target="public/work/plataforma-logistica"

file_path="$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.notebook_path // empty' 2>/dev/null)"
command="$(printf '%s' "$input" | jq -r '.tool_input.command // empty' 2>/dev/null)"

block() {
  printf 'BLOQUEADO por .claude/hooks/protect-nda.sh: %s\n' "$1" >&2
  printf 'El proyecto plataforma-logistica está bajo NDA: sin capturas ni nombre del cliente, solo el diagrama genérico (src/components/LogisticsDiagram.tsx).\n' >&2
  exit 2
}

case "$file_path" in
  *"$target"*) block "no se escriben archivos en $target/ ($file_path)." ;;
esac

case "$command" in
  *"$target"*) block "el comando toca $target/." ;;
esac

exit 0
