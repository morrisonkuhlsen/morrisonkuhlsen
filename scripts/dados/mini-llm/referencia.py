"""Lê os pesos exportados (float32) e refaz a ida em NumPy (float64) para
algumas frases. Serve para conferir o JavaScript do painel e para tirar os
números do exemplo à mão do post.

Uso: python referencia.py [saida.json]
"""
import json
import sys
from pathlib import Path
import numpy as np
import modelo

PASTA = Path(__file__).resolve().parents[2].parent / "assets" / "data" / "mini-llm"


def carregar():
    meta = json.loads((PASTA / "modelo.json").read_text(encoding="utf-8"))
    buf = np.fromfile(PASTA / "pesos.bin", dtype=np.float32)
    p, o = {}, 0
    for t in meta["tensores"]:
        n = int(np.prod(t["forma"]))
        p[t["nome"]] = buf[o:o + n].reshape(t["forma"]).astype(np.float64)
        o += n
    assert o == buf.size
    return meta, p


def ids_de(meta, texto):
    alf = meta["alfabeto"]
    t = [c if c in alf else " " for c in texto.lower()][-meta["config"]["ctx"]:]
    return np.array([[alf.index(c) for c in t]])


FRASES = ["a média aritmética é a soma dos valores dividida", "o desvio padrão",
          "probabilidade", "a", "estatística é a ciência que estuda os dados e a variação.",
          "x", "a mediana é o valor do meio", "intervalo de confiança de 95%"]

if __name__ == "__main__":
    meta, p = carregar()
    cfg = meta["config"]
    out = []
    for f in FRASES:
        ids = ids_de(meta, f)
        lg = modelo.ida(ids, p, cfg)[0]
        out.append({"frase": f, "ids": ids[0].tolist(), "logits": lg.tolist()})
    destino = sys.argv[1] if len(sys.argv) > 1 else "referencia.json"
    Path(destino).write_text(json.dumps(out))
    print(f"{len(out)} frases gravadas em {destino}")
