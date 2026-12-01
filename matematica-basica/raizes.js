/* Raízes: a figura do início, as regras com os números do leitor e a
 * calculadora que simplifica radicais. Os cards de regra e os utilitários
 * vêm de licao.js. Serve às duas línguas: a página em inglês
 * (en/elementary-math/roots.html) usa este mesmo arquivo.
 */
(() => {
  const { EN, t, fmt, texNum, tone, isInt, paren, same, math, el, svg, factor, saveParams } = Licao;

  const VARS = {
    a: { min: 1, max: 20, value: 3 },
    b: { min: 1, max: 20, value: 4 },
    k: { min: 1, max: 10, value: 2 },
    n: { min: 2, max: 8, value: 3 },
    m: { min: 1, max: 10, value: 2 },
    x: { min: -10, max: 10, value: -3 },
  };

  const R = (n, tx) => (n === 2 ? `\\sqrt{${tx}}` : `\\sqrt[${n}]{${tx}}`);
  // Raiz real: índice ímpar aceita negativo.
  const root = (v, n) => (v < 0 && n % 2 ? -Math.pow(-v, 1 / n) : Math.pow(v, 1 / n));
  // Os decimais aparecem com até 4 casas (texNum). "=" só quando o número
  // mostrado é o valor inteiro; senão "≈" (√2 ≈ 1,4142, mas √2,25 = 1,5).
  // A folga é de poucas unidades da precisão do ponto flutuante: 715.541,75279…
  // não pode passar por 715.541,7528.
  const exato = v => Math.abs(Math.round(v * 1e4) / 1e4 - v) <= 8 * Number.EPSILON * Math.max(1, Math.abs(v));
  const rel = (...vs) => (vs.every(exato) ? "=" : "\\approx");

  /* ---------------------------------------------------------------- radical simplificado */

  // ⁿ√N = k · ⁿ√r, com r sem nenhum fator elevado a n.
  function simplify(N, n) {
    let k = 1, r = 1;
    for (const [p, e] of factor(N)) {
      k *= p ** Math.floor(e / n);
      r *= p ** (e % n);
    }
    return { k, r };
  }

  const radTex = (N, n) => {
    const { k, r } = simplify(N, n);
    if (r === 1) return texNum(k);
    return k === 1 ? R(n, texNum(N)) : `${texNum(k)}${R(n, texNum(r))}`;
  };

  // √12 = 2√3 ≈ 3,4641 — com a forma simplificada quando ela existe.
  function rootChain(N, n) {
    const v = root(N, n);
    let tx = R(n, texNum(N));
    if (Number.isInteger(N) && N > 0 && N <= 1e12) {
      const s = radTex(N, n);
      if (s !== tx) tx += ` = ${s}`;
    }
    return /\\sqrt/.test(tx.split("=").pop()) || !isInt(v) ? `${tx} ${rel(v)} ${texNum(v)}` : tx;
  }

  /* ---------------------------------------------------------------- regras */

  const RULES = {
    pitagoras({ a, b }) {
      const h = Math.hypot(a, b);
      return {
        lhs: [`\\sqrt{${a}^2 + ${b}^2} = ${rootChain(a * a + b * b, 2)}`, h],
        rhs: [`${a} + ${b} = ${a + b}`, a + b],
        note: same(h, a + b) ? "" : t(`A soma ${a + b} é sempre maior que a raiz: num triângulo, ir pelos dois catetos é mais longo que cortar pela hipotenusa.`,
                                      `The sum ${a + b} is always larger than the root: in a triangle, going along both legs is longer than cutting across the hypotenuse.`),
        draw: box => drawTriangle(box, a, b),
      };
    },
    soma({ a, b }) {
      const sa = Math.sqrt(a), sb = Math.sqrt(b);
      return {
        lhs: [`\\sqrt{${a} + ${b}} = ${rootChain(a + b, 2)}`, Math.sqrt(a + b)],
        rhs: [`\\sqrt{${a}} + \\sqrt{${b}} ${rel(sa, sb)} ${texNum(sa)} + ${texNum(sb)} ${rel(sa, sb, sa + sb)} ${texNum(sa + sb)}`, sa + sb],
        note: t("Com a e b positivos, a soma das raízes é sempre maior que a raiz da soma.",
                "With a and b positive, the sum of the roots is always larger than the root of the sum."),
      };
    },
    diferenca({ a, b }) {
      // Com a < b a raiz não existe nos reais; em vez de travar o card,
      // a conta usa o maior menos o menor e avisa.
      const [p, q] = a >= b ? [a, b] : [b, a];
      const l = Math.sqrt(p - q), sp = Math.sqrt(p), sq = Math.sqrt(q), r = sp - sq;
      let note = a < b
        ? t(`Como a < b, a conta usa ${p} − ${q}: √(${a} − ${b}) seria raiz de negativo, que não existe nos reais.`,
            `Since a < b, the calculation uses ${p} − ${q}: √(${a} − ${b}) would be the root of a negative number, which does not exist in the reals.`)
        : "";
      if (a === b) note = t("Com a = b os dois lados dão 0 — é a única coincidência (com b ≥ 1). Mude um dos valores.",
                            "With a = b both sides give 0 — the only coincidence (with b ≥ 1). Change one of the values.");
      return {
        lhs: [`\\sqrt{${p} - ${q}} = ${rootChain(p - q, 2)}`, l],
        rhs: [`\\sqrt{${p}} - \\sqrt{${q}} ${rel(sp, sq)} ${texNum(sp)} - ${texNum(sq)} ${rel(sp, sq, r)} ${texNum(r)}`, r],
        note,
      };
    },
    produto({ a, b }) {
      const sa = Math.sqrt(a), sb = Math.sqrt(b), r = sa * sb;
      return {
        lhs: [`\\sqrt{${a} \\cdot ${b}} = ${rootChain(a * b, 2)}`, Math.sqrt(a * b)],
        rhs: [`\\sqrt{${a}} \\cdot \\sqrt{${b}} ${rel(sa, sb)} ${texNum(sa)} \\cdot ${texNum(sb)} ${rel(sa, sb, r)} ${texNum(r)}`, r],
      };
    },
    quociente({ a, b }) {
      const l = Math.sqrt(a / b), sa = Math.sqrt(a), sb = Math.sqrt(b), r = sa / sb;
      return {
        lhs: [`\\sqrt{\\dfrac{${a}}{${b}}} ${rel(a / b)} \\sqrt{${texNum(a / b)}} ${rel(a / b, l)} ${texNum(l)}`, l],
        rhs: [`\\dfrac{\\sqrt{${a}}}{\\sqrt{${b}}} ${rel(sa, sb)} \\dfrac{${texNum(sa)}}{${texNum(sb)}} ${rel(sa, sb, r)} ${texNum(r)}`, r],
      };
    },
    fator({ k, a }) {
      const sa = Math.sqrt(a), r = k * sa;
      return {
        lhs: [`\\sqrt{${k}^2 \\cdot ${a}} = ${rootChain(k * k * a, 2)}`, Math.sqrt(k * k * a)],
        rhs: [`${k}\\sqrt{${a}} ${rel(sa)} ${k} \\cdot ${texNum(sa)} ${rel(sa, r)} ${texNum(r)}`, r],
      };
    },
    modulo({ x }) {
      return {
        lhs: [`\\sqrt{${paren(x)}^2} = \\sqrt{${x * x}} = ${Math.abs(x)}`, Math.abs(x)],
        rhs: [`|${texNum(x)}| = ${Math.abs(x)}`, Math.abs(x)],
        note: x < 0
          ? t(`Repare: x = ${fmt(x)}, mas o resultado é ${Math.abs(x)}. Se a regra fosse √(x²) = x, daria ${fmt(x)} — e raiz quadrada nunca é negativa.`,
              `Notice: x = ${fmt(x)}, but the result is ${Math.abs(x)}. If the rule were √(x²) = x, it would give ${fmt(x)} — and a square root is never negative.`)
          : t("Com x positivo ou zero, |x| = x e tanto faz. Arraste x para um valor negativo e veja a diferença.",
              "With x positive or zero, |x| = x and it makes no difference. Drag x to a negative value and see the difference."),
      };
    },
    quadrado({ a }) {
      const s = Math.sqrt(a);
      return {
        lhs: [`\\left(\\sqrt{${a}}\\right)^2 ${rel(s)} ${texNum(s)}^2 ${exato(s) ? "=" : "\\approx"} ${a}`, a],
        rhs: [`${a}`, a],
        note: exato(s) ? "" : t(`O decimal ${fmt(s)} é arredondado; ao quadrado dá ${fmt(Number(s.toFixed(4)) ** 2, 8)}, quase ${a}. Com √${a} exata, dá ${a} certinho.`,
                                `The decimal ${fmt(s)} is rounded; squared, it gives ${fmt(Number(s.toFixed(4)) ** 2, 8)}, almost ${a}. With the exact √${a}, it gives exactly ${a}.`),
      };
    },
    potencia({ a, n }) {
      const v = root(a, n);
      return {
        lhs: [rootChain(a, n), v],
        rhs: [`${a}^{1/${n}} ${rel(v)} ${texNum(v)}`, v],
        note: exato(v)
          ? t(`Conferindo: ${fmt(v)} usado ${n} vezes como fator dá ${a}.`, `Checking: ${fmt(v)} used ${n} times as a factor gives ${a}.`)
          : t(`Conferindo: ${fmt(v)} usado ${n} vezes como fator dá quase ${a} (o decimal foi arredondado).`,
              `Checking: ${fmt(v)} used ${n} times as a factor gives almost ${a} (the decimal was rounded).`),
      };
    },
    potenciaM({ a, m, n }) {
      const v = Math.pow(a, m / n);
      return {
        lhs: [`${R(n, `${a}^{${m}}`)} = ${rootChain(a ** m, n)}`, root(a ** m, n)],
        rhs: [`${a}^{${m}/${n}} ${rel(v)} ${texNum(v)}`, v],
        note: m % n === 0 ? t(`Como ${m} é múltiplo de ${n}, a raiz sai exata: ${a}^${m / n}.`, `Since ${m} is a multiple of ${n}, the root comes out exact: ${a}^${m / n}.`) : "",
      };
    },
    produtoN({ a, b, n }) {
      const ra = root(a, n), rb = root(b, n), r = ra * rb;
      return {
        lhs: [`${R(n, `${a} \\cdot ${b}`)} = ${rootChain(a * b, n)}`, root(a * b, n)],
        rhs: [`${R(n, a)} \\cdot ${R(n, b)} ${rel(ra, rb)} ${texNum(ra)} \\cdot ${texNum(rb)} ${rel(ra, rb, r)} ${texNum(r)}`, r],
      };
    },
    quocienteN({ a, b, n }) {
      const l = root(a / b, n), ra = root(a, n), rb = root(b, n), r = ra / rb;
      return {
        lhs: [`${R(n, `\\dfrac{${a}}{${b}}`)} ${rel(l)} ${texNum(l)}`, l],
        rhs: [`\\dfrac{${R(n, a)}}{${R(n, b)}} ${rel(ra, rb)} \\dfrac{${texNum(ra)}}{${texNum(rb)}} ${rel(ra, rb, r)} ${texNum(r)}`, r],
      };
    },
    raizDeRaiz({ a }) {
      const s = Math.sqrt(a), v = Math.sqrt(s);
      return {
        lhs: [`\\sqrt{\\sqrt{${a}}} ${rel(s)} \\sqrt{${texNum(s)}} ${rel(s, v)} ${texNum(v)}`, v],
        rhs: [`${R(4, a)} = ${a}^{1/4} ${rel(v)} ${texNum(v)}`, Math.pow(a, 1 / 4)],
      };
    },
    indice({ x, n }) {
      const p = x ** n, v = root(p, n);
      const par = n % 2 === 0;
      return {
        lhs: [`${R(n, `${paren(x)}^{${n}}`)} = ${R(n, texNum(p))} = ${texNum(v)}`, v],
        rhs: [par ? `|${texNum(x)}| = ${texNum(Math.abs(x))}` : `${texNum(x)}`, par ? Math.abs(x) : x],
        note: par
          ? (x < 0
            ? t(`Índice ${n} é par: o sinal de ${fmt(x)} se perde na potência, e a raiz devolve ${fmt(Math.abs(x))}. Por isso o lado direito é |x|.`,
                `Index ${n} is even: the sign of ${fmt(x)} is lost in the power, and the root gives back ${fmt(Math.abs(x))}. That is why the right side is |x|.`)
            : t(`Índice ${n} é par, então o lado direito é |x|. Com x negativo a diferença aparece.`,
                `Index ${n} is even, so the right side is |x|. With a negative x the difference shows up.`))
          : t(`Índice ${n} é ímpar: potência ímpar guarda o sinal, e a raiz o devolve. O resultado é o próprio x${x < 0 ? ", negativo mesmo" : ""}.`,
              `Index ${n} is odd: an odd power keeps the sign, and the root gives it back. The result is x itself${x < 0 ? ", negative as it is" : ""}.`),
      };
    },
  };

  /* ---------------------------------------------------------------- triângulo */

  function drawTriangle(box, a, b) {
    const W = 300, H = 190, pad = 34;
    const s = Math.min((W - 2 * pad) / b, (H - 2 * pad) / a);
    const x0 = pad, y0 = H - pad, x1 = x0 + b * s, y1 = y0 - a * s;
    const h = Math.hypot(a, b);
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "tri", role: "img",
      "aria-label": t(`Triângulo retângulo com catetos ${a} e ${b} e hipotenusa ${exato(h) ? "" : "de cerca de "}${fmt(h)}`,
                      `Right triangle with legs ${a} and ${b} and hypotenuse ${exato(h) ? "" : "about "}${fmt(h)}`) });
    svg("polygon", { points: `${x0},${y0} ${x1},${y0} ${x0},${y1}`, class: "tri-fill" }, g);
    svg("path", { d: `M${x0},${y0} L${x1},${y0} M${x0},${y0} L${x0},${y1}`, class: "tri-leg" }, g);
    svg("line", { x1: x1, y1: y0, x2: x0, y2: y1, class: "tri-hyp" }, g);
    svg("path", { d: `M${x0 + 10},${y0} V${y0 - 10} H${x0}`, class: "tri-right" }, g);
    const tx = (x, y, txt, cls, anchor = "middle") => {
      const e = svg("text", { x, y, class: cls, "text-anchor": anchor }, g);
      e.textContent = txt;
    };
    tx((x0 + x1) / 2, y0 + 20, `b = ${b}`, "tri-label");
    tx(x0 - 8, (y0 + y1) / 2 + 4, `a = ${a}`, "tri-label", "end");
    // Duas casas no desenho: "=" só quando a hipotenusa é inteira.
    tx((x0 + x1) / 2 + 10, (y0 + y1) / 2 - 8, `√(a² + b²) ${isInt(h) ? "=" : "≈"} ${fmt(h, 2)}`, "tri-label is-hi", "start");
    box.replaceChildren(g);
  }

  /* ---------------------------------------------------------------- figura do início */

  function initIntro(section) {
    const range = section.querySelector("input[name=area]");
    const out = section.querySelector(".intro-value");
    const figure = section.querySelector(".intro-figure");
    const text = section.querySelector(".intro-text");
    const tabs = Array.from(section.querySelectorAll("[data-indice]"));
    let n = 2;

    function draw() {
      const a = Number(range.value);
      out.textContent = fmt(a);
      const s = root(a, n);
      const inteira = isInt(s);
      const W = 330, H = 260;
      const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "intro-svg", role: "img" });
      if (n === 2) {
        // Ancorado no canto inferior esquerdo, com os quadrados perfeitos
        // vizinhos tracejados: dá para ver √a entre dois inteiros.
        // A escala acompanha a: o maior quadrado tracejado ocupa a figura, e a
        // grade mostra as unidades.
        const lo = Math.floor(s + 1e-9);
        const u = Math.min(60, 230 / (inteira ? lo : lo + 1));
        const x0 = 8, y0 = H - 4; // sobra espaço à direita para os rótulos
        const L = s * u;
        g.setAttribute("aria-label", t(`Quadrado de área ${a} e lado ${inteira ? "" : "de cerca de "}${fmt(s)}`, `Square of area ${a} and side ${inteira ? "" : "about "}${fmt(s)}`));
        svg("rect", { x: x0, y: y0 - L, width: L, height: L, class: "sq-fill" }, g);
        for (let i = 1; i < s; i++) {
          svg("line", { x1: x0 + i * u, y1: y0, x2: x0 + i * u, y2: y0 - L, class: "sq-grid" }, g);
          svg("line", { x1: x0, y1: y0 - i * u, x2: x0 + L, y2: y0 - i * u, class: "sq-grid" }, g);
        }
        if (!inteira) {
          [lo, lo + 1].forEach(v => {
            if (v < 1) return;
            svg("rect", { x: x0, y: y0 - v * u, width: v * u, height: v * u, class: "sq-ref" }, g);
            const tt = svg("text", { x: x0 + Math.max(v * u, L) + 6, y: y0 - v * u + 4, class: "tri-label" }, g);
            tt.textContent = `${v}×${v} = ${v * v}`;
          });
        }
        svg("rect", { x: x0, y: y0 - L, width: L, height: L, class: "sq-edge" }, g);
        const lab = svg("text", { x: x0 + L / 2, y: y0 - L - 8, class: "tri-label is-hi", "text-anchor": "middle" }, g);
        lab.textContent = `${t("lado", "side")} ${inteira ? "=" : "≈"} ${fmt(s, 2)}`;
      } else {
        const u = 36;
        const L = s * u, d = L * 0.45;
        const x0 = (W - L - d) / 2, y0 = (H + L - d) / 2 + 8;
        g.setAttribute("aria-label", t(`Cubo de volume ${a} e aresta ${inteira ? "" : "de cerca de "}${fmt(s)}`, `Cube of volume ${a} and edge ${inteira ? "" : "about "}${fmt(s)}`));
        const P = (x, y) => `${x},${y}`;
        svg("polygon", { class: "cube-top", points: [P(x0, y0 - L), P(x0 + d, y0 - L - d), P(x0 + L + d, y0 - L - d), P(x0 + L, y0 - L)].join(" ") }, g);
        svg("polygon", { class: "cube-side", points: [P(x0 + L, y0), P(x0 + L, y0 - L), P(x0 + L + d, y0 - L - d), P(x0 + L + d, y0 - d)].join(" ") }, g);
        svg("rect", { class: "sq-fill sq-edge", x: x0, y: y0 - L, width: L, height: L }, g);
        const lab = svg("text", { x: x0 + L / 2, y: y0 + 18, class: "tri-label is-hi", "text-anchor": "middle" }, g);
        lab.textContent = `${t("aresta", "edge")} = ∛${a} ${inteira ? "=" : "≈"} ${fmt(s, 2)}`;
      }
      figure.replaceChildren(g);

      const lo = Math.floor(s + 1e-9), hi = lo + 1;
      const pow = v => v ** n;
      const word = n === 2 ? t("quadrado", "square") : t("cubo", "cube");
      const sym = n === 2 ? "√" : "∛";
      // Duas casas no produto de conferência: 3,46 × 3,46 ≈ 12.
      const vezes = Array(n).fill(fmt(s, 2)).join(" × ");
      text.replaceChildren();
      const eq = inteira ? "=" : "≈";
      // A raiz mais próxima: compara as distâncias entre as raízes, não entre
      // as potências (∛4 ≈ 1,587 está mais perto de 2, embora 4 esteja mais
      // perto de 1 = 1³ que de 8 = 2³).
      const perto = s - lo < hi - s ? lo : hi;
      const p1 = el("p");
      p1.innerHTML = n === 2
        ? t(`Um quadrado de <strong>área ${fmt(a)}</strong> tem lado <strong>√${a} ${eq} ${fmt(s)}</strong>, porque ${vezes} ${eq} ${fmt(a)}.`,
            `A square of <strong>area ${fmt(a)}</strong> has side <strong>√${a} ${eq} ${fmt(s)}</strong>, because ${vezes} ${eq} ${fmt(a)}.`)
        : t(`Um cubo de <strong>volume ${fmt(a)}</strong> tem aresta <strong>∛${a} ${eq} ${fmt(s)}</strong>, porque ${vezes} ${eq} ${fmt(a)}.`,
            `A cube of <strong>volume ${fmt(a)}</strong> has edge <strong>∛${a} ${eq} ${fmt(s)}</strong>, because ${vezes} ${eq} ${fmt(a)}.`);
      const p2 = el("p");
      p2.innerHTML = inteira
        ? t(`${fmt(a)} é um <strong>${word} perfeito</strong>: ${Array(n).fill(lo).join(" × ")} = ${fmt(a)}, então a raiz é exata.`,
            `${fmt(a)} is a <strong>perfect ${word}</strong>: ${Array(n).fill(lo).join(" × ")} = ${fmt(a)}, so the root is exact.`)
        : t(`${fmt(a)} não é ${word} perfeito. Ele fica entre ${pow(lo)} e ${pow(hi)}, então ${sym}${a} fica entre <strong>${lo} e ${hi}</strong> — mais perto de ${perto}. É o jeito de estimar uma raiz de cabeça.`,
            `${fmt(a)} is not a perfect ${word}. It lies between ${pow(lo)} and ${pow(hi)}, so ${sym}${a} lies between <strong>${lo} and ${hi}</strong> — closer to ${perto}. That is how to estimate a root in your head.`);
      text.append(p1, p2);
    }

    tabs.forEach(tb => tb.addEventListener("click", () => {
      n = Number(tb.dataset.indice);
      tabs.forEach(u => u.setAttribute("aria-pressed", String(u === tb)));
      range.max = n === 2 ? 144 : 125;
      if (Number(range.value) > range.max) range.value = range.max;
      draw();
    }));
    range.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- simplificar */

  function initSimplify(section) {
    const inN = section.querySelector("input[name=N]");
    const inIdx = section.querySelector("select[name=indice]");
    const result = section.querySelector(".calc-result");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    if (q.has("N")) inN.value = q.get("N");
    if (q.has("indice") && ["2", "3", "4", "5", "6"].includes(q.get("indice"))) inIdx.value = q.get("indice");

    function update() {
      const raw = inN.value.trim();
      const n = Number(inIdx.value);
      const N = Number(raw);
      steps.replaceChildren();
      const bad = !/^\d+$/.test(raw) || N < 1 || N > 1e9;
      inN.setAttribute("aria-invalid", String(bad));
      section.classList.toggle("has-error", bad);
      if (bad) {
        result.textContent = "";
        note.textContent = t(`Digite um número inteiro de 1 a ${fmt(1e9)}, sem pontos.`, `Type a whole number from 1 to ${fmt(1e9)}, without separators.`);
        return;
      }
      const fs = factor(N);
      const { k, r } = simplify(N, n);
      const add = (text, src) => {
        const li = el("li");
        li.appendChild(el("span", null, text));
        if (src) { const m = el("span", "calc-math"); math(m, src); li.appendChild(m); }
        steps.appendChild(li);
      };
      if (N === 1) {
        add(t("1 não tem fatores primos, e 1 usado como fator qualquer número de vezes dá 1.",
              "1 has no prime factors, and 1 used as a factor any number of times gives 1."), `${R(n, "1")} = 1`);
      } else {
        const fTex = Array.from(fs).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : `${p}`)).join(" \\cdot ");
        // Cada primo: o que sai (expoente ÷ índice) e o que fica (o resto).
        const parts = Array.from(fs).map(([p, e]) => {
          const sai = Math.floor(e / n), fica = e % n;
          const pieces = [];
          if (sai) pieces.push(tone(sai > 1 ? `(${p}^{${sai}})^{${n}}` : `${p}^{${n}}`, 1));
          if (fica) pieces.push(fica > 1 ? `${p}^{${fica}}` : `${p}`);
          return pieces.join(" \\cdot ");
        });
        add(t("Fatore o número em primos:", "Factor the number into primes:"), `${texNum(N)} = ${fTex}`);
        add(t(`Em cada primo, separe grupos de ${n} (o índice). Cada grupo completo pode sair da raiz; o que não completa um grupo fica dentro:`,
              `For each prime, split off groups of ${n} (the index). Each complete group can leave the root; whatever does not fill a group stays inside:`),
          `${R(n, texNum(N))} = ${R(n, parts.join(" \\cdot "))}`);
        add(t("Tire os grupos completos — cada um sai como uma única cópia do primo:",
              "Take out the complete groups — each one leaves as a single copy of the prime:"),
          `${R(n, texNum(N))} = ${radTex(N, n)}`);
      }

      // Sem nada para tirar, "√30 = √30" não diz nada: vai só o valor.
      const v = root(N, n);
      const head = k === 1 && r !== 1 ? tone(R(n, texNum(N)), 1) : `${R(n, texNum(N))} = ${tone(radTex(N, n), 1)}`;
      math(result, `${head}${isInt(v) ? "" : ` ${rel(v)} ${texNum(v)}`}`);
      const perfeita = n === 2 ? t("um quadrado perfeito", "a perfect square") : n === 3 ? t("um cubo perfeito", "a perfect cube") : t(`uma potência perfeita de expoente ${n}`, `a perfect ${n}th power`);
      const sup = { 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶" }[n];
      note.textContent = r === 1
        ? t(`${fmt(N)} é ${perfeita}: a raiz é exata, ${fmt(k)}.`, `${fmt(N)} is ${perfeita}: the root is exact, ${fmt(k)}.`)
        : k === 1
          ? t(`Nenhum primo aparece ${n} vezes ou mais: a raiz já está na forma mais simples.`, `No prime appears ${n} or more times: the root is already in its simplest form.`)
          : t(`Confira: ${fmt(k)}${sup} × ${fmt(r)} = ${fmt(k ** n)} × ${fmt(r)} = ${fmt(N)}.`, `Check: ${fmt(k)}${sup} × ${fmt(r)} = ${fmt(k ** n)} × ${fmt(r)} = ${fmt(N)}.`);

      saveParams({ N: raw, indice: n });
    }

    section.addEventListener("input", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      const [N, n] = btn.dataset.exemplo.split(":");
      inN.value = N;
      inIdx.value = n;
      update();
    }));
    update();
  }

  Licao.renderTex();
  const intro = document.querySelector(".intro");
  if (intro) initIntro(intro);
  const simp = document.querySelector(".calc[data-calc=simplificar]");
  if (simp) initSimplify(simp);
  Licao.regras(VARS, RULES);
})();
