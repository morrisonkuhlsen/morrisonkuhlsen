/* Limite: aproximar de a pelos dois lados, em cinco funções que mostram
 * os casos típicos (buraco, sen x / x, salto, explosão, oscilação), e o
 * desafio do ε e do δ, em que a página mostra o maior δ que cabe na margem ε.
 *
 * O maior δ vem de conta, não de busca (provas em provas/Provas/Limite.lean):
 *   (x² − 1)/(x − 1) em 1, L = 2:  é x + 1 perto de 1, então δ = ε;
 *   sen x / x em 0, L = 1:         decresce de 1 a 0 em (0, π), então, para
 *                                  ε < 1, δ é a raiz de sen δ / δ = 1 − ε
 *                                  (bisseção); para ε = 1, δ = π;
 *   x/|x| em 0, L = 0:             vale ±1, e nenhum δ serve com ε ≤ 1.
 *
 * Serve às duas línguas: a página em inglês tem <html lang="en">.
 */
(() => {
  const { t, fmt, texNum, tone, math, saveParams } = Licao;
  const { plot, slider, fromUrl, choice, onResize } = Grafico;

  const SEN = t("\\operatorname{sen}", "\\sin");
  // a: o ponto; L: o limite (null se não existe, Infinity se explode);
  // w e y: a janela padrão do gráfico; h0: a maior distância do slider.
  // exato: os valores de f nos pontos da página são decimais curtos, e o
  // número mostrado é o valor exato (sai com "="); nos outros, "≈".
  const F = {
    buraco: { tex: "\\dfrac{x^2 - 1}{x - 1}", a: 1, L: 2, f: x => (x * x - 1) / (x - 1), v: x => x + 1, exato: true, w: 2, y: [-0.6, 4.6], h0: 1, hole: true },
    sinc: { tex: `\\dfrac{${SEN} x}{x}`, a: 0, L: 1, f: x => Math.sin(x) / x, w: 9, y: [-0.4, 1.25], h0: 4, hole: true },
    salto: { tex: "\\dfrac{x}{|x|}", a: 0, L: null, f: x => x / Math.abs(x), v: Math.sign, exato: true, w: 3, y: [-1.6, 1.6], h0: 1 },
    infinito: { tex: "\\dfrac{1}{x^2}", a: 0, L: Infinity, f: x => 1 / (x * x), exato: true, w: 3, y: [-0.5, 10], h0: 1 },
    oscila: { tex: `${SEN} \\dfrac{1}{x}`, a: 0, L: null, f: x => Math.sin(1 / x), w: 0.6, y: [-1.4, 1.4], h0: 0.3, n: 6000 },
  };
  // O valor que aparece na tela: pela forma simplificada quando há uma
  // (x + 1 no buraco), para o ponto flutuante não sujar a 6ª casa.
  const valor = (d, x) => (d.v ? d.v(x) : d.f(x));
  const TEXT = {
    buraco: t("Em x = 1 a fórmula dá 0/0: a função nem existe ali — é o buraco no gráfico. Mas dos dois lados os valores chegam cada vez mais perto de <strong>2</strong>, e esse é o limite. Faz sentido: para x ≠ 1, (x² − 1)/(x − 1) = (x − 1)(x + 1)/(x − 1) = x + 1.",
      "At x = 1 the formula gives 0/0: the function does not even exist there — that is the hole in the graph. But from both sides the values get closer and closer to <strong>2</strong>, and that is the limit. It makes sense: for x ≠ 1, (x² − 1)/(x − 1) = (x − 1)(x + 1)/(x − 1) = x + 1."),
    sinc: t("Em x = 0, de novo 0/0. Dos dois lados os valores se aproximam de <strong>1</strong>: perto de zero, sen x e x são quase iguais. É um dos limites mais importantes — é por causa dele que a derivada do seno é o cosseno.",
      "At x = 0, 0/0 again. From both sides the values approach <strong>1</strong>: near zero, sin x and x are almost equal. It is one of the most important limits — it is the reason the derivative of sine is cosine."),
    salto: t("Pela esquerda, a função vale −1; pela direita, 1. Cada lado tem o seu limite, mas eles não concordam: <strong>o limite não existe</strong>. Chegar perto de 0 não decide em que valor se chega.",
      "From the left, the function is −1; from the right, 1. Each side has its own limit, but they disagree: <strong>the limit does not exist</strong>. Getting close to 0 does not decide which value you reach."),
    infinito: t("Os valores crescem sem parar dos dois lados: com h = 0,01, f vale 1/0,0001 = 10.000; com h = 0,0001, 100 milhões. Não há número de que se aproximem. Dizemos que o limite é <strong>infinito</strong> — um jeito de descrever como ele deixa de existir.",
      "The values grow without bound on both sides: with h = 0.01, f is 1/0.0001 = 10,000; with h = 0.0001, 100 million. There is no number they approach. We say the limit is <strong>infinite</strong> — a way of describing how it fails to exist."),
    oscila: t("Perto de 0, sen(1/x) vai e volta entre −1 e 1 cada vez mais depressa: os valores pulam de um lado a outro e nunca se acomodam. <strong>O limite não existe</strong>, mesmo sem salto nem explosão. A tabela dá uma pista (os valores pulam), mas não prova nada: ela olha só cinco pontos, e entre os dois mais perto de 0 a função dá milhares de voltas.",
      "Near 0, sin(1/x) swings between −1 and 1 faster and faster: the values jump from one side to the other and never settle. <strong>The limit does not exist</strong>, even without a jump or a blow-up. The table gives a hint (the values jump around), but it proves nothing: it looks at only five points, and between the two closest to 0 the function makes thousands of swings."),
  };
  // Passos redondos para os sliders: 1; 0,5; 0,2; 0,1; … ; 0,0001.
  const STEPS = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001, 0.0005, 0.0001];
  const val = y => (Number.isFinite(y) ? texNum(y, 6) : y > 0 ? "\\infty" : "-\\infty");

  /* ---------------------------------------------------------------- aproximar */

  function initAprox(section) {
    const fnOut = section.querySelector(".apr-fn");
    const vars = section.querySelector(".apr-vars");
    const box = section.querySelector(".apr-plot");
    const out = section.querySelector(".apr-out");
    const table = section.querySelector(".apr-table");
    const text = section.querySelector(".apr-text");
    const cur = choice(section, "fn", "fn", () => draw());
    const K = slider(vars, { name: "k", label: "<i>h</i>", min: 0, max: STEPS.length - 1, step: 1, value: fromUrl("k", 0, STEPS.length - 1, 2),
      show: k => fmt(F[cur()].h0 * STEPS[k], 6), aria: t("Distância h até o ponto a", "Distance h to the point a") });

    function draw() {
      const key = cur(), d = F[key], h = d.h0 * STEPS[K.read()];
      K.sync();
      const { a } = d, fl = valor(d, a - h), fr = valor(d, a + h);
      const sinal = d.exato ? "=" : "\\approx";
      math(fnOut, `f(x) = ${d.tex}, \\qquad x \\to ${a}`);
      const p = plot(box, { x0: a - d.w, x1: a + d.w, y0: d.y[0], y1: d.y[1],
        label: t(`Gráfico de f perto de x = ${a}, com pontos a ${fmt(h, 5)} de distância de cada lado`, `Graph of f near x = ${a}, with points at distance ${fmt(h, 5)} on each side`) });
      p.seg(a - h, d.y[0], a - h, d.y[1], "plot-guide");
      p.seg(a + h, d.y[0], a + h, d.y[1], "plot-guide");
      if (Number.isFinite(d.L)) p.seg(a - d.w, d.L, a + d.w, d.L, "plot-guide");
      p.curve(d.f, "plot-curve", a - d.w, a + d.w, d.n || 800);
      if (d.hole) p.dot(a, d.L, "plot-dot is-hole", 5);
      if (key === "salto") { p.dot(a, -1, "plot-dot is-hole", 5); p.dot(a, 1, "plot-dot is-hole", 5); }
      const inWin = y => Number.isFinite(y) && y >= d.y[0] && y <= d.y[1];
      if (inWin(fl)) p.dot(a - h, fl, "plot-dot is-a");
      if (inWin(fr)) p.dot(a + h, fr, "plot-dot is-b");

      math(out, `f(${texNum(a - h, 5)}) ${sinal} ${tone(val(fl), 2)}, \\qquad f(${texNum(a + h, 5)}) ${sinal} ${tone(val(fr), 3)}`);
      const hs = [0, 1, 2, 3, 4].map(j => d.h0 * 10 ** -j);
      const rows = hs.map(hh => `${texNum(hh, 5)} & ${val(valor(d, a - hh))} & ${val(valor(d, a + hh))}`).join(" \\\\ ");
      math(table, `\\begin{array}{r|r|r} h & f(${a} - h) & f(${a} + h) \\\\ \\hline ${rows} \\end{array}`);
      const conclusao = Number.isFinite(d.L) ? `\\lim_{x \\to ${a}} ${d.tex} = ${tone(d.L, 1)}`
        : d.L === Infinity ? `\\lim_{x \\to ${a}} ${d.tex} = ${tone("\\infty", 1)}`
          : `\\lim_{x \\to ${a}} ${d.tex}\\ ${tone(t("\\text{não existe}", "\\text{does not exist}"), 1)}`;
      const nota = d.exato ? "" : `<p class="calc-note">${t("Valores arredondados na 6ª casa decimal.", "Values rounded to 6 decimal places.")}</p>`;
      text.innerHTML = `<p>${TEXT[key]}</p><p class="readout"></p>${nota}`;
      math(text.querySelector(".readout"), conclusao);
      saveParams({ fn: key, k: K.read() });
    }
    K.input.addEventListener("input", draw);
    onResize(draw);
    draw();
  }

  /* ---------------------------------------------------------------- ε e δ */

  // O maior δ em que |f(x) − L| < ε para todo x com 0 < |x − a| < δ.
  // null: nenhum δ serve (o salto, com ε ≤ 1).
  function maiorDelta(key, eps) {
    if (key === "buraco") return eps;
    if (key === "salto") return null; // o slider de ε vai até 1
    // sen x / x: |f − 1| < ε ⇔ sen x / x > 1 − ε. Em (0, π) a função cai de
    // 1 a 0, e logo depois de π fica negativa; então δ é π para ε = 1 e, para
    // ε < 1, o ponto de (0, π) onde sen x / x = 1 − ε.
    if (eps >= 1) return Math.PI;
    let lo = 0, hi = Math.PI;
    for (let i = 0; i < 200 && hi - lo > 0; i++) {
      const mid = (lo + hi) / 2;
      if (mid === lo || mid === hi) break;
      if (Math.sin(mid) / mid > 1 - eps) lo = mid; else hi = mid;
    }
    return lo;
  }
  // v cortado (para baixo) em 4 algarismos significativos: um número que
  // ainda serve como δ, porque não passa do maior δ.
  function corta(v) {
    const k = Math.floor(Math.log10(v));
    const casas = Math.max(0, 3 - k);
    return { v: Math.floor(v * 10 ** casas) / 10 ** casas, casas };
  }

  function initEps(section) {
    const vars = section.querySelector(".eps-vars");
    const box = section.querySelector(".eps-plot");
    const out = section.querySelector(".eps-out");
    const text = section.querySelector(".eps-text");
    const cur = choice(section, "ep", "ep", () => draw());
    const E = slider(vars, { name: "e", label: "<i>ε</i>", min: 0, max: 9, step: 1, value: fromUrl("e", 0, 9, 2),
      show: k => fmt(STEPS[k], 4), aria: t("Margem ε", "Margin ε") });

    function draw() {
      const key = cur(), d = F[key], eps = STEPS[E.read()];
      E.sync();
      const L = key === "salto" ? 0 : d.L;
      const delta = maiorDelta(key, eps);
      const e = fmt(eps, 4), et = tone(texNum(eps, 4), 1);
      // A janela acompanha o tamanho de ε e δ, para as faixas não sumirem.
      const hw = delta ? Math.min(d.w, Math.max(delta * 3, 1e-6)) : 1;
      const vh = Math.max(eps * 3, key === "salto" ? 1.6 : 0);
      const y0 = Math.max(d.y[0], L - vh), y1 = Math.min(d.y[1], L + vh);
      const p = plot(box, { x0: d.a - hw, x1: d.a + hw, y0, y1,
        label: t(`Faixa de margem ${e} em volta de ${L} e a distância δ em volta de ${d.a}`, `Band of margin ${e} around ${L} and the distance δ around ${d.a}`) });
      p.band(d.a - hw, d.a + hw, L - eps, L + eps, "plot-band");
      if (delta) p.band(d.a - delta, d.a + delta, y0, y1, "plot-band is-delta");
      else p.band(d.a - hw * 0.04, d.a + hw * 0.04, y0, y1, "plot-band is-fail");
      p.curve(d.f, "plot-curve", d.a - hw, d.a + hw, 1200);
      if (d.hole) p.dot(d.a, d.L, "plot-dot is-hole", 5);

      if (key === "buraco") {
        math(out, `\\varepsilon = ${et} \\quad\\Longrightarrow\\quad \\delta_{\\max} = \\varepsilon = ${tone(texNum(eps, 4), 3)}`);
        text.innerHTML = t(
          `<p>Com margem ${e}, o maior δ é exatamente <strong>${e}</strong>, o próprio ε: perto de 1 a função é x + 1, então ficar a menos de δ de 1 (sem contar o próprio 1) é ficar a menos de δ de 2. Diminua ε: sempre há um δ que funciona, e é isso que garante que o limite é 2.</p>`,
          `<p>With margin ${e}, the largest δ is exactly <strong>${e}</strong>, ε itself: near 1 the function is x + 1, so being less than δ from 1 (not counting 1 itself) is being less than δ from 2. Shrink ε: there is always a δ that works, and that is what guarantees the limit is 2.</p>`);
      } else if (key === "sinc" && eps >= 1) {
        math(out, `\\varepsilon = ${et} \\quad\\Longrightarrow\\quad \\delta_{\\max} = \\pi \\approx ${tone(texNum(Math.PI, 4), 3)}`);
        text.innerHTML = t(
          `<p>Com margem 1, a faixa vai de 0 a 2. Entre 0 e π, sen x / x fica entre 0 e 1, dentro da faixa; logo depois de π, fica negativa e sai. O maior δ é <strong>π ≈ 3,1416</strong>. Diminua ε: sempre aparece um δ menor que funciona, e é isso que garante que o limite é 1.</p>`,
          `<p>With margin 1, the band goes from 0 to 2. Between 0 and π, sin x / x stays between 0 and 1, inside the band; right after π, it turns negative and leaves. The largest δ is <strong>π ≈ 3.1416</strong>. Shrink ε: a smaller δ that works always shows up, and that is what guarantees the limit is 1.</p>`);
      } else if (key === "sinc") {
        const c = corta(delta), dc = fmt(c.v, c.casas), r6 = Math.sqrt(6 * eps);
        math(out, `\\varepsilon = ${et} \\quad\\Longrightarrow\\quad \\delta_{\\max} \\approx ${tone(texNum(c.v, c.casas), 3)}`);
        const raiz = eps <= 0.1
          ? t(`<p>Repare que δ encolhe mais ou menos como a raiz de ε: perto de zero, 1 − sen x / x se comporta como x²/6, e √(6ε) ≈ ${fmt(r6, 4)}.</p>`,
            `<p>Notice that δ shrinks roughly like the square root of ε: near zero, 1 − sin x / x behaves like x²/6, and √(6ε) ≈ ${fmt(r6, 4)}.</p>`)
          : "";
        text.innerHTML = t(
          `<p>Com margem ${e}, o maior δ é um pouco mais de <strong>${dc}</strong> (o ponto entre 0 e π onde sen x / x = 1 − ε): ficando a menos de ${dc} de 0, sem contar o próprio 0, a curva não sai da faixa. Diminua ε: sempre aparece um δ menor que funciona, e é isso que garante que o limite é 1.</p>`,
          `<p>With margin ${e}, the largest δ is a little more than <strong>${dc}</strong> (the point between 0 and π where sin x / x = 1 − ε): staying less than ${dc} from 0, not counting 0 itself, the curve does not leave the band. Shrink ε: a smaller δ that works always shows up, and that is what guarantees the limit is 1.</p>`) + raiz;
      } else {
        math(out, `\\varepsilon = ${et} \\quad\\Longrightarrow\\quad ${tone(t("\\text{nenhum } \\delta \\text{ serve}", "\\text{no } \\delta \\text{ works}"), 4)}`);
        text.innerHTML = t(
          `<p>Por menor que seja a distância a 0, sempre há pontos dos dois lados: um valendo −1 e outro valendo 1, os dois a distância 1 de 0. Como 1 não é menor que ${e}, <strong>não existe δ</strong>. Outro candidato também não escapa: −1 e 1 estão a distância 2 um do outro, então pelo menos um deles fica a 1 ou mais de qualquer L. Por isso o salto não tem limite em 0.</p>`,
          `<p>However small the distance to 0, there are always points on both sides: one equal to −1 and the other equal to 1, both at distance 1 from 0. Since 1 is not less than ${e}, <strong>there is no δ</strong>. No other candidate escapes either: −1 and 1 are at distance 2 from each other, so at least one of them is 1 or more away from any L. That is why the jump has no limit at 0.</p>`);
      }
      saveParams({ ep: key, e: E.read() });
    }
    E.input.addEventListener("input", draw);
    onResize(draw);
    draw();
  }

  window.__TESTE__ && (window.__TESTE__.lim = { F, STEPS, valor, val, maiorDelta, corta });
  Licao.renderTex();
  const by = q => document.querySelector(q);
  if (by("#aproximar")) initAprox(by("#aproximar"));
  if (by("#epsilon")) initEps(by("#epsilon"));
})();
