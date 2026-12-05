/* Definição formal de limite: a anatomia da fórmula, o simulador do ε e do δ
 * (o leitor escolhe os dois e a página diz se vale), a prova passo a passo
 * de lim (3x − 1) = 5 e o quiz.
 *
 * Contas exatas: ε e δ dos sliders são milésimos inteiros (E = 1000·ε,
 * D = 1000·δ), e a validade de cada função é decidida em inteiros, pela
 * condição fechada provada em provas/Provas/LimiteFormal.lean:
 *   3x − 1 em 2:            válido ⇔ 3δ ≤ ε
 *   x² em 2:                válido ⇔ δ² + 4δ ≤ ε  (⇔ δ ≤ √(4 + ε) − 2)
 *   (x² − 4)/(x − 2) em 2:  válido ⇔ δ ≤ ε
 *   degrau em 0, alvo L:    válido ⇔ |L| < ε e |1 − L| < ε (qualquer δ)
 *
 * Serve às duas línguas: a página em inglês tem <html lang="en">.
 */
(() => {
  const { t, fmt, fmtNum, texNum, tone, math, saveParams } = Licao;

  /* ---------------------------------------------------------------- dados */

  // ε em milésimos (0,01 a 3) e δ em milésimos (0,001 a 2), em passos que
  // ficam mais finos perto de zero.
  const EPS = [10, 20, 50, 100, 200, 250, 300, 400, 500, 750, 1000, 1500, 2000, 3000];
  const DEL = [];
  for (let d = 1; d <= 10; d++) DEL.push(d);
  for (let d = 12; d <= 100; d += 2) DEL.push(d);
  for (let d = 105; d <= 500; d += 5) DEL.push(d);
  for (let d = 510; d <= 2000; d += 10) DEL.push(d);

  // O alvo L de cada função (o do degrau é escolhido: 0; 0,25; 0,5; 0,75; 1).
  const F = {
    linear: { tex: "3x - 1", a: 2, f: x => 3 * x - 1 },
    quad: { tex: "x^2", a: 2, f: x => x * x },
    buraco: { tex: "\\dfrac{x^2 - 4}{x - 2}", a: 2, f: x => (x === 2 ? NaN : (x * x - 4) / (x - 2)) },
    degrau: { tex: "H(x)", a: 0, f: x => (x < 0 ? 0 : 1) },
  };
  const LIM = { linear: 5, quad: 4, buraco: 4 };

  /* ---------------------------------------------------------------- matemática do simulador */

  // Decide, em inteiros, se δ (D milésimos, ou "ideal") serve para ε (E
  // milésimos). l4 é o L do degrau em quartos.
  function valido(fn, E, D, l4) {
    if (fn === "degrau") return 4 * E > Math.max(l4, 4 - l4) * 1000;
    if (D === "ideal") return true;
    if (fn === "linear") return 3 * D <= E;
    if (fn === "quad") return D * D + 4000 * D <= 1000 * E;
    return D <= E;
  }

  // O maior δ que serve, como número (null: nenhum; Infinity: qualquer um).
  function deltaIdeal(fn, E, l4) {
    const eps = E / 1000;
    if (fn === "linear") return eps / 3;
    if (fn === "quad") return Math.sqrt(4 + eps) - 2;
    if (fn === "buraco") return eps;
    return valido("degrau", E, 0, l4) ? Infinity : null;
  }

  // √(4 + ε) = √((4000 + E)/1000) é racional só se (4000 + E)·1000 for um
  // quadrado perfeito; aí ela tem no máximo 3 casas, e o "=" é exato.
  function raizExata(E) {
    const N = (4000 + E) * 1000, s = Math.round(Math.sqrt(N));
    return s * s === N;
  }

  // O δ ideal em LaTeX, com "=" ou "≈".
  function idealTex(fn, E) {
    const eps = texNum(E / 1000);
    if (fn === "linear") {
      const exato = E % 3 === 0;
      return `\\delta = \\dfrac{\\varepsilon}{3} = \\dfrac{${eps}}{3} ${exato ? "=" : "\\approx"} ${texNum(E / 3000, 4)}`;
    }
    if (fn === "quad") {
      const exato = raizExata(E);
      const v = Math.sqrt(4 + E / 1000) - 2;
      return `\\delta = \\sqrt{4 + \\varepsilon} - 2 = \\sqrt{${texNum(4 + E / 1000)}} - 2 ${exato ? "=" : "\\approx"} ${texNum(v, 4)}`;
    }
    return `\\delta = \\varepsilon = ${eps}`;
  }

  // Um x da faixa 0 < |x − a| < δ em que |f(x) − L| ≥ ε (só quando não vale).
  function testemunha(fn, E, D, l4) {
    const eps = E / 1000, d = D / 1000;
    if (fn === "linear") return { x: 2 + eps / 3, gap: eps, exato: E % 3 === 0 };
    if (fn === "quad") return { x: Math.sqrt(4 + eps), gap: eps, exato: raizExata(E) };
    if (fn === "buraco") return { x: 2 + eps, gap: eps, exato: true };
    const L = l4 / 4, direita = Math.abs(1 - L) >= Math.abs(L);
    return { x: direita ? d / 2 : -d / 2, gap: direita ? Math.abs(1 - L) : Math.abs(L), exato: true };
  }

  /* ---------------------------------------------------------------- anatomia */

  function initAnatomia(sec) {
    const btns = Array.from(sec.querySelectorAll("[data-parte]"));
    const textos = Array.from(sec.querySelectorAll("[data-texto]"));
    btns.forEach(b => math(b, b.dataset.tex));
    const mostra = p => {
      btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.parte === p)));
      textos.forEach(x => { x.hidden = x.dataset.texto !== p; });
    };
    btns.forEach(b => {
      b.addEventListener("click", () => mostra(b.dataset.parte));
      b.addEventListener("mouseenter", () => mostra(b.dataset.parte));
      b.addEventListener("focus", () => mostra(b.dataset.parte));
    });
    mostra(btns[0].dataset.parte);
  }

  /* ---------------------------------------------------------------- simulador */

  function initSimulador(sec) {
    const { plot, slider, fromUrl, choice, onResize } = Grafico;
    const fnOut = sec.querySelector(".sim-fn");
    const vars = sec.querySelector(".sim-vars");
    const lBox = sec.querySelector(".sim-l");
    const box = sec.querySelector(".sim-plot");
    const badge = sec.querySelector(".sim-badge");
    const out = sec.querySelector(".sim-out");
    const text = sec.querySelector(".sim-text");
    const btnIdeal = sec.querySelector(".sim-ideal");

    const q = new URLSearchParams(location.search);
    let D = q.get("d") === "ideal" ? "ideal" : DEL.includes(Number(q.get("d"))) ? Number(q.get("d")) : 100;
    // Trocar de função volta ao δ do slider: o δ ideal de uma função não é o de outra.
    const cur = choice(sec, "fn", "fn", () => { if (D === "ideal") D = DEL[Ds.read()]; draw(); });
    const curL = choice(sec, "l", "l", () => draw());
    const Es = slider(vars, { name: "e", label: "<i>ε</i>", min: 0, max: EPS.length - 1, step: 1, value: fromUrl("e", 0, EPS.length - 1, 6),
      show: k => fmt(EPS[k] / 1000, 3), aria: t("Margem ε em volta de L", "Margin ε around L") });
    const Ds = slider(vars, { name: "d", label: "<i>δ</i>", min: 0, max: DEL.length - 1, step: 1, value: Math.max(0, DEL.indexOf(D === "ideal" ? 100 : D)),
      show: k => (D === "ideal" ? t("ideal", "ideal") : fmt(DEL[k] / 1000, 3)), aria: t("Distância δ em volta de a", "Distance δ around a") });

    function draw() {
      const fn = cur(), d = F[fn], E = EPS[Es.read()], l4 = Number(curL());
      const eps = E / 1000, a = d.a;
      const L = fn === "degrau" ? l4 / 4 : LIM[fn];
      lBox.hidden = fn !== "degrau";
      const ideal = deltaIdeal(fn, E, l4);
      // δ em uso, como número.
      if (D === "ideal" && fn === "degrau") D = DEL[Ds.read()];
      const delta = D === "ideal" ? ideal : D / 1000;
      Ds.sync();
      const ok = valido(fn, E, D, l4);

      math(fnOut, fn === "degrau"
        ? `H(x) = \\begin{cases} 0, & x < 0 \\\\ 1, & x \\ge 0 \\end{cases}, \\qquad a = 0, \\quad L = ${tone(texNum(L), 1)}\\ ?`
        : `f(x) = ${d.tex}, \\qquad a = ${a}, \\quad L = ${tone(texNum(L), 1)}`);

      // Janela: larga o bastante para as duas faixas aparecerem inteiras.
      const ref = Math.max(delta, Number.isFinite(ideal) && ideal ? ideal : 0, fn === "degrau" ? 0.5 : 0);
      const hw = Math.min(3, Math.max(ref * 1.8, 0.004));
      const ys = [L - eps, L + eps, d.f(a - hw), d.f(a + hw)].filter(Number.isFinite);
      if (fn === "degrau") ys.push(0, 1);
      let y0 = Math.min(...ys), y1 = Math.max(...ys);
      const pad = (y1 - y0) * 0.15 || 0.5;
      y0 -= pad; y1 += pad;
      const p = plot(box, { x0: a - hw, x1: a + hw, y0, y1,
        label: t(`Gráfico de f perto de x = ${fmt(a)}, com a faixa L ± ε (ε = ${fmt(eps, 3)}) e a faixa a ± δ (δ ≈ ${fmt(delta, 4)}): ${ok ? "válido" : "a curva vaza da faixa"}`,
          `Graph of f near x = ${fmt(a)}, with the band L ± ε (ε = ${fmt(eps, 3)}) and the band a ± δ (δ ≈ ${fmt(delta, 4)}): ${ok ? "valid" : "the curve leaks out of the band"}`) });
      p.band(a - hw, a + hw, L - eps, L + eps, "plot-band");
      p.band(a - delta, a + delta, y0, y1, ok ? "plot-band is-delta" : "plot-band is-fail");
      p.seg(a - hw, L, a + hw, L, "plot-guide");
      p.seg(a, y0, a, y1, "plot-guide");
      if (fn === "degrau") {
        p.curve(x => (x < 0 ? 0 : NaN), "plot-curve", a - hw, 0);
        p.curve(x => 1, "plot-curve", 0, a + hw);
      } else p.curve(d.f, "plot-curve", a - hw, a + hw, 800);
      // O pedaço da curva, dentro da faixa do δ, que sai da faixa do ε.
      if (!ok) {
        const vaza = x => (x !== a && Math.abs(d.f(x) - L) >= eps - 1e-12 ? d.f(x) : NaN);
        if (fn === "degrau") {
          p.curve(x => (Math.abs(0 - L) >= eps ? 0 : NaN), "plot-curve is-leak", a - delta, -1e-12, 2);
          p.curve(x => (Math.abs(1 - L) >= eps ? 1 : NaN), "plot-curve is-leak", 1e-12, a + delta, 2);
        } else p.curve(vaza, "plot-curve is-leak", a - delta, a + delta, 800);
      }
      if (fn === "buraco") p.dot(a, 4, "plot-dot is-hole", 5);
      if (fn === "degrau") { p.dot(0, 0, "plot-dot is-hole", 5); p.dot(0, 1, "plot-dot is-a", 5); }

      badge.className = `badge sim-badge ${ok ? "is-ok" : "is-bad"}`;
      badge.textContent = ok ? t("✓ Válido", "✓ Valid") : t("✗ Vazou da faixa", "✗ Leaked out of the band");
      const dTex = D === "ideal" && fn !== "degrau" ? idealTex(fn, E) : `\\delta = ${texNum(delta, 3)}`;
      math(out, `\\varepsilon = ${tone(texNum(eps, 3), 1)} \\qquad ${tone(dTex, 3)}`);
      text.innerHTML = explica(fn, E, D, l4, ok, delta, ideal);
      saveParams({ fn, e: Es.read(), d: D, l: l4 });
    }

    // A frase do resultado, com a conta que decide.
    function explica(fn, E, D, l4, ok, delta, ideal) {
      const eps = E / 1000, e = fmt(eps, 3);
      if (fn === "degrau") {
        const L = l4 / 4, m = Math.max(Math.abs(L), Math.abs(1 - L));
        const base = t(`Perto de 0, dos dois lados, H vale 0 (à esquerda) e 1 (à direita). As distâncias até L = ${fmt(L)} são ${fmt(Math.abs(L))} e ${fmt(Math.abs(1 - L))}; a maior é ${fmt(m)}.`,
          `Near 0, on both sides, H takes the values 0 (on the left) and 1 (on the right). Their distances to L = ${fmt(L)} are ${fmt(Math.abs(L))} and ${fmt(Math.abs(1 - L))}; the larger is ${fmt(m)}.`);
        const res = ok
          ? t(`Como ${fmt(m)} &lt; ε = ${e}, qualquer δ serve <strong>para este ε</strong>. Mas a definição pede todo ε: baixe ε até ${fmt(m)} ou menos e nenhum δ serve mais.`,
            `Since ${fmt(m)} &lt; ε = ${e}, any δ works <strong>for this ε</strong>. But the definition asks for every ε: lower ε to ${fmt(m)} or less and no δ works any more.`)
          : t(`Como ${fmt(m)} ≥ ε = ${e}, <strong>nenhum δ serve</strong>: por menor que seja a faixa, ela tem pontos dos dois lados de 0. Isso vale para qualquer L, porque a maior das duas distâncias nunca fica abaixo de 0,5. Por isso o limite do degrau em 0 <strong>não existe</strong>, embora os limites laterais existam (0 à esquerda, 1 à direita).`,
            `Since ${fmt(m)} ≥ ε = ${e}, <strong>no δ works</strong>: however small the band, it has points on both sides of 0. This holds for any L, because the larger of the two distances is never below 0.5. That is why the step function has <strong>no limit</strong> at 0, although the one-sided limits exist (0 on the left, 1 on the right).`);
        return `<p>${base} ${res}</p>`;
      }
      const L = LIM[fn];
      const regra = {
        linear: t("Aqui |f(x) − 5| = |3x − 6| = 3|x − 2|. Dentro da faixa, |x − 2| &lt; δ, então |f(x) − 5| &lt; 3δ.",
          "Here |f(x) − 5| = |3x − 6| = 3|x − 2|. Inside the band, |x − 2| &lt; δ, so |f(x) − 5| &lt; 3δ."),
        quad: t("Aqui |x² − 4| = |x − 2| · |x + 2|. O pior lado é o direito: em x = 2 + δ, x² − 4 = 4δ + δ². Por isso o δ serve quando δ² + 4δ ≤ ε.",
          "Here |x² − 4| = |x − 2| · |x + 2|. The worse side is the right one: at x = 2 + δ, x² − 4 = 4δ + δ². So δ works when δ² + 4δ ≤ ε."),
        buraco: t("Para x ≠ 2, (x² − 4)/(x − 2) = x + 2, então |f(x) − 4| = |x − 2| &lt; δ. Em x = 2 a função nem existe, e a definição não olha para lá (0 &lt; |x − 2|).",
          "For x ≠ 2, (x² − 4)/(x − 2) = x + 2, so |f(x) − 4| = |x − 2| &lt; δ. At x = 2 the function does not even exist, and the definition does not look there (0 &lt; |x − 2|)."),
      }[fn];
      let conta = "";
      if (D !== "ideal") {
        const dd = fmt(D / 1000, 3);
        conta = fn === "linear" ? `3δ = 3 · ${dd} = ${fmt(3 * D / 1000, 3)} ${ok ? "≤" : "&gt;"} ε = ${e}.`
          : fn === "quad" ? `δ² + 4δ = ${dd}² + 4 · ${dd} = ${fmt((D * D + 4000 * D) / 1e6, 6)} ${ok ? "≤" : "&gt;"} ε = ${e}.`
            : `δ = ${dd} ${ok ? "≤" : "&gt;"} ε = ${e}.`;
      }
      const idealTxt = fn === "linear" ? `ε/3 ${E % 3 ? "≈" : "="} ${fmt(ideal, 4)}` : fn === "quad" ? `√(4 + ε) − 2 ≈ ${fmt(ideal, 4)}` : `ε = ${e}`;
      if (ok) {
        return `<p>${regra} ${conta}</p><p>${t(`<strong>Vale:</strong> todo x com 0 &lt; |x − ${F[fn].a}| &lt; δ tem f(x) dentro da faixa ${fmt(L - eps, 3)} &lt; f(x) &lt; ${fmt(L + eps, 3)}. O maior δ que serve é ${idealTxt}; qualquer δ menor também serve.`,
          `<strong>It holds:</strong> every x with 0 &lt; |x − ${F[fn].a}| &lt; δ has f(x) inside the band ${fmt(L - eps, 3)} &lt; f(x) &lt; ${fmt(L + eps, 3)}. The largest δ that works is ${idealTxt}; any smaller δ works too.`)}</p>`;
      }
      const w = testemunha(fn, E, D, l4);
      return `<p>${regra} ${conta}</p><p>${t(`<strong>Vazou:</strong> em x ${w.exato ? "=" : "≈"} ${fmt(w.x, 4)}, que está na faixa do δ, |f(x) − ${L}| = ${e}, que não é menor que ε. Aperte “Encontrar δ ideal”: o maior δ que serve é ${idealTxt}.`,
        `<strong>Leaked:</strong> at x ${w.exato ? "=" : "≈"} ${fmt(w.x, 4)}, which is inside the δ band, |f(x) − ${L}| = ${e}, which is not less than ε. Press “Find the ideal δ”: the largest δ that works is ${idealTxt}.`)}</p>`;
    }

    Es.input.addEventListener("input", draw);
    Ds.input.addEventListener("input", () => { D = DEL[Ds.read()]; draw(); });
    btnIdeal.addEventListener("click", () => {
      const fn = cur(), E = EPS[Es.read()], l4 = Number(curL());
      if (fn === "degrau") {
        // Não há δ "ideal": ou todo δ serve, ou nenhum.
        draw();
        text.insertAdjacentHTML("afterbegin", `<p class="sim-note">${valido(fn, E, 0, l4)
          ? t("Com este ε, todo δ serve: não existe um maior δ.", "With this ε, every δ works: there is no largest δ.")
          : t("Não existe δ ideal: com este ε, nenhum δ serve.", "There is no ideal δ: with this ε, no δ works.")}</p>`);
        return;
      }
      D = "ideal";
      // O slider vai para o maior passo que ainda serve.
      let k = 0;
      DEL.forEach((v, i) => { if (valido(fn, E, v, l4)) k = i; });
      Ds.set(k);
      draw();
    });
    onResize(draw);
    draw();
  }

  /* ---------------------------------------------------------------- prova passo a passo */

  function initPasso(sec) {
    const steps = Array.from(sec.querySelectorAll(".walk-step"));
    const prev = sec.querySelector(".walk-prev"), next = sec.querySelector(".walk-next"), pos = sec.querySelector(".walk-pos");
    sec.querySelector(".walk-nav").hidden = false;
    let i = 0;
    const show = () => {
      steps.forEach((s, j) => { s.hidden = j !== i; });
      prev.disabled = i === 0;
      next.disabled = i === steps.length - 1;
      pos.textContent = t(`Etapa ${i + 1} de ${steps.length}`, `Step ${i + 1} of ${steps.length}`);
    };
    prev.addEventListener("click", () => { if (i > 0) { i--; show(); } });
    next.addEventListener("click", () => { if (i < steps.length - 1) { i++; show(); } });
    show();
  }

  /* ---------------------------------------------------------------- quiz */

  // "0,02", "0.02", "1/50" → [numerador, denominador] em BigInt, ou null.
  function leNumero(s) {
    s = s.trim().replace(/\s/g, "").replace("−", "-");
    const fr = /^(\d+)\/(\d+)$/.exec(s);
    if (fr) return BigInt(fr[2]) === 0n ? null : [BigInt(fr[1]), BigInt(fr[2])];
    const re = Licao.EN ? /^-?\d*\.?\d+$/ : /^-?\d*,?\d+$/;
    const alt = Licao.EN ? /^-?\d*,\d+$/ : /^-?\d*\.\d+$/;
    if (!re.test(s)) return alt.test(s) ? "sep" : null;
    const [int, dec = ""] = s.replace(",", ".").split(".");
    const neg = int.startsWith("-");
    const n = BigInt((neg ? int.slice(1) : int) || "0") * 10n ** BigInt(dec.length) + BigInt(dec || "0");
    return [neg ? -n : n, 10n ** BigInt(dec.length)];
  }

  // Q1: f(x) = 5x + 2, a = 1, L = 7, ε = 0,1. Serve 0 < δ ≤ 0,02 = 1/50.
  function avaliaDelta(s) {
    const v = leNumero(s);
    if (v === "sep") return { ok: false, msg: t("Use vírgula para os decimais: 0,02.", "Use a point for decimals: 0.02.") };
    if (!v) return { ok: false, msg: t("Escreva um número, como 0,01 ou 1/100.", "Type a number, such as 0.01 or 1/100.") };
    const [n, d] = v;
    if (n <= 0n) return { ok: false, msg: t("δ precisa ser positivo: a definição pede δ > 0.", "δ must be positive: the definition asks for δ > 0.") };
    // n/d ≤ 1/50 ⇔ 50n ≤ d
    if (50n * n <= d) return { ok: true, msg: t("|f(x) − 7| = |5x − 5| = 5|x − 1| < 5δ ≤ 5 · 0,02 = 0,1. O maior δ que serve é 0,1/5 = 0,02; qualquer δ menor também serve.",
      "|f(x) − 7| = |5x − 5| = 5|x − 1| < 5δ ≤ 5 · 0.02 = 0.1. The largest δ that works is 0.1/5 = 0.02; any smaller δ works too.") };
    return { ok: false, msg: t("Grande demais. Com esse δ, o ponto x = 1,02 está na faixa e dá |f(x) − 7| = 5 · 0,02 = 0,1, que não é menor que ε. Como |f(x) − 7| = 5|x − 1|, o δ precisa ser no máximo ε/5.",
      "Too large. With that δ, the point x = 1.02 is inside the band and gives |f(x) − 7| = 5 · 0.02 = 0.1, which is not less than ε. Since |f(x) − 7| = 5|x − 1|, δ must be at most ε/5.") };
  }

  function initQuiz(sec) {
    sec.querySelectorAll(".quiz-q").forEach(q => {
      const fb = q.querySelector(".quiz-fb");
      const form = q.querySelector("form");
      form.addEventListener("submit", e => {
        e.preventDefault();
        let r;
        if (q.dataset.tipo === "delta") r = avaliaDelta(form.querySelector("input").value);
        else {
          const sel = form.querySelector("input:checked");
          if (!sel) r = { ok: false, msg: t("Escolha uma opção.", "Choose an option.") };
          else r = { ok: sel.value === q.dataset.certa, msg: q.querySelector(`[data-fb="${sel.value}"]`).innerHTML };
        }
        fb.className = `quiz-fb ${r.ok ? "is-ok" : "is-bad"}`;
        fb.innerHTML = `<strong>${r.ok ? t("✓ Certo.", "✓ Right.") : t("✗ Ainda não.", "✗ Not yet.")}</strong> ${r.msg}`;
      });
    });
  }

  // Só nos testes (Node): expõe as funções puras.
  if (window.__TESTE__) window.__TESTE__.lf = { EPS, DEL, F, LIM, valido, deltaIdeal, testemunha, idealTex, leNumero, avaliaDelta };

  if (typeof document.querySelector !== "function" || !document.querySelector("#simulador")) return;
  Licao.renderTex();
  const by = s => document.querySelector(s);
  if (by("#anatomia")) initAnatomia(by("#anatomia"));
  initSimulador(by("#simulador"));
  if (by("#prova")) initPasso(by("#prova"));
  if (by("#quiz")) initQuiz(by("#quiz"));
})();
