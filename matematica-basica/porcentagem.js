/* Porcentagem: o quadro de 100 do início, a calculadora com os seis
 * problemas de sempre (parte, aumento, desconto, quanto por cento, variação
 * e valor antes do aumento) e os cards de aumentos sucessivos. Os
 * utilitários vêm de licao.js. Serve às duas línguas: a página em inglês tem
 * <html lang="en"> e usa ponto decimal.
 *
 * A calculadora faz as contas com frações exatas de inteiros (BigInt): as
 * entradas têm até 4 casas decimais, então todo resultado é uma fração, e o
 * "=" ou "≈" sai de uma conta exata, não de uma comparação em ponto
 * flutuante (que falha com números grandes, como 999.999.999 × 1,0001).
 */
(() => {
  const { EN, t, fmt, texNum, tone, math, el, svg, saveParams } = Licao;

  /* ---------------------------------------------------------------- frações exatas */

  const babs = x => (x < 0n ? -x : x);
  const bgcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a || 1n; };
  // n/d irredutível, com o sinal no numerador.
  const Q = (n, d = 1n) => {
    if (d < 0n) { n = -n; d = -d; }
    const g = bgcd(n, d);
    return { n: n / g, d: d / g };
  };
  const add = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d);
  const sub = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
  const mul = (x, y) => Q(x.n * y.n, x.d * y.d);
  const div = (x, y) => Q(x.n * y.d, x.d * y.n); // quem chama garante y ≠ 0
  const ONE = Q(1n), CEM = Q(100n);
  const sign = x => (x.n > 0n ? 1 : x.n < 0n ? -1 : 0);
  const iguala = (x, k) => x.n === BigInt(k) && x.d === 1n;
  // x escrito com k casas decimais é o valor exato?
  const exato = (x, k) => (x.n * 10n ** BigInt(k)) % x.d === 0n;

  // x arredondado para k casas (metade para longe do zero, como o Intl),
  // com o ponto de milhar e a vírgula decimal da língua e o sinal −.
  function str(x, k = 4) {
    const s = 10n ** BigInt(k);
    const m = babs(x.n) * s;
    let q = m / x.d;
    if (2n * (m % x.d) >= x.d) q += 1n;
    if (q === 0n) return "0";
    const ip = (q / s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".");
    const fp = (q % s).toString().padStart(k, "0").replace(/0+$/, "");
    return (x.n < 0n ? "−" : "") + ip + (fp ? (EN ? "." : ",") + fp : "");
  }
  const tex = (x, k = 4) => str(x, k).replace(/[.,]/g, c => `{${c}}`);
  const ptex = (x, k = 4) => (sign(x) < 0 ? `(${tex(x, k)})` : tex(x, k));
  const pct = (x, k = 2) => `${str(x, k)}%`;
  // "=" quando o número cabe nas casas mostradas; "≈" quando foi arredondado.
  const eq = (x, k = 4) => (exato(x, k) ? "=" : "\\approx");
  const eqt = (x, k = 4) => (exato(x, k) ? "=" : "≈");
  const cerca = (x, k = 4) => (exato(x, k) ? "" : t("cerca de ", "about "));

  // Entrada: até 9 algarismos inteiros e 4 decimais, com a vírgula (PT) ou o
  // ponto (EN) decimal e sem separador de milhar. Devolve a fração exata.
  const RE = EN ? /^([-−]?)(\d{1,9})(?:\.(\d{1,4}))?$/ : /^([-−]?)(\d{1,9})(?:,(\d{1,4}))?$/;
  function lerNumero(s) {
    const m = RE.exec(s.trim());
    if (!m) return null;
    const frac = (m[3] || "").padEnd(4, "0");
    const n = BigInt(m[2] + frac);
    return Q(m[1] ? -n : n, 10000n);
  }

  /* ---------------------------------------------------------------- quadro do início */

  function initQuadro(section) {
    const inP = section.querySelector("input[name=pp]");
    const inV = section.querySelector("input[name=vv]");
    const outP = section.querySelector(".out-pp");
    const outV = section.querySelector(".out-vv");
    const fig = section.querySelector(".pct-figure");
    const eqBox = section.querySelector(".pct-eq");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    if (q.has("pp")) inP.value = q.get("pp");
    if (q.has("vv")) inV.value = q.get("vv");

    function draw() {
      // Os controles dão p inteiro de 0 a 100 e V múltiplo de 10: as contas
      // abaixo têm no máximo 2 casas decimais e saem exatas.
      const p = Number(inP.value), V = Number(inV.value);
      const P = Q(BigInt(p)), VV = Q(BigInt(V));
      const dp = div(P, CEM), r = mul(dp, VV), parte = div(VV, CEM);
      outP.textContent = `${p}%`;
      outV.textContent = fmt(V);
      const g = svg("svg", {
        viewBox: "0 0 200 200", class: "pct-svg", role: "img",
        "aria-label": t(`${p} de 100 ${p === 1 ? "quadradinho pintado" : "quadradinhos pintados"}`, `${p} of 100 ${p === 1 ? "small square" : "small squares"} shaded`),
      });
      for (let i = 0; i < 100; i++) {
        const row = Math.floor(i / 10), col = i % 10;
        svg("rect", { x: col * 20 + 1, y: row * 20 + 1, width: 18, height: 18, rx: 3, class: `pct-cell${i < p ? " is-on" : ""}` }, g);
      }
      fig.replaceChildren(g);
      math(eqBox, `\\displaystyle ${tone(`${p}\\%`, 2)} \\text{ ${t("de", "of")} } ${tone(tex(VV), 5)} = \\frac{${p}}{100} \\times ${tex(VV)} = ${tex(dp)} \\times ${tex(VV)} = ${tone(tex(r), 1)}`);
      text.innerHTML = t(
        `<p><strong>Por cento</strong> quer dizer “a cada cem”: ${p}% são ${p} de cada 100, ou ${p} ${p === 1 ? "quadradinho pintado" : "quadradinhos pintados"} num quadro de 100. Como fração, ${p}/100; como decimal, ${str(dp)}.</p>`
        + `<p>Para ${p}% de ${str(VV)}, imagine o ${str(VV)} repartido em 100 partes iguais de ${str(parte)} e pegue ${p} delas: <strong>${str(r)}</strong>.</p>`,
        `<p><strong>Per cent</strong> means “per hundred”: ${p}% is ${p} out of every 100, or ${p} ${p === 1 ? "small square" : "small squares"} shaded on a grid of 100. As a fraction, ${p}/100; as a decimal, ${str(dp)}.</p>`
        + `<p>For ${p}% of ${str(VV)}, picture ${str(VV)} split into 100 equal parts of ${str(parte)} and take ${p} of them: <strong>${str(r)}</strong>.</p>`);
      saveParams({ pp: p, vv: V });
    }

    section.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- calculadora */

  const DE = t("de", "of");

  // Rótulos dos dois campos e a conta de cada modo. x e y chegam como
  // frações exatas; 4 casas para valores, 6 para p/100 e para o fator (p tem
  // até 4 casas, então p/100 tem até 6 e sai sempre exato), 2 para
  // porcentagens calculadas.
  const MODOS = {
    parte: {
      labels: [t("Porcentagem (%)", "Percentage (%)"), t("do valor", "of the value")],
      solve(p, V) {
        const dp = div(p, CEM), r = mul(dp, V);
        return {
          result: `${tex(p)}\\% \\text{ ${DE} } ${tex(V)} ${eq(r)} ${tone(tex(r), 1)}`,
          steps: [
            [t(`Porcentagem é fração de 100: ${pct(p, 4)} = ${str(p)}/100 = ${str(dp, 6)}.`,
               `A percentage is a fraction of 100: ${pct(p, 4)} = ${str(p)}/100 = ${str(dp, 6)}.`),
             `${tex(p)}\\% = \\frac{${tex(p)}}{100} = ${tex(dp, 6)}`],
            [t("“De” é multiplicação: multiplique o valor por esse decimal.", "“Of” means multiplication: multiply the value by that decimal."),
             `${tex(dp, 6)} \\times ${ptex(V)} ${eq(r)} ${tone(tex(r), 1)}`],
          ],
          note: iguala(p, 10) ? t("Atalho: 10% é dividir por 10, e a vírgula anda uma casa para a esquerda.", "Shortcut: 10% is dividing by 10, so the decimal point moves one place to the left.")
            : iguala(p, 50) ? t("Atalho: 50% é a metade.", "Shortcut: 50% is half.")
            : iguala(p, 25) ? t("Atalho: 25% é a quarta parte, a metade da metade.", "Shortcut: 25% is a quarter, half of a half.")
            : "",
        };
      },
    },
    aumento: {
      labels: [t("Valor", "Value"), t("Aumento (%)", "Increase (%)")],
      solve(V, p) {
        if (sign(add(CEM, p)) < 0) return { err: t("Um aumento abaixo de −100% deixaria o valor com o sinal trocado. Para uma queda, use um aumento negativo entre −100% e 0%, ou a pergunta do desconto.", "An increase below −100% would flip the value’s sign. For a fall, use a negative increase between −100% and 0%, or the discount question.") };
        const f = add(ONE, div(p, CEM)), r = mul(V, f), inc = mul(V, div(p, CEM));
        // V + inc, ou V − |inc| quando o aumento é negativo (nada de "1 + −1").
        const soma = sign(inc) < 0 ? `${str(V)} − ${str(Q(-inc.n, inc.d))}` : `${str(V)} + ${str(inc)}`;
        return {
          result: `${tex(V)} + ${ptex(p)}\\% ${eq(r)} ${tone(tex(r), 1)}`,
          steps: [
            [t(`O valor novo é o valor todo (100%) mais o aumento (${pct(p, 4)}): ${pct(add(CEM, p), 4)} do original.`,
               `The new value is the whole value (100%) plus the increase (${pct(p, 4)}): ${pct(add(CEM, p), 4)} of the original.`),
             `100\\% + ${ptex(p)}\\% = ${tex(add(CEM, p))}\\% = ${tex(f, 6)}`],
            [t(`Multiplique pelo <strong>fator de aumento</strong>, ${str(f, 6)}. É uma conta só, em vez de calcular o aumento e depois somar.`,
               `Multiply by the <strong>growth factor</strong>, ${str(f, 6)}. One calculation, instead of working out the increase and then adding it.`),
             `${ptex(V)} \\times ${tex(f, 6)} ${eq(r)} ${tone(tex(r), 1)}`],
            [t(`Conferindo pelo caminho longo: o aumento é ${pct(p, 4)} de ${str(V)}, que dá ${cerca(inc)}${str(inc)}; e ${soma} ${eqt(r)} ${str(r)}.`,
               `Checking the long way: the increase is ${pct(p, 4)} of ${str(V)}, which is ${cerca(inc)}${str(inc)}; and ${soma} ${eqt(r)} ${str(r)}.`), null],
          ],
        };
      },
    },
    desconto: {
      labels: [t("Valor", "Value"), t("Desconto (%)", "Discount (%)")],
      solve(V, p) {
        if (sign(p) < 0) return { err: t("Desconto negativo é aumento: use a pergunta do aumento.", "A negative discount is an increase: use the increase question.") };
        if (sign(sub(p, CEM)) > 0) return { err: t("O desconto vai de 0% a 100%: acima de 100%, o preço ficaria negativo.", "A discount goes from 0% to 100%: above 100%, the price would be negative.") };
        const f = sub(ONE, div(p, CEM)), r = mul(V, f), dsc = mul(V, div(p, CEM));
        return {
          result: `${tex(V)} - ${tex(p)}\\% ${eq(r)} ${tone(tex(r), 1)}`,
          steps: [
            [t(`Com ${pct(p, 4)} de desconto, paga-se o que sobra: ${pct(sub(CEM, p), 4)} do valor.`,
               `With a ${pct(p, 4)} discount, you pay what is left: ${pct(sub(CEM, p), 4)} of the value.`),
             `100\\% - ${tex(p)}\\% = ${tex(sub(CEM, p))}\\% = ${tex(f, 6)}`],
            [t(`Multiplique pelo <strong>fator de desconto</strong>, ${str(f, 6)}.`, `Multiply by the <strong>discount factor</strong>, ${str(f, 6)}.`),
             `${ptex(V)} \\times ${tex(f, 6)} ${eq(r)} ${tone(tex(r), 1)}`],
            [t(`O desconto em si foi de ${cerca(dsc)}${str(dsc)} (${pct(p, 4)} de ${str(V)}).`,
               `The discount itself was ${cerca(dsc)}${str(dsc)} (${pct(p, 4)} of ${str(V)}).`), null],
          ],
        };
      },
    },
    quanto: {
      labels: [t("Parte", "Part"), t("do total", "of the total")],
      solve(A, B) {
        if (sign(B) === 0) return { err: t("O total não pode ser zero.", "The total cannot be zero.") };
        const fr = div(A, B), r = mul(fr, CEM);
        // fr com 4 casas e r com 2 são exatos juntos (r = 100 · fr).
        return {
          result: `\\frac{${tex(A)}}{${tex(B)}} \\times 100 ${eq(r, 2)} ${tone(`${tex(r, 2)}\\%`, 1)}`,
          steps: [
            [t("Que fração do total é a parte? Divida a parte pelo total.", "What fraction of the total is the part? Divide the part by the total."),
             `\\frac{${tex(A)}}{${tex(B)}} ${eq(fr)} ${tex(fr)}`],
            [t("Em porcentagem, multiplique por 100 (a vírgula anda duas casas para a direita).", "As a percentage, multiply by 100 (the decimal point moves two places to the right)."),
             `${ptex(fr)} \\times 100 ${eq(r, 2)} ${tone(`${tex(r, 2)}\\%`, 1)}`],
          ],
          note: sign(sub(r, CEM)) > 0
            ? t("Passou de 100%: a “parte” é maior que o total. Faz sentido em comparações (as vendas deste ano são 120% das do ano passado), não em partes de um todo.",
                "Above 100%: the “part” is bigger than the total. That makes sense in comparisons (this year’s sales are 120% of last year’s), not for parts of a whole.")
            : "",
        };
      },
    },
    variacao: {
      labels: [t("Valor antigo", "Old value"), t("Valor novo", "New value")],
      solve(A, B) {
        if (sign(A) === 0) return { err: t("Variação percentual a partir de zero não existe: qualquer aumento seria infinito por cento.", "A percentage change from zero does not exist: any increase would be infinitely many per cent.") };
        if (sign(A) < 0) return { err: t("A variação percentual só faz sentido a partir de um valor positivo: com a base negativa, o sinal do resultado engana.", "A percentage change only makes sense from a positive value: with a negative base, the sign of the result is misleading.") };
        const d = sub(B, A), r = mul(div(d, A), CEM);
        const s = sign(r) > 0 && str(r, 2) !== "0" ? "+" : ""; // "+0%" não: arredondou para zero
        let note = "";
        if (sign(d) !== 0) {
          if (sign(B) > 0) {
            const volta = mul(div(sub(A, B), B), CEM);
            note = t(`De volta, de ${str(B)} para ${str(A)}, a variação seria de ${cerca(volta, 2)}${sign(volta) > 0 && str(volta, 2) !== "0" ? "+" : ""}${pct(volta)}: a mesma diferença, comparada com outra base, dá outra porcentagem.`,
                     `Going back, from ${str(B)} to ${str(A)}, the change would be ${cerca(volta, 2)}${sign(volta) > 0 && str(volta, 2) !== "0" ? "+" : ""}${pct(volta)}: the same difference, compared with another base, gives another percentage.`);
          }
          if (sign(sub(r, Q(-100n))) < 0) note = t("A queda passou de 100% porque o valor novo é negativo (um lucro que virou prejuízo, por exemplo). Uma grandeza que não pode ser negativa, como um preço, cai no máximo 100%.",
                                                     "The fall is bigger than 100% because the new value is negative (a profit that became a loss, for example). A quantity that cannot be negative, like a price, falls at most 100%.");
        }
        return {
          result: `\\frac{${tex(B)} - ${ptex(A)}}{${tex(A)}} \\times 100 ${eq(r, 2)} ${tone(`${s}${tex(r, 2)}\\%`, 1)}`,
          steps: [
            [t("Quanto mudou, em valor: novo menos antigo.", "How much it changed, in value: new minus old."),
             `${tex(B)} - ${ptex(A)} = ${tex(d)}`],
            [t("Compare a mudança com o valor <strong>antigo</strong>: a porcentagem é sempre de onde se partiu.", "Compare the change with the <strong>old</strong> value: the percentage is always of where you started."),
             `\\frac{${tex(d)}}{${tex(A)}} \\times 100 ${eq(r, 2)} ${tone(`${tex(r, 2)}\\%`, 1)}`],
            [sign(r) === 0 ? t("Não houve mudança.", "There was no change.")
              : sign(r) > 0 ? t(`Positivo: um <strong>aumento</strong> de ${cerca(r, 2)}${pct(r)}.`, `Positive: an <strong>increase</strong> of ${cerca(r, 2)}${pct(r)}.`)
              : t(`Negativo: uma <strong>queda</strong> de ${cerca(r, 2)}${pct(Q(-r.n, r.d))}.`, `Negative: a <strong>fall</strong> of ${cerca(r, 2)}${pct(Q(-r.n, r.d))}.`), null],
          ],
          note,
        };
      },
    },
    antes: {
      labels: [t("Valor depois do aumento", "Value after the increase"), t("Aumento (%)", "Increase (%)")],
      solve(V, p) {
        if (sign(add(CEM, p)) <= 0) return { err: t("Um aumento de −100% ou menos zera o valor (ou troca o sinal): não dá para voltar ao valor antigo.", "An increase of −100% or less wipes out the value (or flips its sign): there is no way back to the old value.") };
        const f = add(ONE, div(p, CEM)), r = div(V, f), errado = mul(V, sub(ONE, div(p, CEM)));
        const ANT = t("antigo", "old");
        return {
          result: `\\frac{${tex(V)}}{${tex(f, 6)}} ${eq(r)} ${tone(tex(r), 1)}`,
          steps: [
            [t(`O valor de agora é o antigo multiplicado pelo fator ${str(f, 6)}.`, `The value now is the old one multiplied by the factor ${str(f, 6)}.`),
             `\\text{${ANT}} \\times ${tex(f, 6)} = ${tex(V)}`],
            [t("Para desfazer a multiplicação, divida pelo mesmo fator.", "To undo the multiplication, divide by the same factor."),
             `\\text{${ANT}} = \\frac{${tex(V)}}{${tex(f, 6)}} ${eq(r)} ${tone(tex(r), 1)}`],
            [t(`Tirar ${pct(p, 4)} de ${str(V)} daria ${cerca(errado)}${str(errado)}, o que está errado: os ${pct(p, 4)} foram calculados sobre o valor antigo, não sobre o novo.`,
               `Taking ${pct(p, 4)} off ${str(V)} would give ${cerca(errado)}${str(errado)}, which is wrong: the ${pct(p, 4)} was worked out on the old value, not the new one.`), null],
          ],
        };
      },
    },
  };

  function initCalc(section) {
    const modo = section.querySelector("select[name=modo]");
    const inX = section.querySelector("input[name=x]");
    const inY = section.querySelector("input[name=y]");
    const labX = section.querySelector(".lab-x");
    const labY = section.querySelector(".lab-y");
    const result = section.querySelector(".calc-result");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    if (q.has("modo") && MODOS[q.get("modo")]) modo.value = q.get("modo");
    if (q.has("x")) inX.value = q.get("x");
    if (q.has("y")) inY.value = q.get("y");

    function update() {
      const m = MODOS[modo.value];
      [labX.textContent, labY.textContent] = m.labels;
      saveParams({ modo: modo.value, x: inX.value.trim(), y: inY.value.trim() });
      const x = lerNumero(inX.value), y = lerNumero(inY.value);
      inX.setAttribute("aria-invalid", String(!x));
      inY.setAttribute("aria-invalid", String(!y));
      steps.replaceChildren();
      const out = !x || !y
        ? { err: t("Digite números com vírgula para os decimais (como 12,5), sem pontos de milhar, com até 9 algarismos antes da vírgula e 4 depois.",
                   "Type numbers with a decimal point (like 12.5), without thousands separators, with up to 9 digits before the point and 4 after.") }
        : m.solve(x, y);
      section.classList.toggle("has-error", !!out.err);
      if (out.err) { result.textContent = ""; note.textContent = out.err; return; }
      math(result, out.result);
      out.steps.forEach(([txt, src]) => {
        const li = el("li");
        const p = el("span");
        p.innerHTML = txt;
        li.appendChild(p);
        if (src) { const mm = el("span", "calc-math"); math(mm, src); li.appendChild(mm); }
        steps.appendChild(li);
      });
      note.textContent = out.note || "";
    }

    section.addEventListener("input", update);
    modo.addEventListener("change", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      [modo.value, inX.value, inY.value] = btn.dataset.exemplo.split(";");
      update();
    }));
    update();
  }

  /* ---------------------------------------------------------------- regras */

  // a, b e p são inteiros: (100 + a)(100 + b)/100 tem no máximo 2 casas
  // decimais, então os números dos cards são exatos.
  const VARS = {
    a: { min: -50, max: 100, value: 10 },
    b: { min: -50, max: 100, value: 20 },
    p: { min: 1, max: 90, value: 20 },
  };

  const f = v => texNum(1 + v / 100, 4);
  const PONTOS = n => (Math.abs(n) === 1 ? t("ponto percentual", "percentage point") : t("pontos percentuais", "percentage points"));
  const RULES = {
    sucessivos({ a, b }) {
      const l = (100 + a) * (100 + b) / 100, r = 100 + a + b, dif = a * b / 100;
      return {
        lhs: [`100 \\times ${f(a)} \\times ${f(b)} = ${texNum(l, 4)}`, l],
        rhs: [`100 \\times ${f(a + b)} = ${texNum(r, 4)}`, r],
        note: a && b
          ? t(`A segunda variação, de ${fmt(b)}%, incide sobre um valor que já ${a > 0 ? "subiu" : "caiu"}. O total é ${fmt(l - 100, 2)}%, não ${fmt(a + b)}%: a diferença, ${fmt(dif, 2)} ${PONTOS(dif)}, é ${fmt(a)}% de ${fmt(b)}%.`,
              `The second change, of ${fmt(b)}%, applies to a value that has already ${a > 0 ? "risen" : "fallen"}. The total is ${fmt(l - 100, 2)}%, not ${fmt(a + b)}%: the difference, ${fmt(dif, 2)} ${PONTOS(dif)}, is ${fmt(a)}% of ${fmt(b)}%.`)
          : t("Com uma das variações igual a zero, os dois lados coincidem. Mova as duas.", "With one of the changes equal to zero, both sides agree. Move both."),
      };
    },
    vaiVolta({ p }) {
      const l = (100 + p) * (100 - p) / 100;
      return {
        lhs: [`100 \\times ${f(p)} \\times ${f(-p)} = ${texNum(l, 4)}`, l],
        rhs: [`100`, 100],
        note: t(`Subir ${p}% e depois cair ${p}% deixa ${fmt(l, 2)}: perdem-se ${fmt(100 - l, 2)}%, que é ${p}% de ${p}%. A queda é calculada sobre um valor maior, então tira mais do que o aumento pôs.`,
                `Rising ${p}% and then falling ${p}% leaves ${fmt(l, 2)}: ${fmt(100 - l, 2)}% is lost, which is ${p}% of ${p}%. The fall is worked out on a bigger value, so it takes away more than the rise added.`),
      };
    },
  };

  Licao.renderTex();
  const intro = document.querySelector("#quadro");
  if (intro) initQuadro(intro);
  const calc = document.querySelector("#calc");
  if (calc) initCalc(calc);
  Licao.regras(VARS, RULES);
})();
