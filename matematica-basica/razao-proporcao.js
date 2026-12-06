/* Razão e proporção: os copos de suco do início (a mesma razão em
 * quantidades diferentes), a calculadora de proporção direta ou inversa
 * e os cards de regra. Os utilitários vêm de licao.js, e as frases saem na
 * língua da página (Licao.t): na página em inglês, ponto decimal.
 */
(() => {
  const { t, EN, fmt, texNum, tone, math, el, svg, saveParams } = Licao;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

  /* ---------------------------------------------------------------- copos */

  function initCopos(section) {
    const ins = {}, outs = {};
    ["sa", "sb", "sk"].forEach(k => {
      ins[k] = section.querySelector(`input[name=${k}]`);
      outs[k] = section.querySelector(`.out-${k}`);
    });
    const fig = section.querySelector(".copos-fig");
    const eq = section.querySelector(".copos-eq");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    Object.entries(ins).forEach(([k, i]) => { if (q.has(k)) i.value = q.get(k); });

    function draw() {
      const a = Number(ins.sa.value), b = Number(ins.sb.value), k = Number(ins.sk.value);
      Object.entries(outs).forEach(([key, o]) => { o.textContent = ins[key].value; });
      const n = a + b, U = 16, GW = 54, G = 18;
      const W = k * GW + (k - 1) * G, H = 10 * U + 8;
      const g = svg("svg", { viewBox: `-2 -2 ${W + 4} ${H + 4}`, class: "copos-svg", role: "img",
        "aria-label": t(`${k} ${k === 1 ? "copo" : "copos"}, cada um com ${a} partes de suco e ${b} de água`,
          `${k} ${k === 1 ? "glass" : "glasses"}, each with ${a} parts juice and ${b} parts water`) });
      for (let c = 0; c < k; c++) {
        const x0 = c * (GW + G);
        // De baixo para cima: a partes de suco, b de água.
        for (let i = 0; i < n; i++) {
          const h = (10 * U) / n;
          svg("rect", { x: x0 + 3, y: H - 4 - (i + 1) * h, width: GW - 6, height: h - 1, class: i < a ? "copo-suco" : "copo-agua" }, g);
        }
        svg("path", { d: `M${x0},0 L${x0 + 2},${H} L${x0 + GW - 2},${H} L${x0 + GW},0`, class: "copo" }, g);
      }
      fig.replaceChildren(g);
      const m = gcd(a, b);
      const exata = Licao.isInt(a / b * 1e4);
      math(eq, `\\displaystyle \\frac{${tone(a, 2)}}{${tone(b, 5)}}${m > 1 ? ` = \\frac{${a / m}}{${b / m}}` : ""} = \\frac{${tone(k * a, 2)}}{${tone(k * b, 5)}}${exata ? ` = ${texNum(a / b)}` : ` \\approx ${texNum(a / b, 3)}`}`);
      // O texto usa o mesmo arredondamento da fórmula: 4 casas se a divisão termina, senão 3 e "cerca de".
      const porParte = exata ? fmt(a / b, 4) : t(`cerca de ${fmt(a / b, 3)}`, `about ${fmt(a / b, 3)}`);
      const pct = fmt(a / n * 100, 1);
      const pctExato = Licao.isInt(a / n * 1000);
      text.innerHTML = t(
        `<p>A <strong>razão</strong> entre suco e água é ${a} para ${b} — escreve-se ${a} : ${b} ou ${a}/${b}. ${m > 1 ? `Como fração, simplifica: ${a}/${b} = ${a / m}/${b / m}, e o gosto é o mesmo de ${a / m} ${a / m === 1 ? "parte" : "partes"} de suco para ${b / m} de água. ` : ""}Ela diz quanto há de um <strong>para cada</strong> unidade do outro: ${porParte} de suco por parte de água.</p>`
          + `<p>${k === 1 ? "Aumente o número de copos:" : `Com ${k} copos, são ${k * a} partes de suco e ${k * b} de água —`} as quantidades mudam, a razão não. ${a}/${b} = ${k * a}/${k * b} é uma <strong>proporção</strong>: uma igualdade entre duas razões.${k > 1 ? ` E, de todo o líquido, o suco é sempre ${a}/${n} = ${pctExato ? "" : "cerca de "}${pct}% — repare que a razão suco : água (${a} : ${b}) não é a fração do suco no total (${a}/${n}).` : ""}</p>`,
        `<p>The <strong>ratio</strong> of juice to water is ${a} to ${b} — written ${a} : ${b} or ${a}/${b}. ${m > 1 ? `As a fraction, it simplifies: ${a}/${b} = ${a / m}/${b / m}, and it tastes the same as ${a / m} ${a / m === 1 ? "part" : "parts"} juice to ${b / m} water. ` : ""}It tells how much there is of one <strong>for each</strong> unit of the other: ${porParte} parts juice per part water.</p>`
          + `<p>${k === 1 ? "Increase the number of glasses:" : `With ${k} glasses, there are ${k * a} parts juice and ${k * b} parts water —`} the amounts change, the ratio does not. ${a}/${b} = ${k * a}/${k * b} is a <strong>proportion</strong>: an equation between two ratios.${k > 1 ? ` And, of all the liquid, juice is always ${a}/${n} = ${pctExato ? "" : "about "}${pct}% — notice that the juice : water ratio (${a} : ${b}) is not the fraction of juice in the total (${a}/${n}).` : ""}</p>`);
      saveParams({ sa: a, sb: b, sk: k });
    }

    section.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- regra de três */

  function initCalc(section) {
    const ins = ["pa", "pb", "pc"].map(n => section.querySelector(`input[name=${n}]`));
    const tipo = section.querySelector("select[name=tipo]");
    const result = section.querySelector(".calc-result");
    const tabela = section.querySelector(".prop-table");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    ins.forEach(i => { if (q.has(i.name)) i.value = q.get(i.name); });
    if (q.has("tipo") && ["direta", "inversa"].includes(q.get("tipo"))) tipo.value = q.get("tipo");
    // Até 9 algarismos inteiros e 4 casas; vírgula decimal em PT, ponto em EN.
    const RE = EN ? /^\d{1,9}(\.\d{1,4})?$/ : /^\d{1,9}(,\d{1,4})?$/;
    // Cada número vira um inteiro exato em décimos de milésimo (×10⁴): as
    // contas são feitas com BigInt e só o resultado é arredondado, sem o erro
    // do ponto flutuante (9 algarismos vezes 9 algarismos passa de 2⁵³).
    const ESC = 10000n;
    const lerExato = s => {
      const v = s.trim();
      if (!RE.test(v)) return null;
      const [i, d = ""] = v.split(/[.,]/);
      return BigInt(i) * ESC + BigInt(d.padEnd(4, "0"));
    };
    const fmtInt = n => new Intl.NumberFormat(EN ? "en-US" : "pt-BR").format(n);
    // A fração n/d (BigInt, positiva) em até 4 casas, arredondada (meio para cima),
    // sem zeros à direita; `exato` diz se as 4 casas bastam.
    function rat(n, d) {
      const q = (n * ESC * 2n + d) / (2n * d); // round(n/d · 10⁴)
      const ip = q / ESC, fp = (q % ESC).toString().padStart(4, "0").replace(/0+$/, "");
      const txt = fmtInt(ip) + (fp ? (EN ? "." : ",") + fp : "");
      return { txt, tex: txt.replace(/[.,]/g, c => `{${c}}`), exato: (n * ESC) % d === 0n };
    }
    const sinal = r => (r.exato ? "=" : "\\approx");
    const cmp = (p, q) => (p > q ? 1 : p < q ? -1 : 0);
    const sentido = c => (c > 0 ? t("↑ aumenta", "↑ increases") : c < 0 ? t("↓ diminui", "↓ decreases") : t("= igual", "= same"));

    function update() {
      saveParams({ ...Object.fromEntries(ins.map(i => [i.name, i.value.trim()])), tipo: tipo.value });
      const vals = ins.map(i => lerExato(i.value));
      ins.forEach((i, k) => i.setAttribute("aria-invalid", String(vals[k] === null || vals[k] === 0n)));
      steps.replaceChildren();
      const bad = vals.some(v => v === null || v === 0n);
      section.classList.toggle("has-error", bad);
      if (bad) {
        result.textContent = "";
        tabela.replaceChildren();
        note.textContent = t("Digite três números positivos (maiores que zero), com vírgula nos decimais e até 4 casas.",
          "Enter three positive numbers (greater than zero), with a decimal point and up to 4 decimal places.");
        return;
      }
      const [A, B, C] = vals; // valores × 10⁴
      const direta = tipo.value === "direta";
      // a = A/10⁴ etc. Direta: x = b·c/a = B·C/(A·10⁴). Inversa: x = a·b/c = A·B/(C·10⁴).
      const xn = direta ? B * C : A * B, xd = (direta ? A : C) * ESC;
      const a = rat(A, ESC), b = rat(B, ESC), c = rat(C, ESC);
      const x = rat(xn, xd);
      const prod = rat(xn, ESC * ESC); // b·c (direta) ou a·b (inversa)
      const div = direta ? a : c;

      // A tabela: as duas grandezas em colunas, com as setas no mesmo sentido ou não.
      const thead = el("thead"), hr = el("tr");
      ["", t("Grandeza 1", "Quantity 1"), t("Grandeza 2", "Quantity 2")].forEach(h => hr.appendChild(el("th", null, h)));
      thead.appendChild(hr);
      const tb = el("tbody");
      [[t("Situação conhecida", "Known situation"), a.txt, b.txt], [t("Situação nova", "New situation"), c.txt, "x"]].forEach(r => {
        const tr = el("tr");
        r.forEach((v, i) => tr.appendChild(el("td", i === 2 && v === "x" ? "is-x" : null, v)));
        tb.appendChild(tr);
      });
      const s1 = cmp(C, A), s2 = cmp(xn, B * xd / ESC);
      const tf = el("tfoot"), fr = el("tr");
      fr.append(el("td", null, t("Sentido", "Direction")), el("td", null, sentido(s1)), el("td", null, sentido(s2)));
      tf.appendChild(fr);
      tabela.replaceChildren(thead, tb, tf);

      const add = (html, src) => {
        const li = el("li");
        const p = el("span");
        p.innerHTML = html;
        li.appendChild(p);
        if (src) { const mm = el("span", "calc-math"); math(mm, src); li.appendChild(mm); }
        steps.appendChild(li);
      };
      if (direta) {
        add(t(`<strong>Diretamente proporcionais:</strong> quando uma dobra, a outra dobra. A razão entre elas é a mesma nas duas situações.`,
          `<strong>Directly proportional:</strong> when one doubles, the other doubles. The ratio between them is the same in both situations.`), `\\frac{${a.tex}}{${b.tex}} = \\frac{${c.tex}}{x}`);
        add(t(`Multiplique cruzado: o produto dos extremos é igual ao produto dos meios.`,
          `Cross-multiply: the two cross products are equal.`), `${a.tex} \\cdot x = ${b.tex} \\cdot ${c.tex} ${sinal(prod)} ${prod.tex}`);
      } else {
        add(t(`<strong>Inversamente proporcionais:</strong> quando uma dobra, a outra cai pela metade. O que fica igual é o <strong>produto</strong>.`,
          `<strong>Inversely proportional:</strong> when one doubles, the other is halved. What stays the same is the <strong>product</strong>.`), `${a.tex} \\cdot ${b.tex} = ${c.tex} \\cdot x`);
        add(t(`Calcule o produto conhecido.`, `Work out the known product.`), `${c.tex} \\cdot x ${sinal(prod)} ${prod.tex}`);
      }
      // A divisão usa o produto completo; se ele aparece arredondado, o passo diz isso.
      add(t(`Divida pelo número que multiplica o x${prod.exato ? "" : " (com o produto completo, não o arredondado)"}.`,
        `Divide by the number multiplying x${prod.exato ? "" : " (using the full product, not the rounded one)"}.`),
        `x ${prod.exato ? "=" : "\\approx"} \\frac{${prod.tex}}{${div.tex}} ${sinal(x)} ${tone(x.tex, 1)}`);
      const arred = x.exato ? "" : t(" (arredondado em 4 casas)", " (rounded to 4 places)");
      const mant = direta ? rat(B, A) : prod;
      add(t(`<strong>Confira o sentido.</strong> A grandeza 1 ${s1 > 0 ? "aumentou" : s1 < 0 ? "diminuiu" : "ficou igual"} (${a.txt} → ${c.txt}); numa proporção ${direta ? "direta, a 2 vai junto" : "inversa, a 2 vai ao contrário"}: ${b.txt} → ${x.txt}${arred}. ${direta ? `A razão grandeza 2 ÷ grandeza 1 se manteve: ${mant.exato ? "" : "cerca de "}${mant.txt}.` : `O produto se manteve: ${mant.exato ? "" : "cerca de "}${mant.txt}.`}`,
        `<strong>Check the direction.</strong> Quantity 1 ${s1 > 0 ? "increased" : s1 < 0 ? "decreased" : "stayed the same"} (${a.txt} → ${c.txt}); in ${direta ? "a direct proportion, quantity 2 goes the same way" : "an inverse proportion, quantity 2 goes the opposite way"}: ${b.txt} → ${x.txt}${arred}. ${direta ? `The ratio quantity 2 ÷ quantity 1 stayed the same: ${mant.exato ? "" : "about "}${mant.txt}.` : `The product stayed the same: ${mant.exato ? "" : "about "}${mant.txt}.`}`), null);
      math(result, `x ${sinal(x)} ${tone(x.tex, 1)}`);
      const outro = direta ? rat(A * B, C * ESC) : rat(B * C, A * ESC);
      note.innerHTML = t(`Errou o tipo? Com proporção ${direta ? "inversa" : "direta"}, daria ${outro.exato ? "" : "cerca de "}${outro.txt}. A pergunta a fazer é sempre: se uma grandeza dobrar, a outra dobra ou cai pela metade? E se não fizer nenhuma das duas, a regra de três não serve. Mais sobre a <a href="/formulas/regra-de-tres.html">regra de três</a>.`,
        `Wrong type? With ${direta ? "inverse" : "direct"} proportion, it would be ${outro.exato ? "" : "about "}${outro.txt}. The question to ask is always: if one quantity doubles, does the other double or halve? If it does neither, cross-multiplying does not apply. More on the <a href="/formulas/regra-de-tres.html">rule of three</a> (in Portuguese).`);
    }

    section.addEventListener("input", update);
    tipo.addEventListener("change", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      const v = btn.dataset.exemplo.split(";");
      ins.forEach((i, k) => { i.value = v[k]; });
      tipo.value = v[3];
      update();
    }));
    update();
  }

  /* ---------------------------------------------------------------- regras */

  const VARS = {
    a: { min: 1, max: 9, value: 2 },
    b: { min: 1, max: 9, value: 3 },
    k: { min: 2, max: 6, value: 4 },
  };
  const RULES = {
    equivalente({ a, b, k }) {
      return {
        lhs: [`\\frac{${a}}{${b}} ${Licao.sgn(a / b * 1e4)} ${texNum(a / b)}`, a / b],
        rhs: [`\\frac{${k} \\cdot ${a}}{${k} \\cdot ${b}} = \\frac{${k * a}}{${k * b}} ${Licao.sgn(a / b * 1e4)} ${texNum(a / b)}`, (k * a) / (k * b)],
        note: t("Multiplicar os dois termos pelo mesmo número (diferente de zero) dá uma razão equivalente — é o mesmo que ampliar a receita.",
          "Multiplying both terms by the same (nonzero) number gives an equivalent ratio — it is the same as scaling up the recipe."),
      };
    },
    cruzado({ a, b, k }) {
      return {
        lhs: [`${a} \\cdot ${k * b} = ${a * k * b}`, a * k * b],
        rhs: [`${b} \\cdot ${k * a} = ${b * k * a}`, b * k * a],
        note: t(`Em ${a}/${b} = ${k * a}/${k * b}, o produto dos extremos (${a} e ${k * b}) é igual ao dos meios (${b} e ${k * a}). É isso que a “multiplicação cruzada” usa.`,
          `In ${a}/${b} = ${k * a}/${k * b}, the cross products (${a} × ${k * b} and ${b} × ${k * a}) are equal. That is what “cross-multiplication” uses.`),
      };
    },
    somar({ a, b, k }) {
      return {
        lhs: [`\\frac{${a}}{${b}} ${Licao.sgn(a / b * 1e4)} ${texNum(a / b)}`, a / b],
        rhs: [`\\frac{${a} + ${k}}{${b} + ${k}} = \\frac{${a + k}}{${b + k}} ${Licao.sgn((a + k) / (b + k) * 1e4)} ${texNum((a + k) / (b + k))}`, (a + k) / (b + k)],
        note: a === b
          ? t("Com a = b, coincide (as duas razões dão 1). Mude os valores.", "With a = b, they match (both ratios are 1). Change the values.")
          : t(`Somar ${k} aos dois termos muda a razão: na receita, pôr ${k} de suco e ${k} de água a mais muda o gosto.`,
            `Adding ${k} to both terms changes the ratio: in the recipe, adding ${k} more juice and ${k} more water changes the taste.`),
      };
    },
  };

  Licao.renderTex();
  const copos = document.querySelector("#copos");
  if (copos) initCopos(copos);
  const calc = document.querySelector("#calc");
  if (calc) initCalc(calc);
  Licao.regras(VARS, RULES);
})();
