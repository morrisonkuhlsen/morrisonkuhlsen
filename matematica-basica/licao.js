/* O que as lições de matemática elementar dividem: números no formato da
 * língua da página (pt-BR ou inglês, pelo lang do <html>), KaTeX, SVG e os
 * cards de regra.
 *
 * Um card de regra é um <div class="rule-try" data-rule="nome" data-vars="a b">.
 * Licao.regras(VARS, RULES) monta os controles de cada um e liga todos a um
 * só estado: mexer em `a` num card muda `a` em todos. RULES[nome](estado)
 * devolve os dois lados da igualdade, { lhs: [tex, valor], rhs: [tex, valor] },
 * e opcionalmente `note` (texto) e `draw` (função que desenha no card). O
 * veredito sai da comparação dos valores, não de uma frase fixa: é a conta
 * que convence. O estado fica na URL (?a=3&b=4…).
 *
 * `panels` são blocos que não são regras mas usam as mesmas variáveis (como
 * o gráfico da parábola): [{ box, vars, render(estado) }]. Os controles entram
 * no começo do box, e render roda a cada mudança. Uma variável com `skip`
 * pula esse valor no slider (o a da equação do 2º grau nunca é 0).
 *
 * `opts.sides` troca os rótulos dos dois lados (por padrão, lado esquerdo e
 * lado direito), como “pela definição” e “pela regra” no cálculo.
 */
window.Licao = (() => {
  // A mesma lição serve às duas línguas: a página em inglês tem <html lang="en">.
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en");
  const t = (pt, en) => (EN ? en : pt);
  // Negativo com o sinal tipográfico − (U+2212), no texto e no KaTeX.
  const fmt = (v, d = 4) => new Intl.NumberFormat(EN ? "en-US" : "pt-BR", { maximumFractionDigits: d }).format(Math.abs(v) < 5e-13 ? 0 : v).replace("-", "−");
  // Para frases. Quatro casas decimais, como nas fórmulas dos cards, e mais
  // casas quando quatro deixariam menos de 3 algarismos significativos:
  // 1/4.096 sai 0,000244, e não 0,0002. Número que termina em até 6 casas sai
  // inteiro (1/64 = 0,015625). Abaixo de 10⁻⁴ e a partir de 10¹², notação
  // científica com mantissa de 4 algarismos, para 10⁻¹⁸ não virar "0".
  const sup = v => String(v).replace(/[-\d]/g, c => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
  // x arredondado em `casas` casas é o próprio x, com folga de poucas unidades
  // da precisão do ponto flutuante.
  const termina = (x, casas) => Math.abs(Math.round(x * 10 ** casas) / 10 ** casas - x) <= 8 * Number.EPSILON * Math.max(1, Math.abs(x));
  // Como fmtNum escreve v: o número x que aparece, quantas casas ele leva e,
  // na notação científica, o expoente k (v = x · 10^k).
  function forma(v) {
    const a = Math.abs(v);
    if (a === 0) return { x: 0, casas: 0 };
    let k = Math.floor(Math.log10(a));
    if (a >= 1e-4 && a < 1e12) {
      // 10^k ≤ |v| < 10^(k+1): com 2 − k casas, sobram 3 algarismos significativos.
      // Abaixo de 10⁶, a 6ª casa fica longe do ruído do ponto flutuante.
      const casas = Math.max(4, 2 - k);
      return { x: v, casas: casas < 6 && a < 1e6 && termina(v, 6) ? 6 : casas };
    }
    let x = v / 10 ** k;
    // 9,9996 com 3 casas daria "10 × 10ᵏ": sobe o expoente.
    if (Math.round(Math.abs(x) * 1e3) >= 1e4) { x /= 10; k += 1; }
    return { x, casas: 3, k };
  }
  function fmtNum(v) {
    const { x, casas, k } = forma(v);
    if (k === undefined) return fmt(x, casas);
    // Mantissa que aparece como 1: escreve só a potência de 10.
    return Math.round(Math.abs(x) * 1e3) === 1e3 ? `${x < 0 ? "−" : ""}10${sup(k)}` : `${fmt(x, casas)} × 10${sup(k)}`;
  }
  // fmtNum arredonda: diz se o número mostrado é o valor inteiro ou só uma
  // aproximação dele.
  function fmtExato(v) {
    const { x, casas } = forma(v);
    return termina(x, casas);
  }
  // No KaTeX, vírgula e ponto entre chaves não ganham espaço de pontuação.
  const texNum = (v, d) => fmt(v, d).replace(/[.,]/g, c => `{${c}}`);
  const tone = (t, n) => `\\htmlData{tone=${n}}{${t}}`;
  const isInt = v => Math.abs(v - Math.round(v)) < 1e-9;
  const sgn = (...vs) => (vs.every(isInt) ? "=" : "\\approx");
  const paren = v => (v < 0 ? `(${texNum(v)})` : texNum(v));
  const same = (p, q) => Math.abs(p - q) <= 1e-9 * Math.max(1, Math.abs(p), Math.abs(q));

  // \htmlData só para pintar trechos com data-tone; nada além disso é confiável.
  const MATH_OPTS = { throwOnError: false, strict: false, trust: c => c.command === "\\htmlData" };
  const math = (el, src) => (window.katex ? katex.render(src, el, MATH_OPTS) : (el.textContent = src));
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  const svg = (tag, attrs, parent) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  };

  function factor(n) {
    const fs = new Map();
    for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
      while (n % p === 0) { fs.set(p, (fs.get(p) || 0) + 1); n /= p; }
    }
    if (n > 1) fs.set(n, (fs.get(n) || 0) + 1);
    return fs;
  }

  // Grava campos na URL sem criar entrada no histórico a cada tecla.
  function saveParams(obj) {
    const q = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(obj)) q.set(k, v);
    history.replaceState(null, "", `${location.pathname}?${q}${location.hash}`);
  }

  function regras(VARS, RULES, panels = [], opts = {}) {
    const sides = opts.sides || [t("Lado esquerdo", "Left side"), t("Lado direito", "Right side")];
    const state = {};
    const params = new URLSearchParams(location.search);
    for (const [v, cfg] of Object.entries(VARS)) {
      const p = Number(params.get(v));
      state[v] = params.has(v) && Number.isInteger(p) && p >= cfg.min && p <= cfg.max && p !== cfg.skip ? p : cfg.value;
    }

    const sliders = []; // [variável, input, output]
    function makeControl(v) {
      const cfg = VARS[v];
      const label = el("label", "var");
      const input = el("input");
      Object.assign(input, { type: "range", min: cfg.min, max: cfg.max, step: 1, value: state[v] });
      input.setAttribute("aria-label", t(`Valor de ${v}`, `Value of ${v}`));
      const out = el("output", null, fmt(state[v]));
      label.append(el("i", null, v), input, out);
      sliders.push([v, input, out]);
      input.addEventListener("input", () => set(v, Number(input.value)));
      return label;
    }

    function set(v, value) {
      const cfg = VARS[v];
      if (value === cfg.skip) {
        // Pula na direção em que o slider andou; na ponta, volta.
        value += value > state[v] ? 1 : -1;
        if (value > cfg.max || value < cfg.min) value = state[v];
      }
      state[v] = value;
      sliders.forEach(([w, input, out]) => {
        if (w !== v) return;
        input.value = value;
        out.textContent = fmt(value);
      });
      render();
      saveParams({ [v]: value });
    }

    const cards = Array.from(document.querySelectorAll(".rule-try[data-rule]")).map(box => {
      const controls = el("div", "vars");
      box.dataset.vars.split(" ").forEach(v => controls.appendChild(makeControl(v)));
      const lines = el("div", "rule-lines");
      const verdict = el("p", "rule-verdict");
      const note = el("p", "rule-note");
      const figure = el("div", "rule-figure");
      box.append(controls, figure, lines, verdict, note);
      return { rule: RULES[box.dataset.rule], lines, verdict, note, figure };
    });

    panels.forEach(p => {
      const controls = el("div", "vars");
      p.vars.forEach(v => controls.appendChild(makeControl(v)));
      p.box.prepend(controls);
    });

    function render() {
      panels.forEach(p => p.render(state));
      cards.forEach(c => {
        const out = c.rule(state);
        c.lines.replaceChildren();
        c.figure.hidden = !out.draw;
        if (out.draw) out.draw(c.figure);
        [[sides[0], out.lhs], [sides[1], out.rhs]].forEach(([label, [src]]) => {
          const row = el("div", "rule-line");
          row.appendChild(el("span", "rule-side", label));
          const m = el("span", "rule-math");
          math(m, src);
          row.appendChild(m);
          c.lines.appendChild(row);
        });
        const L = out.lhs[1], R = out.rhs[1];
        const ok = same(L, R);
        c.verdict.className = `rule-verdict ${ok ? "is-ok" : "is-diff"}`;
        // "cerca de" quando o número da frase foi arredondado (1/3 dá 0,3333…).
        const cerca = v => (fmtExato(v) ? "" : t("cerca de ", "about "));
        c.verdict.textContent = ok
          ? t(`✓ Os dois lados dão ${cerca(L)}${fmtNum(L)}.`, `✓ Both sides give ${cerca(L)}${fmtNum(L)}.`)
          : t(`✗ Os lados dão resultados diferentes: ${cerca(L)}${fmtNum(L)} e ${cerca(R)}${fmtNum(R)}.`,
              `✗ The sides give different results: ${cerca(L)}${fmtNum(L)} and ${cerca(R)}${fmtNum(R)}.`);
        c.note.textContent = out.note || "";
      });
    }

    render();
  }

  // Fórmulas fixas escritas direto no HTML.
  function renderTex() {
    document.querySelectorAll("[data-tex]").forEach(e => math(e, "\\displaystyle " + e.dataset.tex));
  }

  return { EN, t, fmt, forma, fmtNum, fmtExato, sup, texNum, tone, isInt, sgn, paren, same, math, el, svg, factor, saveParams, regras, renderTex };
})();

// Toda lição que usa este arquivo ganha o botão "Concluí esta lição" (área do
// usuário, assets/js/progresso.js). Carregado daqui para não repetir a tag em
// cada página.
(() => {
  if (window.Progresso || document.querySelector('script[src="/assets/js/progresso.js"]')) return;
  const s = document.createElement("script");
  s.src = "/assets/js/progresso.js";
  s.defer = true;
  document.head.appendChild(s);
})();
