"""Treina o mini-LLM no corpus do site e exporta os pesos para o painel do post.

Uso (depois de corpus.py):  python treina.py
Grava em assets/data/mini-llm/: modelo.json (configuração, alfabeto, resultados
do treino) e pesos.bin (os pesos em float32, na ordem de modelo.json).

Reprodutibilidade: semente fixa (123) e uma linha de execução só no BLAS. Na
mesma máquina, o resultado é o mesmo; em outra, as últimas casas dos pesos
podem diferir.
"""
import os
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("OMP_NUM_THREADS", "1")
import json
import time
from pathlib import Path
import numpy as np
import modelo

AQUI = Path(__file__).resolve().parent
# MINI_LLM_SAIDA muda a pasta de saída (para conferir a reprodução sem sobrescrever).
SAIDA = Path(os.environ.get("MINI_LLM_SAIDA", AQUI.parents[2] / "assets" / "data" / "mini-llm"))
CFG = {"d": 32, "ctx": 32, "camadas": 2, "cabecas": 4}
PASSOS, LOTE = 12000, 48
LR_MAX, LR_MIN, AQUECIMENTO = 3e-3, 2e-4, 300


def main():
    texto = (AQUI / "corpus.txt").read_text(encoding="utf-8").replace("\n", " ")
    alfabeto = sorted(set(texto))
    cfg = dict(CFG, vocab=len(alfabeto))
    idx = {c: i for i, c in enumerate(alfabeto)}
    dados = np.array([idx[c] for c in texto], dtype=np.int64)
    corte = int(0.9 * len(dados))  # 90% para treinar, os 10% finais para avaliar
    treino, valid = dados[:corte], dados[corte:]
    rng = np.random.default_rng(123)
    p = modelo.iniciar(cfg, rng)
    m = {k: np.zeros_like(v) for k, v in p.items()}
    s = {k: np.zeros_like(v) for k, v in p.items()}
    b1, b2 = 0.9, 0.99
    T = cfg["ctx"]
    # Avaliação fixa: 200 janelas sorteadas uma vez da parte de validação.
    rv = np.random.default_rng(7)
    ini_v = rv.integers(0, len(valid) - T - 1, 200)
    Xv = np.stack([valid[i:i + T] for i in ini_v]); Yv = np.stack([valid[i + 1:i + T + 1] for i in ini_v])

    def avalia():
        return float(np.mean([modelo.perda(modelo.ida(Xv[i:i + 50], p, cfg), Yv[i:i + 50]) for i in range(0, 200, 50)]))

    historico = []
    t0 = time.time()
    for passo in range(1, PASSOS + 1):
        # Taxa de aprendizado: sobe no aquecimento, depois cai em cosseno.
        if passo <= AQUECIMENTO:
            lr = LR_MAX * passo / AQUECIMENTO
        else:
            f = (passo - AQUECIMENTO) / (PASSOS - AQUECIMENTO)
            lr = LR_MIN + 0.5 * (LR_MAX - LR_MIN) * (1 + np.cos(np.pi * f))
        ini = rng.integers(0, len(treino) - T - 1, LOTE)
        X = np.stack([treino[i:i + T] for i in ini]); Y = np.stack([treino[i + 1:i + T + 1] for i in ini])
        J, g = modelo.perda_e_gradiente(X, Y, p, cfg)
        # Adam (Kingma e Ba, 2015), com correção de viés.
        for k in p:
            m[k] = b1 * m[k] + (1 - b1) * g[k]
            s[k] = b2 * s[k] + (1 - b2) * g[k] ** 2
            mh = m[k] / (1 - b1 ** passo); sh = s[k] / (1 - b2 ** passo)
            p[k] -= lr * mh / (np.sqrt(sh) + 1e-8)
        if passo % 500 == 0 or passo == 1:
            v = avalia()
            historico.append({"passo": passo, "treino": round(float(J), 4), "valid": round(v, 4)})
            print(f"passo {passo:5d}  perda treino {J:.4f}  validação {v:.4f}  ({time.time() - t0:.0f} s)", flush=True)

    # Exporta em float32 e avalia de novo com os pesos já arredondados, que
    # são os que o painel usa.
    nomes = list(p.keys())
    p32 = {k: p[k].astype(np.float32) for k in nomes}
    for k in nomes:
        p[k] = p32[k].astype(np.float64)
    v_final = avalia()
    n_par = int(sum(v.size for v in p.values()))
    SAIDA.mkdir(parents=True, exist_ok=True)
    with open(SAIDA / "pesos.bin", "wb") as f:
        for k in nomes:
            f.write(p32[k].tobytes())
    meta = {
        "config": cfg, "alfabeto": "".join(alfabeto), "parametros": n_par,
        "tensores": [{"nome": k, "forma": list(p32[k].shape)} for k in nomes],
        "treino": {"passos": PASSOS, "lote": LOTE, "caracteres_treino": int(len(treino)),
                   "caracteres_validacao": int(len(valid)), "perda_validacao_final": round(v_final, 4),
                   "historico": historico},
    }
    (SAIDA / "modelo.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{n_par} parâmetros; perda de validação com pesos float32: {v_final:.4f} nats "
          f"({v_final / np.log(2):.3f} bits por caractere)")


if __name__ == "__main__":
    main()
