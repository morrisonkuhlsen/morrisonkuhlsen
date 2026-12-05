/* Equação do 2º grau: a parábola que acompanha a, b e c, a resolução pela
 * fórmula quadrática com as raízes na forma exata, e os cards de soma e
 * produto. O gráfico e os cards dividem as mesmas variáveis (licao.js).
 *
 * a, b e c são inteiros pequenos (sliders), então toda conta é feita em
 * inteiros: frações reduzidas, raízes simplificadas (√48 = 4√3). Um decimal
 * só aparece com "=" quando é o valor exato; senão, com "≈".
 *
 * Serve às duas línguas: a página em inglês tem <html lang="en">.
 */
(() => {
  const { t, fmt, texNum, tone, paren, math, el, svg } = Licao;

  const VARS = {
    a: { min: -5, max: 5, value: 2, skip: 0 },
    b: { min: -10, max: 10, value: -5 },
    c: { min: -10, max: 25, value: 2 },
  };

  // Separador de coordenadas: (1,5; 2) em português, (1.5, 2) em inglês.
  const SEP = t("; ", ", ");

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  // √N = k√r, com r livre de quadrados.
  function simplifyRoot(N) {
    let k = 1, r = 1;
    for (const [p, e] of Licao.factor(N)) {
      k *= p ** Math.floor(e / 2);
      r *= p ** (e % 2);
    }
    return { k, r };
  }

  // n/d reduzida, com denominador positivo.
  function reduce(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    return [n / g, d / g];
  }

  // n/d reduzida, em LaTeX.
  function fracTex(n, d) {
    [n, d] = reduce(n, d);
    return d === 1 ? texNum(n) : `${n < 0 ? "-" : ""}\\dfrac{${texNum(Math.abs(n))}}{${texNum(d)}}`;
  }

  // "raw = red", ou só raw quando a redução não muda nada (key compara sem cor).
  const chain = (raw, red, key = red) => (key === raw ? raw : `${raw} = ${red}`);

  // n/d tem no máximo `casas` casas decimais? (Conta em inteiros.)
  function terminates(n, d, casas) {
    [n, d] = reduce(n, d);
    return (n * 10 ** casas) % d === 0;
  }

  // " = 0,5" ou " ≈ 0,3333" depois de uma fração; nada se ela é inteira.
  function decTex(n, d, casas = 4) {
    const [nn, dd] = reduce(n, d);
    if (dd === 1) return "";
    return `${terminates(nn, dd, casas) ? "=" : "\\approx"} ${texNum(nn / dd, casas)}`;
  }

  // n/d em texto corrido: "5/4 = 1,25", "1/3 ≈ 0,3333" ou "3".
  function fracTxt(n, d) {
    const [nn, dd] = reduce(n, d);
    if (dd === 1) return fmt(nn);
    const frac = `${nn < 0 ? "−" : ""}${fmt(Math.abs(nn))}/${fmt(dd)}`;
    return `${frac} ${terminates(nn, dd, 4) ? "=" : "≈"} ${fmt(nn / dd, 4)}`;
  }

  // n/d com `casas` casas, com "=" ou "≈" (rótulos do gráfico).
  const labNum = (n, d, casas = 2) => `${terminates(n, d, casas) ? "=" : "≈"} ${fmt(n / d, casas)}`;

  // 2x² − 5x + 2, sem "+ −", sem "1x" e sem termos nulos.
  function polyTex(a, b, c) {
    const term = (k, v, first) => {
      if (k === 0) return "";
      const abs = Math.abs(k), coef = abs === 1 && v ? "" : texNum(abs);
      const sign = k < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
      return `${sign}${coef}${v}`;
    };
    const t1 = term(a, "x^2", true);
    return `${t1}${term(b, "x", !t1)}${term(c, "", !t1 && !b)}` || "0";
  }
  // O mesmo em texto: "2x² − 5x + 2".
  const polyTxt = (a, b, c) => polyTex(a, b, c).replace("x^2", "x²").replace(/-/g, "−").replace(/[{}]/g, "");

  /* ---------------------------------------------------------------- fórmula quadrática */

  // Tudo o que a página mostra sai daqui. Raízes racionais (Δ quadrado
  // perfeito) ficam como frações [n, d]; as outras, como (P ± K√R)/Q, já com
  // o fator comum cortado (com i quando Δ < 0).
  function solve({ a, b, c }) {
    const D = b * b - 4 * a * c;
    const out = { a, b, c, D, xv: [-b, 2 * a], yv: [-D, 4 * a], roots: [], fracs: null, surd: null };
    const { k, r } = simplifyRoot(Math.abs(D));
    if (D >= 0 && r === 1) {
      // √Δ = k é inteiro (com Δ = 0, k = 0: simplifyRoot(0) daria 1).
      const s = D === 0 ? 0 : k;
      const ends = [[-b - s, 2 * a], [-b + s, 2 * a]].sort((p, q) => p[0] / p[1] - q[0] / q[1]);
      out.fracs = D === 0 ? [ends[0]] : ends;
      out.roots = out.fracs.map(([n, d]) => n / d);
    } else {
      let P = -b, K = k, Q = 2 * a;
      const g = gcd(gcd(P, K), Q) || 1;
      P /= g; K /= g; Q /= g;
      if (Q < 0) { P = -P; Q = -Q; }
      out.surd = { P, K, R: r, Q, imag: D < 0, g };
      if (D > 0) {
        const s = K * Math.sqrt(r);
        out.roots = [(P - s) / Q, (P + s) / Q];
      }
    }
    return out;
  }

  // K√R (com i, se imaginário), sem "1√" nem "√1".
  function radTex({ K, R, imag }) {
    const i = imag ? (R === 1 ? "i" : "\\,i") : "";
    if (R === 1) return `${K === 1 && imag ? "" : texNum(K)}${i}`;
    return `${K === 1 ? "" : texNum(K)}\\sqrt{${texNum(R)}}${i}`;
  }

  // (P ± K√R)/Q em LaTeX; sign é "\\pm", "-" ou "+".
  function surdTex(s, sign) {
    const rad = radTex(s);
    const top = s.P === 0 ? (sign === "+" ? rad : `${sign === "-" ? "-" : "\\pm "}${rad}`) : `${texNum(s.P)} ${sign === "\\pm" ? "\\pm" : sign} ${rad}`;
    return s.Q === 1 ? top : `\\dfrac{${top}}{${texNum(s.Q)}}`;
  }

  /* ---------------------------------------------------------------- gráfico */

  function niceStep(span, count) {
    const raw = span / count, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }

  // "= 0,5" ou "≈ 0,44" para a raiz i (exata quando racional).
  function rootLab(sol, i) {
    if (sol.fracs) return labNum(...sol.fracs[i]);
    return `≈ ${fmt(sol.roots[i], 2)}`;
  }

  function drawPlot(box, tip, sol) {
    const { a, b, c, D, roots } = sol;
    const xv = sol.xv[0] / sol.xv[1], yv = sol.yv[0] / sol.yv[1];
    const f = x => a * x * x + b * x + c;
    // O viewBox acompanha a largura real: no celular o desenho fica mais
    // estreito em vez de encolher, e o texto mantém o tamanho.
    const W = Math.round(Math.min(600, Math.max(300, box.clientWidth || 600)));
    const H = Math.round(Math.max(260, W * 0.57)), L = 40, R = 14, T = 16, B = 30;
    // Janela centrada no vértice, larga o bastante para as raízes.
    const dist = D > 0 ? Math.sqrt(D) / (2 * Math.abs(a)) : 0;
    const xr = Math.max(3, dist * 1.6);
    const x0 = xv - xr, x1 = xv + xr;
    const ys = [0, yv, f(x0), f(x1)];
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = (y1 - y0 || 1) * 0.12;
    y0 -= pad; y1 += pad;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R);
    const Y = y => T + (y1 - y) / (y1 - y0) * (H - T - B);

    const vlab = `(${fmt(xv, 2)}${SEP}${fmt(yv, 2)})`;
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot", role: "img",
      "aria-label": t(`Parábola de y = ${polyTxt(a, b, c)}: vértice em ${vlab}`, `Parabola y = ${polyTxt(a, b, c)}: vertex at ${vlab}`)
        + (roots.length
          ? t(`, toca o eixo x em ${roots.map(r => fmt(r, 2)).join(" e ")}`, `, meets the x-axis at ${roots.map(r => fmt(r, 2)).join(" and ")}`)
          : t(", não toca o eixo x", ", does not meet the x-axis")) });

    // Grade e eixos, discretos.
    const sx = niceStep(x1 - x0, W < 450 ? 4 : 6), sy = niceStep(y1 - y0, 5);
    for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) {
      svg("line", { x1: X(x), x2: X(x), y1: T, y2: H - B, class: "plot-grid" }, g);
      const tx = svg("text", { x: X(x), y: H - B + 18, class: "plot-tick", "text-anchor": "middle" }, g);
      tx.textContent = fmt(x, 2);
    }
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) {
      svg("line", { x1: L, x2: W - R, y1: Y(y), y2: Y(y), class: "plot-grid" }, g);
      const tx = svg("text", { x: L - 6, y: Y(y) + 4, class: "plot-tick", "text-anchor": "end" }, g);
      tx.textContent = fmt(y, 2);
    }
    if (x0 < 0 && x1 > 0) svg("line", { x1: X(0), x2: X(0), y1: T, y2: H - B, class: "plot-axis" }, g);
    // O eixo x é onde estão as raízes: um pouco mais forte.
    svg("line", { x1: L, x2: W - R, y1: Y(0), y2: Y(0), class: "plot-axis is-x" }, g);

    // Eixo de simetria e curva.
    svg("line", { x1: X(xv), x2: X(xv), y1: T, y2: H - B, class: "plot-sym" }, g);
    const N = 160;
    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const x = x0 + (x1 - x0) * i / N;
      return `${i ? "L" : "M"}${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`;
    });
    svg("path", { d: pts.join(""), class: "plot-curve" }, g);

    // Marcas com rótulo direto.
    const label = (x, y, txt, anchor, dy) => {
      const tx = svg("text", { x, y: y + dy, class: "plot-label", "text-anchor": anchor }, g);
      tx.textContent = txt;
    };
    roots.forEach((r, i) => {
      svg("circle", { cx: X(r), cy: Y(0), r: 5.5, class: "plot-dot is-root" }, g);
      const name = roots.length === 1 ? "x₁ = x₂" : i ? "x₂" : "x₁";
      label(X(r), Y(0), `${name} ${rootLab(sol, i)}`, roots.length === 2 ? (i ? "start" : "end") : "middle", a > 0 ? 18 : -10);
    });
    if (roots.length !== 1) {
      svg("circle", { cx: X(xv), cy: Y(yv), r: 5.5, class: "plot-dot is-vertex" }, g);
      const exato = terminates(...sol.xv, 2) && terminates(...sol.yv, 2);
      label(X(xv), Y(yv), `${t("vértice", "vertex")} ${exato ? "" : "≈ "}${vlab}`, "middle", a > 0 ? 20 : -12);
    }

    // Mira: linha vertical e ponto na curva, com o valor no balão.
    const cross = svg("line", { y1: T, y2: H - B, class: "plot-cross", visibility: "hidden" }, g);
    const dot = svg("circle", { r: 5, class: "plot-dot is-hover", visibility: "hidden" }, g);
    const hit = svg("rect", { x: L, y: T, width: W - L - R, height: H - T - B, class: "plot-hit" }, g);
    const hide = () => { cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); tip.hidden = true; };
    hit.addEventListener("pointermove", e => {
      const box2 = g.getBoundingClientRect();
      const px = (e.clientX - box2.left) / box2.width * W;
      const x = x0 + (px - L) / (W - L - R) * (x1 - x0), y = f(x);
      cross.setAttribute("x1", X(x)); cross.setAttribute("x2", X(x)); cross.setAttribute("visibility", "visible");
      dot.setAttribute("cx", X(x)); dot.setAttribute("cy", Y(y));
      dot.setAttribute("visibility", Y(y) >= T && Y(y) <= H - B ? "visible" : "hidden");
      tip.hidden = false;
      // Valores lidos do ponteiro: sempre aproximados.
      tip.innerHTML = `<span>x ≈ <strong>${fmt(x, 2)}</strong></span><span>f(x) ≈ <strong>${fmt(y, 2)}</strong></span>`;
      const left = X(x) / W * box2.width, top = Math.min(Math.max(Y(y), T), H - B) / H * box2.height;
      tip.style.left = `${Math.min(left + 12, box2.width - tip.offsetWidth - 4)}px`;
      tip.style.top = `${Math.max(top - tip.offsetHeight - 10, 0)}px`;
    });
    hit.addEventListener("pointerleave", hide);
    box.replaceChildren(g, tip);
    hide();
  }

  /* ---------------------------------------------------------------- passo a passo */

  // Os passos como [texto, LaTeX ou null]. Separado do DOM para ser testado.
  function steps(sol) {
    const { a, b, c, D } = sol;
    const out = [];
    const add = (txt, src = null) => out.push([txt, src]);
    const ac4 = 4 * a * c;
    add(t(`Identifique os coeficientes: a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`,
      `Identify the coefficients: a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`));
    add(t("Calcule o discriminante Δ (delta), que diz quantas raízes reais há:", "Work out the discriminant Δ (delta), which tells how many real roots there are:"),
      `\\Delta = b^2 - 4ac = ${paren(b)}^2 - 4 \\cdot ${paren(a)} \\cdot ${paren(c)} = ${texNum(b * b)} ${ac4 < 0 ? "+" : "-"} ${texNum(Math.abs(ac4))} = ${tone(texNum(D), D > 0 ? 3 : D === 0 ? 2 : 4)}`);
    const menosB = b === 0 ? "0" : `-${paren(b)}`;
    const formula = `x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a} = \\dfrac{${menosB} \\pm \\sqrt{${texNum(D)}}}{2 \\cdot ${paren(a)}} = \\dfrac{${texNum(-b)} \\pm \\sqrt{${texNum(D)}}}{${texNum(2 * a)}}`;
    if (D < 0) {
      add(t("Δ é negativo. A fórmula pediria a raiz quadrada de um número negativo, que não existe nos números reais: a equação não tem raiz real, e a parábola não toca o eixo x.",
        "Δ is negative. The formula would need the square root of a negative number, which does not exist among the real numbers: the equation has no real root, and the parabola does not meet the x-axis."),
      formula);
      return out;
    }
    add(t("Δ não é negativo, então a fórmula quadrática dá as raízes reais. Substitua os valores:",
      "Δ is not negative, so the quadratic formula gives the real roots. Substitute the values:"), formula);
    if (D === 0) {
      add(t("Com Δ = 0, somar ou subtrair √0 = 0 dá no mesmo: as duas raízes coincidem (raiz dupla), no vértice.",
        "With Δ = 0, adding or subtracting √0 = 0 makes no difference: the two roots coincide (a double root), at the vertex."),
      `x_1 = x_2 = ${chain(`\\dfrac{${texNum(-b)}}{${texNum(2 * a)}}`, tone(fracTex(-b, 2 * a), 1), fracTex(-b, 2 * a))} ${decTex(-b, 2 * a)}`);
      return out;
    }
    if (sol.fracs) {
      const s = Math.sqrt(D);
      add(t(`√${fmt(D)} = ${fmt(s)}, pois ${fmt(s)}² = ${fmt(D)}. Faça uma conta com − e outra com +:`,
        `√${fmt(D)} = ${fmt(s)}, because ${fmt(s)}² = ${fmt(D)}. Do one calculation with − and another with +:`),
      ["-", "+"].map(sg => {
        const n = sg === "-" ? -b - s : -b + s;
        const red = fracTex(n, 2 * a);
        const raw = `\\dfrac{${texNum(n)}}{${texNum(2 * a)}}`;
        return `\\dfrac{${texNum(-b)} ${sg} ${texNum(s)}}{${texNum(2 * a)}} = ${raw}${red === raw ? "" : ` = ${red}`} ${decTex(n, 2 * a)}`;
      }).join(" \\qquad "));
      const [r1, r2] = sol.fracs;
      add(t("Em ordem crescente, as duas raízes são:", "In increasing order, the two roots are:"),
        `x_1 = ${tone(fracTex(...r1), 1)} \\qquad x_2 = ${tone(fracTex(...r2), 1)}`);
      return out;
    }
    // Δ > 0 sem raiz exata.
    const { k, r } = simplifyRoot(D);
    const S = sol.surd;
    if (k > 1) {
      add(t(`√${fmt(D)} não é exata, mas dá para simplificar: ${fmt(D)} = ${fmt(k * k)} · ${fmt(r)}, e √${fmt(k * k)} = ${fmt(k)}.`,
        `√${fmt(D)} is not a whole number, but it can be simplified: ${fmt(D)} = ${fmt(k * k)} · ${fmt(r)}, and √${fmt(k * k)} = ${fmt(k)}.`),
      `\\sqrt{${texNum(D)}} = \\sqrt{${texNum(k * k)} \\cdot ${texNum(r)}} = ${texNum(k)}\\sqrt{${texNum(r)}} \\quad\\Rightarrow\\quad x = \\dfrac{${texNum(-b)} \\pm ${texNum(k)}\\sqrt{${texNum(r)}}}{${texNum(2 * a)}}`);
    } else {
      add(t(`√${fmt(D)} não é exata (nenhum inteiro ao quadrado dá ${fmt(D)}) e não se simplifica: as raízes ficam com o radical.`,
        `√${fmt(D)} is not a whole number (no whole number squared gives ${fmt(D)}) and does not simplify: the roots keep the radical.`));
    }
    if (S.g > 1 || 2 * a < 0) {
      const why = S.g > 1
        ? t(`Divida os três números (${fmt(-b)}, ${fmt(k)} e ${fmt(2 * a)}) por ${fmt(S.g)}${2 * a < 0 ? " e passe o sinal do denominador para cima (o ± continua ±)" : ""}:`,
          `Divide the three numbers (${fmt(-b)}, ${fmt(k)} and ${fmt(2 * a)}) by ${fmt(S.g)}${2 * a < 0 ? " and move the minus sign of the denominator to the top (± stays ±)" : ""}:`)
        : t("Passe o sinal do denominador para cima (o ± continua ±):", "Move the minus sign of the denominator to the top (± stays ±):");
      add(why, `x = ${surdTex(S, "\\pm")}`);
    }
    add(t("Com a calculadora, nas duas contas (com − e com +), em ordem crescente:",
      "With a calculator, for both signs (− and +), in increasing order:"),
    `x = ${tone(surdTex(S, "\\pm"), 1)} \\quad\\Rightarrow\\quad x_1 \\approx ${texNum(sol.roots[0])},\\ \\ x_2 \\approx ${texNum(sol.roots[1])}`);
    return out;
  }

  // Interpretação do gráfico, em HTML.
  function intro(sol) {
    const { a, b, c, D } = sol;
    const conc = a > 0
      ? t(`Como <strong>a = ${fmt(a)} é positivo</strong>, a parábola abre para cima e o vértice é o ponto mais baixo (mínimo).`,
        `Since <strong>a = ${fmt(a)} is positive</strong>, the parabola opens upward and the vertex is its lowest point (minimum).`)
      : t(`Como <strong>a = ${fmt(a)} é negativo</strong>, a parábola abre para baixo e o vértice é o ponto mais alto (máximo).`,
        `Since <strong>a = ${fmt(a)} is negative</strong>, the parabola opens downward and the vertex is its highest point (maximum).`);
    const calc = calcLink(a, b, c);
    const where = D > 0
      ? t("Ela cruza o eixo x em dois pontos: as <strong>raízes</strong>, os valores de x que zeram a expressão.",
        "It crosses the x-axis at two points: the <strong>roots</strong>, the values of x that make the expression zero.")
      : D === 0
        ? t("O vértice encosta exatamente no eixo x: a raiz é uma só (dupla).", "The vertex touches the x-axis exactly: there is a single (double) root.")
        : t(`O vértice fica ${a > 0 ? "acima" : "abaixo"} do eixo x e a parábola abre para ${a > 0 ? "cima" : "baixo"}, então ela nunca o cruza: não há raiz real. As raízes existem só entre os números complexos: <a href="${calc}">veja na calculadora completa</a>.`,
          `The vertex lies ${a > 0 ? "above" : "below"} the x-axis and the parabola opens ${a > 0 ? "upward" : "downward"}, so it never crosses it: there is no real root. The roots exist only among the complex numbers: <a href="${calc}">see them in the full calculator</a>.`);
    const xv = fracTxt(...sol.xv), yv = fracTxt(...sol.yv);
    const sim = D > 0
      ? t(", no meio das duas raízes: a parábola é simétrica em torno da reta vertical que passa por ele.",
        ", halfway between the two roots: the parabola is symmetric about the vertical line through it.")
      : t(": a parábola é simétrica em torno da reta vertical que passa por ele.", ": the parabola is symmetric about the vertical line through it.");
    const vert = t(`O vértice fica em x = −b/(2a) = ${xv} e y = −Δ/(4a) = ${yv}${sim}`,
      `The vertex is at x = −b/(2a) = ${xv} and y = −Δ/(4a) = ${yv}${sim}`);
    return `<p>${conc} ${where}</p><p>${vert}</p>`;
  }

  function calcLink(a, b, c) {
    return `${t("/formulas/formula-quadratica.html", "/en/formulas/quadratic-formula.html")}?a=${a}&amp;b=${b}&amp;c=${c}`;
  }

  /* ---------------------------------------------------------------- painel */

  function initPanel(section) {
    const eq = section.querySelector(".eq-poly");
    const plot = section.querySelector(".plot-box");
    const tip = el("div", "chart-tip");
    const list = section.querySelector(".calc-steps");
    const text = section.querySelector(".intro-text");
    const delta = section.querySelector(".delta-badge");

    let last = null;
    window.addEventListener("resize", () => { if (last) drawPlot(plot, tip, last); });

    function render(state) {
      const sol = last = solve(state);
      const { a, b, c, D } = sol;
      math(eq, `${polyTex(a, b, c)} = 0`);
      drawPlot(plot, tip, sol);

      const kind = D > 0 ? ["is-ok", t("Δ > 0: duas raízes reais", "Δ > 0: two real roots")]
        : D === 0 ? ["is-warn", t("Δ = 0: uma raiz (dupla)", "Δ = 0: one (double) root")]
          : ["is-bad", t("Δ < 0: nenhuma raiz real", "Δ < 0: no real root")];
      delta.className = `badge delta-badge ${kind[0]}`;
      delta.textContent = kind[1];

      list.replaceChildren();
      steps(sol).forEach(([txt, src]) => {
        const li = el("li");
        li.appendChild(el("span", null, txt));
        if (src) { const m = el("span", "calc-math"); math(m, src); li.appendChild(m); }
        list.appendChild(li);
      });
      text.innerHTML = intro(sol);
    }
    return render;
  }

  /* ---------------------------------------------------------------- soma e produto */

  // O lado esquerdo sai das raízes, na forma exata; o direito, dos
  // coeficientes. Com Δ < 0 as raízes são complexas (P ± K√R·i)/Q e as
  // relações continuam valendo.
  const wrap = (tex, binomio = false) => (binomio || /^[-−]/.test(tex) ? `\\left(${tex}\\right)` : tex);
  const wrapS = (S, sg) => wrap(surdTex(S, sg), S.Q === 1 && S.P !== 0);

  function sideSoma(sol) {
    const { a } = sol;
    if (sol.fracs) {
      const [r1, r2] = sol.fracs.length === 1 ? [sol.fracs[0], sol.fracs[0]] : sol.fracs;
      const n = r1[0] + r2[0]; // mesmo denominador 2a
      return [`x_1 + x_2 = ${fracTex(...r1)} + ${wrap(fracTex(...r2))} = ${fracTex(n, 2 * a)}`, n / (2 * a)];
    }
    const S = sol.surd, n = 2 * S.P;
    const raw = S.Q === 1 ? texNum(n) : `\\dfrac{${texNum(n)}}{${texNum(S.Q)}}`, red = fracTex(n, S.Q);
    return [`x_1 + x_2 = ${wrapS(S, "-")} + ${wrapS(S, "+")} = ${raw}${red === raw ? "" : ` = ${red}`}`, n / S.Q];
  }

  function sideProduto(sol) {
    if (sol.fracs) {
      const [r1, r2] = sol.fracs.length === 1 ? [sol.fracs[0], sol.fracs[0]] : sol.fracs;
      const n = r1[0] * r2[0], d = r1[1] * r2[1];
      return [`x_1 \\cdot x_2 = ${wrap(fracTex(...r1))} \\cdot ${wrap(fracTex(...r2))} = ${fracTex(n, d)}`, n / d];
    }
    const S = sol.surd;
    const K2R = S.K * S.K * S.R, num = S.imag ? S.P * S.P + K2R : S.P * S.P - K2R, den = S.Q * S.Q;
    // Diferença de quadrados: (P − q)(P + q) = P² − q², com q = K√R; com
    // q·i no lugar de q, (P − qi)(P + qi) = P² + q², porque i² = −1.
    const op = S.imag ? "+" : "-";
    const q = radTex({ ...S, imag: false });
    const mid = `${paren(S.P)}^2 ${op} ${S.R === 1 ? texNum(S.K) : `\\left(${q}\\right)`}^2`;
    const nums = `${texNum(S.P * S.P)} ${op} ${texNum(K2R)}`;
    const raw = S.Q === 1 ? texNum(num) : `\\dfrac{${texNum(num)}}{${texNum(den)}}`, red = fracTex(num, den);
    const body = S.Q === 1
      ? `${mid} = ${nums} = ${raw}`
      : `\\dfrac{${mid}}{${texNum(S.Q)}^2} = \\dfrac{${nums}}{${texNum(den)}} = ${raw}${red === raw ? "" : ` = ${red}`}`;
    return [`x_1 \\cdot x_2 = ${wrapS(S, "-")} \\cdot ${wrapS(S, "+")} = ${body}`, num / den];
  }

  const RULES = {
    soma(state) {
      const sol = solve(state), { a, b } = sol;
      const L = sideSoma(sol);
      return {
        lhs: [L[0], L[1]],
        rhs: [`-\\dfrac{b}{a} = ${chain(`-\\dfrac{${texNum(b)}}{${texNum(a)}}`, fracTex(-b, a))} ${decTex(-b, a)}`, -b / a],
        note: sol.D < 0
          ? t("Com Δ < 0 as raízes são números complexos (com i, em que i² = −1). Na soma, as partes com i se cancelam, e a relação continua valendo.",
            "With Δ < 0 the roots are complex numbers (with i, where i² = −1). In the sum the parts with i cancel out, and the relation still holds.")
          : sol.surd
            ? t("Na soma, os radicais se cancelam: um entra com − e o outro com +.", "In the sum the radicals cancel out: one comes in with − and the other with +.")
            : sol.D === 0 ? t("Com Δ = 0, x₁ = x₂: a raiz dupla conta duas vezes.", "With Δ = 0, x₁ = x₂: the double root counts twice.") : "",
      };
    },
    produto(state) {
      const sol = solve(state), { a, c } = sol;
      const L = sideProduto(sol);
      return {
        lhs: [L[0], L[1]],
        rhs: [`\\dfrac{c}{a} = ${chain(`\\dfrac{${texNum(c)}}{${texNum(a)}}`, fracTex(c, a))} ${decTex(c, a)}`, c / a],
        note: sol.D < 0
          ? t("Com raízes complexas p − qi e p + qi, o produto é (p − qi)(p + qi) = p² − (qi)² = p² + q², porque i² = −1.",
            "With complex roots p − qi and p + qi, the product is (p − qi)(p + qi) = p² − (qi)² = p² + q², because i² = −1.")
          : sol.surd
            ? t("O produto é uma diferença de quadrados: (p − q)(p + q) = p² − q², e o quadrado tira o radical.",
              "The product is a difference of squares: (p − q)(p + q) = p² − q², and squaring removes the radical.")
            : sol.D === 0 ? t("Com Δ = 0, x₁ = x₂: o produto é o quadrado da raiz dupla.", "With Δ = 0, x₁ = x₂: the product is the square of the double root.") : "",
      };
    },
  };

  // Só nos testes (Node): expõe as funções puras.
  if (window.__TESTE__) window.__TESTE__.eq2 = { solve, steps, intro, RULES, simplifyRoot, polyTex, fracTex, surdTex, rootLab, fracTxt };

  Licao.renderTex();
  const panel = document.querySelector(".quad-panel");
  Licao.regras(VARS, RULES, panel ? [{ box: panel.querySelector(".panel-controls"), vars: ["a", "b", "c"], render: initPanel(panel) }] : []);
})();
