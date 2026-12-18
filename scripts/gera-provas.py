#!/usr/bin/env python3
"""Gera _data/provas.yml, a lista da página "Provas verificadas".

Lê cada provas/Provas/<Assunto>.lean: o título (# … no comentário /-! -/ do
topo), as páginas que o arquivo cita nesse comentário e os teoremas, com o
comentário /-- -/ de cada um. Cada página citada é procurada no site já
construído (_site/), de onde saem o título e o par na outra língua (pelo
<link rel="alternate" hreflang>). Página citada que não existe no _site é
avisada e fica de fora.

Uso, na raiz do repositório, depois de `bundle exec jekyll build`:
    python3 scripts/gera-provas.py
e um novo build para o Jekyll ler o YAML.
"""
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PROVAS = RAIZ / "provas" / "Provas"
SITE = RAIZ / "_site"
SAIDA = RAIZ / "_data" / "provas.yml"
DOMINIO = "https://morrisonkuhlsen.com"

# Caminhos citados no comentário do topo: com uma barra pelo menos, terminando
# em .html, em / ou num nome (as páginas de área não têm extensão).
CAMINHO = re.compile(r"(?<![\w/.`])/?[a-z0-9][a-z0-9\-]*(?:/[a-z0-9\-]+)*(?:\.html|/)?(?![\w`])")
DECL = re.compile(r"^[ \t]*(?:@\[[^\]]*\][ \t]*)?(?:(?:private|protected|nonrec|noncomputable)[ \t]+)*(?:theorem|lemma)[ \t]+([^\s:({\[]+)", re.M)
DOC = re.compile(r"/--(.*?)-/", re.S)
TOPO = re.compile(r"/-!(.*?)-/", re.S)


def arquivo_do_site(url):
    """O arquivo em _site/ que serve a URL, ou None."""
    p = url.split("#")[0].strip("/")
    for c in (SITE / p, SITE / (p + ".html"), SITE / p / "index.html"):
        if c.is_file():
            return c
    return None


def info_da_pagina(url):
    f = arquivo_do_site(url)
    if not f:
        return None
    txt = f.read_text(encoding="utf-8", errors="replace")
    m = re.search(r"<title>(.*?)</title>", txt, re.S)
    titulo = html.unescape(m.group(1)).strip() if m else url
    titulo = re.sub(r"\s*[|·–—-]\s*Morrison\s*K(ü|u)hlsen\s*$", "", titulo)
    lang = (re.search(r'<html[^>]*lang="([^"]+)"', txt) or [None, "pt"])[1]
    alternos = {}
    for tag in re.findall(r"<link[^>]*rel=\"alternate\"[^>]*>", txt):
        hl = re.search(r'hreflang="([^"]+)"', tag)
        hr = re.search(r'href="([^"]+)"', tag)
        if hl and hr and hl.group(1) != "x-default":
            alternos[hl.group(1)] = hr.group(1).replace(DOMINIO, "")
    url_canon = "/" + url.strip("/") + ("/" if url.endswith("/") else "")
    return {"url": url_canon, "titulo": titulo, "lang": "en" if lang.startswith("en") else "pt", "alternos": alternos}


def grupo(url):
    if url.startswith("/matematica-basica/") or url.startswith("/en/elementary-math/"):
        return "matematica"
    if url.startswith("/calculo/") or url.startswith("/en/calculus/"):
        return "calculo"
    if url.startswith("/pt/") or url.startswith("/en/"):
        return "areas"
    return "posts"


def le_arquivo(f):
    txt = f.read_text(encoding="utf-8")
    topo = TOPO.search(txt)
    cab = topo.group(1) if topo else ""
    m = re.search(r"^#\s+(.+)$", cab, re.M)
    titulo = m.group(1).strip() if m else f.stem

    paginas, avisos = {}, []
    for c in CAMINHO.findall(cab):
        # Palavra solta não é caminho: precisa de uma barra no meio, de .html
        # ou da forma /slug/ dos posts.
        if "/" not in c.strip("/") and not c.endswith(".html") and not (c.startswith("/") and c.endswith("/")):
            continue
        info = info_da_pagina(c)
        if not info:
            if c.endswith(".html") or c.count("/") >= 2:
                avisos.append(c)
            continue
        paginas[info["url"]] = info
    # Cada página na sua língua, e o par pela tag hreflang.
    pt, en = {}, {}
    for info in list(paginas.values()):
        (pt if info["lang"] == "pt" else en)[info["url"]] = info
        for hl, u in info["alternos"].items():
            outra = info_da_pagina(u)
            if outra:
                (pt if outra["lang"] == "pt" else en)[outra["url"]] = outra

    # Teoremas e o comentário /-- -/ logo antes de cada um.
    docs = [(m.end(), " ".join(m.group(1).split())) for m in DOC.finditer(txt)]
    teoremas = []
    for m in DECL.finditer(txt):
        doc = ""
        antes = [d for fim, d in docs if fim <= m.start() and not txt[fim:m.start()].strip()]
        if antes:
            doc = antes[-1]
        teoremas.append({"nome": m.group(1), "doc": doc})
    return titulo, pt, en, teoremas, avisos


def main():
    if not SITE.is_dir():
        sys.exit("Rode `bundle exec jekyll build` antes: o script lê o _site/.")
    itens, avisos_todos = [], []
    for f in sorted(PROVAS.glob("*.lean")):
        titulo, pt, en, teoremas, avisos = le_arquivo(f)
        avisos_todos += [f"{f.name}: {a}" for a in avisos]
        todas = list(pt) + list(en)
        itens.append({
            "arquivo": f"provas/Provas/{f.name}",
            "titulo": titulo,
            "grupo": grupo(todas[0]) if todas else "posts",
            "n": len(teoremas),
            "pt": [{"url": i["url"], "titulo": i["titulo"]} for i in pt.values()],
            "en": [{"url": i["url"], "titulo": i["titulo"]} for i in en.values()],
            "teoremas": teoremas,
        })
    # Em ordem alfabética do título, sem acento pesar na ordem.
    import unicodedata
    sem_acento = lambda t: unicodedata.normalize("NFD", t).encode("ascii", "ignore").decode().lower()
    itens.sort(key=lambda i: sem_acento(i["titulo"]))
    toolchain = (RAIZ / "provas" / "lean-toolchain").read_text().strip()
    manifesto = json.loads((RAIZ / "provas" / "lake-manifest.json").read_text())
    mathlib = next((p.get("rev", "") for p in manifesto.get("packages", []) if p.get("name") == "mathlib"), "")
    dados = {
        "lean": toolchain,
        "mathlib": mathlib,
        "arquivos": len(itens),
        "teoremas": sum(i["n"] for i in itens),
        # O Liquid não formata milhar: o número já vai escrito em cada língua.
        "teoremas_pt": f"{sum(i['n'] for i in itens):,}".replace(",", "."),
        "teoremas_en": f"{sum(i['n'] for i in itens):,}",
        "itens": itens,
    }
    # YAML escrito como JSON (que é YAML válido): sem dependência externa.
    SAIDA.write_text(
        "# Gerado por scripts/gera-provas.py a partir de provas/Provas/*.lean. Não editar à mão.\n"
        + json.dumps(dados, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8",
    )
    print(f"{dados['arquivos']} arquivos, {dados['teoremas']} teoremas -> {SAIDA.relative_to(RAIZ)}")
    sem_pagina = [i["arquivo"] for i in itens if not i["pt"] and not i["en"]]
    for a in avisos_todos:
        print("aviso: página citada não encontrada no _site:", a)
    for a in sem_pagina:
        print("aviso: arquivo sem página reconhecida:", a)


if __name__ == "__main__":
    main()
