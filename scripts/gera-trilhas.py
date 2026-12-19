#!/usr/bin/env python3
"""Gera _data/trilhas.yml: a ordem das lições de cada área, para o painel
"Minha conta" (lista, "Continuar" e caminho sugerido).

A ordem vem do índice de cada área em português (matematica-basica/index.html,
calculo/index.html), que segue o currículo. As lições em inglês entram na
ordem da versão em português que elas indicam no <link hreflang="x-default">.

Rode depois de criar, traduzir ou mudar a ordem de uma lição:
    python3 scripts/gera-trilhas.py
Com --checar, só confere se o arquivo está em dia (sai com erro se não).
"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
AREAS = [
    # (índice em PT, prefixo PT, pasta EN, prefixo EN)
    ("matematica-basica/index.html", "/matematica-basica/", "en/elementary-math", "/en/elementary-math/"),
    ("calculo/index.html", "/calculo/", "en/calculus", "/en/calculus/"),
]
SAIDA = RAIZ / "_data" / "trilhas.yml"


def ordem_pt(indice, prefixo):
    html = (RAIZ / indice).read_text(encoding="utf-8")
    ordem = []
    for nome in re.findall(r'href="([a-z0-9-]+\.html)"', html):
        url = prefixo + nome
        if url not in ordem and (RAIZ / prefixo.strip("/") / nome).exists():
            ordem.append(url)
    return ordem


def ordem_en(pasta, prefixo, ordem_pt_area):
    pares = []
    for arq in sorted((RAIZ / pasta).glob("*.html")):
        m = re.search(r'hreflang="x-default" href="https://morrisonkuhlsen\.com(/[^"]+)"', arq.read_text(encoding="utf-8"))
        url_en = prefixo + arq.name
        pos = ordem_pt_area.index(m.group(1)) if m and m.group(1) in ordem_pt_area else len(ordem_pt_area)
        pares.append((pos, url_en))
    return [u for _, u in sorted(pares)]


def gerar():
    linhas = [
        "# Gerado por scripts/gera-trilhas.py a partir dos índices das áreas.",
        "# Não edite à mão: mude a ordem no índice e rode o script de novo.",
        "",
    ]
    pt, en = {}, {}
    for indice, pref_pt, pasta_en, pref_en in AREAS:
        pt[pref_pt] = ordem_pt(indice, pref_pt)
        en[pref_en] = ordem_en(pasta_en, pref_en, pt[pref_pt])
    for lang, dados in (("pt", pt), ("en", en)):
        linhas.append(f"{lang}:")
        for pref, urls in dados.items():
            linhas.append(f'  "{pref}":')
            linhas.extend(f'    - "{u}"' for u in urls)
    return "\n".join(linhas) + "\n"


if __name__ == "__main__":
    novo = gerar()
    if "--checar" in sys.argv:
        atual = SAIDA.read_text(encoding="utf-8") if SAIDA.exists() else ""
        if atual != novo:
            sys.exit("_data/trilhas.yml está desatualizado: rode python3 scripts/gera-trilhas.py")
        print("_data/trilhas.yml em dia")
    else:
        SAIDA.write_text(novo, encoding="utf-8")
        print(f"gravado {SAIDA.relative_to(RAIZ)}")
