/* Mini-LLM no navegador: a mesma ida (forward) de scripts/dados/mini-llm/modelo.py,
 * com os pesos exportados pelo treino (assets/data/mini-llm/). Guarda cada
 * passo intermediário, para o painel do post mostrar as contas.
 * As contas são feitas em float64 (número do JavaScript) sobre os pesos float32.
 */
window.MiniLLM = (() => {
  const EPS = 1e-5, C_GELU = Math.sqrt(2 / Math.PI);

  async function carregar(base) {
    const [meta, buf] = await Promise.all([
      fetch(base + "modelo.json").then(r => { if (!r.ok) throw r; return r.json(); }),
      fetch(base + "pesos.bin").then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }),
    ]);
    const f32 = new Float32Array(buf);
    const W = {};
    let o = 0;
    for (const t of meta.tensores) {
      const n = t.forma.reduce((a, b) => a * b, 1);
      W[t.nome] = { forma: t.forma, v: Float64Array.from(f32.subarray(o, o + n)) };
      o += n;
    }
    if (o !== f32.length) throw new Error("pesos.bin não bate com modelo.json");
    return { meta, W, cfg: meta.config, alfabeto: [...meta.alfabeto] };
  }

  // y = x·M + b, com x de tamanho n e M (n × m) guardada por linhas.
  function linear(x, M, b) {
    const [n, m] = M.forma, y = new Float64Array(m);
    for (let j = 0; j < m; j++) y[j] = b ? b.v[j] : 0;
    for (let i = 0; i < n; i++) {
      const xi = x[i], base = i * m;
      if (xi === 0) continue;
      for (let j = 0; j < m; j++) y[j] += xi * M.v[base + j];
    }
    return y;
  }

  function ln(x, g, b) {
    const n = x.length;
    let mu = 0; for (const v of x) mu += v; mu /= n;
    let va = 0; for (const v of x) va += (v - mu) ** 2; va /= n;
    const dp = Math.sqrt(va + EPS);
    const y = new Float64Array(n);
    for (let i = 0; i < n; i++) y[i] = ((x[i] - mu) / dp) * g.v[i] + b.v[i];
    return { y, media: mu, variancia: va, dp };
  }

  const gelu = u => 0.5 * u * (1 + Math.tanh(C_GELU * (u + 0.044715 * u ** 3)));

  function softmax(z) {
    let m = -Infinity; for (const v of z) if (v > m) m = v;
    const e = z.map(v => (v === -Infinity ? 0 : Math.exp(v - m)));
    const s = e.reduce((a, b) => a + b, 0);
    return e.map(v => v / s);
  }

  /* Texto → ids. Minúsculas; caractere fora do alfabeto vira espaço.
   * Usa só os últimos ctx caracteres (a janela do modelo). */
  function tokenizar(mod, texto) {
    const idx = new Map(mod.alfabeto.map((c, i) => [c, i]));
    const esp = idx.get(" ");
    let t = [...texto.toLowerCase()].map(c => (idx.has(c) ? c : " "));
    t = t.slice(-mod.cfg.ctx);
    return { chars: t, ids: t.map(c => idx.get(c) ?? esp) };
  }

  /* A ida completa, guardando tudo. */
  function ida(mod, ids) {
    const { d, camadas: L, cabecas: H } = mod.cfg, W = mod.W, T = ids.length, dh = d / H;
    const lin = (r, nome) => Array.from({ length: d }, (_, j) => W[nome].v[r * d + j]);
    const passo = { ids, T, emb: [], pos: [], x0: [], camadas: [] };
    let x = ids.map((id, t) => {
      const e = lin(id, "E"), p = lin(t, "P");
      passo.emb.push(e); passo.pos.push(p);
      return Float64Array.from(e, (v, j) => v + p[j]);
    });
    passo.x0 = x.map(v => Float64Array.from(v));
    for (let l = 0; l < L; l++) {
      const c = { ln1: [], q: [], k: [], v: [], scores: [], att: [], o: [], y: [], xMeio: [], ln2: [], u: [], g: [], mlp: [], xFim: [] };
      const h = x.map(v => ln(v, W[`${l}.ln1.g`], W[`${l}.ln1.b`]));
      c.ln1 = h;
      const q = h.map(r => linear(r.y, W[`${l}.Wq`], W[`${l}.bq`]));
      const k = h.map(r => linear(r.y, W[`${l}.Wk`], W[`${l}.bk`]));
      const v = h.map(r => linear(r.y, W[`${l}.Wv`], W[`${l}.bv`]));
      c.q = q; c.k = k; c.v = v;
      // scores[cabeça][i][j] = q_i · k_j / √dh, só com j ≤ i (sem olhar o futuro)
      for (let hh = 0; hh < H; hh++) {
        const S = [], A = [];
        for (let i = 0; i < T; i++) {
          const linha = [];
          for (let j = 0; j < T; j++) {
            if (j > i) { linha.push(-Infinity); continue; }
            let s = 0;
            for (let z = hh * dh; z < (hh + 1) * dh; z++) s += q[i][z] * k[j][z];
            linha.push(s / Math.sqrt(dh));
          }
          S.push(linha); A.push(softmax(linha));
        }
        c.scores.push(S); c.att.push(A);
      }
      const o = Array.from({ length: T }, (_, i) => {
        const r = new Float64Array(d);
        for (let hh = 0; hh < H; hh++)
          for (let j = 0; j <= i; j++) {
            const a = c.att[hh][i][j];
            for (let z = hh * dh; z < (hh + 1) * dh; z++) r[z] += a * v[j][z];
          }
        return r;
      });
      c.o = o;
      c.y = o.map(r => linear(r, W[`${l}.Wo`], W[`${l}.bo`]));
      x = x.map((r, i) => Float64Array.from(r, (val, j) => val + c.y[i][j]));
      c.xMeio = x.map(r => Float64Array.from(r));
      c.ln2 = x.map(r => ln(r, W[`${l}.ln2.g`], W[`${l}.ln2.b`]));
      c.u = c.ln2.map(r => linear(r.y, W[`${l}.W1`], W[`${l}.b1`]));
      c.g = c.u.map(r => r.map(gelu));
      c.mlp = c.g.map(r => linear(r, W[`${l}.W2`], W[`${l}.b2`]));
      x = x.map((r, i) => Float64Array.from(r, (val, j) => val + c.mlp[i][j]));
      c.xFim = x.map(r => Float64Array.from(r));
      passo.camadas.push(c);
    }
    passo.lnf = x.map(r => ln(r, W["lnf.g"], W["lnf.b"]));
    passo.logits = passo.lnf.map(r => linear(r.y, W.Ws, W.bs));
    return passo;
  }

  /* Probabilidades da próxima letra com temperatura T: softmax(logits / T). */
  const probs = (logits, temp) => softmax(Array.from(logits, v => v / temp));

  /* Sorteio reproduzível (mulberry32) para o botão "gerar". */
  function rng(semente) {
    let a = semente >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function sortear(p, u) {
    let acum = 0;
    for (let i = 0; i < p.length; i++) { acum += p[i]; if (u < acum) return i; }
    return p.length - 1;
  }

  return { carregar, tokenizar, ida, probs, softmax, rng, sortear, ln, gelu };
})();
