/* Frações: as barras do início, simplificar, somar com o MMC, as regras com
 * os números do leitor e a conversão entre fração, decimal e porcentagem.
 * Os cards de regra e os utilitários vêm de licao.js. Toda conta é feita
 * com inteiros: 1/3 fica 1/3, não 0,3333. Serve às duas línguas: a página
 * em inglês tem <html lang="en"> e usa ponto decimal.
 */
(() => {
  const { EN, t, fmt, texNum, tone, math, el, svg, saveParams } = Licao;
  const DS = EN ? "." : ",";             // separador decimal da língua
  const DST = EN ? "{.}" : "{,}";        // o mesmo, no KaTeX
  const BASE = "/matematica-basica/";    // MDC e MMC só existem em português

  const VARS = {
    a: { min: 1, max: 12, value: 1 },
    b: { min: 1, max: 12, value: 2 },
    c: { min: 1, max: 12, value: 1 },
    d: { min: 1, max: 12, value: 3 },
    k: { min: 1, max: 10, value: 2 },
  };

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  // n/d com o sinal no numerador.
  const F = (n, d) => (d < 0 ? [-n, -d] : [n, d]);
  const reduce = ([n, d]) => { const g = gcd(n, d); return [n / g, d / g]; };
  // n/d escrito com até 4 casas decimais é o valor inteiro? Conta com
  // inteiros (n · 10⁴ divisível por d), sem ponto flutuante.
  // BigInt porque a soma pode ter numeradores de até 10¹⁴, e × 10⁴ passa
  // do limite dos inteiros exatos em ponto flutuante (2⁵³).
  const exata4 = ([n, d]) => (BigInt(n) * 10000n) % BigInt(d) === 0n;

  // \dfrac{3}{4}, −\dfrac{3}{4} ou 2 (denominador 1).
  const fracTex = ([n, d], tn) => {
    const s = d === 1 ? texNum(n) : `${n < 0 ? "-" : ""}\\dfrac{${texNum(Math.abs(n))}}{${texNum(d)}}`;
    return tn ? tone(s, tn) : s;
  };
  // 6/8 = 3/4: a forma dada e, se der, a simplificada.
  const fracChain = f => {
    const r = reduce(f);
    return r[1] === f[1] ? fracTex(f) : `${fracTex(f)} = ${fracTex(r)}`;
  };
  // "= 0,5" ou "≈ 0,3333", conforme o decimal da fração termine em 4 casas.
  const dv = f => `${exata4(f) ? "=" : "\\approx"} ${texNum(f[0] / f[1])}`;
  const fracText = ([n, d]) => (d === 1 ? fmt(n) : `${fmt(n)}/${fmt(d)}`);

  /* ---------------------------------------------------------------- barras */

  // Barras de `d` pedaços; `segs` = [[quantidade, classe], …] pintados em
  // sequência. Passando de d, continua na barra seguinte (fração imprópria).
  function bars(d, segs, rowsMin = 1) {
    const total = segs.reduce((s, [c]) => s + c, 0);
    const rows = Math.max(rowsMin, Math.ceil(total / d));
    const W = 300, H = 26, GAP = 6;
    const g = svg("svg", { viewBox: `0 0 ${W} ${rows * (H + GAP) - GAP}`, class: "bar-svg", "aria-hidden": "true" });
    const w = W / d;
    const classOf = i => {
      let acc = 0;
      for (const [c, cls] of segs) { acc += c; if (i < acc) return cls; }
      return "";
    };
    for (let r = 0; r < rows; r++) {
      const y = r * (H + GAP);
      for (let i = 0; i < d; i++) {
        const cls = classOf(r * d + i);
        svg("rect", { x: i * w, y, width: w, height: H, class: `bar-cell ${cls}` }, g);
      }
      svg("rect", { x: 0, y, width: W, height: H, class: "bar-edge" }, g);
    }
    return g;
  }

  function barRow(label, svgEl) {
    const row = el("div", "bar-row");
    const lab = el("span", "bar-label");
    math(lab, label);
    row.append(lab, svgEl);
    return row;
  }

  /* ---------------------------------------------------------------- início */

  function initIntro(section) {
    const inN = section.querySelector("input[name=num]");
    const inD = section.querySelector("input[name=den]");
    const outN = section.querySelector(".out-num");
    const outD = section.querySelector(".out-den");
    const figure = section.querySelector(".intro-figure");
    const equiv = section.querySelector(".equiv-figure");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    if (q.has("num")) inN.value = q.get("num");
    if (q.has("den")) inD.value = q.get("den");

    function draw() {
      const n = Number(inN.value), d = Number(inD.value);
      outN.textContent = n;
      outD.textContent = d;
      figure.replaceChildren(barRow(fracTex([n, d], 1), bars(d, [[n, "fill-1"]])));

      // A mesma quantidade cortada mais fino: 1/2 = 2/4 = 3/6.
      equiv.replaceChildren();
      for (let k = 1; k <= 3; k++) {
        if (d * k > 36) break;
        equiv.appendChild(barRow(`${fracTex([n * k, d * k])}`, bars(d * k, [[n * k, "fill-1"]], Math.max(1, Math.ceil(n / d)))));
      }

      const v = n / d, ex = exata4([n, d]);
      const parts = [];
      parts.push(t(
        `<p>A barra inteira foi cortada em <strong>${d} ${d === 1 ? "pedaço" : "pedaços iguais"}</strong> (o denominador), e você pegou <strong>${n}</strong> (o numerador).</p>`,
        `<p>The whole bar was cut into <strong>${d} ${d === 1 ? "piece" : "equal pieces"}</strong> (the denominator), and you took <strong>${n}</strong> (the numerator).</p>`));
      if (n === 0) parts.push(t("<p>Nenhum pedaço: a fração vale 0.</p>", "<p>No pieces: the fraction is 0.</p>"));
      else if (n === d) parts.push(t("<p>Todos os pedaços: a fração vale exatamente 1 inteiro.</p>", "<p>All the pieces: the fraction is exactly 1 whole.</p>"));
      else if (n > d) {
        const i = Math.floor(n / d), r = n % d;
        parts.push(t(
          `<p>Mais pedaços do que cabem numa barra: é uma <strong>fração imprópria</strong>, maior que 1. São ${i} ${i === 1 ? "inteiro" : "inteiros"}${r ? ` e mais ${r}/${d}` : ""}.</p>`,
          `<p>More pieces than fit in one bar: it is an <strong>improper fraction</strong>, greater than 1. That is ${i} ${i === 1 ? "whole" : "wholes"}${r ? ` and ${r}/${d} more` : ""}.</p>`));
      }
      const [rn, rd] = reduce([n, d]);
      if (n && rd !== d) parts.push(t(
        `<p>Repare nas barras de baixo: ${n}/${d} pinta o mesmo tanto que ${rn}/${rd}. São <strong>frações equivalentes</strong>: o mesmo número escrito com pedaços de tamanhos diferentes.</p>`,
        `<p>Look at the bars below: ${n}/${d} fills the same amount as ${rn}/${rd}. They are <strong>equivalent fractions</strong>: the same number written with pieces of different sizes.</p>`));
      const rel = ex ? "=" : "≈";
      parts.push(t(
        `<p>Em decimal, ${n}/${d} = ${n} ÷ ${d} ${rel} <strong>${fmt(v)}</strong>, ou ${rel === "=" ? "" : "cerca de "}${fmt(v * 100, 2)}%.</p>`,
        `<p>As a decimal, ${n}/${d} = ${n} ÷ ${d} ${rel} <strong>${fmt(v)}</strong>, or ${rel === "=" ? "" : "about "}${fmt(v * 100, 2)}%.</p>`));
      text.innerHTML = parts.join("");
      saveParams({ num: n, den: d });
    }

    section.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- calculadoras */

  const readInt = s => (/^\s*-?\d{1,7}\s*$/.test(s) ? Number(s.trim()) : NaN);

  // Passos: [texto, LaTeX ou null] numa <ol>.
  function fill(section, out) {
    const result = section.querySelector(".calc-result");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const figure = section.querySelector(".calc-figure");
    steps.replaceChildren();
    if (figure) figure.replaceChildren();
    section.classList.toggle("has-error", !!out.error);
    if (out.error) {
      result.textContent = "";
      note.textContent = out.error;
      return;
    }
    math(result, out.result);
    out.steps.forEach(([txt, src]) => {
      const li = el("li");
      li.appendChild(el("span", null, txt));
      if (src) { const m = el("span", "calc-math"); math(m, src); li.appendChild(m); }
      steps.appendChild(li);
    });
    if (figure && out.figure) out.figure.forEach(r => figure.appendChild(r));
    note.innerHTML = out.note || "";
  }

  function bindCalc(section, fields, compute) {
    const inputs = fields.map(f => section.querySelector(`[name=${f}]`));
    const q = new URLSearchParams(location.search);
    inputs.forEach(i => { if (q.has(i.name)) i.value = q.get(i.name); });
    const update = () => {
      fill(section, compute(Object.fromEntries(inputs.map(i => [i.name, i.value]))));
      saveParams(Object.fromEntries(inputs.map(i => [i.name, i.value.trim()])));
    };
    section.addEventListener("input", update);
    section.addEventListener("change", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      btn.dataset.exemplo.split(";").forEach((v, i) => { inputs[i].value = v; });
      update();
    }));
    update();
  }

  const mdcLink = (n, d) => t(`<a href="${BASE}mdc.html?n=${n},${d}">Veja o MDC passo a passo →</a>`,
    `<a href="${BASE}mdc.html?n=${n},${d}">See the GCD step by step (in Portuguese) →</a>`);

  function simplificar({ sn, sd }) {
    const n = readInt(sn), d = readInt(sd);
    if (Number.isNaN(n) || Number.isNaN(d)) return { error: t("Digite numerador e denominador inteiros (até 7 algarismos).", "Enter a whole-number numerator and denominator (up to 7 digits).") };
    if (d === 0) return { error: t("O denominador não pode ser zero: não dá para dividir o inteiro em 0 pedaços.", "The denominator cannot be zero: a whole cannot be cut into 0 pieces.") };
    const f = F(n, d), g = gcd(n, d), r = reduce(f);
    if (n === 0) return { result: `${fracTex(f)} = ${tone("0", 1)}`, steps: [[t("Zero pedaços de qualquer tamanho é zero.", "Zero pieces of any size is zero."), null]] };
    const steps = [
      [t("Ache o MDC (máximo divisor comum) do numerador e do denominador, o maior número que divide os dois:",
        "Find the GCD (greatest common divisor) of the numerator and the denominator, the largest number that divides both:"),
        `\\text{${t("MDC", "GCD")}}(${texNum(Math.abs(n))},\\ ${texNum(Math.abs(d))}) = ${tone(texNum(g), 3)}`],
    ];
    if (g === 1) {
      steps.push([t("Como o MDC é 1, não há nada para cortar: a fração já é irredutível.", "Since the GCD is 1, there is nothing to cancel: the fraction is already in lowest terms."), null]);
    } else {
      steps.push([t("Divida os dois pelo MDC:", "Divide both by the GCD:"),
        `\\dfrac{${texNum(f[0])} \\div ${tone(texNum(g), 3)}}{${texNum(f[1])} \\div ${tone(texNum(g), 3)}} = ${fracTex(r, 1)}`]);
    }
    const figure = Math.abs(n) <= 4 * Math.abs(d) && Math.abs(d) <= 40 && n > 0 && f[1] > 0 ? [
      barRow(fracTex(f), bars(f[1], [[f[0], "fill-2"]])),
      barRow(fracTex(r), bars(r[1], [[r[0], "fill-1"]], Math.ceil(f[0] / f[1]))),
    ] : null;
    const val = `${exata4(r) ? "" : t("cerca de ", "about ")}${fmt(r[0] / r[1])}`;
    return {
      result: g === 1 ? `${fracTex(f, 1)}\\ \\text{${t("(já irredutível)", "(already in lowest terms)")}}` : `${fracTex(f)} = ${fracTex(r, 1)}`,
      steps,
      figure,
      note: `${g === 1 ? "" : t(`As duas frações valem o mesmo: ${val}. `, `Both fractions are worth the same: ${val}. `)}${mdcLink(Math.abs(n), Math.abs(d))}`,
    };
  }

  // Campos fa…fd: a, b, c, d já são as variáveis das regras na URL.
  function somar({ fa, fb, op, fc, fd }) {
    let [a, b, c, d] = [fa, fb, fc, fd].map(readInt);
    if ([a, b, c, d].some(Number.isNaN)) return { error: t("Preencha os quatro campos com inteiros (até 7 algarismos).", "Fill in all four fields with whole numbers (up to 7 digits).") };
    if (b === 0 || d === 0) return { error: t("Denominador não pode ser zero.", "A denominator cannot be zero.") };
    [a, b] = F(a, b); [c, d] = F(c, d);
    const sign = op === "-" ? -1 : 1, opTex = op === "-" ? "-" : "+";
    const L = lcm(b, d), ka = L / b, kc = L / d;
    const top = a * ka + sign * c * kc;
    const r = reduce([top, L]);
    const steps = [];
    if (b === d) {
      steps.push([t("Os denominadores já são iguais: os pedaços têm o mesmo tamanho, basta somar os numeradores.",
        "The denominators are already equal: the pieces are the same size, so just add the numerators."), null]);
    } else {
      steps.push([t(`Os pedaços têm tamanhos diferentes (1/${fmt(b)} e 1/${fmt(d)}). Ache um tamanho que sirva para os dois, o MMC (mínimo múltiplo comum) dos denominadores:`,
        `The pieces have different sizes (1/${fmt(b)} and 1/${fmt(d)}). Find a size that works for both, the LCM (least common multiple) of the denominators:`),
        `\\text{${t("MMC", "LCM")}}(${texNum(b)},\\ ${texNum(d)}) = ${tone(texNum(L), 3)}`]);
      steps.push([t("Reescreva cada fração com esse denominador, multiplicando em cima e embaixo pelo mesmo número:",
        "Rewrite each fraction with that denominator, multiplying top and bottom by the same number:"),
        `${fracTex([a, b])} = \\dfrac{${texNum(a)} \\cdot ${texNum(ka)}}{${texNum(b)} \\cdot ${texNum(ka)}} = ${fracTex([a * ka, L])} \\qquad ${fracTex([c, d])} = \\dfrac{${texNum(c)} \\cdot ${texNum(kc)}}{${texNum(d)} \\cdot ${texNum(kc)}} = ${fracTex([c * kc, L])}`]);
    }
    steps.push([op === "-" ? t("Agora subtraia os numeradores e mantenha o denominador:", "Now subtract the numerators and keep the denominator:")
      : t("Agora some os numeradores e mantenha o denominador:", "Now add the numerators and keep the denominator:"),
      `\\dfrac{${texNum(a * ka)} ${opTex} ${c * kc < 0 ? `(${texNum(c * kc)})` : texNum(c * kc)}}{${texNum(L)}} = ${fracTex([top, L])}`]);
    if (r[1] !== L && top !== 0) steps.push([t("Simplifique pelo MDC:", "Simplify by the GCD:"), `${fracTex([top, L])} = ${fracTex(r, 1)}`]);

    const ok = a >= 0 && c >= 0 && top >= 0 && L <= 48 && (a * ka + c * kc) <= 3 * L;
    const figure = ok ? (op === "-"
      ? [barRow(fracTex([a * ka, L]), bars(L, [[a * ka, "fill-2"]])),
        barRow(`-${fracTex([c * kc, L])}`, bars(L, [[c * kc, "fill-3"]])),
        barRow(`= ${fracTex([top, L])}`, bars(L, [[top, "fill-1"], [c * kc, "fill-ghost"]]))]
      : [barRow(fracTex([a, b]), bars(L, [[a * ka, "fill-2"]])),
        barRow(`+${fracTex([c, d])}`, bars(L, [[c * kc, "fill-3"]])),
        barRow(`= ${fracTex([top, L])}`, bars(L, [[a * ka, "fill-2"], [c * kc, "fill-3"]]))]) : null;

    return {
      result: `${fracTex([a, b])} ${opTex} ${c < 0 ? `\\left(${fracTex([c, d])}\\right)` : fracTex([c, d])} = ${fracTex(r, 1)}${r[1] === 1 ? "" : ` ${dv(r)}`}`,
      steps,
      figure,
      note: (ok ? t(`Nas barras, cada pedaço é 1/${L}: é o MMC que deixa os pedaços das duas frações do mesmo tamanho. `,
        `In the bars, each piece is 1/${L}: the LCM is what makes the pieces of both fractions the same size. `) : "")
        + (b !== d ? t(`<a href="${BASE}mmc.html?n=${b},${d}">Veja o MMC passo a passo →</a>`,
          `<a href="${BASE}mmc.html?n=${b},${d}">See the LCM step by step (in Portuguese) →</a>`) : ""),
    };
  }

  /* ---------------------------------------------------------------- fração ↔ decimal ↔ % */

  const MAXD = 40; // casas decimais mostradas, no máximo
  // Divisão longa de n/d (n ≥ 0): devolve a parte inteira, os decimais e
  // onde começa o período, achado quando um resto se repete. `cut`: passou
  // de MAXD casas sem terminar e sem fechar o ciclo.
  function longDivision(n, d) {
    const int = Math.floor(n / d);
    let r = n % d;
    const seen = new Map(), digits = [];
    while (r && !seen.has(r) && digits.length < MAXD) {
      seen.set(r, digits.length);
      r *= 10;
      digits.push(Math.floor(r / d));
      r %= d;
    }
    return { int, digits: digits.join(""), rep: r ? (seen.has(r) ? seen.get(r) : -1) : -1, cut: r !== 0 && !seen.has(r) };
  }

  // 0,1(6) em texto e 0{,}1\overline{6} em LaTeX.
  function decForms(n, d) {
    const neg = n < 0;
    const { int, digits, rep, cut } = longDivision(Math.abs(n), d);
    const s = neg ? "-" : "";
    if (!digits) return { tex: `${s}${texNum(int)}`, txt: `${s}${fmt(int)}`, rep: false, cut: false };
    const pre = rep >= 0 ? digits.slice(0, rep) : digits, per = rep >= 0 ? digits.slice(rep) : "";
    return {
      tex: `${s}${texNum(int)}${DST}${pre}${per ? `\\overline{${per}}` : ""}${cut ? "\\ldots" : ""}`,
      txt: `${s}${fmt(int)}${DS}${pre}${per ? per.repeat(Math.max(1, Math.ceil(4 / per.length))) + "…" : ""}${cut ? "…" : ""}`,
      rep: !!per,
      per,
      cut,
    };
  }

  function converter({ conv }) {
    const raw = conv.trim().replace(/\s+/g, "");
    const sep = EN ? "\\." : ",";
    let m, f;
    const steps = [];
    if ((m = raw.match(/^(-?\d{1,7})\/(-?\d{1,7})$/))) {
      const n = Number(m[1]), d = Number(m[2]);
      if (d === 0) return { error: t("O denominador não pode ser zero.", "The denominator cannot be zero.") };
      f = F(n, d);
      const r = reduce(f);
      if (r[1] !== f[1]) steps.push([t("Simplifique primeiro (fica mais fácil dividir):", "Simplify first (it makes the division easier):"), fracChain(f)]);
      f = r;
      const dec = decForms(f[0], f[1]);
      steps.push([dec.rep
        ? t(`Divida o numerador pelo denominador. A divisão nunca termina: um resto volta a aparecer, e a partir daí os algarismos ${dec.per} se repetem para sempre (dízima periódica, marcada com a barra):`,
          `Divide the numerator by the denominator. The division never ends: a remainder comes back, and from then on the digits ${dec.per} repeat forever (a repeating decimal, marked with the bar):`)
        : dec.cut
          ? t(`Divida o numerador pelo denominador. A divisão não termina, mas o trecho que se repete é longo demais para mostrar: aparecem só as ${MAXD} primeiras casas.`,
            `Divide the numerator by the denominator. The division does not end, but the repeating block is too long to show: only the first ${MAXD} decimal places appear.`)
          : t("Divida o numerador pelo denominador:", "Divide the numerator by the denominator:"),
        `${fracTex(f)} = ${texNum(f[0])} \\div ${texNum(f[1])} = ${tone(dec.tex, 2)}`]);
    } else if ((m = raw.match(new RegExp(`^(-?)(\\d{1,7})(?:${sep}(\\d{1,7}))?%$`)))) {
      const dec = m[3] || "", k = dec.length;
      const top = Number(m[2] + dec) * (m[1] ? -1 : 1);
      f = [top, 100 * 10 ** k];
      steps.push([t("Por cento é “por cem”: escreva o número sobre 100.", "Percent means “per hundred”: write the number over 100."),
        k ? `${m[1]}${m[2]}${DST}${dec}\\% = \\dfrac{${m[1]}${m[2]}${DST}${dec}}{100} = ${fracTex(f)}` : `${m[1]}${m[2]}\\% = ${fracTex(f)}`]);
      if (reduce(f)[1] !== f[1]) steps.push([t("Simplifique pelo MDC:", "Simplify by the GCD:"), fracChain(f)]);
      f = reduce(f);
    } else if ((m = raw.match(new RegExp(`^(-?)(\\d{1,7})(?:${sep}(\\d{1,7}))?$`)))) {
      const dec = m[3] || "", k = dec.length;
      const top = Number(m[2] + dec) * (m[1] ? -1 : 1);
      f = [top, 10 ** k];
      steps.push([k
        ? t(`Há ${k} ${k === 1 ? "casa decimal" : "casas decimais"}: escreva os algarismos sem a vírgula sobre 1 seguido de ${k} ${k === 1 ? "zero" : "zeros"}.`,
          `There ${k === 1 ? "is 1 decimal place" : `are ${k} decimal places`}: write the digits without the point over 1 followed by ${k} ${k === 1 ? "zero" : "zeros"}.`)
        : t("Um inteiro é uma fração de denominador 1.", "A whole number is a fraction with denominator 1."),
        `${m[1]}${m[2]}${k ? `${DST}${dec}` : ""} = ${fracTex(f)}`]);
      if (reduce(f)[1] !== f[1]) steps.push([t("Simplifique pelo MDC:", "Simplify by the GCD:"), fracChain(f)]);
      f = reduce(f);
    } else {
      return { error: t("Digite uma fração (3/8), um decimal (0,375) ou uma porcentagem (37,5%). Use vírgula nos decimais.",
        "Enter a fraction (3/8), a decimal (0.375) or a percentage (37.5%). Use a point for decimals.") };
    }

    const dec = decForms(f[0], f[1]);
    const pct = decForms(f[0] * 100, f[1]);
    steps.push([t("Para a porcentagem, multiplique por 100 (ande com a vírgula duas casas para a direita):",
      "For the percentage, multiply by 100 (move the decimal point two places to the right):"),
      `${dec.tex} \\times 100 = ${tone(`${pct.tex}\\%`, 3)}`]);

    const only25 = (() => { let x = f[1]; for (const p of [2, 5]) while (x % p === 0) x /= p; return x === 1; })();
    return {
      result: `${fracTex(f, 1)} = ${tone(dec.tex, 2)} = ${tone(`${pct.tex}\\%`, 3)}`,
      steps,
      note: f[1] === 1 ? ""
        : only25
          ? t(`O decimal termina porque o denominador da fração irredutível, ${fmt(f[1])}, não tem nenhum fator primo além de 2 e 5, os fatores de 10.`,
            `The decimal ends because the denominator of the fraction in lowest terms, ${fmt(f[1])}, has no prime factor other than 2 and 5, the factors of 10.`)
          : t(`O decimal não termina porque o denominador da fração irredutível, ${fmt(f[1])}, tem um fator primo diferente de 2 e de 5. A fração ${fracText(f)} é o valor exato; ${dec.txt} escrito com reticências é só o começo dele.`,
            `The decimal does not end because the denominator of the fraction in lowest terms, ${fmt(f[1])}, has a prime factor other than 2 and 5. The fraction ${fracText(f)} is the exact value; ${dec.txt} with an ellipsis is only its beginning.`),
    };
  }

  /* ---------------------------------------------------------------- regras */

  const RULES = {
    equivalente({ a, b, k }) {
      return {
        lhs: [`${fracTex([a, b])} ${dv([a, b])}`, a / b],
        rhs: [`\\dfrac{${a} \\cdot ${k}}{${b} \\cdot ${k}} = ${fracTex([a * k, b * k])} ${dv([a * k, b * k])}`, a * k / (b * k)],
        note: t(`Multiplicar em cima e embaixo por ${k} corta cada pedaço em ${k}: há ${k} vezes mais pedaços, cada um ${k} vezes menor. A quantidade não muda.`,
          `Multiplying top and bottom by ${k} cuts each piece into ${k}: there are ${k} times as many pieces, each ${k} times smaller. The amount does not change.`),
      };
    },
    multiplicacao({ a, b, c, d }) {
      const p = [a * c, b * d];
      return {
        lhs: [`${fracTex([a, b])} \\cdot ${fracTex([c, d])} ${dv(p)}`, a / b * (c / d)],
        rhs: [`\\dfrac{${a} \\cdot ${c}}{${b} \\cdot ${d}} = ${fracChain(p)} ${dv(p)}`, p[0] / p[1]],
        note: t(`Leia “·” como “de”: ${a}/${b} · ${c}/${d} é ${a}/${b} de ${c}/${d}. Multiplicação não precisa de denominador comum.`,
          `Read “·” as “of”: ${a}/${b} · ${c}/${d} is ${a}/${b} of ${c}/${d}. Multiplication needs no common denominator.`),
      };
    },
    divisao({ a, b, c, d }) {
      const p = [a * d, b * c];
      return {
        lhs: [`${fracTex([a, b])} \\div ${fracTex([c, d])} ${dv(p)}`, a / b / (c / d)],
        rhs: [`${fracTex([a, b])} \\cdot ${fracTex([d, c])} = ${fracChain(p)} ${dv(p)}`, p[0] / p[1]],
        note: t(`Dividir por ${c}/${d} é perguntar quantas vezes ${c}/${d} cabe em ${a}/${b}. Multiplicar pelo inverso dá a mesma resposta.`,
          `Dividing by ${c}/${d} asks how many times ${c}/${d} fits into ${a}/${b}. Multiplying by the reciprocal gives the same answer.`),
      };
    },
    somaErrada({ a, b, c, d }) {
      const L = lcm(b, d), certo = reduce([a * (L / b) + c * (L / d), L]);
      return {
        lhs: [`${fracTex([a, b])} + ${fracTex([c, d])} = ${fracTex(certo)} ${dv(certo)}`, certo[0] / certo[1]],
        rhs: [`\\dfrac{${a} + ${c}}{${b} + ${d}} = ${fracChain([a + c, b + d])} ${dv([a + c, b + d])}`, (a + c) / (b + d)],
        note: t("Somar os denominadores é somar o tamanho dos pedaços, o que não faz sentido. Prova rápida: 1/2 + 1/2 dá 1, mas a regra errada daria 2/4 = 1/2. Com números positivos, os dois lados nunca coincidem.",
          "Adding the denominators adds the sizes of the pieces, which makes no sense. Quick proof: 1/2 + 1/2 is 1, but the wrong rule would give 2/4 = 1/2. With positive numbers, the two sides never match."),
      };
    },
    cortarSoma({ a, b, k }) {
      return {
        lhs: [`\\dfrac{${a} + ${k}}{${b} + ${k}} = ${fracChain([a + k, b + k])} ${dv([a + k, b + k])}`, (a + k) / (b + k)],
        rhs: [`${fracChain([a, b])} ${dv([a, b])}`, a / b],
        note: a === b
          ? t("Com a = b os dois lados dão 1: é a única coincidência. Mude um dos valores.", "With a = b both sides give 1: that is the only coincidence. Change one of the values.")
          : t(`Só se cancela o que está multiplicando o numerador inteiro e o denominador inteiro. Um ${k} somado não é fator: cortá-lo muda o valor.`,
            `You can only cancel what multiplies the whole numerator and the whole denominator. An added ${k} is not a factor: cancelling it changes the value.`),
      };
    },
  };

  Licao.renderTex();
  const intro = document.querySelector(".intro");
  if (intro) initIntro(intro);
  const sec = id => document.querySelector(`.calc[data-calc=${id}]`);
  if (sec("simplificar")) bindCalc(sec("simplificar"), ["sn", "sd"], simplificar);
  if (sec("somar")) bindCalc(sec("somar"), ["fa", "fb", "op", "fc", "fd"], somar);
  if (sec("converter")) bindCalc(sec("converter"), ["conv"], converter);
  Licao.regras(VARS, RULES);
})();
