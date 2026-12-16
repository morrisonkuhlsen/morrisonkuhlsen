/* Leis de De Morgan: o "não" que atravessa os parênteses e as folhas recortadas.
 *
 * "Fora de A" é uma folha de papel com um furo em A; "fora de B", outra com um
 * furo em B. Com as duas empilhadas, cada número fica sob 0, 1 ou 2 folhas:
 * duas folhas = fora de A e fora de B (1ª lei); pelo menos uma = fora de A ou
 * fora de B (2ª lei).
 *
 * Um só valor, `t` de 0 a 1, move a frase e as folhas juntas: em 0 o "não" está
 * fora dos parênteses e há uma folha só; em 1 ele está dentro e há duas.
 *
 * Região = "ab": a = 1 se está em A, b = 1 se está em B.
 * A lógica (Logica) não toca na página e pode ser testada em Node.
 */
const Logica = (() => {
  const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const REGIOES = ["10", "11", "01", "00"];
  // O exemplo da página: A = pares, B = múltiplos de 3.
  const EXEMPLO = U.map(x => (x % 2 === 0 ? "1" : "0") + (x % 3 === 0 ? "1" : "0"));

  const uniao = (X, Y) => U.filter(x => X.includes(x) || Y.includes(x));
  const inter = (X, Y) => X.filter(x => Y.includes(x));
  const fora = X => U.filter(x => !X.includes(x));

  // onde[i] é a região do número U[i]; lei é 1 ou 2. `um` inverte no fim;
  // `dois` inverte cada conjunto e depois combina.
  function caminhos(onde, lei) {
    const A = U.filter((_, i) => onde[i][0] === "1"), B = U.filter((_, i) => onde[i][1] === "1");
    const [junta, combina] = lei === 1 ? [uniao, inter] : [inter, uniao];
    return { A, B, um: fora(junta(A, B)), dois: combina(fora(A), fora(B)) };
  }

  // Quantas folhas cobrem uma região: uma para cada conjunto de que ela está fora.
  const folhas = r => (r[0] === "0" ? 1 : 0) + (r[1] === "0" ? 1 : 0);

  // Na URL, cada número vira um algarismo: a posição da sua região em REGIOES.
  const escreve = onde => onde.map(r => REGIOES.indexOf(r)).join("");
  const le = s => (/^[0-3]{10}$/.test(s || "") ? [...s].map(d => REGIOES[d]) : null);

  return { U, REGIOES, EXEMPLO, caminhos, folhas, escreve, le };
})();

if (typeof module === "object" && module.exports) module.exports = Logica;
else (() => {
  const { t: tr, svg, saveParams, renderTex } = Licao;
  const { U, REGIOES, EXEMPLO, caminhos, folhas, escreve, le } = Logica;
  const $ = s => document.querySelector(s);

  const q = new URLSearchParams(location.search);
  let onde = le(q.get("r")) || EXEMPLO.slice();
  let lei = q.get("lei") === "2" ? 2 : 1;
  let x = U.includes(Number(q.get("x"))) ? Number(q.get("x")) : 7;
  let t = 0;

  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  // 0 antes de a, 1 depois de b, suave no meio.
  const rampa = (a, b) => {
    const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const entre = (a, b, u) => a + (b - a) * u;

  /* ---------------------------------------------------------------- a frase */

  const frase = svg("svg", { viewBox: "0 0 480 92", class: "dob-frase", role: "img" }, $(".dob-dito"));
  const Y = 62;
  function peca(txt, larg, cls) {
    const g = svg("g", { class: `dob-peca ${cls}` }, frase);
    if (larg) svg("rect", { x: -larg / 2, y: -21, width: larg, height: 42, rx: 21 }, g);
    const e = svg("text", { y: cls === "is-par" ? 12 : 8 }, g);
    e.textContent = txt;
    return { g, e, em: (px, py = Y, k = "") => g.setAttribute("transform", `translate(${px} ${py}) ${k}`) };
  }
  const NAO = tr("não", "not"), OU = tr("ou", "or"), E = tr("e", "and");
  const F = {
    abre: peca("(", 0, "is-par"), fecha: peca(")", 0, "is-par"),
    A: peca("A", 0, "is-a"), B: peca("B", 0, "is-b"),
    op: peca(OU, 62, "is-op"),
    n2: peca(NAO, 74, "is-nao"), n1: peca(NAO, 74, "is-nao"),
  };

  function moveFrase() {
    const u = rampa(0.08, 0.92), antes = lei === 1 ? OU : E, depois = lei === 1 ? E : OU;
    F.n1.em(entre(137, 106, u));
    // O segundo "não" sai de dentro do primeiro e salta por cima do A e do operador.
    F.n2.em(entre(137, 330, u), Y - 38 * Math.sin(Math.PI * u));
    F.A.em(entre(226, 170, u));
    F.op.em(entre(287, 237, u), Y, `scale(1 ${Math.max(0.04, Math.abs(Math.cos(Math.PI * u)))})`);
    F.op.e.textContent = u < 0.5 ? antes : depois;
    F.op.g.classList.toggle("is-virou", u >= 0.5);
    F.B.em(entre(348, 394, u));
    F.abre.em(entre(196, 146, u));
    F.fecha.em(entre(378, 420, u));
    [F.abre, F.fecha].forEach(p => p.g.setAttribute("opacity", 1 - rampa(0.1, 0.45)));
    frase.setAttribute("aria-label", t < 0.5 ? `${NAO} (A ${antes} B)` : `${NAO} A ${depois} ${NAO} B`);
  }

  /* ---------------------------------------------------------------- as folhas */

  const W = 480, H = 340, XA = 184, XB = 296, CY = 170, R = 112;
  const mesa = svg("svg", { viewBox: "-30 -22 540 384", class: "dob-mesa", role: "group",
    "aria-label": tr("Números de 1 a 10 distribuídos entre A e B, com folhas de papel por cima", "Numbers 1 to 10 placed in A and B, with sheets of paper on top") }, $(".dob-cena"));
  const d = Math.sqrt(R * R - ((XB - XA) / 2) ** 2), XM = (XA + XB) / 2;
  const alto = `${XM} ${CY - d}`, baixo = `${XM} ${CY + d}`;
  const arco = (g, s, p) => `A${R} ${R} 0 ${g} ${s} ${p}`;
  const papel = `M10 0H${W - 10}a10 10 0 0 1 10 10V${H - 10}a10 10 0 0 1 -10 10H10a10 10 0 0 1 -10 -10V10a10 10 0 0 1 10 -10Z`;
  const furo = cx => `M${cx} ${CY - R}A${R} ${R} 0 1 0 ${cx} ${CY + R}A${R} ${R} 0 1 0 ${cx} ${CY - R}Z`;
  // O furo da folha única: A ∪ B na 1ª lei, A ∩ B na 2ª.
  const FURO = {
    1: `M${alto}${arco(1, 0, baixo)}${arco(1, 0, alto)}Z`,
    2: `M${alto}${arco(0, 1, baixo)}${arco(0, 1, alto)}Z`,
  };

  svg("path", { d: papel, class: "dob-u" }, mesa);
  const folhaA = svg("path", { d: papel + furo(XA), "fill-rule": "evenodd", class: "dob-folha is-a" }, mesa);
  const folhaB = svg("path", { d: papel + furo(XB), "fill-rule": "evenodd", class: "dob-folha is-b" }, mesa);
  const unica = svg("path", { "fill-rule": "evenodd", class: "dob-folha is-res" }, mesa);
  const contorno = svg("g", { class: "dob-contorno" }, mesa);
  svg("circle", { cx: XA, cy: CY, r: R, class: "is-a" }, contorno);
  svg("circle", { cx: XB, cy: CY, r: R, class: "is-b" }, contorno);
  [["U", 22, 32, ""], ["A", 90, 74, "is-a"], ["B", 390, 74, "is-b"]].forEach(([c, px, py, cls]) => {
    svg("text", { x: px, y: py, class: `dob-nome ${cls}` }, contorno).textContent = c;
  });

  function moveFolhas() {
    const solta = rampa(0.1, 0.45) * (1 - rampa(0.58, 0.9)), fim = rampa(0.86, 1), abre = rampa(0, 0.2);
    const giro = `${W / 2} ${H / 2}`;
    folhaA.setAttribute("transform", `translate(${-25 * solta} ${-13 * solta}) rotate(${-2.5 * solta} ${giro})`);
    folhaB.setAttribute("transform", `translate(${25 * solta} ${13 * solta}) rotate(${2.5 * solta} ${giro})`);
    [folhaA, folhaB].forEach(f => f.setAttribute("opacity", abre * (1 - 0.5 * fim)));
    unica.setAttribute("opacity", Math.max(1 - abre, fim));
    contorno.setAttribute("opacity", 1 - 0.88 * solta);
    fichasG.setAttribute("opacity", 1 - 0.7 * solta);
  }

  /* ---------------------------------------------------------------- os números */

  // Dez vagas por região, espalhadas: cabem todos os números em qualquer uma.
  const soA = [[-70, -30], [-35, 40], [-30, -55], [-75, 30], [-35, -8], [-60, 68], [-5, -85], [-95, 0], [-5, 88], [-68, -68]];
  const VAGAS = {
    "10": soA.map(([a, b]) => [XA + a, CY + b]),
    "01": soA.map(([a, b]) => [XB - a, CY + b]),
    "11": [[0, 0], [25, -56], [-25, 56], [-29, -19], [29, 19], [0, -38], [0, 38], [0, -76], [0, 76], [29, -19]].map(([a, b]) => [XM + a, CY + b]),
    "00": [[40, 295], [442, 100], [240, 318], [36, 110], [442, 265], [240, 22], [90, 316], [400, 24], [32, 205], [446, 185]],
  };
  const regiaoEm = (px, py) => [XA, XB].map(c => (Math.hypot(px - c, py - CY) < R ? "1" : "0")).join("");
  const NOME = {
    "10": tr("só em A", "only in A"), "11": tr("em A e em B", "in both A and B"),
    "01": tr("só em B", "only in B"), "00": tr("fora de A e de B", "outside A and B"),
  };

  const fichasG = svg("g", {}, mesa);
  const fichas = U.map(n => {
    const g = svg("g", { class: "dob-ficha", tabindex: 0, role: "button" }, fichasG);
    svg("circle", { r: 13.5 }, g);
    svg("text", { y: 5 }, g).textContent = n;
    let pega = null;
    const ponto = e => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(mesa.getScreenCTM().inverse());
      return [Math.min(W - 16, Math.max(16, p.x)), Math.min(H - 16, Math.max(16, p.y))];
    };
    g.addEventListener("pointerdown", e => {
      if (e.button) return;
      pega = { x: e.clientX, y: e.clientY, andou: false };
      g.setPointerCapture(e.pointerId);
    });
    g.addEventListener("pointermove", e => {
      if (!pega || (!pega.andou && Math.hypot(e.clientX - pega.x, e.clientY - pega.y) < 4)) return;
      pega.andou = true;
      g.classList.add("is-drag");
      g.style.transform = `translate(${ponto(e).map(v => `${v}px`).join(",")})`;
    });
    const solta = e => {
      if (!pega) return;
      const { andou } = pega;
      pega = null;
      g.classList.remove("is-drag");
      x = n;
      if (andou && e.type === "pointerup") onde[n - 1] = regiaoEm(...ponto(e));
      muda();
    };
    g.addEventListener("pointerup", solta);
    g.addEventListener("pointercancel", solta);
    g.addEventListener("keydown", e => {
      const passo = { ArrowRight: 1, ArrowLeft: -1, Enter: 0, " ": 0 }[e.key];
      if (passo === undefined) return;
      e.preventDefault();
      x = n;
      onde[n - 1] = REGIOES[(REGIOES.indexOf(onde[n - 1]) + passo + 4) % 4];
      muda();
    });
    return g;
  });

  /* ---------------------------------------------------------------- textos */

  const CENA = {
    1: [
      tr("Uma folha só, com um furo do tamanho de A e B juntos. Ela cobre quem <b>não</b> está em (A <b>ou</b> B).", "A single sheet, with one hole as big as A and B together. It covers whatever is <b>not</b> in (A <b>or</b> B)."),
      tr("O “não” se divide, e a folha também: uma com o furo de A, outra com o furo de B.", "The “not” splits, and so does the sheet: one with the hole for A, another with the hole for B."),
      tr("Empilhadas, há <b>duas</b> folhas onde se está fora de A <b>e</b> fora de B. É a mesma região do começo.", "Stacked, there are <b>two</b> sheets where you are outside A <b>and</b> outside B. It is the same region as at the start."),
    ],
    2: [
      tr("Uma folha só, com um furo onde A e B se cruzam. Ela cobre quem <b>não</b> está em (A <b>e</b> B).", "A single sheet, with a hole where A and B overlap. It covers whatever is <b>not</b> in (A <b>and</b> B)."),
      tr("O “não” se divide, e a folha também: uma com o furo de A, outra com o furo de B.", "The “not” splits, and so does the sheet: one with the hole for A, another with the hole for B."),
      tr("Empilhadas, há <b>pelo menos uma</b> folha onde se está fora de A <b>ou</b> fora de B. Só se vê a mesa onde os dois furos coincidem.", "Stacked, there is <b>at least one</b> sheet where you are outside A <b>or</b> outside B. The table shows only where the two holes line up."),
    ],
  };
  const texto = S => (S.length ? `{${S.join(", ")}}` : "∅");
  let cena = "";

  function move() {
    moveFrase();
    moveFolhas();
    const i = t < 0.2 ? 0 : t < 0.8 ? 1 : 2;
    if (cena !== `${lei}${i}`) { cena = `${lei}${i}`; $(".dob-legenda").innerHTML = CENA[lei][i]; }
    regua.value = Math.round(t * 100);
    $(".dob-ir").textContent = alvo > 0.5 ? tr("← Puxar o “não” para fora", "← Pull the “not” out") : tr("Empurrar o “não” para dentro →", "Push the “not” inside →");
  }

  function muda(salva = true) {
    const c = caminhos(onde, lei), conta = { "10": 0, "11": 0, "01": 0, "00": 0 };
    unica.setAttribute("d", papel + FURO[lei]);
    U.forEach((n, i) => {
      const k = onde[i], [px, py] = VAGAS[k][conta[k]++], g = fichas[i];
      g.style.transform = `translate(${px}px,${py}px)`;
      g.classList.toggle("is-in", c.um.includes(n));
      g.classList.toggle("is-sel", n === x);
      g.setAttribute("aria-label", `${n}, ${NOME[k]}`);
    });

    const igual = texto(c.um) === texto(c.dois);
    $(".dob-conj").textContent = igual ? texto(c.um) : `${texto(c.um)} ≠ ${texto(c.dois)}`;

    // A conta das folhas: 0, 1 ou 2, e quais a lei aceita.
    document.querySelectorAll("[data-folhas]").forEach(z => {
      const n = Number(z.dataset.folhas), vale = lei === 1 ? n === 2 : n >= 1;
      z.classList.toggle("is-in", vale);
      z.querySelector(".dob-lista").textContent = texto(U.filter((_, i) => folhas(onde[i]) === n));
      z.querySelector(".dob-vale").textContent = vale ? tr("✓ entra", "✓ counts") : tr("fica de fora", "left out");
    });

    const r = onde[x - 1], n = folhas(r), entra = c.um.includes(x);
    const sob = [tr("nenhuma folha o cobre", "no sheet covers it"), tr("uma folha o cobre", "one sheet covers it"), tr("as duas folhas o cobrem", "both sheets cover it")][n];
    const pede = lei === 1 ? tr("a 1ª lei pede as duas", "the 1st law needs both") : tr("a 2ª lei pede pelo menos uma", "the 2nd law needs at least one");
    $(".dob-porque").textContent = tr(
      `O ${x} está ${NOME[r]}: ${sob}. Como ${pede}, ele ${entra ? "entra no resultado" : "fica de fora"}.`,
      `${x} is ${NOME[r]}: ${sob}. Since ${pede}, it ${entra ? "is in the result" : "is left out"}.`);
    document.querySelectorAll("[data-lei]").forEach(z => z.setAttribute("aria-pressed", Number(z.dataset.lei) === lei));
    move();
    if (salva) saveParams({ lei, r: escreve(onde), x });
  }

  /* ---------------------------------------------------------------- comandos */

  const regua = $(".dob-regua");
  let alvo = 0, quadro = 0;
  function vai(para) {
    alvo = para;
    cancelAnimationFrame(quadro);
    if (calmo.matches) { t = para; move(); return; }
    let antes = performance.now();
    const passo = agora => {
      const dt = Math.min(0.05, Math.max(0, agora - antes) / 1000) / 2.6;
      antes = agora;
      t = para > t ? Math.min(para, t + dt) : Math.max(para, t - dt);
      move();
      if (t !== para) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  }
  const ir = () => { mexeu = true; vai(alvo > 0.5 ? 0 : 1); };
  let mexeu = false;

  $(".dob-ir").addEventListener("click", ir);
  [F.n1.g, F.n2.g].forEach(g => g.addEventListener("click", ir));
  regua.addEventListener("input", () => {
    mexeu = true;
    cancelAnimationFrame(quadro);
    t = regua.value / 100;
    alvo = t > 0.5 ? 1 : 0;
    move();
  });
  document.querySelectorAll("[data-lei]").forEach(b => b.addEventListener("click", () => {
    mexeu = true;
    lei = Number(b.dataset.lei);
    cancelAnimationFrame(quadro);
    t = alvo = 0;
    muda();
  }));
  $(".dob-volta").addEventListener("click", () => { onde = EXEMPLO.slice(); muda(); });
  $(".dob-mistura").addEventListener("click", () => {
    onde = U.map(() => REGIOES[Math.floor(Math.random() * 4)]);
    muda();
  });

  renderTex();
  muda(false);
  // Uma demonstração, uma vez só, quando a cena aparece na tela.
  if (!calmo.matches) {
    const olho = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      olho.disconnect();
      setTimeout(() => { if (!mexeu) vai(1); }, 1400);
    }, { threshold: 0.6 });
    olho.observe(mesa);
  }
})();
