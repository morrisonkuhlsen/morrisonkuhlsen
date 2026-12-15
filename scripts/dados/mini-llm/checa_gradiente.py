"""Confere as derivadas escritas à mão em modelo.py contra diferenças finitas
centradas, num modelo pequeno e em float64. Cada parâmetro tem algumas
entradas sorteadas; o erro relativo precisa ficar abaixo de 1e-6.
"""
import numpy as np
import modelo

rng = np.random.default_rng(123)
cfg = {"vocab": 11, "d": 8, "ctx": 6, "camadas": 2, "cabecas": 2}
p = modelo.iniciar(cfg, rng)
# Pesos maiores que os iniciais, para as não linearidades trabalharem de verdade.
for k in p:
    p[k] = p[k] + rng.normal(0, 0.3, p[k].shape)
tok = rng.integers(0, 11, (3, 6))
alvo = rng.integers(0, 11, (3, 6))
J, g = modelo.perda_e_gradiente(tok, alvo, p, cfg)
assert abs(J - modelo.perda(modelo.ida(tok, p, cfg), alvo)) < 1e-12
pior = 0.0
for k in p:
    for _ in range(6):
        idx = tuple(rng.integers(0, s) for s in p[k].shape)
        h = 1e-5
        orig = p[k][idx]
        p[k][idx] = orig + h; jp = modelo.perda(modelo.ida(tok, p, cfg), alvo)
        p[k][idx] = orig - h; jm = modelo.perda(modelo.ida(tok, p, cfg), alvo)
        p[k][idx] = orig
        num = (jp - jm) / (2 * h)
        rel = abs(num - g[k][idx]) / max(1e-8, abs(num) + abs(g[k][idx]))
        pior = max(pior, rel)
        if rel > 1e-6:
            print("ERRO", k, idx, num, g[k][idx], rel)
print(f"{len(p)} parâmetros conferidos; pior erro relativo: {pior:.2e}")
