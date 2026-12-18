/* Trigonometria no triângulo retângulo: seno, cosseno e tangente.
 *
 * Laboratório: um triângulo retângulo com o ângulo θ no vértice C e o ângulo
 * reto em B. A hipotenusa h é escolhida pelo leitor; os catetos saem de
 * oposto = h · sen θ e adjacente = h · cos θ. As razões exibidas são calculadas
 * com os comprimentos (oposto/hipotenusa etc.), não com Math.sin direto: é a
 * conta que a página ensina. Mudar h muda os lados e mantém as razões.
 *
 * Ao lado, o gráfico de sen θ e cos θ de 0° a 90°, com o θ do momento marcado.
 *
 * As contas (Trig) não tocam na página e são testadas em Node.
 */
const Trig = (() => {
  const rad = g => (g * Math.PI) / 180;

  // Seno e cosseno exatos nos ângulos em que o ponto flutuante erra o último
  // algarismo (cos 60° dá 0,5000000000000001): a página mostra 4 casas, mas o
  // teste em Node compara a tabela com os valores exatos.
  const EXATOS = {
    0: [0, 1], 30: [0.5, Math.sqrt(3) / 2], 45: [Math.SQRT1_2, Math.SQRT1_2],
    60: [Math.sqrt(3) / 2, 0.5], 90: [1, 0],
  };
  const sen = g => (g in EXATOS ? EXATOS[g][0] : Math.sin(rad(g)));
  const cos = g => (g in EXATOS ? EXATOS[g][1] : Math.cos(rad(g)));

  // Os três lados para o ângulo g (em graus, 0 < g < 90) e a hipotenusa h.
  function lados(g, h) {
    return { oposto: h * sen(g), adjacente: h * cos(g), hipotenusa: h };
  }

  // As três razões, calculadas a partir dos lados.
  function razoes({ oposto, adjacente, hipotenusa }) {
    return {
      sen: oposto / hipotenusa,
      cos: adjacente / hipotenusa,
      tan: oposto / adjacente,
    };
  }

  // Forma exata dos ângulos notáveis, para mostrar ao lado do decimal.
  const NOTAVEIS = {
    30: { sen: "\\tfrac{1}{2}", cos: "\\tfrac{\\sqrt{3}}{2}", tan: "\\tfrac{\\sqrt{3}}{3}" },
    45: { sen: "\\tfrac{\\sqrt{2}}{2}", cos: "\\tfrac{\\sqrt{2}}{2}", tan: "1" },
    60: { sen: "\\tfrac{\\sqrt{3}}{2}", cos: "\\tfrac{1}{2}", tan: "\\sqrt{3}" },
  };

  return { rad, sen, cos, lados, razoes, NOTAVEIS };
})();

if (typeof module === "object" && module.exports) module.exports = Trig;
else (() => {
  const { t: tr, EN, svg, el, math, saveParams, renderTex } = Licao;
  const $ = s => document.querySelector(s);

  // Número com d casas fixas, no formato da língua da página.
  const fix = (v, d) => new Intl.NumberFormat(EN ? "en-US" : "pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  const texFix = (v, d) => fix(v, d).replace(/[.,]/g, c => `{${c}}`);

  /* ---------------------------------------------------------------- estado */

  const VARS = {
    g: { min: 5, max: 85, step: 1, value: 35 },
    h: { min: 2, max: 10, step: 1, value: 10 },
  };
  const q = new URLSearchParams(location.search);
  const st = {};
  for (const [k, v] of Object.entries(VARS)) {
    const p = Number(q.get(k));
    st[k] = q.has(k) && Number.isInteger(p) && p >= v.min && p <= v.max ? p : v.value;
  }

  const sliders = [];
  (function controles(box) {
    const wrap = el("div", "vars");
    [["g", "θ", tr("Ângulo θ, em graus", "Angle θ, in degrees")],
     ["h", tr("hip", "hyp"), tr("Medida da hipotenusa", "Length of the hypotenuse")]].forEach(([k, nome, aria]) => {
      const v = VARS[k], label = el("label", "var"), input = el("input");
      Object.assign(input, { type: "range", min: v.min, max: v.max, step: v.step, value: st[k] });
      input.setAttribute("aria-label", aria);
      const out = el("output");
      label.append(el("i", null, nome), input, out);
      wrap.appendChild(label);
      sliders.push([k, input, out]);
      input.addEventListener("input", () => { st[k] = Number(input.value); muda(); });
    });
    box.prepend(wrap);
  })($(".tri-lab"));

  /* ------------------------------------------------------- o triângulo */

  // Escala fixa: a hipotenusa máxima (10) cabe na figura. Assim, mudar h
  // muda o tamanho do desenho, e a semelhança fica visível.
  const W = 380, H = 300, PAD = 34, K = Math.min((W - 2 * PAD) / 10, (H - 2 * PAD) / 10);
  const cena = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "tri-cena", role: "img" }, $(".tri-fig"));
  const T = ([x, y]) => [PAD + K * x, H - PAD - K * y];

  function linha(P, Q, cls) {
    const [a, b] = [T(P), T(Q)];
    return svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: cls }, cena);
  }
  function texto([x, y], txt, cls, ancora = "middle") {
    const e = svg("text", { x, y, class: cls, "text-anchor": ancora }, cena);
    e.textContent = txt;
    return e;
  }

  function desenha() {
    const { g, h } = st;
    const L = Trig.lados(g, h);
    const C = [0, 0], B = [L.adjacente, 0], A = [L.adjacente, L.oposto];
    cena.replaceChildren();

    // O triângulo semelhante com hipotenusa 10, tracejado, quando h < 10.
    if (h < 10) {
      const M = Trig.lados(g, 10);
      svg("polygon", { points: [C, [M.adjacente, 0], [M.adjacente, M.oposto]].map(T).map(p => p.join(",")).join(" "), class: "tri-sombra" }, cena);
    }
    svg("polygon", { points: [A, B, C].map(T).map(p => p.join(",")).join(" "), class: "tri-corpo" }, cena);
    linha(A, B, "tri-lado is-op");
    linha(C, B, "tri-lado is-adj");
    linha(C, A, "tri-lado is-hip");

    // Ângulo reto em B e arco de θ em C.
    const [bx, by] = T(B), r = 12;
    if (K * L.adjacente >= 24 && K * L.oposto >= 24)
      svg("path", { d: `M${bx - r} ${by}V${by - r}H${bx}`, class: "tri-reto" }, cena);
    // Arco e letra θ proporcionais ao triângulo, para caber nos pequenos.
    const [cx, cy] = T(C), ra = Math.min(26, 0.4 * K * h), rt = Math.min(40, ra + 14), ang = Trig.rad(g);
    svg("path", { d: `M${cx + ra} ${cy}A${ra} ${ra} 0 0 0 ${cx + ra * Math.cos(ang)} ${cy - ra * Math.sin(ang)}`, class: "tri-arco" }, cena);
    // A letra θ fica dentro da abertura do ângulo. Se não couber (abertura
    // estreita, abaixo de 25°, ou cateto adjacente curto demais), vai para a
    // esquerda do vértice.
    const cabeTheta = g >= 25 && rt * Math.cos(ang / 2) + 8 <= K * L.adjacente - 4;
    if (!cabeTheta) texto([cx - 10, cy + 6], "θ", "tri-theta", "end");
    else texto([cx + rt * Math.cos(ang / 2), cy - rt * Math.sin(ang / 2) + 5], "θ", "tri-theta");

    // Medidas nos lados (duas casas), fora do triângulo. A do cateto oposto
    // fica no meio dele; com ângulo grande, o cateto adjacente é curto e a
    // letra θ chega perto, então a medida sobe para perto do topo.
    const [ax, ay] = T(A);
    const yOp = g >= 60 ? Math.min(ay + 0.25 * (by - ay), by - 40) : (ay + by) / 2;
    texto([bx + 8, yOp + 5], fix(L.oposto, 2), "tri-medida is-op", "start");
    texto([(cx + bx) / 2, by + 22], fix(L.adjacente, 2), "tri-medida is-adj");
    const [mx, my] = [(cx + ax) / 2, (cy + ay) / 2];
    // Normal para fora (para cima e para a esquerda) da hipotenusa.
    const nx = -Math.sin(ang), ny = -Math.cos(ang);
    texto([mx + 16 * nx, my + 16 * ny + 4], fix(h, 2), "tri-medida is-hip", "end");

    cena.setAttribute("aria-label", tr(
      `Triângulo retângulo com ângulo de ${g}° e hipotenusa ${fix(h, 2)}: cateto oposto ${fix(L.oposto, 2)} e cateto adjacente ${fix(L.adjacente, 2)}.`,
      `Right triangle with a ${g}° angle and hypotenuse ${fix(h, 2)}: opposite leg ${fix(L.oposto, 2)} and adjacent leg ${fix(L.adjacente, 2)}.`));
    return L;
  }

  /* ------------------------------------------------------- as razões */

  function razoes(L) {
    const { g } = st, R = Trig.razoes(L), n = Trig.NOTAVEIS[g];
    const linhaTex = (nome, num, den, v, ex) =>
      `\\${nome}\\,${g}^\\circ &= \\frac{${texFix(num, 4)}}{${texFix(den, 4)}} \\approx ${texFix(v, 4)}${ex ? ` \\quad \\left(= ${ex}\\right)` : ""}`;
    const nomes = EN ? ["sin", "cos", "tan"] : ["operatorname{sen}", "cos", "tan"];
    math($(".tri-contas"), `\\begin{aligned}
      ${linhaTex(nomes[0], L.oposto, L.hipotenusa, R.sen, n && n.sen)} \\\\
      ${linhaTex(nomes[1], L.adjacente, L.hipotenusa, R.cos, n && n.cos)} \\\\
      ${linhaTex(nomes[2], L.oposto, L.adjacente, R.tan, n && n.tan)}
    \\end{aligned}`);
    $(".tri-result").innerHTML = st.h === 10
      ? tr(`Com θ = ${g}°, o cateto oposto é <b>${fix(R.sen * 100, 2)}%</b> da hipotenusa. Diminua a hipotenusa: os lados encolhem, e as três razões continuam as mesmas.`,
           `With θ = ${g}°, the opposite leg is <b>${fix(R.sen * 100, 2)}%</b> of the hypotenuse. Make the hypotenuse shorter: the sides shrink, and the three ratios stay the same.`)
      : tr(`Hipotenusa ${st.h}: o triângulo encolheu (o tracejado é o de hipotenusa 10), mas as razões são as mesmas. Elas só dependem de θ.`,
           `Hypotenuse ${st.h}: the triangle shrank (the dashed one has hypotenuse 10), but the ratios are the same. They depend only on θ.`);
  }

  /* --------------------------------------------- o gráfico de sen e cos */

  const GW = 380, GH = 200, GL = 40, GR = 14, GT = 14, GB = 34;
  const graf = svg("svg", { viewBox: `0 0 ${GW} ${GH}`, class: "tri-graf", role: "img" }, $(".tri-grafico"));
  const gx = g => GL + ((GW - GL - GR) * g) / 90;
  const gy = v => GT + (GH - GT - GB) * (1 - v);

  function grafico() {
    const { g } = st;
    graf.replaceChildren();
    // Eixos e marcas.
    [0, 0.5, 1].forEach(v => {
      svg("line", { x1: GL, x2: GW - GR, y1: gy(v), y2: gy(v), class: "tri-grade" }, graf);
      const e = svg("text", { x: GL - 6, y: gy(v) + 4, class: "tri-eixo", "text-anchor": "end" }, graf);
      e.textContent = fix(v, v === 0.5 ? 1 : 0);
    });
    [0, 30, 45, 60, 90].forEach(v => {
      const e = svg("text", { x: gx(v), y: GH - GB + 18, class: "tri-eixo", "text-anchor": "middle" }, graf);
      e.textContent = `${v}°`;
    });
    // As curvas.
    const curva = (f, cls) => {
      const pts = [];
      for (let a = 0; a <= 90; a += 1) pts.push(`${gx(a)},${gy(f(a))}`);
      svg("polyline", { points: pts.join(" "), class: cls }, graf);
    };
    curva(Trig.sen, "tri-curva is-op");
    curva(Trig.cos, "tri-curva is-adj");
    // O θ do momento.
    svg("line", { x1: gx(g), x2: gx(g), y1: GT, y2: GH - GB, class: "tri-marca" }, graf);
    svg("circle", { cx: gx(g), cy: gy(Trig.sen(g)), r: 5, class: "tri-ponto is-op" }, graf);
    svg("circle", { cx: gx(g), cy: gy(Trig.cos(g)), r: 5, class: "tri-ponto is-adj" }, graf);
    graf.setAttribute("aria-label", tr(
      `Gráfico de sen θ (sobe de 0 a 1) e cos θ (desce de 1 a 0) entre 0° e 90°. Em θ = ${g}°, sen θ ≈ ${fix(Trig.sen(g), 4)} e cos θ ≈ ${fix(Trig.cos(g), 4)}.`,
      `Graph of sin θ (rising from 0 to 1) and cos θ (falling from 1 to 0) between 0° and 90°. At θ = ${g}°, sin θ ≈ ${fix(Trig.sen(g), 4)} and cos θ ≈ ${fix(Trig.cos(g), 4)}.`));
  }

  /* ---------------------------------------------------------------- tudo */

  function muda(salva = true) {
    sliders.forEach(([k, input, out]) => {
      input.value = st[k];
      out.textContent = k === "g" ? `${st[k]}°` : String(st[k]);
    });
    razoes(desenha());
    grafico();
    if (salva) saveParams(st);
  }

  renderTex();
  muda(false);
})();
