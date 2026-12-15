"""Corpus do mini-LLM: o texto em português do próprio site, lido de um commit
fixo do git (para que o corpus não mude quando o site mudar).

Tira o que não é prosa (cabeçalho YAML, tags HTML, scripts, estilos, blocos de
código, fórmulas em LaTeX, tags do Liquid), passa para minúsculas e troca todo
caractere fora do alfabeto do modelo por espaço.

Uso: python corpus.py  (grava corpus.txt ao lado deste arquivo)
"""
import html
import re
import subprocess
from pathlib import Path

COMMIT = "c18d9a4"  # o site em 06/12/2026, depois da lição de Matrizes
RAIZ = Path(__file__).resolve().parents[3]
ALFABETO = "abcdefghijklmnopqrstuvwxyzáàâãéêíóôõúüç0123456789 .,;:!?()-%"


def git(*args):
    return subprocess.run(["git", "-C", str(RAIZ), *args], check=True, capture_output=True, text=True).stdout


def arquivos_pt():
    todos = git("ls-tree", "-r", "--name-only", COMMIT).splitlines()
    out = []
    for f in todos:
        if f.startswith(("en/", "_site/", "provas/", "scripts/", "assets/", "_includes/", "_layouts/")):
            continue
        if f.startswith("_posts/") and f.endswith(".md"):
            out.append(f)
        elif f.startswith("pt/") and f.endswith(".md"):
            out.append(f)
        elif f.startswith(("matematica-basica/", "formulas/", "calculo/")) and f.endswith(".html"):
            out.append(f)
    return sorted(out)


def limpa(texto, nome):
    if nome.endswith(".md"):
        texto = texto.lstrip("\ufeff").replace("\r\n", "\n")  # alguns arquivos têm BOM ou CRLF
        m = re.match(r"---\s*\n(.*?)\n---\s*\n", texto, re.S)
        if m:
            if re.search(r"^lang:\s*en\s*$", m.group(1), re.M):
                return ""  # post em inglês
            texto = texto[m.end():]
        texto = re.sub(r"```.*?```", " ", texto, flags=re.S)
    texto = re.sub(r"<(script|style|pre|code|svg|head)\b.*?</\1>", " ", texto, flags=re.S | re.I)
    texto = re.sub(r"<!--.*?-->", " ", texto, flags=re.S)
    texto = re.sub(r"\{%.*?%\}|\{\{.*?\}\}", " ", texto, flags=re.S)
    texto = re.sub(r"\$\$.*?\$\$|\$[^$\n]*\$", " ", texto, flags=re.S)
    texto = re.sub(r"\\\(.*?\\\)|\\\[.*?\\\]", " ", texto, flags=re.S)
    texto = re.sub(r"<[^>]+>", " ", texto)
    texto = html.unescape(texto)
    texto = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texto)  # links do Markdown: fica o texto
    texto = texto.lower()
    texto = "".join(c if c in ALFABETO else " " for c in texto)
    return re.sub(r"\s+", " ", texto).strip()


def main():
    partes = []
    nomes = arquivos_pt()
    for f in nomes:
        t = limpa(git("show", f"{COMMIT}:{f}"), f)
        if len(t) > 200:
            partes.append(t)
    corpus = "\n".join(partes)
    Path(__file__).with_name("corpus.txt").write_text(corpus, encoding="utf-8")
    print(f"{len(partes)} páginas, {len(corpus)} caracteres, {len(set(corpus))} símbolos")


if __name__ == "__main__":
    main()
