/* Sistemas de equações do 1º grau: as duas retas no plano, com os
 * coeficientes nos sliders e o ponto de encontro marcado; a classificação
 * (uma, nenhuma ou infinitas soluções); e o passo a passo dos métodos da
 * substituição e da adição para o mesmo sistema, com a prova. As contas são
 * feitas em frações exatas. Os utilitários vêm de licao.js; as frases saem
 * na língua da página (Licao.t, aqui T).
 */
(() => {
  const { fmt, tone, math, el, svg, saveParams } = Licao;
  const T = Licao.t;
  const ORD = i => T(`${i}ª`, i === 1 ? "1st" : "2nd");

  /* ---------------------------------------------------------------- frações */

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  function F(n, d = 1) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  const add = (p, q) => F(p.n * q.d + q.n * p.d, p.d * q.d);
  const sub = (p, q) => F(p.n * q.d - q.n * p.d, p.d * q.d);
  const mul = (p, q) => F(p.n * q.n, p.d * q.d);
  const div = (p, q) => F(p.n * q.d, p.d * q.n);
  const val = p => p.n / p.d;
  const isZero = p => p.n === 0;
  // TeX de uma fração, com o sinal fora: −\frac{3}{2}.
  const ftex = p => (p.d === 1 ? `${p.n < 0 ? "-" : ""}${Math.abs(p.n)}` : `${p.n < 0 ? "-" : ""}\\frac{${Math.abs(p.n)}}{${p.d}}`);
  const ftxt = p => (p.d === 1 ? fmt(p.n) : `${p.n < 0 ? "−" : ""}${Math.abs(p.n)}/${p.d}`);
  const fparen = p => (p.n < 0 ? `\\left(${ftex(p)}\\right)` : ftex(p));

  // c₁x + c₂y + … sem "1x", "+ −" nem termos nulos. termos: [[F, "x"], …]
  function lin(termos) {
    let s = "";
    termos.forEach(([c, v]) => {
      if (isZero(c)) return;
      const abs = F(Math.abs(c.n), c.d);
      const corpo = v && abs.n === 1 && abs.d === 1 ? v : `${ftex(abs)}${v ? (abs.d === 1 ? "" : "\\,") + v : ""}`;
      s += s ? ` ${c.n < 0 ? "-" : "+"} ${corpo}` : `${c.n < 0 ? "-" : ""}${corpo}`;
    });
    return s || "0";
  }
  const eqTex = (a, b, c) => `${lin([[F(a), "x"], [F(b), "y"]])} = ${c}`;

  /* ---------------------------------------------------------------- o sistema */

  const NOMES = ["a1", "b1", "c1", "a2", "b2", "c2"];
  const st = {};

  // Uma, nenhuma ou infinitas soluções, e a solução quando é uma.
  function classificar({ a1, b1, c1, a2, b2, c2 }) {
    const D = a1 * b2 - a2 * b1;
    const vazia1 = a1 === 0 && b1 === 0, vazia2 = a2 === 0 && b2 === 0;
    if (vazia1 || vazia2) {
      const bad = (vazia1 && c1 !== 0) || (vazia2 && c2 !== 0);
      if (bad) return { tipo: "nenhuma", vazia: true };
      return { tipo: "infinitas", vazia: true };
    }
    if (D !== 0) {
      const x = F(c1 * b2 - c2 * b1, D), y = F(a1 * c2 - a2 * c1, D);
      return { tipo: "uma", x, y, D };
    }
    // Paralelas ou a mesma reta: com D = 0, é a mesma reta se c acompanha.
    const mesma = a1 * c2 - a2 * c1 === 0 && b1 * c2 - b2 * c1 === 0;
    return { tipo: mesma ? "infinitas" : "nenhuma", D };
  }

  const sistemaTex = s => `\\begin{cases} ${tone(eqTex(s.a1, s.b1, s.c1), 2)} \\\\ ${tone(eqTex(s.a2, s.b2, s.c2), 5)} \\end{cases}`;

  /* ---------------------------------------------------------------- gráfico */

  function desenhar(box, s, sol) {
    const W = 420, H = 420, M = 28, lo = -6, hi = 6;
    const X = v => M + (v - lo) / (hi - lo) * (W - 2 * M);
    const Y = v => H - M - (v - lo) / (hi - lo) * (H - 2 * M);
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot reta-plot", role: "img",
      "aria-label": T(`As retas ${eqTex(s.a1, s.b1, s.c1)} e ${eqTex(s.a2, s.b2, s.c2)}`, `The lines ${eqTex(s.a1, s.b1, s.c1)} and ${eqTex(s.a2, s.b2, s.c2)}`) });
    for (let v = lo; v <= hi; v++) {
      svg("line", { x1: X(v), x2: X(v), y1: Y(lo), y2: Y(hi), class: v === 0 ? "plot-axis is-x" : "plot-grid" }, g);
      svg("line", { x1: X(lo), x2: X(hi), y1: Y(v), y2: Y(v), class: v === 0 ? "plot-axis is-x" : "plot-grid" }, g);
      if (v && v % 2 === 0) {
        const tx = svg("text", { x: X(v), y: Y(0) + 16, class: "plot-tick", "text-anchor": "middle" }, g);
        tx.textContent = fmt(v);
        const ty = svg("text", { x: X(0) - 6, y: Y(v) + 4, class: "plot-tick", "text-anchor": "end" }, g);
        ty.textContent = fmt(v);
      }
    }
    const clip = svg("clipPath", { id: "sis-clip" }, g);
    svg("rect", { x: M, y: M, width: W - 2 * M, height: H - 2 * M }, clip);
    const reta = (a, b, c, cls) => {
      if (a === 0 && b === 0) return;
      const big = 100;
      const [x1, y1, x2, y2] = b !== 0
        ? [-big, (c + a * big) / b, big, (c - a * big) / b]
        : [c / a, -big, c / a, big];
      svg("line", { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), class: cls, "clip-path": "url(#sis-clip)" }, g);
    };
    reta(s.a1, s.b1, s.c1, "sis-r1");
    reta(s.a2, s.b2, s.c2, `sis-r2${sol.tipo === "infinitas" && !sol.vazia ? " is-same" : ""}`);
    if (sol.tipo === "uma") {
      const x = val(sol.x), y = val(sol.y);
      if (Math.abs(x) <= 6 && Math.abs(y) <= 6) {
        svg("circle", { cx: X(x), cy: Y(y), r: 7, class: "plot-dot is-hover" }, g);
        const t = svg("text", { x: X(x) + (x > 3 ? -10 : 10), y: Y(y) + (y > 4 ? 20 : -10), class: "plot-label", "text-anchor": x > 3 ? "end" : "start" }, g);
        t.textContent = `(${ftxt(sol.x)}, ${ftxt(sol.y)})`;
      }
    }
    box.replaceChildren(g);
  }

  /* ---------------------------------------------------------------- seção das retas */

  function textoClasse(s, sol) {
    if (sol.vazia) {
      const v1 = s.a1 === 0 && s.b1 === 0, v2 = s.a2 === 0 && s.b2 === 0;
      // Uma equação 0 = c com c ≠ 0 decide tudo: nenhuma solução.
      const falsa = v1 && s.c1 !== 0 ? 1 : v2 && s.c2 !== 0 ? 2 : 0;
      if (falsa) {
        const c = falsa === 1 ? s.c1 : s.c2;
        return T(`<p>A ${ORD(falsa)} equação ficou 0 = ${fmt(c)}, que é falso para qualquer x e y. O sistema <strong>não tem solução</strong>.</p>`,
          `<p>The ${ORD(falsa)} equation became 0 = ${fmt(c)}, which is false for every x and y. The system <strong>has no solution</strong>.</p>`);
      }
      if (v1 && v2) return T("<p>As duas equações ficaram 0 = 0: sem x nem y, elas valem sempre. Qualquer par (x, y) serve: <strong>infinitas soluções</strong>.</p>",
        "<p>Both equations became 0 = 0: with no x or y, they always hold. Every pair (x, y) works: <strong>infinitely many solutions</strong>.</p>");
      const i = v1 ? 1 : 2;
      return T(`<p>A ${ORD(i)} equação ficou 0 = 0: sem x nem y, ela vale sempre e não restringe nada. Sobra só a outra, uma reta inteira de pontos: <strong>infinitas soluções</strong>.</p>`,
        `<p>The ${ORD(i)} equation became 0 = 0: with no x or y, it always holds and restricts nothing. Only the other one is left, a whole line of points: <strong>infinitely many solutions</strong>.</p>`);
    }
    if (sol.tipo === "uma") {
      const fora = Math.abs(val(sol.x)) > 6 || Math.abs(val(sol.y)) > 6 ? T(" (fora da janela do gráfico)", " (outside the graph window)") : "";
      return T(`<p>As retas se cruzam num ponto só${fora}: <strong>uma solução</strong>, x = ${ftxt(sol.x)} e y = ${ftxt(sol.y)}. É o único par (x, y) que está nas duas retas ao mesmo tempo, isto é, que satisfaz as duas equações.</p>`,
        `<p>The lines cross at a single point${fora}: <strong>one solution</strong>, x = ${ftxt(sol.x)} and y = ${ftxt(sol.y)}. It is the only pair (x, y) on both lines at once, that is, the only one that satisfies both equations.</p>`);
    }
    if (sol.tipo === "nenhuma") return T("<p>As retas são <strong>paralelas</strong>: têm a mesma direção e nunca se encontram. O sistema <strong>não tem solução</strong> — as duas equações pedem coisas contraditórias.</p>",
      "<p>The lines are <strong>parallel</strong>: they have the same direction and never meet. The system <strong>has no solution</strong> — the two equations ask for contradictory things.</p>");
    return T("<p>As duas equações descrevem <strong>a mesma reta</strong> (uma é a outra multiplicada por um número diferente de zero). Todos os pontos dela servem: <strong>infinitas soluções</strong>.</p>",
      "<p>The two equations describe <strong>the same line</strong> (one is the other multiplied by a nonzero number). All of its points work: <strong>infinitely many solutions</strong>.</p>");
  }

  /* ---------------------------------------------------------------- passo a passo */

  function prova(s, sol) {
    const v1 = add(mul(F(s.a1), sol.x), mul(F(s.b1), sol.y)), v2 = add(mul(F(s.a2), sol.x), mul(F(s.b2), sol.y));
    return {
      tag: T("Prova", "Check"), html: T("Ponha os valores nas duas equações originais. Cada uma tem de dar o número do lado direito.", "Put the values into both original equations. Each must give the number on its right side."),
      // Uma equação por linha, para caber no celular.
      tex: `\\begin{gathered} ${tone(`${s.a1} \\cdot ${fparen(sol.x)} + ${fparen(F(s.b1))} \\cdot ${fparen(sol.y)} = ${ftex(v1)}`, 2)} \\\\ ${tone(`${s.a2} \\cdot ${fparen(sol.x)} + ${fparen(F(s.b2))} \\cdot ${fparen(sol.y)} = ${ftex(v2)}`, 5)} \\end{gathered}`,
    };
  }

  // Fim comum quando a incógnita some: 0 = k.
  function degenerado(k) {
    return isZero(k)
      ? { tag: T("Sempre vale", "Always true"), html: T("As incógnitas sumiram e sobrou 0 = 0, que é verdade para qualquer valor. As duas equações dizem a mesma coisa: <strong>infinitas soluções</strong>.", "The unknowns vanished, leaving 0 = 0, which is true for any value. The two equations say the same thing: <strong>infinitely many solutions</strong>."), tex: "0 = 0" }
      : { tag: T("Nunca vale", "Never true"), html: T(`As incógnitas sumiram e sobrou 0 = ${ftxt(k)}, que é falso. Nenhum par (x, y) satisfaz as duas: <strong>sem solução</strong>.`, `The unknowns vanished, leaving 0 = ${ftxt(k)}, which is false. No pair (x, y) satisfies both: <strong>no solution</strong>.`), tex: `0 = ${ftex(k)}` };
  }

  function substituicao(s, sol) {
    const eqs = [[s.a1, s.b1, s.c1], [s.a2, s.b2, s.c2]];
    // Escolhe a equação e a incógnita mais fáceis de isolar: coeficiente ±1
    // primeiro, depois qualquer um diferente de zero.
    const cands = [];
    eqs.forEach((e, i) => [0, 1].forEach(k => { if (e[k] !== 0) cands.push({ i, k, peso: Math.abs(e[k]) === 1 ? 0 : 1 }); }));
    cands.sort((p, q) => p.peso - q.peso);
    const { i, k } = cands[0];
    const j = 1 - i, V = k === 0 ? "x" : "y", Wv = k === 0 ? "y" : "x";
    const [ci, cw, cc] = [eqs[i][k], eqs[i][1 - k], eqs[i][2]];
    const p = F(cc, ci), q = F(-cw, ci); // V = p + q·W
    const passos = [];
    passos.push({ tag: T("Isole uma incógnita", "Isolate one unknown"), html: T(`Na ${ORD(i + 1)} equação, isole o ${V}${Math.abs(ci) === 1 ? " — o coeficiente dele é " + fmt(ci) + ", então não aparecem frações" : ""}.`,
        `In the ${ORD(i + 1)} equation, isolate ${V}${Math.abs(ci) === 1 ? " — its coefficient is " + fmt(ci) + ", so no fractions appear" : ""}.`),
      tex: `${V} = ${lin([[p, ""], [q, Wv]])}` });
    const [vj, wj, cj] = [eqs[j][k], eqs[j][1 - k], eqs[j][2]];
    passos.push({ tag: T("Substitua na outra", "Substitute into the other"), html: T(`Troque o ${V} da ${ORD(j + 1)} equação por essa expressão. Agora só há ${Wv}: virou uma <a href="/matematica-basica/equacao-1grau.html">equação do 1º grau</a>.`,
        `Replace ${V} in the ${ORD(j + 1)} equation with that expression. Now only ${Wv} is left: it has become a <a href="/en/elementary-math/linear-equations.html">linear equation</a>.`),
      tex: `${vj === 0 ? "" : `${vj === 1 ? "" : vj === -1 ? "-" : vj}\\left(${lin([[p, ""], [q, Wv]])}\\right)`}${wj === 0 ? "" : ` ${wj < 0 ? "-" : vj === 0 ? "" : "+"} ${Math.abs(wj) === 1 ? "" : Math.abs(wj)}${Wv}`} = ${cj}` });
    const K = add(mul(F(vj), q), F(wj)), R = sub(F(cj), mul(F(vj), p));
    passos.push({ tag: T("Simplifique", "Simplify"), html: T("Distribua, junte os termos semelhantes e passe os números para o lado direito.", "Distribute, combine like terms and move the numbers to the right side."),
      tex: `${lin([[K, Wv]])} = ${ftex(R)}` });
    if (isZero(K)) { passos.push(degenerado(R)); return passos; }
    const w = div(R, K);
    passos.push({ tag: T(`Ache o ${Wv}`, `Find ${Wv}`), html: T(`Divida os dois lados por ${ftxt(K)}.`, `Divide both sides by ${ftxt(K)}.`), tex: `${Wv} = ${tone(ftex(w), 1)}` });
    const v = add(p, mul(q, w));
    // V = p + q·w, com o w já trocado pelo número.
    const pT = isZero(p) ? "" : ftex(p);
    const qT = isZero(q) ? "" : `${q.n < 0 ? "-" : pT ? "+" : ""} ${ftex(F(Math.abs(q.n), q.d))} \\cdot ${fparen(w)}`;
    passos.push({ tag: T(`Volte para o ${V}`, `Back to ${V}`), html: T(`Ponha ${Wv} = ${ftxt(w)} na expressão do primeiro passo.`, `Put ${Wv} = ${ftxt(w)} into the expression from the first step.`),
      tex: isZero(q) ? `${V} = ${tone(ftex(v), 1)}` : `${V} = ${pT} ${qT} = ${tone(ftex(v), 1)}` });
    passos.push(prova(s, sol));
    return passos;
  }

  // Quando uma equação só tem x e a outra só tem y, não há o que somar:
  // cada uma se resolve sozinha.
  function separadas(s, sol) {
    const ex = s.b1 === 0 ? [s.a1, s.c1, 1] : [s.a2, s.c2, 2];
    const ey = s.b1 === 0 ? [s.b2, s.c2, 2] : [s.b1, s.c1, 1];
    const x = F(ex[1], ex[0]), y = F(ey[1], ey[0]);
    return [
      { tag: T("Cada equação tem uma incógnita só", "Each equation has a single unknown"),
        html: T(`A ${ORD(ex[2])} equação não tem y e a ${ORD(ey[2])} não tem x: não é preciso somar nada. Divida cada uma pelo coeficiente da sua incógnita.`,
          `The ${ORD(ex[2])} equation has no y and the ${ORD(ey[2])} has no x: there is nothing to add. Divide each one by the coefficient of its unknown.`),
        tex: `\\begin{gathered} ${lin([[F(ex[0]), "x"]])} = ${ex[1]} \\;\\Rightarrow\\; x = ${tone(ftex(x), 1)} \\\\ ${lin([[F(ey[0]), "y"]])} = ${ey[1]} \\;\\Rightarrow\\; y = ${tone(ftex(y), 1)} \\end{gathered}` },
      prova(s, sol),
    ];
  }

  function adicao(s, sol) {
    const passos = [];
    // Elimina a incógnita que aparece nas duas equações (y primeiro). Se
    // nenhuma aparece nas duas, as equações já estão separadas.
    let elim = "y", A1 = s.b1, A2 = s.b2;
    if (s.b1 === 0 || s.b2 === 0) {
      if (s.a1 === 0 || s.a2 === 0) return separadas(s, sol);
      elim = "x"; A1 = s.a1; A2 = s.a2;
    }
    const fica = elim === "y" ? "x" : "y";
    const g = gcd(A1, A2);
    let k1 = A2 / g, k2 = -A1 / g;
    if (k1 < 0) { k1 = -k1; k2 = -k2; }
    const m = (e, k) => e.map(v => v * k);
    const e1 = m([s.a1, s.b1, s.c1], k1), e2 = m([s.a2, s.b2, s.c2], k2);
    const mults = [];
    if (k1 !== 1) mults.push(T(`a 1ª por ${fmt(k1)}`, `the 1st by ${fmt(k1)}`));
    if (k2 !== 1) mults.push(T(`a 2ª por ${fmt(k2)}`, `the 2nd by ${fmt(k2)}`));
    passos.push({ tag: T("Deixe um termo oposto", "Make one term opposite"), html: mults.length
        ? T(`Para o ${elim} sumir na soma, os coeficientes dele precisam ser opostos. Multiplique ${mults.join(" e ")} — os dois lados inteiros.`,
          `For ${elim} to vanish in the sum, its coefficients must be opposites. Multiply ${mults.join(" and ")} — both sides, entirely.`)
        : T(`Os coeficientes do ${elim} já são opostos (${fmt(A1)} e ${fmt(A2)}): basta somar.`, `The coefficients of ${elim} are already opposites (${fmt(A1)} and ${fmt(A2)}): just add.`),
      tex: `\\begin{cases} ${tone(eqTex(e1[0], e1[1], e1[2]), 2)} \\\\ ${tone(eqTex(e2[0], e2[1], e2[2]), 5)} \\end{cases}` });
    const S = [e1[0] + e2[0], e1[1] + e2[1], e1[2] + e2[2]];
    passos.push({ tag: T("Some as equações", "Add the equations"), html: T(`Lado esquerdo com lado esquerdo, direito com direito. O ${elim} se cancela.`, `Left side with left side, right with right. The ${elim} cancels out.`),
      tex: eqTex(S[0], S[1], S[2]) });
    const coef = elim === "y" ? S[0] : S[1];
    if (coef === 0) { passos.push(degenerado(F(S[2]))); return passos; }
    const w = F(S[2], coef);
    passos.push({ tag: T(`Ache o ${fica}`, `Find ${fica}`), html: T(`Divida os dois lados por ${fmt(coef)}.`, `Divide both sides by ${fmt(coef)}.`), tex: `${fica} = ${tone(ftex(w), 1)}` });
    // Volta numa equação em que a outra incógnita aparece.
    const usa = elim === "y" ? (s.b1 !== 0 ? 1 : 2) : (s.a1 !== 0 ? 1 : 2);
    const [a, b, c] = usa === 1 ? [s.a1, s.b1, s.c1] : [s.a2, s.b2, s.c2];
    const [cf, co] = elim === "y" ? [b, a] : [a, b]; // coeficiente da que falta, e da achada
    const resto = sub(F(c), mul(F(co), w)), v = div(resto, F(cf));
    passos.push({ tag: T(`Volte para o ${elim}`, `Back to ${elim}`), html: T(`Ponha ${fica} = ${ftxt(w)} na ${ORD(usa)} equação e isole o ${elim}.`, `Put ${fica} = ${ftxt(w)} into the ${ORD(usa)} equation and isolate ${elim}.`),
      tex: `\\begin{gathered} ${elim === "y" ? `${a} \\cdot ${fparen(w)} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}y` : `${a === 1 ? "" : a === -1 ? "-" : a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\cdot ${fparen(w)}`} = ${c} \\\\ ${lin([[F(cf), elim]])} = ${ftex(resto)} \\\\ ${elim} = ${tone(ftex(v), 1)} \\end{gathered}` });
    passos.push(prova(s, sol));
    return passos;
  }

  /* ---------------------------------------------------------------- montagem */

  function init() {
    const sec1 = document.querySelector("#retas"), sec2 = document.querySelector("#metodos");
    if (!sec1) return;
    const q = new URLSearchParams(location.search);
    const ins = {}, outs = {};
    NOMES.forEach(n => {
      ins[n] = sec1.querySelector(`input[name=${n}]`);
      outs[n] = sec1.querySelector(`.out-${n}`);
      const v = Number(q.get(n));
      if (q.has(n) && Number.isInteger(v) && v >= Number(ins[n].min) && v <= Number(ins[n].max)) ins[n].value = v;
    });
    let metodo = q.get("metodo") === "adicao" ? "adicao" : "substituicao";

    const eq = sec1.querySelector(".calc-result"), fig = sec1.querySelector(".sis-fig"), text = sec1.querySelector(".intro-text");
    const eq2 = sec2.querySelector(".sis-eq"), res2 = sec2.querySelector("output.calc-result"), list = sec2.querySelector(".calc-steps");
    const btns = sec2.querySelectorAll("[data-metodo]");

    function draw() {
      NOMES.forEach(n => { st[n] = Number(ins[n].value); outs[n].textContent = fmt(st[n]); });
      const sol = classificar(st);
      math(eq, `\\displaystyle ${sistemaTex(st)}`);
      desenhar(fig, st, sol);
      text.innerHTML = textoClasse(st, sol);

      btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.metodo === metodo));
      math(eq2, `\\displaystyle ${sistemaTex(st)}`);
      math(res2, sol.tipo === "uma" ? `(x,\\ y) = (${tone(ftex(sol.x), 1)},\\ ${tone(ftex(sol.y), 1)})`
        : sol.tipo === "nenhuma" ? T("\\text{Sem solução}", "\\text{No solution}") : T("\\text{Infinitas soluções}", "\\text{Infinitely many solutions}"));
      // A equação sem incógnita que decide: a falsa, se houver.
      const cv = (st.a1 === 0 && st.b1 === 0 && (st.c1 !== 0 || !(st.a2 === 0 && st.b2 === 0 && st.c2 !== 0))) ? st.c1 : st.c2;
      const passos = sol.vazia
        ? [{ tag: T("Uma equação sem incógnita", "An equation with no unknown"), html: textoClasse(st, sol).replace(/<\/?p>/g, ""), tex: `0 = ${cv}` }]
        : metodo === "adicao" ? adicao(st, sol) : substituicao(st, sol);
      list.replaceChildren();
      passos.forEach(p => {
        const li = el("li");
        const span = el("span");
        span.innerHTML = `<strong>${p.tag}.</strong> ${p.html}`;
        const m = el("span", "calc-math");
        math(m, `\\displaystyle ${p.tex}`);
        li.append(span, m);
        list.appendChild(li);
      });
      saveParams({ ...st, metodo });
    }

    sec1.addEventListener("input", draw);
    sec1.querySelectorAll("[data-exemplo]").forEach(b => b.addEventListener("click", () => {
      b.dataset.exemplo.split(";").forEach((v, i) => (ins[NOMES[i]].value = v));
      draw();
    }));
    btns.forEach(b => b.addEventListener("click", () => { metodo = b.dataset.metodo; draw(); }));
    draw();
  }

  // Para o teste em Node.
  if (typeof module !== "undefined") module.exports = { classificar, substituicao, adicao, F, val };

  Licao.renderTex();
  if (typeof document !== "undefined" && document.querySelector) init();
})();
