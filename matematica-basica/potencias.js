/* Potências: a escada do início, as regras com os números do leitor, o
 * desenho de (a + b)² e a calculadora de notação científica. Os cards de
 * regra e os utilitários vêm de licao.js. Serve às duas línguas: a página em
 * inglês (en/elementary-math/exponents.html) usa este mesmo arquivo.
 */
(() => {
  const { EN, t, fmt, sup, texNum, tone, paren, math, el, svg, saveParams } = Licao;

  const VARS = {
    a: { min: 1, max: 10, value: 2 },
    b: { min: 1, max: 10, value: 3 },
    m: { min: -3, max: 6, value: 3 },
    n: { min: -3, max: 6, value: 2 },
    k: { min: 1, max: 6, value: 3 },
    p: { min: 0, max: 6, value: 2 },
    // A base 0 fica de fora: 0⁰ não tem um valor só (ver "Casos especiais").
    x: { min: -5, max: 5, value: -3, skip: 0 },
  };

  /* ---------------------------------------------------------------- frações exatas */

  // Potência de inteiro com expoente inteiro é sempre uma fração de inteiros.
  // Numerador e denominador em BigInt: 3³⁶ e 10⁻¹⁸ continuam exatos, e o
  // "=" só aparece quando o decimal mostrado é mesmo igual à fração.
  const babs = v => (v < 0n ? -v : v);
  const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a || 1n; };
  const Q = (n, d = 1n) => {
    n = BigInt(n); d = BigInt(d);
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  };
  const qpow = (q, e) => (e >= 0 ? Q(q.n ** BigInt(e), q.d ** BigInt(e)) : Q(q.d ** BigInt(-e), q.n ** BigInt(-e)));
  const qmul = (p, q) => Q(p.n * q.n, p.d * q.d);
  const qdiv = (p, q) => Q(p.n * q.d, p.d * q.n);
  const qadd = (p, q) => Q(p.n * q.d + q.n * p.d, p.d * q.d);
  const qeq = (p, q) => p.n === q.n && p.d === q.d;
  const val = q => Number(q.n) / Number(q.d);

  const SEP = EN ? { mil: ",", dec: "." } : { mil: ".", dec: "," };
  // Inteiro com separador de milhar, todos os algarismos: 1.073.741.824.
  const intTex = n => {
    const s = babs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, `{${SEP.mil}}`);
    return (n < 0n ? "-" : "") + s;
  };
  // Arredonda |q| · 10^c ao inteiro mais próximo (meio para cima).
  const arred = (q, c) => {
    const num = babs(q.n) * (c >= 0 ? 10n ** BigInt(c) : 1n), den = q.d * (c < 0 ? 10n ** BigInt(-c) : 1n);
    return (2n * num + den) / (2n * den);
  };
  // Expoente k de 10 com 10^k ≤ |q| < 10^(k+1), contado nos algarismos.
  const ordem = q => {
    let k = babs(q.n).toString().length - q.d.toString().length;
    const pot = j => (j >= 0 ? Q(10n ** BigInt(j)) : Q(1n, 10n ** BigInt(-j)));
    const menor = (p, r) => p.n * r.d < r.n * p.d;
    const aq = Q(babs(q.n), q.d);
    while (menor(aq, pot(k))) k--;
    while (!menor(aq, pot(k + 1))) k++;
    return k;
  };

  // Decimal de q como aparece na página e se é exato. Entre 10⁻⁴ e 10¹⁵,
  // escrita comum com até 6 casas; fora disso, notação científica com até 3
  // casas na mantissa.
  function decimal(q) {
    const sinal = q.n < 0n ? "-" : "";
    if (q.n === 0n) return { tex: "0", exato: true };
    const k = ordem(q);
    if (k >= -4 && k < 15) {
      const r = arred(q, 6);                           // |q| · 10⁶, arredondado
      const ip = r / 1000000n, fp = (r % 1000000n).toString().padStart(6, "0").replace(/0+$/, "");
      const tex = sinal + intTex(ip) + (fp ? `{${SEP.dec}}${fp}` : "");
      return { tex, exato: qeq(Q(r, 1000000n), Q(babs(q.n), q.d)) };
    }
    let r = arred(q, 3 - k);                           // mantissa · 10³
    let kk = k;
    if (r >= 10000n) { r /= 10n; kk++; }               // 9,9996 arredondou para 10,000
    const ip = r / 1000n, fp = (r % 1000n).toString().padStart(3, "0").replace(/0+$/, "");
    const mant = Q(r, 1000n);
    const exato = qeq(qmul(mant, kk >= 0 ? Q(10n ** BigInt(kk)) : Q(1n, 10n ** BigInt(-kk))), Q(babs(q.n), q.d));
    const tex = ip === 1n && !fp ? `${sinal}10^{${kk}}` : `${sinal}${ip}${fp ? `{${SEP.dec}}${fp}` : ""} \\cdot 10^{${kk}}`;
    return { tex, exato };
  }

  // Só a forma exata: 8, 1/8, −1/8 (numerador e denominador com todos os algarismos).
  const qFrac = q => (q.d === 1n ? intTex(q.n) : `${q.n < 0n ? "-" : ""}\\dfrac{${intTex(babs(q.n))}}{${intTex(q.d)}}`);
  // A partir do "=": "= 8", "= 1/8 = 0,125", "= 1/3 ≈ 0,333333",
  // "≈ 1,501 · 10¹⁷" (inteiro grande demais para todos os algarismos).
  function qTex(q) {
    const dec = decimal(q);
    if (q.d === 1n) return dec.exato ? `= ${dec.tex}` : (babs(q.n) < 10n ** 15n ? `= ${intTex(q.n)}` : `\\approx ${dec.tex}`);
    return `= ${qFrac(q)} ${dec.exato ? "=" : "\\approx"} ${dec.tex}`;
  }

  // a^{-2}, com o expoente negativo entre chaves e a base negativa entre parênteses.
  const pw = (base, e) => `${typeof base === "number" ? paren(base) : base}^{${e}}`;

  /* ---------------------------------------------------------------- regras */

  const RULES = {
    produto({ a, m, n }) {
      const A = Q(a), l = qmul(qpow(A, m), qpow(A, n)), r = qpow(A, m + n);
      return {
        lhs: [`${pw(a, m)} \\cdot ${pw(a, n)} ${qTex(l)}`, val(l)],
        rhs: [`${pw(a, `${m} + ${paren(n)}`)} = ${pw(a, m + n)} ${qTex(r)}`, val(r)],
        note: m > 0 && n > 0 && m + n <= 8
          ? t(`Contando os fatores: são ${m} cópias do ${a} vezes ${n} cópias — ${m + n} cópias ao todo.`,
              `Counting the factors: ${m} copies of ${a} times ${n} copies — ${m + n} copies in all.`)
          : "",
      };
    },
    quociente({ a, m, n }) {
      const A = Q(a), l = qdiv(qpow(A, m), qpow(A, n)), r = qpow(A, m - n);
      const sobra = (c, onde) => t(`${c === 1 ? "sobra 1" : `sobram ${c}`} ${onde}`, `${c} left ${onde}`);
      return {
        lhs: [`\\dfrac{${pw(a, m)}}{${pw(a, n)}} ${qTex(l)}`, val(l)],
        rhs: [`${pw(a, `${m} - ${paren(n)}`)} = ${pw(a, m - n)} ${qTex(r)}`, val(r)],
        note: m === n
          ? t(`Com m = n, sobra ${a}⁰ = 1: tudo o que estava em cima foi cortado com o que estava embaixo.`,
              `With m = n, what is left is ${a}⁰ = 1: everything on top cancelled with everything below.`)
          : m > 0 && n > 0
            ? t(`Cada ${a} de baixo cancela um ${a} de cima; ${m > n ? sobra(m - n, "em cima") : `${sobra(n - m, "embaixo")}, por isso o expoente fica negativo`}.`,
                `Each ${a} below cancels one ${a} on top; ${m > n ? sobra(m - n, "on top") : `${sobra(n - m, "below")}, which is why the exponent turns negative`}.`)
            : "",
      };
    },
    zero({ a, m }) {
      const t0 = qpow(Q(a), m);
      return {
        // Fração dentro de fração: as de dentro em tamanho menor (\tfrac).
        lhs: [`\\dfrac{${pw(a, m)}}{${pw(a, m)}} = \\dfrac{${qFrac(t0).replace("\\dfrac", "\\tfrac")}}{${qFrac(t0).replace("\\dfrac", "\\tfrac")}} = 1`, 1],
        rhs: [`${pw(a, `${m} - ${paren(m)}`)} = ${pw(a, 0)}`, 1],
        note: t("Qualquer número diferente de zero dividido por ele mesmo dá 1. Pela regra do quociente, a mesma divisão dá a⁰ — por isso a⁰ só pode valer 1.",
                "Any nonzero number divided by itself is 1. By the quotient rule, the same division gives a⁰ — so a⁰ can only be 1."),
      };
    },
    negativo({ a, k }) {
      const l = qpow(Q(a), -k), den = qpow(Q(a), k);
      return {
        lhs: [`${pw(a, -k)} ${qTex(l)}`, val(l)],
        rhs: [`\\dfrac{1}{${pw(a, k)}} = \\dfrac{1}{${qFrac(den)}}`, 1 / val(den)],
        note: t("Expoente negativo não torna o número negativo: ele manda a potência para o denominador. Com base positiva, o resultado é positivo.",
                "A negative exponent does not make the number negative: it sends the power to the denominator. With a positive base, the result is positive."),
      };
    },
    potPot({ a, m, n }) {
      const l = qpow(qpow(Q(a), m), n), r = qpow(Q(a), m * n);
      return {
        lhs: [`\\left(${pw(a, m)}\\right)^{${n}} = \\left(${qFrac(qpow(Q(a), m))}\\right)^{${n}} ${qTex(l)}`, val(l)],
        rhs: [`${pw(a, `${m} \\cdot ${paren(n)}`)} = ${pw(a, m * n)} ${qTex(r)}`, val(r)],
      };
    },
    produtoBase({ a, b, n }) {
      const l = qpow(Q(a * b), n), r = qmul(qpow(Q(a), n), qpow(Q(b), n));
      return {
        lhs: [`(${a} \\cdot ${b})^{${n}} = ${pw(a * b, n)} ${qTex(l)}`, val(l)],
        rhs: [`${pw(a, n)} \\cdot ${pw(b, n)} = ${qFrac(qpow(Q(a), n))} \\cdot ${qFrac(qpow(Q(b), n))} ${qTex(r)}`, val(r)],
      };
    },
    fracao({ a, b, n }) {
      const l = qpow(Q(a, b), n), r = qdiv(qpow(Q(a), n), qpow(Q(b), n));
      return {
        lhs: [`\\left(\\dfrac{${a}}{${b}}\\right)^{${n}} ${qTex(l)}`, val(l)],
        rhs: [`\\dfrac{${pw(a, n)}}{${pw(b, n)}} ${qTex(r)}`, val(r)],
      };
    },
    fracaoNeg({ a, b, k }) {
      const l = qpow(Q(a, b), -k), r = qpow(Q(b, a), k);
      return {
        lhs: [`\\left(\\dfrac{${a}}{${b}}\\right)^{${-k}} ${qTex(l)}`, val(l)],
        rhs: [`\\left(\\dfrac{${b}}{${a}}\\right)^{${k}} ${qTex(r)}`, val(r)],
        note: t("Com expoente negativo, a fração vira de cabeça para baixo e o expoente fica positivo.",
                "With a negative exponent, the fraction flips upside down and the exponent becomes positive."),
      };
    },
    sinal({ x, p }) {
      const v = x ** p;
      const fatores = Array(p).fill(paren(x)).join(" \\cdot ");
      const prevVal = x < 0 && p % 2 === 1 ? -(Math.abs(x) ** p) : Math.abs(x) ** p;
      const prev = x < 0 && p % 2 === 1 ? `-\\,${pw(-x, p)}` : pw(Math.abs(x), p);
      return {
        lhs: [p === 0 ? `${pw(x, 0)} = 1` : `${pw(x, p)} = ${fatores} = ${texNum(v)}`, v],
        rhs: [`${prev} = ${texNum(prevVal)}`, prevVal],
        note: x > 0
          ? t("Com base positiva o sinal nunca muda. Arraste x para um valor negativo.",
              "With a positive base the sign never changes. Drag x to a negative value.")
          : p === 0
            ? t("Expoente 0: o resultado é 1, qualquer que seja o sinal da base.",
                "Exponent 0: the result is 1, whatever the sign of the base.")
            : p % 2 === 0
              ? t(`Expoente par: os ${p} sinais de menos se cancelam aos pares, e o resultado é positivo.`,
                  `Even exponent: the ${p} minus signs cancel in pairs, and the result is positive.`)
              : t("Expoente ímpar: os sinais se cancelam aos pares, mas sobra um. O resultado é negativo.",
                  "Odd exponent: the signs cancel in pairs, but one is left over. The result is negative."),
      };
    },
    semParenteses({ a, p }) {
      const l = -(a ** p), r = (-a) ** p;
      return {
        lhs: [`-${a}^{${p}} = -(${a}^{${p}}) = ${texNum(l)}`, l],
        rhs: [`(-${a})^{${p}} = ${texNum(r)}`, r],
        note: p % 2 === 1
          ? t("Com expoente ímpar os dois coincidem — mas por sorte. Mude p para um número par e veja a diferença.",
              "With an odd exponent the two agree — but only by luck. Change p to an even number and see the difference.")
          : t(`Em −${a}${sup(p)}, o expoente pega só o ${a}; o sinal fica de fora. Em (−${a})${sup(p)}, os parênteses colocam o sinal dentro da base.`,
              `In −${a}${sup(p)}, the exponent applies only to the ${a}; the sign stays outside. In (−${a})${sup(p)}, the parentheses put the sign inside the base.`),
      };
    },
    somaPot({ a, b, p }) {
      const l = (a + b) ** p, r = a ** p + b ** p;
      return {
        lhs: [`(${a} + ${b})^{${p}} = ${pw(a + b, p)} = ${texNum(l)}`, l],
        rhs: [`${pw(a, p)} + ${pw(b, p)} = ${texNum(a ** p)} + ${texNum(b ** p)} = ${texNum(r)}`, r],
        note: p === 1
          ? t("Com expoente 1 coincidem. Com qualquer outro, não.", "With exponent 1 they agree. With any other, they do not.")
          : p === 2
            ? t(`Falta o termo do meio: (a + b)² = a² + 2ab + b², e 2 · ${a} · ${b} = ${2 * a * b} é exatamente a diferença. O desenho mostra de onde ele vem.`,
                `The middle term is missing: (a + b)² = a² + 2ab + b², and 2 · ${a} · ${b} = ${2 * a * b} is exactly the difference. The drawing shows where it comes from.`)
            : "",
        draw: p === 2 ? box => drawSquare(box, a, b) : null,
      };
    },
    somaExp({ a, m, n }) {
      const l = qadd(qpow(Q(a), m), qpow(Q(a), n)), r = qpow(Q(a), m + n);
      return {
        lhs: [`${pw(a, m)} + ${pw(a, n)} ${qTex(l)}`, val(l)],
        rhs: [`${pw(a, m + n)} ${qTex(r)}`, val(r)],
        note: t("Somar os expoentes é a regra da multiplicação, não da soma. Uma soma de potências em geral não se simplifica.",
                "Adding the exponents is the rule for multiplication, not for addition. A sum of powers usually does not simplify.")
          + (qeq(l, r) ? t(` Aqui deu igual por coincidência (${a}${sup(m)} + ${a}${sup(n)} = ${a}${sup(m + n)}): mude os valores.`,
                           ` Here they agree by coincidence (${a}${sup(m)} + ${a}${sup(n)} = ${a}${sup(m + n)}): change the values.`) : ""),
      };
    },
    prodExp({ a, m, n }) {
      const l = qpow(Q(a), m + n), r = qpow(Q(a), m * n);
      return {
        lhs: [`${pw(a, m)} \\cdot ${pw(a, n)} = ${pw(a, m + n)} ${qTex(l)}`, val(l)],
        rhs: [`${pw(a, `${m} \\cdot ${paren(n)}`)} = ${pw(a, m * n)} ${qTex(r)}`, val(r)],
        note: t("Na multiplicação de mesma base, os expoentes se somam; multiplicar expoentes é a regra da potência de potência.",
                "When multiplying powers of the same base, the exponents add; multiplying exponents is the power-of-a-power rule.")
          + (qeq(l, r) ? t(" Com esses valores deu igual por coincidência: mude-os.", " With these values they agree by coincidence: change them.") : ""),
      };
    },
  };

  /* ---------------------------------------------------------------- (a + b)² */

  // O quadrado de lado a + b dividido em a², b² e dois retângulos ab.
  function drawSquare(box, a, b) {
    const S = 220, u = S / (a + b), A = a * u, x0 = 30, y0 = 10;
    const g = svg("svg", { viewBox: `0 0 ${S + 60} ${S + 40}`, class: "tri", role: "img",
      "aria-label": t(`Quadrado de lado ${a} + ${b} dividido em ${a}², ${b}² e dois retângulos de ${a} por ${b}`,
                      `Square of side ${a} + ${b} split into ${a}², ${b}² and two ${a}-by-${b} rectangles`) });
    const rect = (x, y, w, h, cls, label) => {
      svg("rect", { x: x0 + x, y: y0 + y, width: w, height: h, class: cls }, g);
      const tx = svg("text", { x: x0 + x + w / 2, y: y0 + y + h / 2 + 4, class: "tri-label", "text-anchor": "middle" }, g);
      tx.textContent = w > 22 && h > 14 ? label : "";
    };
    rect(0, 0, A, A, "sq-a", `${a}² = ${a * a}`);
    rect(A, 0, S - A, A, "sq-ab", `${a}·${b} = ${a * b}`);
    rect(0, A, A, S - A, "sq-ab", `${a}·${b} = ${a * b}`);
    rect(A, A, S - A, S - A, "sq-b", `${b}² = ${b * b}`);
    const lab = (x, y, txt, anchor = "middle") => {
      const tx = svg("text", { x, y, class: "tri-label is-hi", "text-anchor": anchor }, g);
      tx.textContent = txt;
    };
    lab(x0 + A / 2, y0 + S + 18, `${a}`);
    lab(x0 + A + (S - A) / 2, y0 + S + 18, `${b}`);
    lab(x0 - 8, y0 + A / 2 + 4, `${a}`, "end");
    lab(x0 - 8, y0 + A + (S - A) / 2 + 4, `${b}`, "end");
    box.replaceChildren(g);
  }

  /* ---------------------------------------------------------------- escada do início */

  function initIntro(section) {
    const inA = section.querySelector("input[name=base]");
    const inN = section.querySelector("input[name=expoente]");
    const outA = section.querySelector(".out-base");
    const outN = section.querySelector(".out-expoente");
    const expand = section.querySelector(".intro-expand");
    const ladder = section.querySelector(".ladder-steps");
    const text = section.querySelector(".intro-text");

    function draw() {
      const a = Number(inA.value), n = Number(inN.value);
      outA.textContent = a;
      outN.textContent = fmt(n);
      const q = qpow(Q(a), n);
      const copies = c => Array(c).fill(a).join(" \\cdot ");
      const fatores = n === 1 ? t("fator", "factor") : t("fatores", "factors");
      math(expand, n > 0
        ? `${pw(a, n)} = \\underbrace{${copies(n)}}_{${n}\\ \\text{${fatores}}} = ${tone(intTex(q.n), 1)}`
        : n === 0
          ? `${pw(a, 0)} = ${tone("1", 1)}`
          : `${pw(a, n)} = \\dfrac{1}{${copies(-n)}} ${tone(qTex(q), 1)}`);

      // Os degraus de 5 a −3: de um para o outro, sempre ÷ a.
      ladder.replaceChildren();
      for (let e = 5; e >= -3; e--) {
        if (e < 5) ladder.appendChild(el("li", "ladder-op", `÷ ${a}`));
        const li = el("li", e === n ? "ladder-step is-on" : "ladder-step");
        const top = el("span", "ladder-pow");
        math(top, pw(a, e));
        const bottom = el("span", "ladder-val");
        math(bottom, qFrac(qpow(Q(a), e)));
        li.append(top, bottom);
        ladder.appendChild(li);
      }
      // Centraliza o degrau atual rolando só a faixa, nunca a página.
      const on = ladder.querySelector(".is-on");
      if (on) ladder.scrollLeft = on.offsetLeft - (ladder.clientWidth - on.offsetWidth) / 2;

      text.innerHTML = n > 1
        ? t(`<strong>${a}<sup>${n}</sup></strong> é o ${a} multiplicado por ele mesmo, ${n} vezes. O expoente conta quantos fatores há.`,
            `<strong>${a}<sup>${n}</sup></strong> is ${a} multiplied by itself, ${n} times. The exponent counts how many factors there are.`)
        : n === 1
          ? t(`Com um fator só, não há o que multiplicar: <strong>${a}<sup>1</sup> = ${a}</strong>.`,
              `With a single factor there is nothing to multiply: <strong>${a}<sup>1</sup> = ${a}</strong>.`)
          : n === 0
            ? t(`Zero fatores? Olhe a escada: cada degrau para baixo divide por ${a}. Descendo de ${a}<sup>1</sup> = ${a}, você chega a ${a} ÷ ${a} = <strong>1</strong>. Por isso a<sup>0</sup> = 1.`,
                `Zero factors? Look at the ladder: each step down divides by ${a}. Going down from ${a}<sup>1</sup> = ${a}, you reach ${a} ÷ ${a} = <strong>1</strong>. That is why a<sup>0</sup> = 1.`)
            : t(`Continuando a descer a escada, você divide por ${a} mais ${-n === 1 ? "uma vez" : `${-n} vezes`} depois do 1: o resultado é <strong>1 sobre ${a}<sup>${-n}</sup></strong>. Expoente negativo é inverso, não número negativo.`,
                `Going further down the ladder, you divide by ${a} ${-n === 1 ? "once more" : `${-n} more times`} after reaching 1: the result is <strong>1 over ${a}<sup>${-n}</sup></strong>. A negative exponent means reciprocal, not a negative number.`);
      saveParams({ base: a, expoente: n });
    }

    const q = new URLSearchParams(location.search);
    if (q.has("base")) inA.value = q.get("base");
    if (q.has("expoente")) inN.value = q.get("expoente");
    section.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- notação científica */

  function initScientific(section) {
    const input = section.querySelector("input[name=num]");
    const result = section.querySelector(".calc-result");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    if (q.has("num")) input.value = q.get("num");

    // A conta é feita com os algarismos como texto, sem passar por ponto
    // flutuante: 0,00052 não vira 0,0005200000000000001.
    function update() {
      const raw = input.value.trim().replace(/\s/g, "");
      steps.replaceChildren();
      // Em português a vírgula separa os decimais; em inglês, o ponto.
      const re = EN ? /^-?\d+(\.\d+)?$/ : /^-?\d+(,\d+)?$/;
      const ok = re.test(raw) && /[1-9]/.test(raw);
      input.setAttribute("aria-invalid", String(!ok));
      section.classList.toggle("has-error", !ok);
      if (!ok) {
        result.textContent = "";
        note.textContent = t("Digite um número diferente de zero, com vírgula para os decimais e sem pontos de milhar (ex.: 0,00052 ou 6020000).",
                             "Type a nonzero number, with a point for the decimals and no thousands separators (e.g. 0.00052 or 6020000).");
        return;
      }
      saveParams({ num: raw });
      const neg = raw.startsWith("-");
      const [ip, fp = ""] = raw.replace("-", "").split(SEP.dec);
      const digits = ip + fp;
      const i = digits.search(/[1-9]/);
      const k = ip.length - 1 - i;
      const sig = digits.slice(i).replace(/0+$/, "");
      const mant = sig.length > 1 ? `${sig[0]}${SEP.dec}${sig.slice(1)}` : sig;
      const mantTex = mant.replace(SEP.dec, `{${SEP.dec}}`);
      const sign = neg ? "-" : "";
      const orig = sign + ip.replace(/^0+(?=\d)/, "") + (fp ? `{${SEP.dec}}${fp}` : "");

      const add = (txt, src) => {
        const li = el("li");
        li.appendChild(el("span", null, txt));
        if (src) { const m = el("span", "calc-math"); math(m, src); li.appendChild(m); }
        steps.appendChild(li);
      };
      add(t(`Mova a vírgula até sobrar um único algarismo diferente de zero antes dela: ${mant}.`,
            `Move the decimal point until a single nonzero digit is left before it: ${mant}.`), null);
      const casas = Math.abs(k) === 1 ? t("casa", "place") : t("casas", "places");
      add(k === 0
        ? t("A vírgula não precisou andar, então o expoente é 0.", "The decimal point did not move, so the exponent is 0.")
        : t(`A vírgula andou ${Math.abs(k)} ${casas} para a ${k > 0 ? "esquerda" : "direita"}. ${k > 0 ? "Para compensar, multiplique por 10 elevado a esse número." : "Para compensar, multiplique por 10 elevado a menos esse número."}`,
            `The decimal point moved ${Math.abs(k)} ${casas} to the ${k > 0 ? "left" : "right"}. ${k > 0 ? "To make up for it, multiply by 10 raised to that number." : "To make up for it, multiply by 10 raised to minus that number."}`),
        `${orig} = ${sign}${mantTex} \\times 10^{${k}}`);
      const zeros = c => (c === 1 ? t("zero", "zero") : t("zeros", "zeros"));
      add(k >= 0
        ? t(`Confira: 10${sup(k)} é 1 seguido de ${k} ${zeros(k)}.`, `Check: 10${sup(k)} is 1 followed by ${k} ${zeros(k)}.`)
        : t(`Confira: 10${sup(k)} = 1 / 10${sup(-k)}, ou seja, dividir por 1 seguido de ${-k} ${zeros(-k)}.`,
            `Check: 10${sup(k)} = 1 / 10${sup(-k)}, that is, dividing by 1 followed by ${-k} ${zeros(-k)}.`),
        `10^{${k}} = ${k >= 0 ? `1${"0".repeat(k)}` : `\\dfrac{1}{1${"0".repeat(-k)}}`}`);
      math(result, `${orig} = ${tone(`${sign}${mantTex} \\times 10^{${k}}`, 1)}`);
      // O tamanho fala do número sem o sinal: −6.020.000 também é "grande".
      note.textContent = k > 0
        ? t(`Expoente positivo: sem o sinal, o número é 10 ou mais. O expoente diz quantos algarismos a parte inteira tem depois do primeiro.`,
            `Positive exponent: ignoring the sign, the number is 10 or more. The exponent says how many digits the whole-number part has after the first one.`)
        : k < 0
          ? t("Expoente negativo: sem o sinal, o número é menor que 1. É o mesmo expoente negativo da escada lá em cima — um inverso.",
              "Negative exponent: ignoring the sign, the number is less than 1. It is the same negative exponent as in the ladder above — a reciprocal.")
          : t("Sem o sinal, o número já está entre 1 e 10: basta multiplicar por 10⁰ = 1.",
              "Ignoring the sign, the number is already between 1 and 10: just multiply by 10⁰ = 1.");
    }

    section.addEventListener("input", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      input.value = btn.dataset.exemplo;
      update();
    }));
    update();
  }

  Licao.renderTex();
  const intro = document.querySelector(".intro");
  if (intro) initIntro(intro);
  const sci = document.querySelector(".calc[data-calc=cientifica]");
  if (sci) initScientific(sci);
  Licao.regras(VARS, RULES);
})();
