/* Teorema de Pitágoras: os quadrados nos lados e a prova por rearranjo.
 *
 * Laboratório 1: um triângulo com lados a e b e o ângulo γ entre eles. Em cada
 * lado, um quadrado para fora. c² vem da lei dos cossenos,
 * c² = a² + b² − 2ab·cos γ, e sai igual a a² + b² só com γ = 90°.
 *
 * Laboratório 2: o quadrado de lado a + b com quatro cópias do triângulo
 * retângulo. Na primeira arrumação sobra um quadrado inclinado de lado c; na
 * segunda, os mesmos triângulos (só transladados) deixam livres um quadrado
 * a × a e um b × b. A área livre é a mesma nas duas: c² = a² + b².
 *
 * A geometria (Geo) não toca na página e é testada em Node.
 */
const Geo = (() => {
  const rad = g => (g * Math.PI) / 180;

  // c² pela lei dos cossenos. Com γ = 90°, cos γ = 0 exatamente na conta da
  // página (o ponto flutuante dá 6e-17); o caso reto devolve a² + b² exato.
  const c2 = (a, b, g) => (g === 90 ? a * a + b * b : a * a + b * b - 2 * a * b * Math.cos(rad(g)));

  // Vértices: C no ângulo γ, B no fim do lado a, A no fim do lado b.
  function triangulo(a, b, g) {
    const C = [0, 0], B = [a, 0], A = [b * Math.cos(rad(g)), b * Math.sin(rad(g))];
    return { A, B, C };
  }

  // Quadrado sobre o segmento PQ, do lado oposto ao ponto R.
  function quadrado(P, Q, R) {
    const dx = Q[0] - P[0], dy = Q[1] - P[1];
    let n = [-dy, dx];
    // Se a normal aponta para R, troca de lado.
    if ((R[0] - P[0]) * n[0] + (R[1] - P[1]) * n[1] > 0) n = [dy, -dx];
    return [P, Q, [Q[0] + n[0], Q[1] + n[1]], [P[0] + n[0], P[1] + n[1]]];
  }

  // Área de um polígono (fórmula do laço), sempre positiva.
  const area = pts => Math.abs(pts.reduce((s, p, i) => {
    const q = pts[(i + 1) % pts.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0)) / 2;

  // As quatro cópias no quadrado [0, s]², s = a + b, com y para cima. `de` é a
  // posição da primeira arrumação; `vai` é a translação até a segunda.
  function rearranjo(a, b) {
    const s = a + b;
    return {
      s,
      tri: [
        { de: [[0, 0], [a, 0], [0, b]], vai: [0, a] },
        { de: [[s, 0], [s, a], [a, 0]], vai: [0, 0] },
        { de: [[s, s], [b, s], [s, a]], vai: [-b, 0] },
        { de: [[0, s], [0, b], [b, s]], vai: [a, -b] },
      ],
      // O que sobra em cada arrumação.
      inclinado: [[a, 0], [s, a], [b, s], [0, b]],
      qa: [[0, 0], [a, 0], [a, a], [0, a]],
      qb: [[a, a], [s, a], [s, s], [a, s]],
    };
  }

  // Posição dos triângulos com a arrumação u entre 0 e 1.
  const triEm = (r, u) => r.tri.map(({ de, vai }) => de.map(([x, y]) => [x + vai[0] * u, y + vai[1] * u]));

  return { rad, c2, triangulo, quadrado, area, rearranjo, triEm };
})();

if (typeof module === "object" && module.exports) module.exports = Geo;
else (() => {
  const { t: tr, fmt, isInt, svg, el, math, saveParams, renderTex } = Licao;
  const $ = s => document.querySelector(s);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------- estado */

  const VARS = {
    a: { min: 1, max: 12, step: 1, value: 3, nome: "a" },
    b: { min: 1, max: 12, step: 1, value: 4, nome: "b" },
    g: { min: 30, max: 150, step: 5, value: 90, nome: "γ" },
  };
  const q = new URLSearchParams(location.search);
  const st = {};
  for (const [k, v] of Object.entries(VARS)) {
    const p = Number(q.get(k));
    st[k] = q.has(k) && Number.isInteger(p) && p >= v.min && p <= v.max && (p - v.min) % v.step === 0 ? p : v.value;
  }

  // Número com até duas casas; "≈" quando foi arredondado.
  const num = v => fmt(v, 2);
  const igual = v => (isInt(v) || Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? "=" : "≈");

  const sliders = [];
  function controles(box, nomes) {
    const wrap = el("div", "vars");
    nomes.forEach(k => {
      const v = VARS[k], label = el("label", "var"), input = el("input");
      Object.assign(input, { type: "range", min: v.min, max: v.max, step: v.step, value: st[k] });
      input.setAttribute("aria-label", k === "g"
        ? tr("Ângulo γ entre a e b, em graus", "Angle γ between a and b, in degrees")
        : tr(`Medida do lado ${k}`, `Length of side ${k}`));
      const out = el("output");
      label.append(el("i", null, v.nome), input, out);
      wrap.appendChild(label);
      sliders.push([k, input, out]);
      input.addEventListener("input", () => { st[k] = Number(input.value); muda(); });
    });
    box.prepend(wrap);
  }

  /* ------------------------------------------------ laboratório 1: quadrados */

  const W1 = 480, H1 = 400, PAD = 26;
  const cena1 = svg("svg", { viewBox: `0 0 ${W1} ${H1}`, class: "pit-cena", role: "img" }, $(".pit-fig1"));
  const g1 = svg("g", {}, cena1);

  function poli(pai, pts, cls) {
    return svg("polygon", { points: pts.map(p => p.join(",")).join(" "), class: cls }, pai);
  }
  function texto(pai, [x, y], txt, cls) {
    const e = svg("text", { x, y, class: cls }, pai);
    e.textContent = txt;
    return e;
  }

  function desenha1() {
    const { a, b, g } = st;
    const { A, B, C } = Geo.triangulo(a, b, g);
    const qa = Geo.quadrado(C, B, A), qb = Geo.quadrado(A, C, B), qc = Geo.quadrado(B, A, C);
    // Escala que faz caber tudo, com y para cima.
    const todos = [...qa, ...qb, ...qc];
    const xs = todos.map(p => p[0]), ys = todos.map(p => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.min((W1 - 2 * PAD) / (x1 - x0), (H1 - 2 * PAD) / (y1 - y0));
    const ox = (W1 - k * (x1 - x0)) / 2, oy = (H1 - k * (y1 - y0)) / 2;
    const T = ([x, y]) => [ox + k * (x - x0), H1 - oy - k * (y - y0)];
    const centro = pts => T([pts.reduce((s, p) => s + p[0], 0) / 4, pts.reduce((s, p) => s + p[1], 0) / 4]);

    g1.replaceChildren();
    const c2 = Geo.c2(a, b, g);
    // Rótulos só cabem em quadrado com pelo menos ~46 px de lado na figura.
    const cabe = v => k * Math.sqrt(v) >= 46;
    [[qa, "is-a", "a²", a * a], [qb, "is-b", "b²", b * b], [qc, "is-c", "c²", c2]].forEach(([pts, cls, nome, v]) => {
      poli(g1, pts.map(T), `pit-quad ${cls}`);
      if (!cabe(v)) return;
      const [cx, cy] = centro(pts);
      texto(g1, [cx, cy - 2], nome, `pit-area-nome ${cls}`);
      texto(g1, [cx, cy + 19], `${igual(v)} ${num(v)}`, `pit-area-valor ${cls}`);
    });
    poli(g1, [A, B, C].map(T), "pit-tri");

    // Marca do ângulo em C: quadradinho se for reto, arco se não for.
    const [cx, cy] = T(C), r = 20;
    if (g === 90) {
      const [ux, uy] = [r * 0.75, -r * 0.75];
      svg("path", { d: `M${cx + ux} ${cy}V${cy + uy}H${cx}`, class: "pit-reto" }, g1);
    } else {
      const ang = Geo.rad(g);
      svg("path", { d: `M${cx + r} ${cy}A${r} ${r} 0 0 0 ${cx + r * Math.cos(ang)} ${cy - r * Math.sin(ang)}`, class: "pit-arco" }, g1);
    }
    const meio = Geo.rad(g / 2);
    texto(g1, [cx + 34 * Math.cos(meio), cy - 34 * Math.sin(meio) + 5], "γ", "pit-gama");

    // Letras dos lados, um pouco para dentro do triângulo.
    const dentro = (P, Q) => {
      const [mx, my] = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
      const d = Math.hypot(G[0] - mx, G[1] - my) || 1, f = Math.min(0.45, 14 / (k * d));
      return T([mx + (G[0] - mx) * f, my + (G[1] - my) * f]);
    };
    const [la, lb, lc] = [dentro(C, B), dentro(A, C), dentro(B, A)];
    // Letra do lado só quando o lado tem espaço (≥ 30 px).
    if (k * a >= 30) texto(g1, [la[0], la[1] + 6], "a", "pit-lado is-a");
    if (k * b >= 30) texto(g1, [lb[0], lb[1] + 6], "b", "pit-lado is-b");
    if (k * Math.sqrt(c2) >= 30) texto(g1, [lc[0], lc[1] + 6], "c", "pit-lado is-c");

    cena1.setAttribute("aria-label", tr(
      `Triângulo com lados a = ${a} e b = ${b} e ângulo de ${g}° entre eles, com um quadrado sobre cada lado.`,
      `Triangle with sides a = ${a} and b = ${b} and a ${g}° angle between them, with a square on each side.`));

    const soma = a * a + b * b, c = Math.sqrt(c2);
    const ok = Math.abs(c2 - soma) < 1e-9;
    const res = $(".pit-result");
    res.className = `pit-result ${ok ? "is-ok" : "is-diff"}`;
    res.innerHTML = ok
      ? tr(`<b>✓ a² + b² = ${a * a} + ${b * b} = ${soma} = c².</b> O quadrado maior tem exatamente a área dos outros dois juntos, e c ${igual(c)} ${num(c)}.`,
           `<b>✓ a² + b² = ${a * a} + ${b * b} = ${soma} = c².</b> The big square has exactly the area of the other two together, and c ${igual(c)} ${num(c)}.`)
      : c2 > soma
        ? tr(`<b>✗ c² ${igual(c2)} ${num(c2)}, maior que a² + b² = ${soma}.</b> Com o ângulo de ${g}°, mais aberto que o reto, o lado c se estica.`,
             `<b>✗ c² ${igual(c2)} ${num(c2)}, more than a² + b² = ${soma}.</b> With a ${g}° angle, wider than a right angle, side c stretches.`)
        : tr(`<b>✗ c² ${igual(c2)} ${num(c2)}, menor que a² + b² = ${soma}.</b> Com o ângulo de ${g}°, mais fechado que o reto, o lado c encolhe.`,
             `<b>✗ c² ${igual(c2)} ${num(c2)}, less than a² + b² = ${soma}.</b> With a ${g}° angle, narrower than a right angle, side c shrinks.`);
  }

  /* ------------------------------------------- laboratório 2: o rearranjo */

  const S2 = 340, M2 = 10;
  const cena2 = svg("svg", { viewBox: `0 0 ${S2 + 2 * M2} ${S2 + 2 * M2}`, class: "pit-cena pit-cena-quadro", role: "img" }, $(".pit-fig2"));
  let u = 0, alvo = 0, quadro = 0;
  const suave = x => x * x * (3 - 2 * x);

  function desenha2() {
    const { a, b } = st;
    const r = Geo.rearranjo(a, b), k = S2 / r.s;
    const T = ([x, y]) => [M2 + k * x, M2 + S2 - k * y];
    const e = suave(u);
    cena2.replaceChildren();
    poli(cena2, [[0, 0], [r.s, 0], [r.s, r.s], [0, r.s]].map(T), "pit-moldura");
    // As áreas livres de cada arrumação, que trocam de opacidade.
    const livre = (pts, cls, op, nome, v) => {
      const p = poli(cena2, pts.map(T), `pit-livre ${cls}`);
      p.setAttribute("opacity", op);
      const c = T([pts.reduce((s, q) => s + q[0], 0) / 4, pts.reduce((s, q) => s + q[1], 0) / 4]);
      const g = svg("g", { opacity: op }, cena2);
      texto(g, [c[0], c[1] - 1], nome, `pit-area-nome ${cls}`);
      texto(g, [c[0], c[1] + 19], `= ${v}`, `pit-area-valor ${cls}`);
    };
    livre(r.inclinado, "is-c", 1 - e, "c²", a * a + b * b);
    livre(r.qa, "is-a", e, "a²", a * a);
    livre(r.qb, "is-b", e, "b²", b * b);
    Geo.triEm(r, e).forEach(pts => poli(cena2, pts.map(T), "pit-tri pit-tri-movel"));

    cena2.setAttribute("aria-label", u < 0.5
      ? tr(`Quadrado de lado ${a} + ${b} com quatro triângulos nos cantos; no meio sobra um quadrado inclinado de lado c.`,
           `Square of side ${a} + ${b} with four triangles in the corners; a tilted square of side c is left in the middle.`)
      : tr(`Os mesmos quatro triângulos, juntados em dois retângulos; sobram um quadrado de lado ${a} e outro de lado ${b}.`,
           `The same four triangles, paired into two rectangles; a square of side ${a} and another of side ${b} are left.`));
    $(".pit-legenda").innerHTML = u < 0.5
      ? tr("Quatro triângulos iguais nos cantos. O que sobra no meio é um quadrado de lado <b>c</b>.", "Four equal triangles in the corners. What is left in the middle is a square of side <b>c</b>.")
      : tr("Os mesmos triângulos, só deslizados, formam dois retângulos. Sobram um quadrado de lado <b>a</b> e outro de lado <b>b</b>.", "The same triangles, only slid, form two rectangles. What is left is a square of side <b>a</b> and another of side <b>b</b>.");
    $(".pit-ir").textContent = alvo > 0.5 ? tr("← Voltar à primeira arrumação", "← Back to the first arrangement") : tr("Deslizar os triângulos →", "Slide the triangles →");
    $(".pit-regua").value = Math.round(u * 100);
  }

  function conta2() {
    const { a, b } = st, s = a + b;
    // A área livre, com os números do momento: igual nas duas arrumações.
    math($(".pit-conta"), `\\begin{aligned}
      \\text{${tr("área livre", "free area")}} &= (a + b)^2 - 4 \\cdot \\frac{a \\cdot b}{2} \\\\
      &= (${a} + ${b})^2 - 4 \\cdot \\frac{${a} \\cdot ${b}}{2} \\\\
      &= ${s * s} - ${2 * a * b} = ${a * a + b * b} \\\\
      \\text{${tr("1ª arrumação", "1st arrangement")}: } \\; c^2 &= ${a * a + b * b} \\\\
      \\text{${tr("2ª arrumação", "2nd arrangement")}: } \\; a^2 + b^2 &= ${a * a} + ${b * b} = ${a * a + b * b}
    \\end{aligned}`);
  }

  function vai(para) {
    alvo = para;
    cancelAnimationFrame(quadro);
    if (calmo.matches) { u = para; desenha2(); return; }
    let antes = performance.now();
    const passo = agora => {
      const dt = Math.min(0.05, Math.max(0, agora - antes) / 1000) / 1.6;
      antes = agora;
      u = para > u ? Math.min(para, u + dt) : Math.max(para, u - dt);
      desenha2();
      if (u !== para) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  }

  /* ---------------------------------------------------------------- tudo */

  function muda(salva = true) {
    sliders.forEach(([k, input, out]) => {
      input.value = st[k];
      out.textContent = k === "g" ? `${st[k]}°` : fmt(st[k]);
    });
    desenha1();
    desenha2();
    conta2();
    if (salva) saveParams(st);
  }

  controles($(".pit-quadrados"), ["a", "b", "g"]);
  controles($(".pit-rearranjo"), ["a", "b"]);
  $(".pit-ir").addEventListener("click", () => vai(alvo > 0.5 ? 0 : 1));
  $(".pit-regua").addEventListener("input", e => {
    cancelAnimationFrame(quadro);
    u = e.target.value / 100;
    alvo = u > 0.5 ? 1 : 0;
    desenha2();
  });
  $(".pit-reto-volta").addEventListener("click", () => { st.g = 90; muda(); });

  renderTex();
  muda(false);
})();
