"""Mini-LLM: um transformer de caracteres, escrito só com NumPy.

Cada conta do modelo está aqui às claras, para a ida (forward) e para a volta
(backward, as derivadas usadas no treino). É a mesma arquitetura do painel do
post, que refaz a ida em JavaScript com os pesos exportados.

Arquitetura (pré-normalização, como nos modelos da família GPT):
    x = E[token] + P[posição]
    para cada camada:
        x = x + Atenção(LN1(x))      # várias cabeças, máscara causal
        x = x + MLP(LN2(x))          # d → 4d → d, com GELU
    logits = LNf(x) · W_saída + b_saída
"""
import numpy as np

EPS = 1e-5
C_GELU = np.sqrt(2.0 / np.pi)


def iniciar(cfg, rng):
    """Pesos iniciais pequenos e aleatórios (normal com desvio padrão 0,02)."""
    V, d, T, L = cfg["vocab"], cfg["d"], cfg["ctx"], cfg["camadas"]
    n = lambda *s: rng.normal(0.0, 0.02, s)
    # As projeções que voltam para a soma residual começam menores, para a
    # soma das camadas não crescer com a profundidade.
    n_res = lambda *s: rng.normal(0.0, 0.02 / np.sqrt(2 * L), s)
    p = {"E": n(V, d), "P": n(T, d)}
    for l in range(L):
        p.update({
            f"{l}.ln1.g": np.ones(d), f"{l}.ln1.b": np.zeros(d),
            f"{l}.Wq": n(d, d), f"{l}.bq": np.zeros(d),
            f"{l}.Wk": n(d, d), f"{l}.bk": np.zeros(d),
            f"{l}.Wv": n(d, d), f"{l}.bv": np.zeros(d),
            f"{l}.Wo": n_res(d, d), f"{l}.bo": np.zeros(d),
            f"{l}.ln2.g": np.ones(d), f"{l}.ln2.b": np.zeros(d),
            f"{l}.W1": n(d, 4 * d), f"{l}.b1": np.zeros(4 * d),
            f"{l}.W2": n_res(4 * d, d), f"{l}.b2": np.zeros(d),
        })
    p.update({"lnf.g": np.ones(d), "lnf.b": np.zeros(d), "Ws": n(d, V), "bs": np.zeros(V)})
    return p


# ------------------------------------------------------------------ peças

def ln_ida(x, g, b):
    """Normalização de camada: cada vetor vira média 0 e desvio padrão 1
    (divisor n, o da população), e depois ganha escala g e deslocamento b."""
    mu = x.mean(-1, keepdims=True)
    var = ((x - mu) ** 2).mean(-1, keepdims=True)
    rstd = 1.0 / np.sqrt(var + EPS)
    xh = (x - mu) * rstd
    return xh * g + b, (xh, rstd, g)


def ln_volta(dy, cache):
    xh, rstd, g = cache
    dxh = dy * g
    dx = rstd * (dxh - dxh.mean(-1, keepdims=True) - xh * (dxh * xh).mean(-1, keepdims=True))
    eixos = tuple(range(dy.ndim - 1))
    return dx, (dy * xh).sum(eixos), dy.sum(eixos)


def gelu_ida(u):
    """GELU na aproximação com tanh (Hendrycks e Gimpel, 2016)."""
    t = np.tanh(C_GELU * (u + 0.044715 * u ** 3))
    return 0.5 * u * (1 + t), (u, t)


def gelu_volta(dy, cache):
    u, t = cache
    dt = (1 - t ** 2) * C_GELU * (1 + 3 * 0.044715 * u ** 2)
    return dy * (0.5 * (1 + t) + 0.5 * u * dt)


def softmax(s, eixo=-1):
    s = s - s.max(eixo, keepdims=True)  # não muda o resultado e evita estouro de exp
    e = np.exp(s)
    return e / e.sum(eixo, keepdims=True)


def atencao_ida(h, p, l, H):
    B, T, d = h.shape
    dh = d // H
    q = h @ p[f"{l}.Wq"] + p[f"{l}.bq"]
    k = h @ p[f"{l}.Wk"] + p[f"{l}.bk"]
    v = h @ p[f"{l}.Wv"] + p[f"{l}.bv"]
    cabecas = lambda z: z.reshape(B, T, H, dh).transpose(0, 2, 1, 3)  # (B, H, T, dh)
    qh, kh, vh = cabecas(q), cabecas(k), cabecas(v)
    s = qh @ kh.transpose(0, 1, 3, 2) / np.sqrt(dh)  # (B, H, T, T)
    futuro = np.triu(np.ones((T, T), dtype=bool), 1)  # posição j > i: o futuro
    s = np.where(futuro, -np.inf, s)
    a = softmax(s)
    o = (a @ vh).transpose(0, 2, 1, 3).reshape(B, T, d)
    y = o @ p[f"{l}.Wo"] + p[f"{l}.bo"]
    return y, (h, qh, kh, vh, a, o, dh)


def atencao_volta(dy, cache, p, l, g):
    h, qh, kh, vh, a, o, dh = cache
    B, T, d = h.shape
    H = qh.shape[1]
    g[f"{l}.Wo"] += o.reshape(-1, d).T @ dy.reshape(-1, d)
    g[f"{l}.bo"] += dy.sum((0, 1))
    do = (dy @ p[f"{l}.Wo"].T).reshape(B, T, H, dh).transpose(0, 2, 1, 3)
    da = do @ vh.transpose(0, 1, 3, 2)
    dvh = a.transpose(0, 1, 3, 2) @ do
    ds = a * (da - (da * a).sum(-1, keepdims=True)) / np.sqrt(dh)  # no futuro, a = 0
    dqh = ds @ kh
    dkh = ds.transpose(0, 1, 3, 2) @ qh
    junta = lambda z: z.transpose(0, 2, 1, 3).reshape(B, T, d)
    dq, dk, dv = junta(dqh), junta(dkh), junta(dvh)
    h2 = h.reshape(-1, d)
    dhid = 0
    for nome, dz in (("q", dq), ("k", dk), ("v", dv)):
        g[f"{l}.W{nome}"] += h2.T @ dz.reshape(-1, d)
        g[f"{l}.b{nome}"] += dz.sum((0, 1))
        dhid = dhid + dz @ p[f"{l}.W{nome}"].T
    return dhid


# ------------------------------------------------------------------ modelo inteiro

def ida(tokens, p, cfg, guardar=False):
    """tokens: inteiros (B, T). Devolve os logits (B, T, V) e, se pedido, o
    que a volta precisa."""
    L, H = cfg["camadas"], cfg["cabecas"]
    B, T = tokens.shape
    x = p["E"][tokens] + p["P"][:T]
    caches = []
    for l in range(L):
        h, c1 = ln_ida(x, p[f"{l}.ln1.g"], p[f"{l}.ln1.b"])
        y, c2 = atencao_ida(h, p, l, H)
        x = x + y
        h, c3 = ln_ida(x, p[f"{l}.ln2.g"], p[f"{l}.ln2.b"])
        u = h @ p[f"{l}.W1"] + p[f"{l}.b1"]
        gu, c4 = gelu_ida(u)
        x = x + gu @ p[f"{l}.W2"] + p[f"{l}.b2"]
        caches.append((c1, c2, c3, h, c4, gu))
    hf, cf = ln_ida(x, p["lnf.g"], p["lnf.b"])
    logits = hf @ p["Ws"] + p["bs"]
    return (logits, (tokens, caches, cf, hf)) if guardar else logits


def perda(logits, alvos):
    """Entropia cruzada média, em nats: −log da probabilidade dada ao caractere certo."""
    s = logits - logits.max(-1, keepdims=True)
    logp = s - np.log(np.exp(s).sum(-1, keepdims=True))
    return -np.take_along_axis(logp, alvos[..., None], -1).mean()


def perda_e_gradiente(tokens, alvos, p, cfg):
    logits, (tok, caches, cf, hf) = ida(tokens, p, cfg, guardar=True)
    B, T, V = logits.shape
    pr = softmax(logits)
    J = -np.log(np.take_along_axis(pr, alvos[..., None], -1)).mean()
    g = {k: np.zeros_like(v) for k, v in p.items()}
    dlog = pr.copy()
    np.put_along_axis(dlog, alvos[..., None], np.take_along_axis(dlog, alvos[..., None], -1) - 1, -1)
    dlog /= B * T
    d = hf.shape[-1]
    g["Ws"] += hf.reshape(-1, d).T @ dlog.reshape(-1, V)
    g["bs"] += dlog.sum((0, 1))
    dx, gg, gb = ln_volta(dlog @ p["Ws"].T, cf)
    g["lnf.g"] += gg; g["lnf.b"] += gb
    for l in reversed(range(cfg["camadas"])):
        c1, c2, c3, h, c4, gu = caches[l]
        # MLP: x = x + gelu(h W1 + b1) W2 + b2
        g[f"{l}.W2"] += gu.reshape(-1, gu.shape[-1]).T @ dx.reshape(-1, d)
        g[f"{l}.b2"] += dx.sum((0, 1))
        du = gelu_volta(dx @ p[f"{l}.W2"].T, c4)
        g[f"{l}.W1"] += h.reshape(-1, d).T @ du.reshape(-1, du.shape[-1])
        g[f"{l}.b1"] += du.sum((0, 1))
        dh, gg, gb = ln_volta(du @ p[f"{l}.W1"].T, c3)
        g[f"{l}.ln2.g"] += gg; g[f"{l}.ln2.b"] += gb
        dx = dx + dh
        # Atenção: x = x + Atenção(LN1(x))
        dh = atencao_volta(dx, c2, p, l, g)
        dh, gg, gb = ln_volta(dh, c1)
        g[f"{l}.ln1.g"] += gg; g[f"{l}.ln1.b"] += gb
        dx = dx + dh
    np.add.at(g["E"], tok, dx)
    g["P"][: tok.shape[1]] += dx.sum(0)
    return J, g
