#!/usr/bin/env bash
# Instalador / sincronizador do harness de agentes do morrisonkuhlsen.com.
# Inspirado em scripts/convert.sh e scripts/install.sh de msitarzewski/agency-agents.
#
# Uso:
#   bash agents/scripts/install.sh --tool claude-project   # .claude/agents/ (padrão)
#   bash agents/scripts/install.sh --tool claude-global    # ~/.claude/agents/ (prefixo mk-)
#   bash agents/scripts/install.sh --tool cursor           # .cursor/rules/mk-*.mdc
#   bash agents/scripts/install.sh --tool gemini           # .gemini/agents/
#   bash agents/scripts/install.sh --tool all              # claude-project + cursor + gemini
#   bash agents/scripts/install.sh --list                  # lista agentes disponíveis

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AGENTS_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
REPO_ROOT="$(cd "${AGENTS_ROOT}/.." && pwd)"

DIVISIONS=("estrategia" "conteudo" "design" "engenharia" "seo" "qualidade")
TOOL="claude-project"
LIST_ONLY=0
CLEAN=0

usage() {
  cat <<'EOF'
Uso: bash agents/scripts/install.sh [opções]

Opções:
  --tool <alvo>   Alvo de instalação:
                    claude-project (padrão) -> .claude/agents/<nome>.md
                    claude-global           -> ~/.claude/agents/mk-<nome>.md
                    cursor                  -> .cursor/rules/mk-<nome>.mdc
                    gemini                  -> .gemini/agents/<nome>.md
                    all                     -> claude-project + cursor + gemini
  --clean         Remove arquivos antigos do harness no destino antes de instalar
  --list          Lista todos os agentes descobertos e sai
  -h, --help      Mostra esta ajuda
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --tool)
      TOOL="${2:-}"
      shift 2
      ;;
    --clean)
      CLEAN=1
      shift
      ;;
    --list)
      LIST_ONLY=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Erro: opção desconhecida '$1'" >&2
      usage >&2
      exit 1
      ;;
  esac
done

# Descobre apenas arquivos .md de agentes (que possuem frontmatter YAML com "name:")
discover_agents() {
  local div file
  for div in "${DIVISIONS[@]}"; do
    [[ -d "${AGENTS_ROOT}/${div}" ]] || continue
    for file in "${AGENTS_ROOT}/${div}"/*.md; do
      [[ -f "$file" ]] || continue
      if head -n 1 "$file" | grep -qx -- "---" && head -n 15 "$file" | grep -q "^name:"; then
        echo "$file"
      fi
    done
  done
}

extract_field() {
  local file="$1"
  local field="$2"
  awk -v f="$field" '
    NR == 1 && $0 == "---" { in_fm = 1; next }
    in_fm && $0 == "---" { exit }
    in_fm && $0 ~ "^" f ":" {
      sub("^" f ":[[:space:]]*", "")
      gsub(/^"|"$|^\x27|\x27$/, "")
      print
      exit
    }
  ' "$file"
}

strip_frontmatter() {
  local file="$1"
  awk '
    NR == 1 && $0 == "---" { in_fm = 1; next }
    in_fm && $0 == "---" { in_fm = 0; next }
    !in_fm { print }
  ' "$file"
}

if [[ "$LIST_ONLY" -eq 1 ]]; then
  printf "%-32s %-12s %s\n" "AGENTE" "SETOR" "DESCRIÇÃO"
  printf "%-32s %-12s %s\n" "------" "-----" "---------"
  while IFS= read -r file; do
    name="$(extract_field "$file" "name")"
    div="$(extract_field "$file" "division")"
    emoji="$(extract_field "$file" "emoji")"
    desc="$(extract_field "$file" "description")"
    printf "%s %-29s %-12s %s\n" "$emoji" "$name" "$div" "$desc"
  done < <(discover_agents)
  exit 0
fi

install_markdown_target() {
  local dest_dir="$1"
  local prefix="$2"
  local label="$3"
  local count=0

  mkdir -p "$dest_dir"
  if [[ "$CLEAN" -eq 1 ]]; then
    if [[ -n "$prefix" ]]; then
      rm -f "${dest_dir}/${prefix}"*.md
    else
      rm -f "${dest_dir}"/*.md
    fi
  fi

  while IFS= read -r file; do
    local name dest
    name="$(extract_field "$file" "name")"
    dest="${dest_dir}/${prefix}${name}.md"
    if [[ -n "$prefix" ]]; then
      # Ajusta o campo name: no frontmatter para incluir o prefixo no escopo global
      awk -v p="$prefix" '
        NR == 1 && $0 == "---" { in_fm = 1; print; next }
        in_fm && $0 == "---" { in_fm = 0; print; next }
        in_fm && /^name:/ { sub(/^name:[[:space:]]*/, "name: " p); print; next }
        { print }
      ' "$file" > "$dest"
    else
      cp "$file" "$dest"
    fi
    count=$((count + 1))
  done < <(discover_agents)

  echo "✓ ${label}: ${count} agentes instalados em ${dest_dir}"
}

install_cursor_target() {
  local dest_dir="${REPO_ROOT}/.cursor/rules"
  local count=0

  mkdir -p "$dest_dir"
  if [[ "$CLEAN" -eq 1 ]]; then
    rm -f "${dest_dir}"/mk-*.mdc
  fi

  while IFS= read -r file; do
    local name desc dest
    name="$(extract_field "$file" "name")"
    desc="$(extract_field "$file" "description")"
    dest="${dest_dir}/mk-${name}.mdc"
    {
      echo "---"
      echo "description: \"${desc}\""
      echo "alwaysApply: false"
      echo "---"
      strip_frontmatter "$file"
    } > "$dest"
    count=$((count + 1))
  done < <(discover_agents)

  echo "✓ Cursor: ${count} regras (.mdc) geradas em ${dest_dir}"
}

case "$TOOL" in
  claude-project)
    install_markdown_target "${REPO_ROOT}/.claude/agents" "" "Claude Code (projeto)"
    ;;
  claude-global)
    install_markdown_target "${HOME}/.claude/agents" "mk-" "Claude Code (global)"
    ;;
  cursor)
    install_cursor_target
    ;;
  gemini)
    install_markdown_target "${REPO_ROOT}/.gemini/agents" "" "Gemini / Antigravity (projeto)"
    ;;
  all)
    install_markdown_target "${REPO_ROOT}/.claude/agents" "" "Claude Code (projeto)"
    install_cursor_target
    install_markdown_target "${REPO_ROOT}/.gemini/agents" "" "Gemini / Antigravity (projeto)"
    ;;
  *)
    echo "Erro: alvo inválido '${TOOL}'" >&2
    usage >&2
    exit 1
    ;;
esac
