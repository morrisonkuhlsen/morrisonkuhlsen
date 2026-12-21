#!/usr/bin/env python3
"""Gera _data/pares.yml: mapa de equivalência entre lições em português e em
inglês, para que concluir ou revisar uma lição numa língua valha na outra.

Fontes:
- Lições avulsas (en/elementary-math/*.html, en/calculus/*.html): lidas pelo
  <link rel="alternate" hreflang="x-default" href="https://morrisonkuhlsen.com/...">
- Capítulos de Estatística (pt/**/*.md e en/**/*.md): casados pelo campo `ref`
  do front matter.

Rode depois de criar ou traduzir uma lição:
    python3 scripts/gera-pares.py
Com --checar, só confere se o arquivo está em dia.
"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "_data" / "pares.yml"
PASTAS_EN = [
    ("en/elementary-math", "/en/elementary-math/"),
    ("en/calculus", "/en/calculus/"),
]
AREAS_EST = {
    "estatistica-descritiva",
    "probabilidade",
    "inferencia-estatistica",
    "analise-de-dados",
}


def ler_front_matter(path):
    txt = path.read_text(encoding="utf-8")
    m = re.match(r"^---\s*\n(.*?)\n---", txt, re.S)
    if not m:
        return {}
    out = {}
    for linha in m.group(1).splitlines():
        kv = re.match(r"^([a-zA-Z0-9_-]+)\s*:\s*(.+?)\s*$", linha)
        if kv:
            val = kv.group(2).strip().strip('"').strip("'")
            out[kv.group(1)] = val
    return out


def coletar_pares():
    pares = {}

    # 1. Lições avulsas (matematica-basica / calculo <-> en/elementary-math / en/calculus)
    for pasta, pref_en in PASTAS_EN:
        for arq in sorted((RAIZ / pasta).glob("*.html")):
            html = arq.read_text(encoding="utf-8")
            m = re.search(
                r'hreflang="x-default"\s+href="https://morrisonkuhlsen\.com(/[^"]+)"',
                html,
            )
            if not m:
                continue
            url_pt = m.group(1)
            url_en = pref_en + arq.name
            if (RAIZ / url_pt.lstrip("/")).exists():
                pares[url_pt] = url_en

    # 2. Capítulos de Estatística (pt/**/*.md <-> en/**/*.md por `ref`)
    por_ref = {}
    for lang, base in (("pt", RAIZ / "pt"), ("en", RAIZ / "en")):
        for md in sorted(base.rglob("*.md")):
            fm = ler_front_matter(md)
            if fm.get("parent") not in AREAS_EST:
                continue
            ref = fm.get("ref")
            if not ref:
                continue
            url = fm.get("permalink") or ("/" + md.relative_to(RAIZ).with_suffix(".html").as_posix())
            if url.endswith(".html") and not fm.get("permalink"):
                # Jekyll default permalink for pages without permalink is .html;
                # check if site uses /:path/:basename or .html -> check actual files
                pass
            por_ref.setdefault(ref, {})[lang] = url

    for ref in sorted(por_ref):
        d = por_ref[ref]
        if "pt" in d and "en" in d:
            pares[d["pt"]] = d["en"]

    return dict(sorted(pares.items()))


def gerar():
    pares = coletar_pares()
    linhas = [
        "# Gerado por scripts/gera-pares.py a partir dos links hreflang e front matter `ref`.",
        "# Não edite à mão: rode python3 scripts/gera-pares.py.",
        "",
    ]
    for pt_u, en_u in pares.items():
        linhas.append(f'"{pt_u}": "{en_u}"')
    return "\n".join(linhas) + "\n"


if __name__ == "__main__":
    novo = gerar()
    if "--checar" in sys.argv:
        atual = SAIDA.read_text(encoding="utf-8") if SAIDA.exists() else ""
        if atual != novo:
            sys.exit("_data/pares.yml está desatualizado: rode python3 scripts/gera-pares.py")
        print("_data/pares.yml em dia")
    else:
        SAIDA.write_text(novo, encoding="utf-8")
        print(f"gravado {SAIDA.relative_to(RAIZ)} ({len(coletar_pares())} pares)")
