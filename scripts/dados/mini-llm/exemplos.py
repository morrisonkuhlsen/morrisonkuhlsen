"""Tira os números dos exemplos à mão do post (atenção de uma cabeça e
softmax com temperatura), a partir dos pesos exportados. Não muda nada no
modelo: só imprime.

Uso: python exemplos.py "texto" camada cabeça
"""
import sys
import numpy as np
import modelo
from referencia import carregar, ids_de

meta, p = carregar()
cfg = meta["config"]
texto = sys.argv[1] if len(sys.argv) > 1 else "a mé"
l = int(sys.argv[2]) - 1 if len(sys.argv) > 2 else 0
h = int(sys.argv[3]) - 1 if len(sys.argv) > 3 else 0
ids = ids_de(meta, texto)
d, H = cfg["d"], cfg["cabecas"]; dh = d // H
x = p["E"][ids[0]] + p["P"][: ids.shape[1]]
for c in range(l):
    hh, _ = modelo.ln_ida(x, p[f"{c}.ln1.g"], p[f"{c}.ln1.b"])
    y, _ = modelo.atencao_ida(hh[None], p, c, H); x = x + y[0]
    hh, _ = modelo.ln_ida(x, p[f"{c}.ln2.g"], p[f"{c}.ln2.b"])
    g, _ = modelo.gelu_ida(hh @ p[f"{c}.W1"] + p[f"{c}.b1"]); x = x + g @ p[f"{c}.W2"] + p[f"{c}.b2"]
hn, _ = modelo.ln_ida(x, p[f"{l}.ln1.g"], p[f"{l}.ln1.b"])
q = hn @ p[f"{l}.Wq"] + p[f"{l}.bq"]; k = hn @ p[f"{l}.Wk"] + p[f"{l}.bk"]
sl = slice(h * dh, (h + 1) * dh)
i = len(ids[0]) - 1
np.set_printoptions(precision=4, suppress=True, linewidth=200)
print("caracteres:", [meta["alfabeto"][t] for t in ids[0]])
print("q da última posição:", q[i, sl])
for j in range(i + 1):
    print(f"k posição {j + 1} ({meta['alfabeto'][ids[0][j]]!r}):", k[j, sl], " q·k =", round(float(q[i, sl] @ k[j, sl]), 6))
s = np.array([q[i, sl] @ k[j, sl] for j in range(i + 1)]) / np.sqrt(dh)
w = modelo.softmax(s)
print("s = q·k/√8:", s, "\npesos:", w)
lg = modelo.ida(ids, p, cfg)[0, -1]
ordem = np.argsort(-lg)
print("logits (top 6):", [(meta["alfabeto"][o], round(float(lg[o]), 4)) for o in ordem[:6]])
for T in (0.5, 1.0, 1.5):
    pr = modelo.softmax(lg / T)
    print(f"T={T}:", [(meta["alfabeto"][o], round(float(pr[o]), 4)) for o in ordem[:4]])
