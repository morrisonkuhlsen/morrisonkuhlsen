#!/usr/bin/env python3
"""Validador de integridade do harness de agentes do morrisonkuhlsen.com.

Verifica:
1. Frontmatter YAML obrigatório em cada agente (name, description, color, emoji, vibe, division, triggers).
2. Correspondência entre nome do arquivo, campo `name` e diretório `division`.
3. Presença e ordem das 7 seções da anatomia `agency-agents`.
4. Unicidade de nomes de agentes.
5. Exclusão da pasta `agents` em `_config.yml` (para o Jekyll não publicar o harness).
6. Sincronia com `.claude/agents/` quando instalado no projeto.
"""

from __future__ import annotations

import pathlib
import re
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[2]
AGENTS_ROOT = REPO_ROOT / "agents"
DIVISIONS = ("estrategia", "conteudo", "design", "engenharia", "seo", "qualidade")

REQUIRED_FIELDS = ("name", "description", "color", "emoji", "vibe", "division", "triggers")
REQUIRED_SECTIONS = (
    "## 🧠 Identidade e Memória",
    "## 🎯 Missão Central",
    "## 🚨 Regras Críticas",
    "## 🛠️ Entregas Técnicas e Templates",
    "## 🔄 Processo de Trabalho",
    "## 💬 Estilo de Comunicação",
    "## ✅ Métricas de Sucesso",
)
COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def parse_frontmatter(text: str) -> tuple[dict[str, object] | None, str]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return None, text
    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        return None, text

    fm: dict[str, object] = {}
    current_list_key: str | None = None
    for raw in lines[1:end_idx]:
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        if raw.startswith("  - ") or raw.startswith("- "):
            if current_list_key is not None:
                fm.setdefault(current_list_key, []).append(raw.split("- ", 1)[1].strip())
            continue
        if ":" in raw:
            key, val = raw.split(":", 1)
            key = key.strip()
            val = val.strip()
            if val == "":
                fm[key] = []
                current_list_key = key
            else:
                current_list_key = None
                if (val.startswith('"') and val.endswith('"')) or (
                    val.startswith("'") and val.endswith("'")
                ):
                    val = val[1:-1]
                fm[key] = val
    body = "\n".join(lines[end_idx + 1 :])
    return fm, body


def discover_agent_files() -> list[pathlib.Path]:
    files: list[pathlib.Path] = []
    for div in DIVISIONS:
        div_dir = AGENTS_ROOT / div
        if not div_dir.is_dir():
            continue
        for md in sorted(div_dir.glob("*.md")):
            text = md.read_text(encoding="utf-8")
            fm, _ = parse_frontmatter(text)
            if fm and "name" in fm:
                files.append(md)
    return files


def validate() -> int:
    errors: list[str] = []
    warnings: list[str] = []
    seen_names: dict[str, pathlib.Path] = {}

    # 1. Conferir documentos estruturais obrigatórios
    for required_doc in (
        AGENTS_ROOT / "README.md",
        AGENTS_ROOT / "estrategia" / "playbook-nexus.md",
        AGENTS_ROOT / "estrategia" / "handoff-templates.md",
        AGENTS_ROOT / "design" / "referencias" / "capa-estilo-gravura.jpg",
        AGENTS_ROOT / "scripts" / "install.sh",
    ):
        if not required_doc.is_file():
            errors.append(f"Arquivo estrutural ausente: {required_doc.relative_to(REPO_ROOT)}")

    # 2. Conferir agentes
    agent_files = discover_agent_files()
    if not agent_files:
        errors.append("Nenhum agente com frontmatter YAML encontrado em agents/.")

    for md in agent_files:
        rel = md.relative_to(REPO_ROOT)
        text = md.read_text(encoding="utf-8")
        fm, body = parse_frontmatter(text)
        assert fm is not None

        for field in REQUIRED_FIELDS:
            val = fm.get(field)
            if not val:
                errors.append(f"{rel}: campo obrigatório ausente ou vazio no frontmatter: '{field}'")

        name = str(fm.get("name", ""))
        division = str(fm.get("division", ""))
        color = str(fm.get("color", ""))

        if name:
            if not SLUG_RE.match(name):
                errors.append(f"{rel}: campo 'name' deve ser slug minúsculo com hífens ('{name}')")
            if md.stem != name:
                errors.append(f"{rel}: nome do arquivo ('{md.stem}.md') difere de name ('{name}')")
            if name in seen_names:
                errors.append(f"{rel}: nome duplicado '{name}' (já definido em {seen_names[name]})")
            seen_names[name] = rel

        expected_div = md.parent.name
        if division and division != expected_div:
            errors.append(f"{rel}: division '{division}' difere da pasta '{expected_div}'")

        if color and not COLOR_RE.match(color):
            errors.append(f"{rel}: color '{color}' deve estar em formato hexadecimal #RRGGBB")

        if not re.search(r"^# .+", body, flags=re.MULTILINE):
            errors.append(f"{rel}: título principal H1 ('# ...') ausente no corpo")

        last_pos = -1
        for section in REQUIRED_SECTIONS:
            pos = body.find(section)
            if pos == -1:
                errors.append(f"{rel}: seção obrigatória ausente: '{section}'")
            elif pos < last_pos:
                errors.append(f"{rel}: seção fora da ordem padrão: '{section}'")
            else:
                last_pos = pos

    # 3. Conferir exclusão de `agents` no _config.yml
    config_path = REPO_ROOT / "_config.yml"
    if config_path.is_file():
        cfg = config_path.read_text(encoding="utf-8")
        if not re.search(r"^\s*-\s*agents\b", cfg, flags=re.MULTILINE):
            errors.append("_config.yml: adicione '- agents' em 'exclude:' para não publicar no _site/")
    else:
        warnings.append("_config.yml não encontrado para checagem de exclude.")

    # 4. Conferir sincronia com .claude/agents/
    claude_dir = REPO_ROOT / ".claude" / "agents"
    if claude_dir.is_dir():
        for md in agent_files:
            target = claude_dir / md.name
            if not target.is_file():
                errors.append(
                    f".claude/agents/{md.name} ausente — rode 'bash agents/scripts/install.sh --tool claude-project'"
                )
            elif target.read_text(encoding="utf-8") != md.read_text(encoding="utf-8"):
                errors.append(
                    f".claude/agents/{md.name} dessincronizado com {md.relative_to(REPO_ROOT)} — rode install.sh"
                )
    else:
        warnings.append(
            ".claude/agents/ ainda não existe — rode 'bash agents/scripts/install.sh --tool claude-project'"
        )

    # Relatório
    print(f"Agentes validados: {len(agent_files)}")
    for div in DIVISIONS:
        div_agents = [p.stem for p in agent_files if p.parent.name == div]
        print(f"  - {div:<12}: {len(div_agents)} ({', '.join(div_agents)})")

    if warnings:
        print("\nAvisos:")
        for w in warnings:
            print(f"  ! {w}")

    if errors:
        print(f"\nErros ({len(errors)}):")
        for e in errors:
            print(f"  ✗ {e}")
        return 1

    print("\n✓ Harness válido e pronto para uso.")
    return 0


if __name__ == "__main__":
    sys.exit(validate())
