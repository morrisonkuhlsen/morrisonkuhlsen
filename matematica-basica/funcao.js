/* O que é uma função: a máquina de entrada e saída, o teste da reta vertical,
 * a calculadora de f(x) com domínio e imagem, a leitura de um gráfico e os
 * cards das armadilhas. Os utilitários vêm de licao.js, e a mesma lição serve
 * às duas línguas (Licao.t).
 *
 * A calculadora faz a conta exata, em frações de inteiros: x é um decimal com
 * até duas casas (x = p/100), e os coeficientes são inteiros de −20 a 20.
 * Só a raiz não exata e as frações que não terminam viram decimal, e aí o
 * texto diz "≈". Os números ficam bem abaixo de 2⁵³: |a·x²| ≤ 20 · 100².
 *
 * Estado na URL: maq, mx (máquina); curva, rv (reta vertical); f, fa, fb, fc,
 * fx (calculadora); h (temperatura); a, b, x (cards).
 */
(() => {
  const { EN, t, fmt, fmtNum, texNum, tone, math, el, svg, saveParams } = Licao;

  /* ---------------------------------------------------------------- frações */

  const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  function Q(n, d = 1) {
    if (d === 0) throw new Error("denominador zero");
    if (d < 0) { n = -n; d = -d; }
    const g = mdc(n, d);
    return { n: n / g, d: d / g };
  }
  const soma = (p, q) => Q(p.n * q.d + q.n * p.d, p.d * q.d);
  const sub = (p, q) => Q(p.n * q.d - q.n * p.d, p.d * q.d);
  const mul = (p, q) => Q(p.n * q.n, p.d * q.d);
  const div = (p, q) => Q(p.n * q.d, p.d * q.n);
  const num = q => q.n / q.d;
  const zero = q => q.n === 0;
  const inteiro = q => q.d === 1;
  // Termina em decimal quando o denominador só tem os fatores 2 e 5.
  function termina(q) {
    let d = q.d;
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    return d === 1;
  }
  // Número exato no KaTeX: decimal quando termina, fração quando não.
  function texQ(q) {
    if (termina(q)) return texNum(num(q), 6);
    return `${q.n < 0 ? "-" : ""}\\frac{${Math.abs(q.n)}}{${q.d}}`;
  }
  const parQ = q => (q.n < 0 ? `(${texQ(q)})` : texQ(q));
  // O mesmo número com "≈ decimal" quando a fração não termina.
  const texQaprox = q => (termina(q) ? texQ(q) : `${texQ(q)} \\approx ${texAprox(num(q))}`);
  // Aproximação com os algarismos de fmtNum (4 casas ou 3 significativos).
  const texAprox = v => fmtNum(v).replace(/[.,]/g, c => `{${c}}`).replace(/−/g, "-");
  const txtQ = q => (termina(q) ? fmt(num(q), 6) : `${q.n < 0 ? "−" : ""}${Math.abs(q.n)}/${q.d}`);
  // Raiz exata de uma fração, se numerador e denominador forem quadrados.
  function raizQ(q) {
    const rn = Math.round(Math.sqrt(q.n)), rd = Math.round(Math.sqrt(q.d));
    return rn * rn === q.n && rd * rd === q.d ? Q(rn, rd) : null;
  }
  // Em pt-BR, par ou intervalo com decimal usa ponto e vírgula.
  const sepTex = (...qs) => (!EN && qs.some(q => q && !inteiro(q) && termina(q)) ? ";\\ " : ",\\ ");

  // Soma com sinais: [3, −2, 5] → "3 - 2 + 5".
  function somaTex(qs) {
    return qs.map((q, i) => (i === 0 ? texQ(q) : q.n < 0 ? `- ${texQ(Q(-q.n, q.d))}` : `+ ${texQ(q)}`)).join(" ");
  }

  // Polinômio bonito: [[2, "x^2"], [-3, "x"], [1, ""]] → "2x^2 - 3x + 1".
  function poli(termos) {
    const s = [];
    termos.forEach(([c, v]) => {
      if (c === 0) return;
      const abs = Math.abs(c);
      const corpo = v ? `${abs === 1 ? "" : abs}${v}` : `${abs}`;
      s.push(s.length === 0 ? (c < 0 ? `-${corpo}` : corpo) : `${c < 0 ? "-" : "+"} ${corpo}`);
    });
    return s.length ? s.join(" ") : "0";
  }

  // Polinômio com x substituído: [[2, "(−1,5)^2"], …] → "2 \cdot (−1,5)^2 - 3 \cdot (−1,5) + 1".
  function poliSub(termos) {
    const s = [];
    termos.forEach(([c, v]) => {
      if (c === 0) return;
      const abs = Math.abs(c);
      const corpo = v ? (abs === 1 ? v : `${abs} \\cdot ${v}`) : `${abs}`;
      s.push(s.length === 0 ? (c < 0 ? `-${corpo}` : corpo) : `${c < 0 ? "-" : "+"} ${corpo}`);
    });
    return s.length ? s.join(" ") : "0";
  }

  /* ---------------------------------------------------------------- gráfico */

  let clipId = 0;
  // Janela [x0, x1] × [y0, y1] com grade e eixos. A camada de cima é recortada
  // na área do gráfico, para curvas que saem da janela.
  function grafico(box, { x0, x1, y0, y1, dx = 1, dy = 1, W = 420, H = 420, rotulo, nomeX = "x", nomeY = "y", rotX = dx, rotY = dy }) {
    const M = 30;
    const X = v => M + (v - x0) / (x1 - x0) * (W - 2 * M);
    const Y = v => H - M - (v - y0) / (y1 - y0) * (H - 2 * M);
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot fn-plot", role: "img", "aria-label": rotulo });
    const id = `fn-clip-${++clipId}`;
    const defs = svg("defs", {}, g);
    const cp = svg("clipPath", { id }, defs);
    svg("rect", { x: X(x0), y: Y(y1), width: X(x1) - X(x0), height: Y(y0) - Y(y1) }, cp);
    const fundo = svg("g", {}, g);
    const ex = x0 <= 0 && 0 <= x1 ? 0 : x0; // onde fica o eixo y
    const ey = y0 <= 0 && 0 <= y1 ? 0 : y0; // onde fica o eixo x
    const passos = (a, b, p) => { const r = []; for (let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) r.push(+v.toFixed(6)); return r; };
    passos(x0, x1, dx).forEach(v => svg("line", { x1: X(v), x2: X(v), y1: Y(y0), y2: Y(y1), class: v === ex ? "plot-axis is-x" : "plot-grid" }, fundo));
    passos(y0, y1, dy).forEach(v => svg("line", { x1: X(x0), x2: X(x1), y1: Y(v), y2: Y(v), class: v === ey ? "plot-axis is-x" : "plot-grid" }, fundo));
    passos(x0, x1, rotX).forEach(v => {
      if (v === ex && ex === 0 && ey === 0) return;
      const e = svg("text", { x: X(v), y: Y(ey) + 16, class: "plot-tick", "text-anchor": "middle" }, fundo);
      e.textContent = fmt(v);
    });
    passos(y0, y1, rotY).forEach(v => {
      if (v === ey && ey === 0 && ex === 0) return;
      const e = svg("text", { x: X(ex) - 6, y: Y(v) + 4, class: "plot-tick", "text-anchor": "end" }, fundo);
      e.textContent = fmt(v);
    });
    const nome = (x, y, txt, anchor) => { const e = svg("text", { x, y, class: "plot-tick fn-eixo", "text-anchor": anchor }, fundo); e.textContent = txt; };
    nome(X(x1), Y(ey) - 6, nomeX, "end");
    nome(X(ex) + 8, Y(y1) + 4, nomeY, "start");
    const recorte = svg("g", { "clip-path": `url(#${id})` }, g);
    const camada = svg("g", {}, g);
    box.replaceChildren(g);
    function unidades(ev) {
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(g.getScreenCTM().inverse());
      return { x: x0 + (p.x - M) / (W - 2 * M) * (x1 - x0), y: y0 + (H - M - p.y) / (H - 2 * M) * (y1 - y0) };
    }
    return { g, X, Y, x0, x1, y0, y1, ex, ey, recorte, camada, unidades };
  }

  // Caminho de y = f(x), quebrado onde x sai do domínio ou y vai longe demais.
  // `extras` são pontos que entram na amostra (a ponta do domínio da raiz).
  function curva(P, f, dom = () => true, extras = []) {
    const n = 480, xs = [];
    for (let i = 0; i <= n; i++) xs.push(P.x0 + (P.x1 - P.x0) * i / n);
    extras.forEach(x => { if (x >= P.x0 && x <= P.x1) xs.push(x); });
    xs.sort((a, b) => a - b);
    const span = P.y1 - P.y0;
    let d = "", aberto = false;
    xs.forEach(x => {
      const y = dom(x) ? f(x) : NaN;
      if (!Number.isFinite(y) || y > P.y1 + 3 * span || y < P.y0 - 3 * span) { aberto = false; return; }
      d += `${aberto ? "L" : "M"}${P.X(x).toFixed(2)},${P.Y(y).toFixed(2)}`;
      aberto = true;
    });
    return d;
  }

  const linha = (P, x1, y1, x2, y2, cls, pai = P.camada) => svg("line", { x1: P.X(x1), y1: P.Y(y1), x2: P.X(x2), y2: P.Y(y2), class: cls }, pai);
  const ponto = (P, x, y, cls, r = 6) => svg("circle", { cx: P.X(x), cy: P.Y(y), r, class: `plot-dot ${cls}` }, P.camada);
  const rotulo = (P, x, y, txt, cls = "", anchor = "start") => {
    const e = svg("text", { x, y, class: `plot-label ${cls}`, "text-anchor": anchor }, P.camada);
    e.textContent = txt;
  };

  // Lista de passos: [{ tag, html, tex }].
  function passos(ol, lista) {
    ol.replaceChildren();
    lista.forEach(p => {
      const li = el("li");
      const s = el("span");
      s.innerHTML = `<strong>${p.tag}.</strong> ${p.html}`;
      li.appendChild(s);
      if (p.tex) {
        const m = el("span", "calc-math");
        math(m, `\\displaystyle ${p.tex}`);
        li.appendChild(m);
      }
      ol.appendChild(li);
    });
  }

  const inteiroDaURL = (q, nome, min, max) => {
    const v = Number(q.get(nome));
    return q.has(nome) && Number.isInteger(v) && v >= min && v <= max ? v : null;
  };

  /* ---------------------------------------------------------------- 1. a máquina */

  const MAQ = {
    dobro: {
      tex: "2x + 1", win: [-10, 12, 2],
      f: x => 2 * x + 1, dom: () => true,
      conta: x => `f(${texNum(x)}) = 2 \\cdot ${Licao.paren(x)} + 1 = ${texNum(2 * x)} + 1 = ${texNum(2 * x + 1)}`,
      txt: () => t("Qualquer número pode entrar: dobrar e somar 1 sempre dá certo. O domínio é o conjunto de todos os números reais.",
        "Any number can go in: doubling and adding 1 always works. The domain is the set of all real numbers."),
    },
    quadrado: {
      tex: "x^2", win: [-2, 26, 4],
      f: x => x * x, dom: () => true,
      conta: x => `f(${texNum(x)}) = ${Licao.paren(x)}^2 = ${texNum(x * x)}`,
      txt: x => (x === 0
        ? t("O zero é a única entrada que dá saída 0.", "Zero is the only input that gives output 0.")
        : t(`Repare que f(${fmt(x)}) e f(${fmt(-x)}) dão os dois ${fmt(x * x)}: duas entradas com a mesma saída. <strong>Isso pode.</strong> O que uma função não pode é dar duas saídas para a mesma entrada.`,
            `Notice that f(${fmt(x)}) and f(${fmt(-x)}) both give ${fmt(x * x)}: two inputs, same output. <strong>That is allowed.</strong> What a function cannot do is give two outputs for the same input.`)),
    },
    raiz: {
      tex: "\\sqrt{x}", win: [-1, 3, 1],
      f: x => Math.sqrt(x), dom: x => x >= 0,
      conta: x => {
        const r = Math.round(Math.sqrt(x));
        return r * r === x ? `f(${texNum(x)}) = \\sqrt{${texNum(x)}} = ${r}` : `f(${texNum(x)}) = \\sqrt{${texNum(x)}} \\approx ${texAprox(Math.sqrt(x))}`;
      },
      fora: x => t(`<strong>${fmt(x)} não pode entrar.</strong> Nenhum número real multiplicado por ele mesmo dá negativo, então √(${fmt(x)}) não existe nos reais. O domínio de √x é x ≥ 0.`,
        `<strong>${fmt(x)} cannot go in.</strong> No real number times itself is negative, so √(${fmt(x)}) does not exist in the reals. The domain of √x is x ≥ 0.`),
      txt: () => t("Só entram números maiores ou iguais a zero: o gráfico começa na origem e não existe à esquerda dela.",
        "Only numbers greater than or equal to zero go in: the graph starts at the origin and does not exist to its left."),
    },
    inverso: {
      tex: "\\frac{1}{x}", win: [-3, 3, 1],
      f: x => 1 / x, dom: x => x !== 0,
      conta: x => {
        const q = Q(1, x);
        return `f(${texNum(x)}) = \\frac{1}{${texNum(x)}} = ${texQaprox(q)}`;
      },
      fora: () => t("<strong>0 não pode entrar.</strong> 1/0 não existe: nenhum número multiplicado por 0 dá 1. O domínio de 1/x é todo número real menos o zero.",
        "<strong>0 cannot go in.</strong> 1/0 does not exist: no number times 0 gives 1. The domain of 1/x is every real number except zero."),
      txt: () => t("Todo número diferente de zero pode entrar. O gráfico tem duas partes, uma de cada lado do zero, e nunca toca o eixo y.",
        "Every nonzero number can go in. The graph has two pieces, one on each side of zero, and never touches the y-axis."),
    },
  };

  function initMaquina(section) {
    const q = new URLSearchParams(location.search);
    let nome = MAQ[q.get("maq")] ? q.get("maq") : "dobro";
    const input = section.querySelector("input[name=mx]");
    const out = section.querySelector(".out-mx");
    const v0 = inteiroDaURL(q, "mx", -5, 5);
    if (v0 !== null) input.value = v0;
    const btns = section.querySelectorAll("[data-maq]");
    const caixa = section.querySelector(".maq");
    const result = section.querySelector(".calc-result");
    const fig = section.querySelector(".intro-figure");
    const text = section.querySelector(".intro-text");
    let P = null, Pnome = null;

    function draw() {
      const F = MAQ[nome], x = Number(input.value);
      out.textContent = fmt(x);
      btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.maq === nome));
      const ok = F.dom(x), y = ok ? F.f(x) : null;

      // A máquina: entrada → regra → saída.
      caixa.replaceChildren();
      const io = (rot, val, cls) => { const s = el("span", `maq-io ${cls}`); s.append(el("small", null, rot), el("b", null, val)); return s; };
      const regra = el("span", "maq-caixa");
      math(regra, `f(x) = ${F.tex}`);
      caixa.append(io(t("entrada", "input"), fmt(x), ""), el("span", "maq-seta", "→"), regra, el("span", "maq-seta", "→"),
        io(t("saída", "output"), ok ? fmtNum(y) : "—", ok ? "is-out" : "is-erro"));
      math(result, ok ? `\\displaystyle ${F.conta(x)}` : `\\displaystyle f(${texNum(x)})\\ \\text{${t("não existe", "does not exist")}}`);

      if (Pnome !== nome) {
        const [y0, y1, dy] = F.win;
        P = grafico(fig, { x0: -5, x1: 5, y0, y1, dx: 1, dy, rotX: 1, rotY: dy, W: 420, H: 360, rotulo: t("Gráfico da função escolhida, com o ponto da entrada atual", "Graph of the chosen function, with the point for the current input") });
        svg("path", { d: curva(P, F.f, F.dom), class: "plot-curve" }, P.recorte);
        if (nome === "raiz") ponto(P, 0, 0, "is-fn", 4);
        Pnome = nome;
      }
      P.camada.replaceChildren();
      if (ok && y >= P.y0 && y <= P.y1) {
        linha(P, x, P.ey, x, y, "plot-cross");
        linha(P, P.ex, y, x, y, "plot-cross");
        ponto(P, x, y, "is-hover");
        const dir = x < 0 ? "end" : "start";
        rotulo(P, P.X(x) + (x < 0 ? -10 : 10), P.Y(y) - 10, `(${fmt(x)}, ${fmtNum(y)})`.replace(", ", EN || Number.isInteger(y) ? ", " : "; "), "", dir);
      } else if (!ok) {
        linha(P, x, P.y0, x, P.y1, "fn-fora");
        rotulo(P, P.X(x) + 6, P.Y(P.y1) + 14, t("fora do domínio", "outside the domain"), "is-erro");
      }
      text.innerHTML = `<p>${ok ? F.txt(x) : F.fora(x)}</p>`;
      saveParams({ maq: nome, mx: x });
    }

    btns.forEach(b => b.addEventListener("click", () => { nome = b.dataset.maq; draw(); }));
    input.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- 2. reta vertical */

  // Para cada curva: o desenho e os y em que a reta x = c a corta.
  const CURVAS = {
    parabola: {
      tex: "y = x^2 - 3", funcao: true,
      cortes: c => [c * c - 3],
      desenha: P => svg("path", { d: curva(P, x => x * x - 3), class: "plot-curve" }, P.recorte),
    },
    circulo: {
      tex: "x^2 + y^2 = 16", funcao: false,
      cortes: c => (Math.abs(c) < 4 ? [Math.sqrt(16 - c * c), -Math.sqrt(16 - c * c)] : Math.abs(c) === 4 ? [0] : []),
      desenha: P => svg("circle", { cx: P.X(0), cy: P.Y(0), r: P.X(4) - P.X(0), class: "plot-curve" }, P.recorte),
      exemplo: () => t("Na reta x = 0, por exemplo, há dois pontos: (0, 4) e (0, −4). O x = 0 teria duas saídas.",
        "On the line x = 0, for example, there are two points: (0, 4) and (0, −4). The input x = 0 would have two outputs."),
    },
    deitada: {
      tex: "x = y^2 - 2", funcao: false,
      cortes: c => (c > -2 ? [Math.sqrt(c + 2), -Math.sqrt(c + 2)] : c === -2 ? [0] : []),
      desenha: P => {
        let d = "";
        for (let i = 0; i <= 200; i++) { const y = -2.9 + 5.8 * i / 200; d += `${i ? "L" : "M"}${P.X(y * y - 2).toFixed(2)},${P.Y(y).toFixed(2)}`; }
        svg("path", { d, class: "plot-curve" }, P.recorte);
      },
      exemplo: () => t("Na reta x = 2, por exemplo, há dois pontos: (2, 2) e (2, −2).",
        "On the line x = 2, for example, there are two points: (2, 2) and (2, −2)."),
    },
    raiz: {
      tex: "y = \\sqrt{x + 4}", funcao: true,
      cortes: c => (c >= -4 ? [Math.sqrt(c + 4)] : []),
      desenha: P => {
        svg("path", { d: curva(P, x => Math.sqrt(x + 4), x => x >= -4, [-4]), class: "plot-curve" }, P.recorte);
        ponto(P, -4, 0, "is-fn", 4).remove(); // a ponta faz parte da curva; desenhada na camada fixa abaixo
        svg("circle", { cx: P.X(-4), cy: P.Y(0), r: 4, class: "plot-dot is-fn" }, P.recorte);
      },
    },
  };

  function initVertical(section) {
    const q = new URLSearchParams(location.search);
    let nome = CURVAS[q.get("curva")] ? q.get("curva") : "circulo";
    const input = section.querySelector("input[name=rv]");
    const out = section.querySelector(".out-rv");
    const rv = Number(q.get("rv"));
    if (q.has("rv") && Number.isFinite(rv) && rv >= -6 && rv <= 6 && Number.isInteger(rv * 2)) input.value = rv;
    const btns = section.querySelectorAll("[data-curva]");
    const fig = section.querySelector(".intro-figure");
    const result = section.querySelector(".calc-result");
    const text = section.querySelector(".intro-text");
    let P = null, Pnome = null;

    function draw() {
      const C = CURVAS[nome], c = Number(input.value);
      out.textContent = fmt(c);
      btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.curva === nome));
      if (Pnome !== nome) {
        P = grafico(fig, { x0: -6, x1: 6, y0: -6, y1: 6, dx: 1, dy: 1, rotX: 2, rotY: 2, rotulo: t("Curva com uma reta vertical que se arrasta", "Curve with a vertical line you can drag") });
        C.desenha(P);
        Pnome = nome;
        arrastar();
      }
      const ys = C.cortes(c);
      P.camada.replaceChildren();
      linha(P, c, P.y0, c, P.y1, `fn-vertical ${ys.length > 1 ? "is-bad" : ""}`);
      ys.forEach(y => ponto(P, c, y, ys.length > 1 ? "is-bad" : "is-hover"));
      math(result, `\\displaystyle ${C.tex}`);
      const n = ys.length;
      const corte = n === 0 ? t("não corta a curva", "does not cross the curve")
        : n === 1 ? t("corta a curva <strong>uma vez</strong>", "crosses the curve <strong>once</strong>")
        : t("corta a curva <strong>duas vezes</strong>", "crosses the curve <strong>twice</strong>");
      const agora = `<p>${t("A reta", "The line")} x = ${fmt(c)} ${corte}${n === 0 ? t(": esse x não está no domínio, o que é permitido.", ": that x is not in the domain, which is allowed.") : "."}</p>`;
      const veredito = C.funcao
        ? t("<p class=\"fn-ok\">✓ <strong>É gráfico de função.</strong> Em qualquer lugar que você ponha a reta, ela corta a curva no máximo uma vez.</p>",
            "<p class=\"fn-ok\">✓ <strong>It is the graph of a function.</strong> Wherever you put the line, it crosses the curve at most once.</p>")
        : t(`<p class="fn-bad">✗ <strong>Não é gráfico de função.</strong> ${C.exemplo()}</p>`,
            `<p class="fn-bad">✗ <strong>It is not the graph of a function.</strong> ${C.exemplo()}</p>`);
      text.innerHTML = agora + veredito;
      saveParams({ curva: nome, rv: c });
    }

    function arrastar() {
      let ativo = false;
      const mover = ev => {
        const u = P.unidades(ev);
        input.value = Math.min(6, Math.max(-6, Math.round(u.x * 2) / 2));
        draw();
      };
      P.g.classList.add("is-drag");
      P.g.addEventListener("pointerdown", ev => { ativo = true; P.g.setPointerCapture(ev.pointerId); mover(ev); });
      P.g.addEventListener("pointermove", ev => { if (ativo) mover(ev); });
      P.g.addEventListener("pointerup", () => { ativo = false; });
      P.g.addEventListener("pointercancel", () => { ativo = false; });
    }

    btns.forEach(b => b.addEventListener("click", () => { nome = b.dataset.curva; draw(); }));
    input.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- 3. calculadora */

  // Lê um decimal com até duas casas, entre −100 e 100. Devolve a fração.
  function lerX(s) {
    const txt = String(s).trim().replace(/−/g, "-").replace(/\s/g, "");
    if (txt === "") return { erro: t("Digite um valor para x.", "Type a value for x.") };
    if (!/^-?\d+([.,]\d+)?$/.test(txt)) return { erro: t("x precisa ser um número, como 3, −2 ou 1,5.", "x must be a number, like 3, −2 or 1.5.") };
    const [ip, fp = ""] = txt.replace(",", ".").split(".");
    if (fp.length > 2) return { erro: t("Use no máximo duas casas decimais em x.", "Use at most two decimal places in x.") };
    const neg = ip.startsWith("-");
    const p = Number(ip.replace("-", "") + fp.padEnd(2, "0"));
    if (p > 10000) return { erro: t("Use x entre −100 e 100.", "Use x between −100 and 100.") };
    return { q: Q(neg ? -p : p, 100) };
  }

  function lerCoef(s, nomeC) {
    const txt = String(s).trim().replace(/−/g, "-");
    const v = Number(txt);
    if (txt === "" || !/^-?\d+$/.test(txt)) return { erro: t(`${nomeC} precisa ser um número inteiro.`, `${nomeC} must be a whole number.`) };
    if (Math.abs(v) > 20) return { erro: t(`Use ${nomeC} entre −20 e 20.`, `Use ${nomeC} between −20 and 20.`) };
    return { v };
  }

  // Intervalos no KaTeX.
  const R = "\\mathbb{R}";
  const intervalo = (a, b, fechaA, fechaB) => `\\left${fechaA ? "[" : "("}${a}${sepTex(...[a, b].filter(v => typeof v === "object"))}${b}\\right${fechaB ? "]" : ")"}`;
  const intDe = (k, fecha) => `\\left${fecha ? "[" : "("}${texQ(k)}${sepTex(k)}+\\infty\\right)`;
  const intAte = (k, fecha) => `\\left(-\\infty${sepTex(k)}${texQ(k)}\\right${fecha ? "]" : ")"}`;

  // A conta inteira de um tipo, para os coeficientes e o x dados. Devolve a
  // regra, os passos de f(x), o domínio, a imagem e o que desenhar. É a mesma
  // função que os testes em Node chamam.
  function calcula(tipo, a, b, c, x) {
    const A = Q(a), B = Q(b), C = Q(c), xs = parQ(x), xt = texQ(x);
    const res = { tipo, passos: [], dom: [], img: [] };
    if (tipo === "afim") {
      res.regra = poli([[a, "x"], [b, ""]]);
      const ax = mul(A, x), y = soma(ax, B);
      res.passos.push({ tag: t("Substitua", "Substitute"), html: t(`Troque cada x da regra por ${txtQ(x)}${x.n < 0 ? ", entre parênteses porque é negativo" : ""}.`, `Replace every x in the rule with ${txtQ(x)}${x.n < 0 ? ", in parentheses because it is negative" : ""}.`),
        tex: `f(${xt}) = ${poliSub([[a, xs], [b, ""]])}` });
      if (a !== 0 && b !== 0) {
        res.passos.push({ tag: t("Multiplique", "Multiply"), html: t("Primeiro a multiplicação.", "Multiplication first."), tex: `f(${xt}) = ${somaTex([ax, B])}` });
        res.passos.push({ tag: t("Some", "Add"), html: t("Depois a soma.", "Then the addition."), tex: `f(${xt}) = ${texQ(y)}` });
      } else if (a !== 0) {
        res.passos.push({ tag: t("Multiplique", "Multiply"), html: t("Só sobra a multiplicação.", "Only the multiplication is left."), tex: `f(${xt}) = ${texQ(y)}` });
      } else {
        res.passos.push({ tag: t("Nada a calcular", "Nothing to compute"), html: t("Com a = 0 a regra não usa o x: a saída é sempre b.", "With a = 0 the rule does not use x: the output is always b."), tex: `f(${xt}) = ${texQ(y)}` });
      }
      res.y = y;
      res.f = v => a * v + b;
      res.dominio = R;
      res.dom.push({ tag: t("Domínio", "Domain"), html: t("A regra só multiplica e soma, e isso dá para fazer com qualquer número: não há denominador nem raiz.", "The rule only multiplies and adds, which works for any number: there is no denominator and no root."), tex: `D = ${R}` });
      if (a !== 0) {
        res.imagem = R;
        res.img.push({ tag: t("Imagem", "Range"), html: t(`Qualquer y é atingido: para a saída dar y, basta entrar com x = (y − ${b < 0 ? `(${fmt(b)})` : fmt(b)})/${a < 0 ? `(${fmt(a)})` : fmt(a)}. Por isso a reta não tem buracos na vertical.`, `Every y is reached: to get output y, use the input x = (y − ${b < 0 ? `(${fmt(b)})` : fmt(b)})/${a < 0 ? `(${fmt(a)})` : fmt(a)}. That is why the line has no vertical gaps.`), tex: `\\operatorname{Im} = ${R}` });
      } else {
        res.imagem = `\\{${texQ(B)}\\}`;
        res.img.push({ tag: t("Imagem", "Range"), html: t(`Toda entrada dá ${fmt(b)}: a imagem tem um número só. O gráfico é uma reta deitada.`, `Every input gives ${fmt(b)}: the range has a single number. The graph is a horizontal line.`), tex: `\\operatorname{Im} = \\{${texQ(B)}\\}` });
        res.imgFaixa = { pontos: [b] };
      }
      return res;
    }
    if (tipo === "quad") {
      res.regra = poli([[a, "x^2"], [b, "x"], [c, ""]]);
      const x2 = mul(x, x), t1 = mul(A, x2), t2 = mul(B, x), y = soma(soma(t1, t2), C);
      const pot = x.n < 0 ? `(${xt})^2` : `${xt}^2`;
      res.passos.push({ tag: t("Substitua", "Substitute"), html: t(`Troque cada x por ${txtQ(x)}${x.n < 0 ? ", entre parênteses porque é negativo" : ""}.`, `Replace every x with ${txtQ(x)}${x.n < 0 ? ", in parentheses because it is negative" : ""}.`),
        tex: `f(${xt}) = ${poliSub([[a, pot], [b, xs], [c, ""]])}` });
      const xTxt = x.n < 0 ? `(${txtQ(x)})` : txtQ(x), potTxt = `${xTxt}²`;
      res.passos.push({ tag: t("Potência", "Power"), html: t(`Primeiro a potência: ${potTxt} = ${xTxt} × ${xTxt}${x.n < 0 ? ", e negativo vezes negativo dá positivo" : ""}.`, `Power first: ${potTxt} = ${xTxt} × ${xTxt}${x.n < 0 ? ", and negative times negative is positive" : ""}.`),
        tex: `f(${xt}) = ${poliSub([[a, texQ(x2)], [b, xs], [c, ""]])}` });
      const termos = [t1, t2, C].filter((q, i) => [a, b, c][i] !== 0);
      res.passos.push({ tag: t("Multiplique", "Multiply"), html: t("Depois as multiplicações.", "Then the multiplications."), tex: `f(${xt}) = ${somaTex(termos)}` });
      if (termos.length > 1) res.passos.push({ tag: t("Some", "Add"), html: t("Por último, as somas, da esquerda para a direita.", "Finally, the additions, from left to right."), tex: `f(${xt}) = ${texQ(y)}` });
      res.y = y;
      res.f = v => a * v * v + b * v + c;
      res.dominio = R;
      res.dom.push({ tag: t("Domínio", "Domain"), html: t("Só há potência, multiplicação e soma: qualquer número pode entrar.", "There are only a power, multiplications and additions: any number can go in."), tex: `D = ${R}` });
      const xv = Q(-b, 2 * a), num4 = 4 * a * c - b * b, yv = Q(num4, 4 * a);
      res.img.push({ tag: t("Vértice", "Vertex"), html: t(`A parábola ${a > 0 ? "abre para cima (a > 0), e o vértice é o ponto mais baixo" : "abre para baixo (a < 0), e o vértice é o ponto mais alto"}. Ele fica em x = −b/(2a):`, `The parabola ${a > 0 ? "opens upward (a > 0), and the vertex is its lowest point" : "opens downward (a < 0), and the vertex is its highest point"}. It is at x = −b/(2a):`),
        tex: `x_v = \\frac{-${Licao.paren(b)}}{2 \\cdot ${Licao.paren(a)}} = \\frac{${-b}}{${2 * a}} = ${texQaprox(xv)}` });
      res.img.push({ tag: t("Altura do vértice", "Height of the vertex"), html: t("A altura é f(x<sub>v</sub>), que também sai direto por (4ac − b²)/(4a):", "Its height is f(x<sub>v</sub>), which also comes straight from (4ac − b²)/(4a):"),
        tex: `y_v = \\frac{4 \\cdot ${Licao.paren(a)} \\cdot ${Licao.paren(c)} - ${Licao.paren(b)}^2}{4 \\cdot ${Licao.paren(a)}} = \\frac{${4 * a * c} - ${b * b}}{${4 * a}} = \\frac{${num4}}{${4 * a}} = ${texQaprox(yv)}` });
      res.imagem = a > 0 ? intDe(yv, true) : intAte(yv, true);
      res.img.push({ tag: t("Imagem", "Range"), html: a > 0 ? t(`Abaixo de y<sub>v</sub> não chega nenhuma saída; de y<sub>v</sub> para cima, todas chegam.`, `No output falls below y<sub>v</sub>; every value from y<sub>v</sub> up is reached.`) : t(`Acima de y<sub>v</sub> não chega nenhuma saída; de y<sub>v</sub> para baixo, todas chegam.`, `No output goes above y<sub>v</sub>; every value from y<sub>v</sub> down is reached.`),
        tex: `\\operatorname{Im} = ${res.imagem}` });
      res.imgFaixa = a > 0 ? { de: num(yv), fecha: true } : { ate: num(yv), fecha: true };
      res.vertice = [num(xv), num(yv)];
      return res;
    }
    if (tipo === "raiz") {
      res.regra = `\\sqrt{${poli([[a, "x"], [b, ""]])}}`;
      const ax = mul(A, x), r = soma(ax, B);
      res.passos.push({ tag: t("Substitua", "Substitute"), html: t(`Troque o x por ${txtQ(x)}.`, `Replace x with ${txtQ(x)}.`), tex: `f(${xt}) = \\sqrt{${poliSub([[a, xs], [b, ""]])}}` });
      if (b !== 0) res.passos.push({ tag: t("Calcule dentro da raiz", "Work inside the root"), html: t("Primeiro a multiplicação, depois a soma, tudo dentro da raiz.", "Multiplication first, then the addition, all inside the root."), tex: `f(${xt}) = \\sqrt{${somaTex([ax, B])}} = \\sqrt{${texQ(r)}}` });
      else res.passos.push({ tag: t("Calcule dentro da raiz", "Work inside the root"), html: t("A multiplicação dentro da raiz.", "The multiplication inside the root."), tex: `f(${xt}) = \\sqrt{${texQ(r)}}` });
      if (r.n < 0) {
        res.passos.push({ tag: t("Fora do domínio", "Outside the domain"), html: t(`Dentro da raiz ficou ${txtQ(r)}, um número negativo. A raiz quadrada de negativo não existe nos reais: <strong>${txtQ(x)} não está no domínio</strong>, e f(${txtQ(x)}) não existe.`, `The number inside the root is ${txtQ(r)}, which is negative. The square root of a negative number does not exist in the reals: <strong>${txtQ(x)} is not in the domain</strong>, and f(${txtQ(x)}) does not exist.`) });
        res.y = null;
      } else {
        const ex = raizQ(r);
        res.passos.push({ tag: t("Tire a raiz", "Take the root"), html: ex ? t(`${txtQ(r)} é um quadrado perfeito: ${txtQ(ex)} × ${txtQ(ex)} = ${txtQ(r)}.`, `${txtQ(r)} is a perfect square: ${txtQ(ex)} × ${txtQ(ex)} = ${txtQ(r)}.`) : t(`${txtQ(r)} não é quadrado perfeito: a raiz não é um decimal exato, e o valor aproximado vem da calculadora.`, `${txtQ(r)} is not a perfect square: the root is not an exact decimal, and the approximate value comes from a calculator.`),
          tex: `f(${xt}) = ${ex ? texQ(ex) : `\\sqrt{${texQ(r)}} \\approx ${texAprox(Math.sqrt(num(r)))}`}` });
        res.y = ex || null;
        res.yAprox = Math.sqrt(num(r));
      }
      res.f = v => Math.sqrt(a * v + b);
      const k = Q(-b, a);
      res.dom.push({ tag: t("Condição", "Condition"), html: t("A raiz quadrada só existe quando o que está dentro dela não é negativo:", "The square root only exists when what is inside it is not negative:"), tex: `${poli([[a, "x"], [b, ""]])} \\ge 0` });
      if (b !== 0) res.dom.push({ tag: t("Passe o b", "Move b"), html: t(`Subtraia ${fmt(b)} dos dois lados.`, `Subtract ${fmt(b)} from both sides.`), tex: `${poli([[a, "x"]])} \\ge ${-b}` });
      if (a !== 1) res.dom.push({ tag: t("Divida por a", "Divide by a"), html: a > 0 ? t(`Divida os dois lados por ${a}. Como ${a} é positivo, o sinal ≥ continua o mesmo.`, `Divide both sides by ${a}. Since ${a} is positive, the ≥ sign stays the same.`) : t(`Divida os dois lados por ${fmt(a)}. <strong>Dividir por negativo inverte a desigualdade</strong>: o ≥ vira ≤.`, `Divide both sides by ${fmt(a)}. <strong>Dividing by a negative number flips the inequality</strong>: ≥ becomes ≤.`),
        tex: `x ${a > 0 ? "\\ge" : "\\le"} \\frac{${-b}}{${a}} = ${texQaprox(k)}` });
      res.dominio = a > 0 ? intDe(k, true) : intAte(k, true);
      res.dom.push({ tag: t("Domínio", "Domain"), html: t(`Em notação de intervalo, com o colchete dizendo que ${txtQ(k)} entra:`, `In interval notation, with the bracket saying that ${txtQ(k)} is included:`), tex: `D = ${res.dominio}` });
      res.domFaixa = a > 0 ? { de: num(k), fecha: true } : { ate: num(k), fecha: true };
      res.imagem = `\\left[0${sepTex()}+\\infty\\right)`;
      res.img.push({ tag: t("Imagem", "Range"), html: t("A raiz quadrada nunca dá negativo, e qualquer y ≥ 0 é atingido: basta o que está dentro da raiz valer y².", "A square root is never negative, and every y ≥ 0 is reached: just make the inside of the root equal y²."), tex: `\\operatorname{Im} = ${res.imagem}` });
      res.imgFaixa = { de: 0, fecha: true };
      res.ponta = num(k);
      return res;
    }
    // racional: a/(x − b)
    res.regra = `\\frac{${a}}{${poli([[1, "x"], [-b, ""]])}}`;
    const den = sub(x, B);
    res.passos.push({ tag: t("Substitua", "Substitute"), html: t(`Troque o x por ${txtQ(x)}.`, `Replace x with ${txtQ(x)}.`), tex: `f(${xt}) = \\frac{${a}}{${poliSub([[1, xs], [-b, ""]])}}` });
    if (b !== 0) res.passos.push({ tag: t("Denominador", "Denominator"), html: t("Primeiro a conta de baixo.", "First the bottom."), tex: `f(${xt}) = \\frac{${a}}{${texQ(den)}}` });
    if (zero(den)) {
      res.passos.push({ tag: t("Fora do domínio", "Outside the domain"), html: t(`O denominador deu zero, e não existe divisão por zero: <strong>${txtQ(x)} não está no domínio</strong>, e f(${txtQ(x)}) não existe.`, `The denominator is zero, and there is no division by zero: <strong>${txtQ(x)} is not in the domain</strong>, and f(${txtQ(x)}) does not exist.`) });
      res.y = null;
    } else {
      const y = div(A, den);
      res.passos.push({ tag: t("Divida", "Divide"), html: termina(y) ? t("A divisão dá um decimal exato.", "The division gives an exact decimal.") : t("A divisão não termina: fica a fração simplificada e o valor aproximado.", "The division does not terminate: keep the simplified fraction and the approximate value."), tex: `f(${xt}) = ${texQaprox(y)}` });
      res.y = y;
    }
    res.f = v => a / (v - b);
    res.dom.push({ tag: t("Condição", "Condition"), html: t("O denominador não pode ser zero. Ele zera quando:", "The denominator cannot be zero. It is zero when:"), tex: `${poli([[1, "x"], [-b, ""]])} = 0 \\iff x = ${b}` });
    res.dominio = `${R} \\setminus \\{${b}\\}`;
    res.dom.push({ tag: t("Domínio", "Domain"), html: t(`Todo número real, menos o ${fmt(b)}. No gráfico, a curva se parte em duas em x = ${fmt(b)}.`, `Every real number except ${fmt(b)}. On the graph, the curve splits in two at x = ${fmt(b)}.`), tex: `D = ${res.dominio}` });
    res.domFaixa = { menos: b };
    res.imagem = `${R} \\setminus \\{0\\}`;
    res.img.push({ tag: t("Imagem", "Range"), html: t(`Uma fração com ${fmt(a)} em cima nunca dá zero. E qualquer outro y é atingido, em x = ${fmt(b)} + ${a < 0 ? `(${fmt(a)})` : fmt(a)}/y.`, `A fraction with ${fmt(a)} on top is never zero. And every other y is reached, at x = ${fmt(b)} + ${a < 0 ? `(${fmt(a)})` : fmt(a)}/y.`), tex: `\\operatorname{Im} = ${res.imagem}` });
    res.imgFaixa = { menos: 0 };
    res.assintota = b;
    return res;
  }

  function initCalc(section) {
    const form = {
      f: section.querySelector("select[name=f]"),
      fa: section.querySelector("input[name=fa]"),
      fb: section.querySelector("input[name=fb]"),
      fc: section.querySelector("input[name=fc]"),
      fx: section.querySelector("input[name=fx]"),
    };
    const campoC = form.fc.closest(".calc-field");
    const result = section.querySelector(".calc-result");
    const regraEl = section.querySelector(".fn-regra");
    const listaF = section.querySelector(".calc-steps.is-fx");
    const listaD = section.querySelector(".calc-steps.is-dom");
    const fig = section.querySelector(".intro-figure");
    const note = section.querySelector(".calc-note");
    const resumo = section.querySelector(".fn-resumo");

    const q = new URLSearchParams(location.search);
    if (["afim", "quad", "raiz", "racional"].includes(q.get("f"))) form.f.value = q.get("f");
    ["fa", "fb", "fc", "fx"].forEach(k => { if (q.has(k)) form[k].value = q.get(k).replace(".", EN ? "." : ","); });

    function erro(msg) {
      result.textContent = msg;
      result.classList.add("is-error");
      [listaF, listaD].forEach(l => l.replaceChildren());
      resumo.replaceChildren();
      regraEl.replaceChildren();
      note.textContent = "";
      fig.replaceChildren();
    }

    function draw() {
      const tipo = form.f.value;
      campoC.hidden = tipo !== "quad";
      const A = lerCoef(form.fa.value, "a"), B = lerCoef(form.fb.value, "b"), C = tipo === "quad" ? lerCoef(form.fc.value, "c") : { v: 0 };
      const X = lerX(form.fx.value);
      const e = A.erro || B.erro || C.erro || X.erro;
      if (e) return erro(e);
      if (tipo !== "afim" && A.v === 0) {
        return erro(tipo === "quad" ? t("Na função quadrática, a não pode ser 0 (sem o x², ela vira do 1º grau: escolha “ax + b”).", "In a quadratic function, a cannot be 0 (without x² it becomes linear: choose “ax + b”).")
          : tipo === "raiz" ? t("Use a diferente de 0 (com a = 0, a raiz não depende de x).", "Use a nonzero a (with a = 0, the root does not depend on x).")
          : t("Use a diferente de 0 (com a = 0, a função vale 0 em todo lugar menos em x = b).", "Use a nonzero a (with a = 0, the function is 0 everywhere except at x = b)."));
      }
      result.classList.remove("is-error");
      const r = calcula(tipo, A.v, B.v, C.v, X.q);
      math(regraEl, `\\displaystyle f(x) = ${r.regra}`);
      const xt = texQ(X.q);
      if (r.y) math(result, `\\displaystyle f(${xt}) = ${tone(texQaprox(r.y), 1)}`);
      else if (r.yAprox !== undefined) math(result, `\\displaystyle f(${xt}) \\approx ${tone(texAprox(r.yAprox), 1)}`);
      else math(result, `\\displaystyle f(${xt})\\ \\text{${t("não existe", "does not exist")}}`);
      passos(listaF, r.passos);
      passos(listaD, [...r.dom, ...r.img]);
      resumo.replaceChildren();
      [[t("Domínio", "Domain"), `D = ${r.dominio}`, "is-dom"], [t("Imagem", "Range"), `\\operatorname{Im} = ${r.imagem}`, "is-img"]].forEach(([rot, tex, cls]) => {
        const d = el("div", `fn-resumo-item ${cls}`);
        const m = el("span");
        math(m, tex);
        d.append(el("small", null, rot), m);
        resumo.appendChild(d);
      });

      // O gráfico, com o domínio pintado no eixo x e a imagem no eixo y.
      const P = grafico(fig, { x0: -10, x1: 10, y0: -10, y1: 10, dx: 1, dy: 1, rotX: 2, rotY: 2, rotulo: t("Gráfico da função, com o domínio marcado no eixo x e a imagem no eixo y", "Graph of the function, with the domain marked on the x-axis and the range on the y-axis") });
      faixa(P, "x", r.domFaixa, "fn-faixa-dom");
      faixa(P, "y", r.imgFaixa, "fn-faixa-img");
      if (r.assintota !== undefined) linha(P, r.assintota, P.y0, r.assintota, P.y1, "fn-assintota", P.recorte);
      const dom = tipo === "raiz" ? v => A.v * v + B.v >= 0 : tipo === "racional" ? v => v !== B.v : () => true;
      // Na racional, a amostra não pode atravessar x = b ligando os dois ramos.
      const d = tipo === "racional"
        ? curva(P, r.f, v => v < B.v - 1e-9) + curva(P, r.f, v => v > B.v + 1e-9)
        : curva(P, r.f, dom, r.ponta !== undefined ? [r.ponta] : []);
      svg("path", { d, class: "plot-curve" }, P.recorte);
      if (r.ponta !== undefined) svg("circle", { cx: P.X(r.ponta), cy: P.Y(0), r: 4, class: "plot-dot is-fn" }, P.recorte);
      if (r.vertice) ponto(P, r.vertice[0], r.vertice[1], "is-vertex", 4);
      const xv = num(X.q), yv = r.y ? num(r.y) : r.yAprox;
      const dentro = v => v >= -10 && v <= 10;
      if (yv !== undefined && yv !== null && dentro(xv) && dentro(yv)) {
        linha(P, xv, 0, xv, yv, "plot-cross");
        linha(P, 0, yv, xv, yv, "plot-cross");
        ponto(P, xv, yv, "is-hover");
      } else if (yv === undefined || yv === null) {
        if (dentro(xv)) linha(P, xv, P.y0, xv, P.y1, "fn-fora");
      }
      const par = yv === undefined || yv === null ? "" : `(${fmtNum(xv)}${!EN && (!Number.isInteger(xv) || !Number.isInteger(yv)) ? ";" : ","} ${fmtNum(yv)})`;
      note.innerHTML = yv === undefined || yv === null
        ? t(`Como ${fmtNum(xv)} está fora do domínio, não há ponto do gráfico com x = ${fmtNum(xv)}: a linha tracejada vermelha não encontra a curva.`, `Since ${fmtNum(xv)} is outside the domain, the graph has no point with x = ${fmtNum(xv)}: the red dashed line never meets the curve.`)
        : dentro(xv) && dentro(yv)
          ? t(`No gráfico, isso é o ponto ${par}: ande ${fmtNum(xv)} no eixo x e suba (ou desça) até a curva.${r.y === null ? " A altura mostrada é aproximada." : ""}`, `On the graph, this is the point ${par}: go to ${fmtNum(xv)} on the x-axis and move up (or down) to the curve.${r.y === null ? " The height shown is approximate." : ""}`)
          : t(`O ponto ${par} fica fora da janela do gráfico, que vai de −10 a 10 nos dois eixos.`, `The point ${par} is outside the graph window, which runs from −10 to 10 on both axes.`);
      saveParams({ f: tipo, fa: A.v, fb: B.v, fc: C.v, fx: String(num(X.q)) });
    }

    section.addEventListener("input", draw);
    section.addEventListener("change", draw);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      const [f, a, b, c, x] = btn.dataset.exemplo.split(";");
      Object.assign(form.f, { value: f });
      form.fa.value = a; form.fb.value = b; form.fc.value = c;
      form.fx.value = EN ? x : x.replace(".", ",");
      draw();
    }));
    draw();
  }

  // Faixa grossa sobre um eixo: { de, fecha } | { ate, fecha } | { menos } |
  // { pontos } | undefined (o eixo todo).
  function faixa(P, eixo, f = {}, cls) {
    const lo = eixo === "x" ? P.x0 : P.y0, hi = eixo === "x" ? P.x1 : P.y1;
    const seg = (a, b) => {
      a = Math.max(lo, a); b = Math.min(hi, b);
      if (a >= b) return;
      if (eixo === "x") linha(P, a, 0, b, 0, cls);
      else linha(P, 0, a, 0, b, cls);
    };
    const marca = (v, cheia) => {
      if (v < lo || v > hi) return;
      const [cx, cy] = eixo === "x" ? [P.X(v), P.Y(0)] : [P.X(0), P.Y(v)];
      svg("circle", { cx, cy, r: 5, class: `fn-ponta ${cls} ${cheia ? "is-cheia" : "is-vazia"}` }, P.camada);
    };
    if (f.pontos) return f.pontos.forEach(v => marca(v, true));
    if (f.de !== undefined) { seg(f.de, hi); return marca(f.de, f.fecha); }
    if (f.ate !== undefined) { seg(lo, f.ate); return marca(f.ate, f.fecha); }
    if (f.menos !== undefined) { seg(lo, f.menos); seg(f.menos, hi); return marca(f.menos, false); }
    seg(lo, hi);
  }

  /* ---------------------------------------------------------------- 4. leitura de gráfico */

  // Temperatura de hora em hora num dia inventado (números ilustrativos).
  const TEMP = [19, 18, 17, 16, 15, 14, 15, 17, 19, 21, 23, 25, 26, 27, 28, 27, 26, 24, 23, 22, 21, 20, 19, 18, 17];

  function initLeitura(section) {
    const q = new URLSearchParams(location.search);
    const input = section.querySelector("input[name=h]");
    const out = section.querySelector(".out-h");
    const h0 = inteiroDaURL(q, "h", 0, 24);
    if (h0 !== null) input.value = h0;
    const result = section.querySelector(".calc-result");
    const text = section.querySelector(".intro-text");
    const P = grafico(section.querySelector(".intro-figure"), {
      x0: 0, x1: 24, y0: 12, y1: 30, dx: 1, dy: 1, rotX: 3, rotY: 2, W: 480, H: 320,
      nomeX: t("hora", "hour"), nomeY: "°C",
      rotulo: t("Temperatura ao longo de um dia, de hora em hora", "Temperature over one day, hour by hour"),
    });
    const d = TEMP.map((v, h) => `${h ? "L" : "M"}${P.X(h).toFixed(2)},${P.Y(v).toFixed(2)}`).join("");
    svg("path", { d, class: "plot-curve" }, P.recorte);
    const fundo = svg("g", {}, P.recorte);
    TEMP.forEach((v, h) => svg("circle", { cx: P.X(h), cy: P.Y(v), r: 2.5, class: "plot-dot fn-medida" }, fundo));
    const max = Math.max(...TEMP), min = Math.min(...TEMP);
    const hMax = TEMP.indexOf(max), hMin = TEMP.indexOf(min);

    function draw() {
      const h = Number(input.value), v = TEMP[h];
      out.textContent = `${fmt(h)} h`;
      P.camada.replaceChildren();
      ponto(P, hMax, max, "is-vertex", 4);
      ponto(P, hMin, min, "is-root", 4);
      linha(P, h, P.y0, h, v, "plot-cross");
      linha(P, 0, v, h, v, "plot-cross");
      ponto(P, h, v, "is-hover");
      rotulo(P, P.X(h) + (h > 18 ? -10 : 10), P.Y(v) - 10, `(${fmt(h)}, ${fmt(v)})`, "", h > 18 ? "end" : "start");
      math(result, `\\displaystyle T(${h}) = ${tone(texNum(v), 1)}\\ {}^\\circ\\mathrm{C}`);
      const mesmas = TEMP.map((w, i) => (w === v && i !== h ? i : null)).filter(i => i !== null);
      const outras = mesmas.length
        ? t(` A mesma temperatura aparece também às ${mesmas.map(i => `${i} h`).join(" e ")}: duas entradas com a mesma saída, o que uma função pode ter.`,
            ` The same temperature also shows up at ${mesmas.map(i => `${i} h`).join(" and ")}: two inputs with the same output, which a function is allowed to have.`)
        : "";
      text.innerHTML = `<p>${t(`Às ${h} h, a temperatura era ${v} °C. No gráfico, é o ponto (${h}, ${v}): ${h} no eixo da hora, ${v} na altura.`, `At ${h} h, the temperature was ${v} °C. On the graph, that is the point (${h}, ${v}): ${h} on the hour axis, ${v} as the height.`)}${outras}</p>`;
      saveParams({ h });
    }

    input.addEventListener("input", draw);
    // Arrastar no gráfico escolhe a hora mais perto.
    let ativo = false;
    const mover = ev => { input.value = Math.min(24, Math.max(0, Math.round(P.unidades(ev).x))); draw(); };
    P.g.classList.add("is-drag");
    P.g.addEventListener("pointerdown", ev => { ativo = true; P.g.setPointerCapture(ev.pointerId); mover(ev); });
    P.g.addEventListener("pointermove", ev => { if (ativo) mover(ev); });
    P.g.addEventListener("pointerup", () => { ativo = false; });
    P.g.addEventListener("pointercancel", () => { ativo = false; });
    draw();
    return { hMax, hMin, max, min };
  }

  /* ---------------------------------------------------------------- 5. cards */

  const VARS = {
    a: { min: -6, max: 6, value: 2 },
    b: { min: -6, max: 6, value: 3 },
    x: { min: -6, max: 6, value: 3 },
  };
  const p = Licao.paren;
  const RULES = {
    soma: ({ a, b }) => ({
      lhs: [`f(${texNum(a)} + ${p(b)}) = ${p(a + b)}^2 = ${texNum((a + b) ** 2)}`, (a + b) ** 2],
      rhs: [`f(${texNum(a)}) + f(${texNum(b)}) = ${p(a)}^2 + ${p(b)}^2 = ${texNum(a * a)} + ${texNum(b * b)} = ${texNum(a * a + b * b)}`, a * a + b * b],
      note: a * b === 0
        ? t("Com a ou b igual a zero os lados empatam. Volte os dois para valores diferentes de zero e eles se separam.", "With a or b equal to zero the sides match. Set both to nonzero values and they split apart.")
        : t(`A diferença é 2ab = ${fmt(2 * a * b)}: é o termo do meio de (a + b)², que a regra “passar o f para dentro” esquece.`, `The difference is 2ab = ${fmt(2 * a * b)}: the middle term of (a + b)², which “distributing f” forgets.`),
    }),
    dobro: ({ x }) => ({
      lhs: [`f(2 \\cdot ${p(x)}) = ${p(2 * x)}^2 = ${texNum(4 * x * x)}`, 4 * x * x],
      rhs: [`2 \\cdot f(${texNum(x)}) = 2 \\cdot ${p(x)}^2 = 2 \\cdot ${texNum(x * x)} = ${texNum(2 * x * x)}`, 2 * x * x],
      note: x === 0 ? t("Só com x = 0 os lados empatam.", "Only with x = 0 do the sides match.")
        : t("Dobrar a entrada de x² quadruplica a saída: (2x)² = 4x².", "Doubling the input of x² quadruples the output: (2x)² = 4x²."),
    }),
    linear: ({ a, b }) => ({
      lhs: [`g(${texNum(a)} + ${p(b)}) = 3 \\cdot ${p(a + b)} = ${texNum(3 * (a + b))}`, 3 * (a + b)],
      rhs: [`g(${texNum(a)}) + g(${texNum(b)}) = ${texNum(3 * a)} + ${p(3 * b)} = ${texNum(3 * a + 3 * b)}`, 3 * a + 3 * b],
    }),
  };

  Licao.renderTex();
  const s1 = document.querySelector("#maquina");
  if (s1) initMaquina(s1);
  const s2 = document.querySelector("#reta-vertical");
  if (s2) initVertical(s2);
  const s3 = document.querySelector("#calculadora");
  if (s3) initCalc(s3);
  const s4 = document.querySelector("#leitura");
  if (s4) initLeitura(s4);
  if (document.querySelector(".rule-try[data-rule]")) Licao.regras(VARS, RULES);

  // Para os testes em Node.
  if (typeof window !== "undefined") window.__funcao = { calcula, Q, lerX, lerCoef, texQ, CURVAS, TEMP };
})();
