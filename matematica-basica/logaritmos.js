/* Logaritmos: a escada das potências lida ao contrário, a régua em escala
 * logarítmica, as regras (licao.js) e a calculadora de tempo para dobrar.
 * Serve às duas línguas: a página em inglês tem <html lang="en">.
 */
(() => {
  const { t, fmt, texNum, tone, isInt, math, el, svg, saveParams } = Licao;

  const log = (x, b) => Math.log(x) / Math.log(b);
  // "2", "10" ou "e" no índice do log.
  const baseTex = b => (b === Math.E ? "e" : texNum(b));
  const logTex = (b, x) => (b === Math.E ? `\\ln ${x}` : `\\log_{${baseTex(b)}} ${x}`);
  // Um valor é "exato" quando as 4 casas mostradas por texNum o escrevem
  // inteiro: 3, 0,5 ou 0,125. A folga cobre só o ruído do ponto flutuante:
  // com 1e-9, 0,91679999978 (que não é exato) passava por "= 0,9168".
  const exato = v => Math.abs(v - Math.round(v * 1e4) / 1e4) < 1e-11 * Math.max(1, Math.abs(v));
  // "=" só quando todos os números da cadeia até aqui são exatos; depois de
  // um decimal arredondado, a cadeia segue com "≈".
  const rel = (...vs) => (vs.every(exato) ? "=" : "\\approx");

  /* ---------------------------------------------------------------- a pergunta */

  const X_VALUES = [0.125, 0.25, 0.5, 1, 2, 3, 4, 5, 8, 10, 16, 20, 27, 32, 50, 64, 81, 100, 128, 500, 1000];

  function initQuestion(section) {
    const inX = section.querySelector("input[name=x]");
    const outX = section.querySelector(".out-x");
    const head = section.querySelector(".q-head");
    const ladder = section.querySelector(".ladder-steps");
    const text = section.querySelector(".intro-text");
    const tabs = Array.from(section.querySelectorAll("[data-base]"));
    let b = 2;

    function draw() {
      const x = X_VALUES[Number(inX.value)];
      outX.textContent = fmt(x);
      const y = log(x, b);
      math(head, `${baseTex(b)}^{\\,${tone("?", 1)}} = ${texNum(x)} \\quad\\Longrightarrow\\quad ${logTex(b, texNum(x))} ${rel(y)} ${tone(texNum(y), 1)}`);

      // Os degraus bᵏ em volta de x; o de x (ou os dois vizinhos) em destaque.
      const lo = Math.floor(y + 1e-9), exact = Math.abs(y - Math.round(y)) < 1e-9;
      ladder.replaceChildren();
      for (let k = lo - 3; k <= lo + 3; k++) {
        if (k > lo - 3) ladder.appendChild(el("li", "ladder-op", `× ${b === Math.E ? "e" : b}`));
        const on = exact ? k === Math.round(y) : k === lo || k === lo + 1;
        const li = el("li", on ? "ladder-step is-on" : "ladder-step");
        const top = el("span", "ladder-pow");
        math(top, `${baseTex(b)}^{${k}}`);
        const bottom = el("span", "ladder-val");
        const v = b ** k;
        // Inteiro, 1 sobre inteiro (2⁻³ = 1/8) ou, na base e, o decimal com "≈".
        math(bottom, isInt(v) ? texNum(v)
          : k < 0 && Number.isInteger(b) ? `\\tfrac{1}{${texNum(b ** -k)}}`
          : `${rel(v)} ${texNum(v, 3)}`);
        li.append(top, bottom);
        ladder.appendChild(li);
      }
      const on = ladder.querySelector(".is-on");
      if (on) ladder.scrollLeft = on.offsetLeft - (ladder.clientWidth - on.offsetWidth) / 2;

      const bs = b === Math.E ? "e" : fmt(b);
      // b^k escrito com "=" quando é exato e com "≈" na base e.
      const pot = k => { const v = b ** k; return `${fmt(v, 4)} ${exato(v) ? "=" : "≈"} ${bs}<sup>${fmt(k)}</sup>`; };
      const n = Math.round(y);
      if (exact) {
        const por = n === 0
          ? t("todo número (diferente de 0) elevado a 0 dá 1, então o logaritmo de 1 é 0 em qualquer base",
              "any nonzero number to the power 0 is 1, so the logarithm of 1 is 0 in every base")
          : n > 0
            ? t(`é preciso multiplicar por ${bs} ${n} ${n === 1 ? "vez" : "vezes"}, partindo do 1`,
                `you multiply by ${bs} ${n} ${n === 1 ? "time" : "times"}, starting from 1`)
            : t(`partindo do 1, é preciso <strong>dividir</strong> por ${bs} ${-n} ${n === -1 ? "vez" : "vezes"}, e por isso o logaritmo é negativo`,
                `starting from 1, you <strong>divide</strong> by ${bs} ${-n} ${n === -1 ? "time" : "times"}, which is why the logarithm is negative`);
        text.innerHTML = t(`<p>${fmt(x)} é exatamente ${bs}<sup>${fmt(n)}</sup>: ${por}.</p>`,
          `<p>${fmt(x)} is exactly ${bs}<sup>${fmt(n)}</sup>: ${por}.</p>`);
      } else {
        text.innerHTML = t(
          `<p>${fmt(x)} não é uma potência inteira de ${bs}: fica entre ${pot(lo)} e ${pot(lo + 1)}. Então o logaritmo fica entre <strong>${fmt(lo)} e ${fmt(lo + 1)}</strong>: é cerca de ${fmt(y)}.</p>`,
          `<p>${fmt(x)} is not a whole-number power of ${bs}: it lies between ${pot(lo)} and ${pot(lo + 1)}. So the logarithm lies between <strong>${fmt(lo)} and ${fmt(lo + 1)}</strong>: it is about ${fmt(y)}.</p>`);
      }
      text.innerHTML += t(
        `<p>O logaritmo responde: <strong>a que expoente é preciso elevar ${bs} para chegar em ${fmt(x)}?</strong> É a pergunta inversa da potência.</p>`,
        `<p>The logarithm answers: <strong>to what exponent must ${bs} be raised to reach ${fmt(x)}?</strong> It is the reverse question of the power.</p>`);
      saveParams({ base: b === Math.E ? "e" : b, valor: x }); // "x" é dos cards de regra
    }

    const q = new URLSearchParams(location.search);
    if (q.has("valor")) { const i = X_VALUES.indexOf(Number(q.get("valor"))); if (i >= 0) inX.value = i; }
    const pick = tab => {
      b = tab.dataset.base === "e" ? Math.E : Number(tab.dataset.base);
      tabs.forEach(u => u.setAttribute("aria-pressed", String(u === tab)));
    };
    if (q.has("base")) { const tab = tabs.find(u => u.dataset.base === q.get("base")); if (tab) pick(tab); }
    tabs.forEach(tab => tab.addEventListener("click", () => { pick(tab); draw(); }));
    inX.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- régua */

  // O mesmo x nas duas réguas, de 1 a 1000: na linear, 1, 10 e 100 se
  // espremem na ponta; na logarítmica, cada ×10 é o mesmo passo.
  function initRuler(section) {
    const input = section.querySelector("input[name=regua]");
    const out = section.querySelector(".out-regua");
    const fig = section.querySelector(".ruler-figure");
    const text = section.querySelector(".ruler-text");
    const W = 600, L = 24, R = 24;
    const lin = x => L + (x - 1) / 999 * (W - L - R);
    const lg = x => L + Math.log10(x) / 3 * (W - L - R);

    function axis(g, y, title, pos, ticks, minor) {
      const tt = svg("text", { x: L, y: y - 26, class: "ruler-title" }, g);
      tt.textContent = title;
      svg("line", { x1: L, x2: W - R, y1: y, y2: y, class: "ruler-axis" }, g);
      minor.forEach(v => svg("line", { x1: pos(v), x2: pos(v), y1: y - 4, y2: y + 4, class: "ruler-minor" }, g));
      ticks.forEach(v => {
        svg("line", { x1: pos(v), x2: pos(v), y1: y - 8, y2: y + 8, class: "ruler-tick" }, g);
        const n = svg("text", { x: pos(v), y: y + 24, class: "ruler-num", "text-anchor": "middle" }, g);
        n.textContent = fmt(v);
      });
    }

    function draw() {
      const x = Math.round(10 ** Number(input.value) * 100) / 100;
      out.textContent = fmt(x, 2);
      const g = svg("svg", { viewBox: `0 0 ${W} 210`, class: "ruler", role: "img",
        "aria-label": t(`O valor ${fmt(x, 2)} numa régua linear e numa régua logarítmica, de 1 a 1000`,
          `The value ${fmt(x, 2)} on a linear ruler and on a logarithmic ruler, from 1 to 1,000`) });
      const minorLog = [];
      for (const d of [1, 10, 100]) for (let k = 2; k <= 9; k++) minorLog.push(k * d);
      axis(g, 60, t("Escala linear", "Linear scale"), lin, [1, 200, 400, 600, 800, 1000], [100, 300, 500, 700, 900]);
      axis(g, 160, t("Escala logarítmica", "Logarithmic scale"), lg, [1, 10, 100, 1000], minorLog);
      [[lin, 60], [lg, 160]].forEach(([pos, y]) => {
        svg("circle", { cx: pos(x), cy: y, r: 7, class: "ruler-dot" }, g);
      });
      fig.replaceChildren(g);
      const lx = Math.log10(x);
      const where = x < 10 ? t("na primeira década (de 1 a 10)", "in the first decade (1 to 10)")
        : x < 100 ? t("na segunda década (de 10 a 100)", "in the second decade (10 to 100)")
        : t("na terceira década (de 100 a 1000)", "in the third decade (100 to 1,000)");
      const cerca = exato(lx) ? "" : t("cerca de ", "about ");
      text.innerHTML = t(
        `Na régua linear, tudo de 1 a 100 cabe em menos de um décimo do comprimento. Na logarítmica, a posição é o log₁₀: ${fmt(x, 2)} fica em ${cerca}${fmt(lx, 3)}, ${where}. <strong>Multiplicar por 10 é sempre o mesmo passo.</strong>`,
        `On the linear ruler, everything from 1 to 100 fits in less than a tenth of the length. On the logarithmic one, the position is log₁₀: ${fmt(x, 2)} sits at ${cerca}${fmt(lx, 3)}, ${where}. <strong>Multiplying by 10 is always the same step.</strong>`);
    }
    input.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- tempo para dobrar */

  function initDouble(section) {
    const inR = section.querySelector("input[name=taxa]");
    const inM = section.querySelector("input[name=meta]");
    const result = section.querySelector(".calc-result");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    // Aceita vírgula ou ponto decimal e um % no fim; vazio vira NaN.
    const parse = s => { const u = s.trim().replace(/%$/, "").replace(",", "."); return u === "" ? NaN : Number(u); };
    const q = new URLSearchParams(location.search);
    if (q.has("taxa")) inR.value = q.get("taxa");
    if (q.has("meta")) inM.value = q.get("meta");

    function update() {
      const r = parse(inR.value), M = parse(inM.value);
      steps.replaceChildren();
      const bad = !(r > 0 && r <= 1000) || !(M > 1 && M <= 1e6);
      section.classList.toggle("has-error", bad);
      if (bad) {
        result.textContent = "";
        note.textContent = t("Use uma taxa positiva (em %, até 1000) e um fator maior que 1 (até 1.000.000).",
          "Use a positive rate (in %, up to 1,000) and a factor greater than 1 (up to 1,000,000).");
        return;
      }
      saveParams({ taxa: inR.value.trim(), meta: inM.value.trim() });
      // g = 1 + r/100 tem só as casas que a taxa digitada tem; 12 casas
      // tiram o ruído do ponto flutuante (1,0007 e não 1,0007000000000001).
      const g = 1 + r / 100, tt = Math.log(M) / Math.log(g);
      const lnM = Math.log(M), lnG = Math.log(g);
      const G = texNum(g, 12), MT = texNum(M, 12);
      // t só é "exato" se o valor mostrado (4 casas) reproduz a meta: g^t4 = M.
      // Só a folga de exato() não basta para t grande (13.815.517,4669…).
      const t4 = Math.round(tt * 1e4) / 1e4;
      const tExato = exato(tt) && Math.abs(g ** t4 - M) <= 1e-12 * M;
      const relT = tExato ? "=" : "\\approx";
      const per = tExato && t4 === 1 ? t("período", "period") : t("períodos", "periods");
      const add = (txt, src) => {
        const li = el("li");
        li.appendChild(el("span", null, txt));
        if (src) { const m = el("span", "calc-math"); math(m, src); li.appendChild(m); }
        steps.appendChild(li);
      };
      add(t(`Cada período multiplica o valor por 1 + ${fmt(r, 12)}% = ${fmt(g, 12)}. Depois de t períodos, o fator é ${fmt(g, 12)}ᵗ. Queremos que ele chegue a ${fmt(M, 12)}:`,
            `Each period multiplies the value by 1 + ${fmt(r, 12)}% = ${fmt(g, 12)}. After t periods, the factor is ${fmt(g, 12)}ᵗ. We want it to reach ${fmt(M, 12)}:`),
        `${G}^{\\,t} = ${MT}`);
      add(t("O t está no expoente. Tire o logaritmo natural (ln) dos dois lados; a regra da potência traz o expoente para baixo:",
            "The t is in the exponent. Take the natural logarithm (ln) of both sides; the power rule brings the exponent down:"),
        `\\ln\\!\\left(${G}^{\\,t}\\right) = \\ln ${MT} \\quad\\Longrightarrow\\quad t \\cdot \\ln ${G} = \\ln ${MT}`);
      add(t("Isole o t, dividindo os dois lados por ln " + fmt(g, 12) + ":", "Isolate t by dividing both sides by ln " + fmt(g, 12) + ":"),
        `t = \\dfrac{\\ln ${MT}}{\\ln ${G}} ${rel(lnM, lnG)} \\dfrac{${texNum(lnM, 6)}}{${texNum(lnG, 6)}} \\approx ${texNum(tt)}`);
      add(tExato ? t("Confira, elevando:", "Check by raising:")
        : t("Confira, elevando (com o t arredondado, o resultado também sai aproximado):",
            "Check by raising (with t rounded, the result is approximate too):"),
        `${G}^{${texNum(t4)}} ${tExato ? "=" : "\\approx"} ${texNum(g ** t4)}`);
      math(result, `t ${relT} ${tone(`${texNum(tt, tExato ? 4 : 2)}\\ \\text{${per}}`, 1)}`);

      const full = Math.ceil(tt - 1e-9);
      let msg = t(`Com juros compostos que entram ao fim de cada período, o valor só chega a ${fmt(M, 12)} vezes o inicial no fim do período ${fmt(full)}.`,
        `With compound growth added at the end of each period, the value only reaches ${fmt(M, 12)} times the start at the end of period ${fmt(full)}.`);
      if (M === 2) {
        const r72 = 72 / r, erro = Math.abs(r72 / tt - 1);
        msg += erro <= 0.05
          ? t(` A “regra do 72” dá um atalho de cabeça: 72 ÷ ${fmt(r)} ≈ ${fmt(r72, 2)}, perto do valor exato. Funciona porque t = ln 2 / ln(1 + r), ln 2 ≈ 0,693 e, para taxas pequenas, ln(1 + r) ≈ r.`,
              ` The “rule of 72” gives a mental shortcut: 72 ÷ ${fmt(r)} ≈ ${fmt(r72, 2)}, close to the exact value. It works because t = ln 2 / ln(1 + r), ln 2 ≈ 0.693 and, for small rates, ln(1 + r) ≈ r.`)
          : t(` A “regra do 72” (72 ÷ ${fmt(r)} ≈ ${fmt(r72, 2)}) erra aqui por ${fmt(erro * 100, 0)}%: ela vem da aproximação ln(1 + r) ≈ r, que só é boa para taxas pequenas.`,
              ` The “rule of 72” (72 ÷ ${fmt(r)} ≈ ${fmt(r72, 2)}) is off by ${fmt(erro * 100, 0)}% here: it comes from the approximation ln(1 + r) ≈ r, which is only good for small rates.`);
      }
      note.textContent = msg;
    }
    section.addEventListener("input", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      [inR.value, inM.value] = btn.dataset.exemplo.split(";");
      update();
    }));
    update();
  }

  /* ---------------------------------------------------------------- regras */

  // Os controles só têm valores em que as regras valem: base b ≥ 2 (positiva
  // e diferente de 1), x ≥ 1 e y ≥ 2 positivos. y começa em 2 porque log 1 = 0
  // zeraria o denominador em log x / log y.
  const VARS = {
    b: { min: 2, max: 10, value: 2 },
    x: { min: 1, max: 100, value: 8 },
    y: { min: 2, max: 100, value: 4 },
    k: { min: -3, max: 5, value: 3 },
  };

  const L = (b, x) => `\\log_{${b}} ${x}`;
  const n = v => texNum(v);
  const RULES = {
    produto({ b, x, y }) {
      const l = log(x * y, b), a = log(x, b), c = log(y, b);
      return {
        lhs: [`${L(b, `(${x} \\cdot ${y})`)} = ${L(b, n(x * y))} ${rel(l)} ${n(l)}`, l],
        rhs: [`${L(b, x)} + ${L(b, y)} ${rel(a, c)} ${n(a)} + ${n(c)} ${rel(a, c, a + c)} ${n(a + c)}`, a + c],
        note: t("Multiplicar os números soma os expoentes (bᵐ · bⁿ = bᵐ⁺ⁿ), e o logaritmo é o expoente.",
          "Multiplying the numbers adds the exponents (bᵐ · bⁿ = bᵐ⁺ⁿ), and the logarithm is the exponent."),
      };
    },
    quociente({ b, x, y }) {
      const l = log(x / y, b), a = log(x, b), c = log(y, b);
      return {
        lhs: [`${L(b, `\\dfrac{${x}}{${y}}`)} ${rel(l)} ${n(l)}`, l],
        rhs: [`${L(b, x)} - ${L(b, y)} ${rel(a, c)} ${n(a)} - ${n(c)} ${rel(a, c, a - c)} ${n(a - c)}`, a - c],
        note: x < y ? t("Com x < y a fração é menor que 1 e, como a base é maior que 1, o logaritmo dela é negativo.",
          "With x < y the fraction is less than 1 and, since the base is greater than 1, its logarithm is negative.") : "",
      };
    },
    potencia({ b, x, k }) {
      const l = log(x ** k, b), a = log(x, b);
      return {
        lhs: [`${L(b, `${x}^{${k}}`)} ${rel(l)} ${n(l)}`, l],
        rhs: [`${k} \\cdot ${L(b, x)} ${rel(a)} ${k} \\cdot ${n(a)} ${rel(a, k * a)} ${n(k * a)}`, k * a],
        note: t("É a regra que resolve equações com a incógnita no expoente: o logaritmo traz o expoente para baixo.",
          "This is the rule that solves equations with the unknown in the exponent: the logarithm brings the exponent down."),
      };
    },
    mudanca({ b, x }) {
      const l = log(x, b), lx = Math.log(x), lb = Math.log(b);
      return {
        lhs: [`${L(b, x)} ${rel(l)} ${n(l)}`, l],
        rhs: [`\\dfrac{\\ln ${x}}{\\ln ${b}} ${rel(lx, lb)} ${n(lx)} \\div ${n(lb)} ${rel(lx, lb, lx / lb)} ${n(lx / lb)}`, lx / lb],
        note: t("Calculadoras costumam ter só ln e log₁₀. Com a mudança de base, qualquer logaritmo sai de um deles, e dá o mesmo resultado com log₁₀ no lugar de ln.",
          "Calculators usually have only ln and log₁₀. With the change of base, any logarithm comes from one of them, and log₁₀ in place of ln gives the same result."),
      };
    },
    inverso({ b, x }) {
      // A conta passa pelo expoente arredondado que aparece na tela.
      const l = log(x, b), lr = Math.round(l * 1e4) / 1e4;
      return {
        lhs: [`${b}^{\\log_{${b}} ${x}} ${rel(l)} ${b}^{${n(l)}} ${rel(l, b ** lr)} ${n(b ** lr)}`, b ** l],
        rhs: [`${x}`, x],
        note: t("Potência e logaritmo na mesma base se desfazem, como raiz e quadrado.",
          "Power and logarithm in the same base undo each other, like square root and square.")
          + (exato(l) ? "" : t(" Aqui o expoente aparece arredondado, e por isso a conta na tela chega perto de x, mas não exatamente nele.",
            " Here the exponent is shown rounded, which is why the on-screen calculation gets close to x, but not exactly to it.")),
      };
    },
    somaErrada({ b, x, y }) {
      const l = log(x + y, b), a = log(x, b), c = log(y, b);
      return {
        lhs: [`${L(b, `(${x} + ${y})`)} = ${L(b, x + y)} ${rel(l)} ${n(l)}`, l],
        rhs: [`${L(b, x)} + ${L(b, y)} ${rel(a + c)} ${n(a + c)}`, a + c],
        note: t("A soma dos logaritmos é o logaritmo do produto, não da soma: log(x + y) não se simplifica.",
          "The sum of the logarithms is the logarithm of the product, not of the sum: log(x + y) does not simplify.")
          + (x + y === x * y ? t(" Aqui deu igual porque x + y = x · y; com os números inteiros destes controles, isso só acontece com x = y = 2.",
            " Here it came out equal because x + y = x · y; with the whole numbers of these controls, that only happens with x = y = 2.") : ""),
      };
    },
    divisaoErrada({ b, x, y }) {
      const l = log(x, b) / log(y, b), r = log(x / y, b);
      return {
        lhs: [`\\dfrac{${L(b, x)}}{${L(b, y)}} ${rel(l)} ${n(l)}`, l],
        rhs: [`${L(b, `\\dfrac{${x}}{${y}}`)} ${rel(r)} ${n(r)}`, r],
        note: t("Dividir logaritmos não é o logaritmo da divisão. log x / log y é, na verdade, a mudança de base: logᵧ x.",
          "Dividing logarithms is not the logarithm of the division. log x / log y is in fact the change of base: logᵧ x.")
          + (Math.abs(l - r) < 1e-9 ? t(" Aqui coincidiu por acaso: mude os valores.", " Here they happen to coincide: change the values.") : ""),
      };
    },
  };

  Licao.renderTex();
  const by = s => document.querySelector(s);
  if (by(".log-question")) initQuestion(by(".log-question"));
  if (by(".log-ruler")) initRuler(by(".log-ruler"));
  if (by(".calc[data-calc=dobrar]")) initDouble(by(".calc[data-calc=dobrar]"));
  Licao.regras(VARS, RULES);
})();
