/* Subtração de cabeça: as técnicas de cálculo mental (por partes, arredondar e
 * compensar, contar para cima, mesma diferença, do número redondo e zeros em
 * comum), a calculadora que aplica cada uma aos números do leitor, o quadro
 * dos complementos e o treino.
 *
 * O núcleo (Mental) só faz contas com inteiros e devolve os passos como
 * números; o texto e o desenho saem desses mesmos números. Ele roda também
 * no Node (module.exports), para o teste contra a conta direta.
 */
const Mental = (() => {
  const p10 = k => 10 ** k;
  const len = n => String(n).length;
  const digito = (n, k) => Math.floor(n / p10(k)) % 10;
  const zerosFinais = n => {
    if (n === 0) return 0;
    let z = 0;
    while (n % 10 === 0) { n /= 10; z++; }
    return z;
  };
  const sobe = (n, k) => Math.ceil(n / p10(k)) * p10(k);   // próximo múltiplo de 10^k (n, se já é)
  const desce = (n, k) => Math.floor(n / p10(k)) * p10(k); // múltiplo de 10^k logo abaixo (n, se já é)

  /* Arredondar para cima: a casa k (≥ 1) mais alta em que o que falta para o
   * número redondo é pequeno, no máximo 2 unidades da casa de baixo
   * (29 → 30, 198 → 200, 4.987 → 5.000). Sem casa assim, null. */
  function casaPerto(b) {
    for (let k = len(b); k >= 1; k--) {
      const c = sobe(b, k) - b;
      if (c > 0 && c <= 2 * p10(k - 1)) return k;
    }
    return null;
  }

  /* 1. Por partes, da esquerda para a direita: tira cada casa do subtraendo,
   * da maior para a menor. Quando a casa de cima tem menos do que se tira
   * (63 − 7), o salto passa pelo número redondo: 63 − 3 = 60, 60 − 4 = 56.
   * Nas casas acima das unidades, a ponte só entra se o que está de cima
   * passa de 20: 12.345 − 4.000 é 12 − 4 = 8 mil, um fato básico. */
  function partes(a, b) {
    const saltos = [];
    let x = a;
    for (let k = len(b) - 1; k >= 0; k--) {
      const d = digito(b, k);
      if (d === 0) continue;
      const ck = digito(x, k);
      if (ck > 0 && ck < d && (k === 0 || Math.floor(x / p10(k)) >= 20)) {
        saltos.push({ de: x, val: -ck * p10(k), para: x - ck * p10(k), casa: k, ponte: 1 });
        x -= ck * p10(k);
        saltos.push({ de: x, val: -(d - ck) * p10(k), para: x - (d - ck) * p10(k), casa: k, ponte: 2 });
        x -= (d - ck) * p10(k);
      } else {
        saltos.push({ de: x, val: -d * p10(k), para: x - d * p10(k), casa: k });
        x -= d * p10(k);
      }
    }
    return { id: "partes", saltos, r: x };
  }

  /* 2. Arredondar e compensar: tira o redondo B (maior que b) e devolve o que
   * tirou a mais, c = B − b. */
  function compensar(a, b) {
    if (b % 10 === 0) return null;
    const k = casaPerto(b) ?? 1;
    const B = sobe(b, k), c = B - b;
    if (B > a) return null;
    return { id: "compensar", k, B, c, perto: casaPerto(b) !== null,
      saltos: [{ de: a, val: -B, para: a - B }, { de: a - B, val: c, para: a - B + c }], r: a - B + c };
  }

  /* 3. Contar para cima: de b até a, passando pelos números redondos. Sobe
   * até o redondo da casa mais alta de b; depois, de potência em potência de
   * 10, enquanto não passar de a; por fim, desce pelas casas de a. Quando os
   * algarismos de cima já são os de a, o resto se lê direto (de 100 até 183
   * são 83). */
  function cima(a, b) {
    const saltos = [];
    let x = b;
    const vai = y => { saltos.push({ de: x, val: y - x, para: y }); x = y; };
    if (x < a) {
      // Primeiro redondo: o da casa mais alta de b que não passa de a.
      for (let k = Math.max(1, len(b) - 1); k >= 1; k--) {
        const y = sobe(x, k);
        if (y > x && y <= a) { vai(y); break; }
      }
      // Depois, as potências de 10 seguintes.
      for (let k = len(x); ; k++) {
        const y = sobe(x, k);
        if (y > a) break;
        if (y > x) vai(y);
      }
      // Por fim, até a, casa por casa (ou de uma vez, se os de cima já batem).
      while (x < a) {
        let lido = false;
        for (let k = len(a); k >= 1; k--) {
          if (desce(a, k) === x) { vai(a); lido = true; break; }
        }
        if (lido) break;
        let k = len(a) - 1;
        while (k > 0 && desce(a, k) <= x) k--;
        vai(desce(a, k));
      }
    }
    return { id: "cima", saltos, r: saltos.reduce((s, j) => s + j.val, 0) };
  }

  /* 4. Mesma diferença: soma (ou tira) o mesmo número dos dois, até o
   * subtraendo ficar redondo. A distância entre eles não muda. */
  function mesma(a, b) {
    if (b % 10 === 0) return null;
    // Quase redondo (285 → 300): sobe. Senão, o lado mais perto da dezena
    // (27 → 30, mas 21 → 20).
    const k = casaPerto(b);
    const cUp = sobe(b, k ?? 1) - b, cDown = b % 10;
    const s = k !== null || cUp <= cDown ? cUp : -cDown;
    return { id: "mesma", s, a2: a + s, b2: b + s, r: (a + s) - (b + s) };
  }

  /* 5. Do número redondo: a = D·10ⁿ (n zeros no fim), b = bAlto·10ⁿ + bBaixo.
   * O complemento de bBaixo até 10ⁿ sai casa por casa, sem empréstimo:
   * todos do 9 e o último (não nulo) do 10; os zeros do fim ficam. O que
   * sobra é D − bAlto − 1, porque 1 das unidades de 10ⁿ foi usado. */
  function redondo(a, b) {
    const n = zerosFinais(a);
    if (n === 0) return null;
    const bBaixo = b % p10(n);
    if (bBaixo === 0) return null;
    const D = a / p10(n), bAlto = Math.floor(b / p10(n));
    const ult = zerosFinais(bBaixo); // posição do último algarismo não nulo
    const casas = [];
    for (let k = n - 1; k >= 0; k--) {
      const d = digito(bBaixo, k);
      const regra = k > ult ? 9 : k === ult ? 10 : 0;
      casas.push({ k, d, regra, res: regra === 0 ? 0 : regra - d });
    }
    const comp = casas.reduce((s, c) => s + c.res * p10(c.k), 0);
    const alto = D - bAlto - 1;
    return { id: "redondo", n, D, bAlto, bBaixo, casas, comp, alto, r: alto * p10(n) + comp };
  }

  /* Zeros em comum: 52.300 − 18.700 = (523 − 187) centenas. */
  function reduz(a, b) {
    const z = b === 0 ? 0 : Math.min(zerosFinais(a), zerosFinais(b));
    return { z, a: a / p10(z), b: b / p10(z) };
  }

  // Nenhuma casa pede empréstimo (a conta casa por casa é direta).
  const semEmprestimo = (a, b) => {
    for (let k = 0; k < len(b); k++) if (digito(a, k) < digito(b, k)) return false;
    return true;
  };

  /* Qual técnica deixa a conta mais curta, com o motivo. Recebe os números
   * já sem os zeros em comum. */
  function sugestao(a, b) {
    if (b === 0 || a === b) return { id: null, motivo: "trivial" };
    if (redondo(a, b)) return { id: "redondo", motivo: "redondo" };
    if (semEmprestimo(a, b)) return { id: "partes", motivo: "sem-emprestimo" };
    if (len(b) >= 2 && a - b < p10(len(b) - 1)) return { id: "cima", motivo: "perto" };
    // Compensar só ajuda se o redondo for fácil de tirar (até dois
    // algarismos não nulos: 200, 5.000, 350; 1.240 não).
    const c = compensar(a, b);
    if (c && c.perto && String(c.B).replace(/0/g, "").length <= 2) return { id: "compensar", motivo: "quase-redondo" };
    return { id: "partes", motivo: "geral" };
  }

  /* Tudo de uma vez: a, b inteiros ≥ 0. Com b > a, faz b − a e devolve o
   * sinal. */
  function resolve(a, b) {
    const neg = b > a;
    const [M, S] = neg ? [b, a] : [a, b];
    const red = reduz(M, S);
    const A = red.a, B = red.b;
    const tecnicas = {};
    if (B > 0 && A !== B) {
      tecnicas.partes = partes(A, B);
      const c = compensar(A, B); if (c) tecnicas.compensar = c;
      tecnicas.cima = cima(A, B);
      const m = mesma(A, B); if (m) tecnicas.mesma = m;
      const r = redondo(A, B); if (r) tecnicas.redondo = r;
    }
    return { a, b, neg, M, S, red, tecnicas, sug: sugestao(A, B), r: a - b };
  }

  return { p10, len, digito, zerosFinais, casaPerto, partes, compensar, cima, mesma, redondo, reduz, semEmprestimo, sugestao, resolve };
})();

if (typeof module !== "undefined") module.exports = Mental;

/* ================================================================ página */

if (typeof document !== "undefined") (() => {
  const { t, fmt, texNum, tone, math, el, svg, saveParams } = Licao;
  const EN = Licao.EN;
  const { p10, len, digito } = Mental;
  const n = v => fmt(v, 0);
  const tn = v => texNum(v, 0);
  // Sinal de menos tipográfico também no texto corrido.
  const menos = "−";

  // Nome do bloco 10^k ("centenas"), para falar de números com zeros no fim.
  const BLOCOS = [
    ["unidades", "ones"], ["dezenas", "tens"], ["centenas", "hundreds"], ["milhares", "thousands"],
    ["dezenas de milhar", "ten-thousands"], ["centenas de milhar", "hundred-thousands"], ["milhões", "millions"],
    ["dezenas de milhão", "ten-millions"], ["centenas de milhão", "hundred-millions"], ["bilhões", "billions"],
    ["dezenas de bilhão", "ten-billions"], ["centenas de bilhão", "hundred-billions"],
  ];
  const bloco = k => t(...BLOCOS[k]);

  /* Lê um inteiro sem sinal, com ou sem separador de milhar (52.300 ou
   * 52300; em inglês, 52,300), até 12 algarismos. NaN se não for isso. */
  function lerInt(s) {
    const x = String(s).trim().replace(/\s/g, "");
    const sep = EN ? "," : ".";
    const ok = /^\d+$/.test(x) || new RegExp(`^\\d{1,3}(\\${sep}\\d{3})+$`).test(x);
    if (!ok) return NaN;
    const d = x.split(sep).join("").replace(/^0+(?=\d)/, "");
    return d.length <= 12 ? Number(d) : NaN;
  }

  function passos(ol, lista) {
    ol.replaceChildren();
    lista.forEach(p => {
      const li = el("li");
      const s = el("span");
      s.innerHTML = p.html;
      li.appendChild(s);
      if (p.tex) {
        const m = el("span", "calc-math");
        // Entre chaves, o KaTeX não parte a conta no meio: ela rola na horizontal.
        math(m, `\\displaystyle {${p.tex}}`);
        li.appendChild(m);
      }
      ol.appendChild(li);
    });
  }

  /* ---------------------------------------------------------------- reta */

  /* Reta numérica vazia: os pontos em ordem, mas fora de escala (a distância
   * cresce com o número de algarismos do salto), para um salto de 3 e um de
   * 5.000 caberem no mesmo desenho. Saltos para a esquerda (tirar) passam por
   * cima; para a direita (somar), por baixo, a não ser que todos sejam para a
   * direita (contar para cima). Anos levam rotulaPonto = String, sem o
   * ponto de milhar (1956, não 1.956). */
  function reta(box, saltos, ini, fim, rotulo, rotulaPonto = n) {
    const vals = [...new Set(saltos.flatMap(j => [j.de, j.para]))].sort((x, y) => x - y);
    if (vals.length > 9) {
      box.replaceChildren(el("p", "calc-note", t("São saltos demais para desenhar: siga a lista abaixo.", "Too many jumps to draw: follow the list below.")));
      return;
    }
    const W = 640, L = 40, R = 40;
    const pesos = vals.slice(1).map((v, i) => 1 + Math.log10(v - vals[i]));
    const tot = pesos.reduce((s, w) => s + w, 0);
    const pos = new Map([[vals[0], L]]);
    let acc = 0;
    pesos.forEach((w, i) => { acc += w; pos.set(vals[i + 1], L + acc / tot * (W - L - R)); });
    const todosDir = saltos.every(j => j.val > 0);
    const temBaixo = !todosDir && saltos.some(j => j.val > 0);
    const Y = 84, H = temBaixo ? 196 : 140;
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot reta mt-reta", role: "img", "aria-label": rotulo });
    svg("line", { x1: L - 24, x2: W - R + 24, y1: Y, y2: Y, class: "plot-axis is-x" }, g);
    saltos.forEach(j => {
      const x1 = pos.get(j.de), x2 = pos.get(j.para);
      const emCima = todosDir || j.val < 0;
      const dy = emCima ? -1 : 1;
      const h = Math.min(28, 10 + Math.abs(x2 - x1) * 0.18);
      const y0 = Y + dy * 6;
      const mais = j.val > 0 ? " is-mais" : "";
      svg("path", { d: `M${x1},${y0} Q${(x1 + x2) / 2},${y0 + dy * 2 * h} ${x2},${y0}`, class: `reta-jump${mais}` }, g);
      const dir = Math.sign(x2 - x1);
      svg("path", { d: `M${x2},${y0} l${-dir * 9},${dy * 8} l${dir * 1},${-dy * 10} z`, class: `reta-head${mais}` }, g);
      const tx = svg("text", { x: (x1 + x2) / 2, y: y0 + dy * (h + 8) + (emCima ? 0 : 10), class: `plot-tick mt-salto${mais}`, "text-anchor": "middle" }, g);
      tx.textContent = (j.val > 0 ? "+" : menos) + n(Math.abs(j.val));
    });
    // Rótulos dos pontos embaixo do eixo; quando dois ficam perto, um desce mais.
    let ultimo = -Infinity, linha = 0;
    vals.forEach(v => {
      const x = pos.get(v);
      linha = x - ultimo < 72 ? 1 - linha : 0;
      ultimo = x;
      const cls = v === ini ? " reta-a" : v === fim ? " reta-r" : " mt-meio";
      svg("circle", { cx: x, cy: Y, r: v === ini || v === fim ? 6 : 4.5, class: `plot-dot${cls}` }, g);
      const yl = (temBaixo ? Y + 68 : Y + 24) + linha * 16;
      const tx = svg("text", { x, y: yl, class: "plot-tick", "text-anchor": "middle" }, g);
      tx.textContent = rotulaPonto(v);
    });
    box.replaceChildren(g);
  }

  /* Mesma diferença: os dois números andam juntos, em escala, e a distância
   * entre eles (a barra) não muda. */
  function retaMesma(box, a, b, s, rotulo) {
    const lo = Math.min(b, b + s), hi = Math.max(a, a + s);
    const W = 640, L = 40, R = 40, Y = 64, H = 180;
    const X = v => L + (v - lo) / (hi - lo) * (W - L - R);
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot reta mt-reta", role: "img", "aria-label": rotulo });
    svg("line", { x1: L - 24, x2: W - R + 24, y1: Y, y2: Y, class: "plot-axis is-x" }, g);
    [[b, b + s], [a, a + s]].forEach(([de, para]) => {
      const x1 = X(de), x2 = X(para), y0 = Y - 6, h = 14;
      svg("path", { d: `M${x1},${y0} Q${(x1 + x2) / 2},${y0 - 2 * h} ${x2},${y0}`, class: "reta-jump is-mais" }, g);
      const dir = Math.sign(x2 - x1);
      svg("path", { d: `M${x2},${y0} l${-dir * 9},-8 l${dir * 1},10 z`, class: "reta-head is-mais" }, g);
      const tx = svg("text", { x: (x1 + x2) / 2, y: y0 - h - 8, class: "plot-tick mt-salto is-mais", "text-anchor": "middle" }, g);
      tx.textContent = (s > 0 ? "+" : menos) + n(Math.abs(s));
    });
    // Rótulos dos quatro pontos, logo abaixo do eixo.
    const rot = [...new Set([b, b + s, a, a + s])].sort((x, y) => x - y);
    let ultimo = -Infinity, linha = 0;
    rot.forEach(v => {
      linha = X(v) - ultimo < 60 ? 1 - linha : 0;
      ultimo = X(v);
      const tx = svg("text", { x: X(v), y: Y + 22 + linha * 15, class: "plot-tick", "text-anchor": "middle" }, g);
      tx.textContent = n(v);
    });
    // As duas distâncias, em barras do mesmo comprimento.
    [[b, a, 126, "mt-dist"], [b + s, a + s, 166, "mt-dist is-nova"]].forEach(([de, para, y, cls]) => {
      svg("line", { x1: X(de), x2: X(para), y1: y, y2: y, class: cls }, g);
      [de, para].forEach(v => svg("line", { x1: X(v), x2: X(v), y1: y - 6, y2: y + 6, class: cls }, g));
      const tx = svg("text", { x: (X(de) + X(para)) / 2, y: y - 9, class: "plot-tick", "text-anchor": "middle" }, g);
      tx.textContent = `${n(para)} ${menos} ${n(de)} = ${n(para - de)}`;
    });
    [[b, "reta-a"], [a, "reta-a"], [b + s, "reta-r"], [a + s, "reta-r"]].forEach(([v, cls]) => {
      svg("circle", { cx: X(v), cy: Y, r: 5, class: `plot-dot ${cls}` }, g);
    });
    box.replaceChildren(g);
  }

  /* ---------------------------------------------------------------- complementos */

  // A regra "todos do 9, o último do 10", como tabela do KaTeX.
  function texComplemento(casas, alvo) {
    const linha1 = casas.map(c => tone(c.d, 5)).join(" & ");
    const linha2 = casas.map(c => (c.regra ? `\\scriptstyle ${c.regra} - ${c.d}` : `\\scriptstyle ${t("fica", "stays")}`)).join(" & ");
    const linha3 = casas.map(c => tone(c.res, 1)).join(" & ");
    return `\\begin{array}{r${"c".repeat(casas.length)}} \\text{${t("algarismos", "digits")}} & ${linha1} \\\\ & ${linha2} \\\\ \\hline \\text{${t("falta até", "gap to")} ${n(alvo)}} & ${linha3} \\end{array}`;
  }

  function initComplementos(section) {
    const inX = section.querySelector("input[name=cx]");
    const sel = section.querySelector("select[name=cb]");
    const out = section.querySelector(".calc-result");
    const fig = section.querySelector(".mt-comp");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    if (q.has("cx")) inX.value = q.get("cx");
    if (["1", "2", "3", "4", "5"].includes(q.get("cb"))) sel.value = q.get("cb");

    function draw() {
      const k = Number(sel.value), alvo = p10(k);
      const x = lerInt(inX.value);
      if (Number.isNaN(x) || x < 1 || x >= alvo) {
        out.classList.add("is-error");
        out.textContent = t(`Digite um número inteiro de 1 a ${n(alvo - 1)}.`, `Enter a whole number from 1 to ${n(alvo - 1)}.`);
        fig.replaceChildren(); text.replaceChildren();
        inX.setAttribute("aria-invalid", "true");
        return;
      }
      inX.removeAttribute("aria-invalid");
      out.classList.remove("is-error");
      const r = Mental.redondo(alvo, x);
      math(out, `\\displaystyle ${tone(tn(alvo), 2)} - ${tone(tn(x), 5)} = ${tone(tn(r.comp), 1)}`);
      math(fig, `\\displaystyle ${texComplemento(r.casas, alvo)}`);
      const zeros = r.casas.filter(c => c.regra === 0).length;
      const ult = r.casas.find(c => c.regra === 10);
      const ps = [];
      if (len(x) < k) ps.push(t(`<p>${n(x)} tem menos algarismos que os ${k} zeros de ${n(alvo)}: complete com zeros à esquerda (${String(x).padStart(k, "0")}). Esses zeros também seguem a regra.</p>`,
        `<p>${n(x)} has fewer digits than the ${k} zeros of ${n(alvo)}: pad it with zeros on the left (${String(x).padStart(k, "0")}). Those zeros follow the rule too.</p>`));
      ps.push(k === 1
        ? t(`<p>Até 10 é um fato só, que vale a pena saber de cor: ${n(x)} + ${n(r.comp)} = 10.</p>`, `<p>To 10 it is a single fact, worth knowing by heart: ${n(x)} + ${n(r.comp)} = 10.</p>`)
        : t(`<p>Cada algarismo sai do <strong>9</strong>, menos o último que não é zero (o ${ult.d}), que sai do <strong>10</strong>${zeros ? `; ${zeros === 1 ? "o zero depois dele fica" : `os ${zeros} zeros depois dele ficam`} zero` : ""}. Nenhuma casa pede empréstimo.</p>`,
            `<p>Each digit comes from <strong>9</strong>, except the last nonzero one (the ${ult.d}), which comes from <strong>10</strong>${zeros ? `; ${zeros === 1 ? "the zero after it stays" : `the ${zeros} zeros after it stay`} zero` : ""}. No column needs borrowing.</p>`));
      ps.push(t(`<p>Confira somando: ${n(x)} + ${n(r.comp)} = ${n(alvo)}.</p>`, `<p>Check by adding: ${n(x)} + ${n(r.comp)} = ${n(alvo)}.</p>`));
      text.innerHTML = ps.join("");
      saveParams({ cx: x, cb: k });
    }
    section.addEventListener("input", draw);
    section.addEventListener("change", draw);
    draw();
  }

  /* ---------------------------------------------------------------- calculadora */

  const NOMES = {
    partes: t("Por partes", "In parts"),
    compensar: t("Arredondar e compensar", "Round and compensate"),
    cima: t("Contar para cima", "Count up"),
    mesma: t("Mesma diferença", "Same difference"),
    redondo: t("Do número redondo", "From a round number"),
  };

  // Os passos de cada técnica, gerados pelos números dela.
  function passosTecnica(id, T, A, B) {
    const L = [];
    const conta = (x, op, y, r) => `${tn(x)} ${op} ${tn(y)} = ${tn(r)}`;
    if (id === "partes") {
      const partesB = [];
      for (let k = len(B) - 1; k >= 0; k--) if (digito(B, k)) partesB.push(digito(B, k) * p10(k));
      if (partesB.length > 1) L.push({ html: t("Separe o subtraendo por casas e tire uma parte de cada vez, começando pela maior.", "Split the subtrahend by place value and take away one part at a time, largest first."),
        tex: `${tone(tn(B), 5)} = ${partesB.map(tn).join(" + ")}` });
      const S = T.saltos;
      for (let i = 0; i < S.length; i++) {
        const j = S[i];
        if (j.ponte === 1) {
          const j2 = S[i + 1];
          const tot = -(j.val + j2.val);
          L.push({ html: t(`Tirar ${n(tot)} de ${n(j.de)} passa do número redondo ${n(j.para)}. Vá até ele primeiro (tire ${n(-j.val)}) e depois tire o resto: ${n(tot)} = ${n(-j.val)} + ${n(-j2.val)}.`,
            `Taking ${n(tot)} from ${n(j.de)} goes past the round number ${n(j.para)}. Go to it first (take ${n(-j.val)}), then take the rest: ${n(tot)} = ${n(-j.val)} + ${n(-j2.val)}.`),
            tex: `${conta(j.de, "-", -j.val, j.para)} \\qquad ${conta(j2.de, "-", -j2.val, j2.para)}` });
          i++;
        } else {
          L.push({ html: t(`Tire ${n(-j.val)}.`, `Take away ${n(-j.val)}.`), tex: conta(j.de, "-", -j.val, j.para) });
        }
      }
    } else if (id === "compensar") {
      L.push({ html: t(`${n(B)} está perto de ${n(T.B)}: faltam ${n(T.c)}. Tire ${n(T.B)} no lugar de ${n(B)}.`,
        `${n(B)} is close to ${n(T.B)}: it is ${n(T.c)} short. Take away ${n(T.B)} instead of ${n(B)}.`),
        tex: `${tone(tn(B), 5)} = ${tn(T.B)} - ${tn(T.c)}` });
      L.push({ html: t("Tire o número redondo.", "Take away the round number."), tex: conta(A, "-", T.B, A - T.B) });
      L.push({ html: t(`Você tirou ${n(T.c)} a mais do que devia: devolva.`, `You took away ${n(T.c)} too many: give them back.`), tex: conta(A - T.B, "+", T.c, T.r) });
      if (!T.perto) L.push({ html: t(`Funciona sempre, mas aqui faltam ${n(T.c)} para o número redondo. A técnica rende mais quando o subtraendo termina em 8 ou 9 (ou 98, 99, 998…): aí a devolução é pequena.`,
        `It always works, but here the round number is ${n(T.c)} away. The technique pays off when the subtrahend ends in 8 or 9 (or 98, 99, 998…): then the give-back is small.`) });
    } else if (id === "cima") {
      L.push({ html: t(`Pergunte: quanto falta de ${n(B)} para chegar a ${n(A)}? Ande de ${n(B)} até ${n(A)} em saltos que param em números redondos.`,
        `Ask: how much do you add to ${n(B)} to reach ${n(A)}? Walk from ${n(B)} to ${n(A)} in jumps that stop at round numbers.`) });
      T.saltos.forEach(j => L.push({ html: t(`De ${n(j.de)} até ${n(j.para)}: ${n(j.val)}.`, `From ${n(j.de)} to ${n(j.para)}: ${n(j.val)}.`), tex: conta(j.de, "+", j.val, j.para) }));
      if (T.saltos.length > 1) L.push({ html: t(`Some os saltos: é a distância de ${n(B)} até ${n(A)}.`, `Add up the jumps: that is the distance from ${n(B)} to ${n(A)}.`),
        tex: `${T.saltos.map(j => tn(j.val)).join(" + ")} = ${tn(T.r)}` });
    } else if (id === "mesma") {
      const s = T.s, op = s > 0 ? "+" : "-";
      L.push({ html: s > 0
        ? t(`Some ${n(s)} aos dois números: o subtraendo vira ${n(T.b2)}, um número redondo. A distância entre eles não muda.`, `Add ${n(s)} to both numbers: the subtrahend becomes ${n(T.b2)}, a round number. The distance between them does not change.`)
        : t(`Tire ${n(-s)} dos dois números: o subtraendo vira ${n(T.b2)}, um número redondo. A distância entre eles não muda.`, `Take ${n(-s)} from both numbers: the subtrahend becomes ${n(T.b2)}, a round number. The distance between them does not change.`),
        tex: `${tn(A)} - ${tn(B)} = (${tn(A)} ${op} ${tn(Math.abs(s))}) - (${tn(B)} ${op} ${tn(Math.abs(s))})` });
      L.push({ html: t("Agora a conta é com um número redondo.", "Now the subtraction uses a round number."), tex: conta(T.a2, "-", T.b2, T.r) });
    } else if (id === "redondo") {
      const k = T.n, alvo = p10(k), baixo = String(T.bBaixo).padStart(k, "0");
      L.push({ html: k === 1
        ? t(`${n(A)} termina em zero. Olhe o último algarismo do subtraendo, ${baixo}: quanto falta para 10?`,
            `${n(A)} ends in zero. Look at the last digit of the subtrahend, ${baixo}: how far is it from 10?`)
        : t(`${n(A)} termina em ${k} zeros. Olhe os ${k} últimos algarismos do subtraendo, ${baixo}, e ache quanto falta para ${n(alvo)}: todos do 9, o último que não é zero do 10.`,
            `${n(A)} ends in ${k} zeros. Look at the last ${k} digits of the subtrahend, ${baixo}, and find how far they are from ${n(alvo)}: all from 9, the last nonzero one from 10.`),
        tex: texComplemento(T.casas, alvo) });
      if (T.D !== 1 || T.bAlto !== 0) {
        L.push({ html: t(`Agora o que vem antes: ${n(A)} tem ${n(T.D)} ${bloco(k)} e ${n(B)} tem ${n(T.bAlto)}. Tire mais 1, porque ${k === 1 ? "uma dezena foi usada" : `um ${n(alvo)} foi usado`} para fazer o complemento.`,
          `Now the part in front: ${n(A)} has ${n(T.D)} ${bloco(k)} and ${n(B)} has ${n(T.bAlto)}. Take away 1 more, because one ${n(alvo)} was used for the complement.`),
          tex: `${tn(T.D)} - ${tn(T.bAlto)} - 1 = ${tn(T.alto)}\\ \\text{${bloco(k)}}` });
        L.push({ html: t("Junte as duas partes.", "Put the two parts together."), tex: `${tn(T.alto * alvo)} + ${tn(T.comp)} = ${tn(T.r)}` });
      }
    }
    return L;
  }

  // Por que esta técnica é a sugerida para esta conta.
  function motivo(sug, A, B) {
    switch (sug.motivo) {
      case "redondo": return t(`${n(A)} termina em zero: use o complemento, que não pede empréstimo.`, `${n(A)} ends in zero: use the complement, which needs no borrowing.`);
      case "sem-emprestimo": return t(`Nenhum algarismo de ${n(B)} é maior que o de cima, em ${n(A)}: tire casa por casa, sem empréstimo.`, `No digit of ${n(B)} is larger than the one above it in ${n(A)}: subtract place by place, with no borrowing.`);
      case "perto": return t(`${n(A)} e ${n(B)} estão perto um do outro: contar para cima chega rápido.`, `${n(A)} and ${n(B)} are close together: counting up gets there fast.`);
      case "quase-redondo": return t(`${n(B)} está quase redondo: tire o número redondo e devolva a diferença.`, `${n(B)} is almost round: take away the round number and give back the difference.`);
      default: return t("Sem atalho evidente: tire por partes, passando pelos números redondos.", "No obvious shortcut: take it away in parts, going through round numbers.");
    }
  }

  function initCalc(section) {
    const inA = section.querySelector("input[name=a]");
    const inB = section.querySelector("input[name=b]");
    const out = section.querySelector(".calc-result");
    const sugEl = section.querySelector(".mt-sug");
    const tabs = section.querySelector(".mt-tecnicas");
    const fig = section.querySelector(".reta-box");
    const ol = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    if (q.has("a")) inA.value = q.get("a");
    if (q.has("b")) inB.value = q.get("b");
    let escolha = q.get("t");

    function erro(msg, campo) {
      out.classList.add("is-error");
      out.textContent = msg;
      [inA, inB].forEach(i => (i === campo ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid")));
      [sugEl, tabs, fig, ol].forEach(e => e.replaceChildren());
      note.textContent = "";
    }

    function draw() {
      const a = lerInt(inA.value), b = lerInt(inB.value);
      const formato = t("inteiro, sem sinal, com até 12 algarismos (pode usar ponto de milhar: 52.300)", "whole number, without a sign, up to 12 digits (thousands commas are fine: 52,300)");
      if (Number.isNaN(a)) return erro(t(`Digite um minuendo ${formato}.`, `Enter a minuend: a ${formato}.`), inA);
      if (Number.isNaN(b)) return erro(t(`Digite um subtraendo ${formato}.`, `Enter a subtrahend: a ${formato}.`), inB);
      [inA, inB].forEach(i => i.removeAttribute("aria-invalid"));
      out.classList.remove("is-error");
      const R = Mental.resolve(a, b);
      const { z, a: A, b: B } = R.red;
      math(out, `\\displaystyle ${tone(tn(a), 2)} - ${tone(tn(b), 5)} = ${tone(tn(R.r), 1)}`);

      // Os passos que valem para todas as técnicas: o sinal e os zeros.
      const antes = [], depois = [];
      if (R.neg) antes.push({ html: t(`O subtraendo é maior que o minuendo: o resultado é negativo. Faça a conta ao contrário, ${n(b)} ${menos} ${n(a)}, e ponha o sinal de menos no fim.`,
        `The subtrahend is larger than the minuend: the answer is negative. Do it the other way round, ${n(b)} ${menos} ${n(a)}, and put the minus sign at the end.`),
        tex: `${tn(a)} - ${tn(b)} = -(${tn(R.M)} - ${tn(R.S)})` });
      if (z > 0) {
        antes.push({ html: t(`Os dois terminam em ${z === 1 ? "zero" : `${z} zeros`}: conte em ${bloco(z)} e deixe esses zeros de lado por enquanto.`,
          `Both end in ${z === 1 ? "a zero" : `${z} zeros`}: count in ${bloco(z)} and set those zeros aside for now.`),
          tex: `${tn(R.M)} - ${tn(R.S)} \\;\\to\\; ${tn(A)} - ${tn(B)}\\ \\text{${bloco(z)}}` });
        depois.push({ html: t(`Devolva ${z === 1 ? "o zero" : `os ${z} zeros`}: ${n(A - B)} ${bloco(z)}.`, `Put back the ${z === 1 ? "zero" : `${z} zeros`}: ${n(A - B)} ${bloco(z)}.`),
          tex: `${tn(A - B)} \\times ${tn(p10(z))} = ${tn(R.M - R.S)}` });
      }
      if (R.neg) depois.push({ html: t("Ponha o sinal de menos.", "Put the minus sign back."), tex: `${tn(a)} - ${tn(b)} = ${tn(R.r)}` });

      const ids = Object.keys(R.tecnicas);
      if (!ids.length) {
        sugEl.textContent = B === 0
          ? t("Tirar zero não muda nada: a diferença é o próprio minuendo.", "Taking away zero changes nothing: the difference is the minuend itself.")
          : t("Os dois números são iguais: a diferença é zero.", "The two numbers are equal: the difference is zero.");
        tabs.replaceChildren(); fig.replaceChildren();
        passos(ol, [...antes, ...depois]);
        note.textContent = "";
        saveParams({ a, b });
        return;
      }
      if (!ids.includes(escolha)) escolha = R.sug.id;
      sugEl.innerHTML = `<strong>${t("Sugestão", "Suggestion")}: ${NOMES[R.sug.id]}.</strong> ${motivo(R.sug, A, B)}`;

      tabs.replaceChildren(...ids.map(id => {
        const bt = el("button", null, NOMES[id] + (id === R.sug.id ? " ★" : ""));
        bt.type = "button";
        bt.setAttribute("aria-pressed", String(id === escolha));
        if (id === R.sug.id) bt.setAttribute("aria-label", `${NOMES[id]} (${t("sugerida", "suggested")})`);
        bt.addEventListener("click", () => { escolha = id; draw(); });
        return bt;
      }));

      const T = R.tecnicas[escolha];
      const rotulo = t(`Reta numérica da técnica “${NOMES[escolha]}” para ${n(A)} − ${n(B)}`, `Number line for the “${NOMES[escolha]}” technique on ${n(A)} − ${n(B)}`);
      if (escolha === "mesma") retaMesma(fig, A, B, T.s, rotulo);
      else if (escolha === "redondo") fig.replaceChildren();
      else reta(fig, T.saltos, escolha === "cima" ? B : A, escolha === "cima" ? A : A - B, rotulo);

      passos(ol, [...antes, ...passosTecnica(escolha, T, A, B), ...depois]);
      note.textContent = escolha === "redondo" ? "" : escolha === "mesma"
        ? t("A reta está em escala: as duas barras têm o mesmo comprimento, porque a diferença é a mesma.", "The number line is to scale: both bars have the same length, because the difference is the same.")
        : t("A reta não está em escala: os saltos grandes foram encolhidos para caber no desenho.", "The number line is not to scale: big jumps were shrunk to fit the drawing.");
      saveParams({ a, b, t: escolha });
    }

    section.addEventListener("input", e => { if (e.target === inA || e.target === inB) { escolha = null; draw(); } });
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      [inA.value, inB.value] = btn.dataset.exemplo.split(";").map(v => n(Number(v)));
      escolha = null;
      draw();
    }));
    draw();
    return (a, b) => { inA.value = n(a); inB.value = n(b); escolha = null; draw(); };
  }

  /* ---------------------------------------------------------------- treino */

  const sorteia = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const NIVEIS = {
    1: () => { const a = sorteia(11, 20); return [a, sorteia(2, a - 1)]; },
    2: () => { const a = sorteia(30, 99); let b; do b = sorteia(11, a - 1); while (b % 10 === 0); return [a, b]; },
    3: () => { const a = sorteia(200, 999); let b; do b = sorteia(101, a - 1); while (b % 10 === 0); return [a, b]; },
    4: () => { const a = [100, 200, 300, 500, 1000, 2000, 5000, 10000][sorteia(0, 7)]; let b; do b = sorteia(1, a - 1); while (b % 10 === 0); return [a, b]; },
    5: () => {
      const a = sorteia(2000, 9999);
      // Um terço das vezes, um subtraendo quase redondo, para compensar.
      if (Math.random() < 1 / 3) { const r = sorteia(11, Math.floor(a / 100)) * 100; return [a, r - sorteia(1, 3)]; }
      let b; do b = sorteia(1001, a - 1); while (b % 10 === 0); return [a, b];
    },
    6: () => { const z = sorteia(2, 3), A = sorteia(150, 999); let B; do B = sorteia(101, A - 1); while (B % 10 === 0); return [A * p10(z), B * p10(z)]; },
  };

  function initTreino(section, abrir) {
    const sel = section.querySelector("select[name=nivel]");
    const conta = section.querySelector(".mt-pergunta");
    const inR = section.querySelector("input[name=resposta]");
    const fb = section.querySelector(".mt-feedback");
    const placar = section.querySelector(".mt-placar");
    const form = section.querySelector("form");
    let atual = null, certos = 0, feitos = 0, respondida = false;

    function nova() {
      atual = NIVEIS[sel.value]();
      respondida = false;
      math(conta, `\\displaystyle ${tone(tn(atual[0]), 2)} - ${tone(tn(atual[1]), 5)} = \\;?`);
      inR.value = "";
      inR.removeAttribute("aria-invalid");
      fb.replaceChildren();
    }

    function confere() {
      const r = lerInt(inR.value);
      if (Number.isNaN(r)) {
        inR.setAttribute("aria-invalid", "true");
        fb.textContent = t("Digite a resposta como número inteiro.", "Type your answer as a whole number.");
        return;
      }
      inR.removeAttribute("aria-invalid");
      const [a, b] = atual, certo = a - b;
      if (!respondida) { feitos++; if (r === certo) certos++; respondida = true; }
      const sug = Mental.resolve(a, b).sug;
      fb.innerHTML = (r === certo
        ? t(`<p class="is-ok">✓ Certo: ${n(a)} ${menos} ${n(b)} = ${n(certo)}.</p>`, `<p class="is-ok">✓ Right: ${n(a)} ${menos} ${n(b)} = ${n(certo)}.</p>`)
        : t(`<p class="is-diff">✗ Não é ${n(r)}: ${n(a)} ${menos} ${n(b)} = ${n(certo)}. Prova real: ${n(certo)} + ${n(b)} = ${n(a)}.</p>`, `<p class="is-diff">✗ Not ${n(r)}: ${n(a)} ${menos} ${n(b)} = ${n(certo)}. Check: ${n(certo)} + ${n(b)} = ${n(a)}.</p>`))
        + `<p><a href="?a=${a}&amp;b=${b}#calculadora" class="mt-ver">${t(`Ver esta conta na calculadora (sugestão: ${NOMES[sug.id].toLowerCase()})`, `See this one in the calculator (suggestion: ${NOMES[sug.id].toLowerCase()})`)} →</a></p>`;
      fb.querySelector(".mt-ver").addEventListener("click", e => {
        e.preventDefault();
        abrir(a, b);
        document.getElementById("calculadora").scrollIntoView({ behavior: "smooth" });
      });
      placar.textContent = t(`${certos} de ${feitos} ${feitos === 1 ? "conta certa" : "contas certas"} nesta visita.`, `${certos} of ${feitos} right in this visit.`);
    }

    form.addEventListener("submit", e => { e.preventDefault(); confere(); });
    section.querySelector("[data-nova]").addEventListener("click", nova);
    sel.addEventListener("change", nova);
    nova();
  }

  /* ---------------------------------------------------------------- idade */

  const MESES = t(
    ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
    ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]);
  // Dias de cada mês; fevereiro aceita 29 (quem nasceu num ano bissexto).
  const DIAS_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const dataExtenso = (d, m, y) => t(`${d} de ${MESES[m - 1]} de ${y}`, `${MESES[m - 1]} ${d}, ${y}`);
  const diaMes = a => t(`${a.d} de ${MESES[a.m - 1]}`, `${MESES[a.m - 1]} ${a.d}`);

  /* A idade é o ano de agora menos o de nascimento, se o aniversário deste ano
   * já passou; senão, um a menos. A conta de cabeça é a de contar para cima,
   * passando pelo ano redondo (1956 → 2000 → 2026). */
  function idade(nasc, hoje, aniv) {
    const dif = hoje.y - nasc;
    const passou = aniv ? hoje.m > aniv.m || (hoje.m === aniv.m && hoje.d >= aniv.d) : null;
    return { dif, passou, anos: passou === null ? null : passou ? dif : dif - 1, saltos: dif > 0 ? Mental.cima(hoje.y, nasc).saltos : [] };
  }

  function initIdade(section) {
    const inAno = section.querySelector("input[name=nasc]");
    const inDia = section.querySelector("input[name=dia]");
    const selMes = section.querySelector("select[name=mes]");
    const out = section.querySelector(".calc-result");
    const info = section.querySelector(".mt-sug");
    const fig = section.querySelector(".reta-box");
    const ol = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const agora = new Date();
    const hoje = { d: agora.getDate(), m: agora.getMonth() + 1, y: agora.getFullYear() };
    const q = new URLSearchParams(location.search);
    if (q.has("nasc")) inAno.value = q.get("nasc");
    if (q.has("dia")) inDia.value = q.get("dia");
    if (/^([1-9]|1[0-2])$/.test(q.get("mes") || "")) selMes.value = q.get("mes");

    function erro(msg, campo) {
      out.classList.add("is-error");
      out.textContent = msg;
      [inAno, inDia, selMes].forEach(i => (i === campo ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid")));
      [fig, ol].forEach(e => e.replaceChildren());
      note.textContent = "";
    }

    function draw() {
      info.textContent = t(`Hoje é ${dataExtenso(hoje.d, hoje.m, hoje.y)} (a data do seu aparelho).`, `Today is ${dataExtenso(hoje.d, hoje.m, hoje.y)} (your device's date).`);
      const txt = inAno.value.trim();
      const nasc = /^\d{1,4}$/.test(txt) ? Number(txt) : NaN;
      if (Number.isNaN(nasc) || nasc < 1 || nasc > hoje.y) return erro(t(`Digite o ano de nascimento com até 4 algarismos, de 1 a ${hoje.y}.`, `Enter the year of birth, up to 4 digits, from 1 to ${hoje.y}.`), inAno);
      const dTxt = inDia.value.trim(), mes = selMes.value ? Number(selMes.value) : null;
      let aniv = null;
      if (dTxt !== "" || mes !== null) {
        const dia = /^\d{1,2}$/.test(dTxt) ? Number(dTxt) : NaN;
        if (mes === null) return erro(t("Escolha também o mês (ou apague o dia).", "Choose the month too (or clear the day)."), selMes);
        if (Number.isNaN(dia) || dia < 1 || dia > DIAS_MES[mes - 1]) return erro(t(`Digite um dia de 1 a ${DIAS_MES[mes - 1]} (ou apague o dia e o mês).`, `Enter a day from 1 to ${DIAS_MES[mes - 1]} (or clear the day and month).`), inDia);
        const bissexto = nasc % 4 === 0 && (nasc % 100 !== 0 || nasc % 400 === 0);
        if (mes === 2 && dia === 29 && !bissexto) return erro(t(`${nasc} não foi bissexto: fevereiro teve 28 dias.`, `${nasc} was not a leap year: February had 28 days.`), inDia);
        aniv = { d: dia, m: mes };
        if (nasc === hoje.y && (mes > hoje.m || (mes === hoje.m && dia > hoje.d))) return erro(t("Essa data ainda não chegou.", "That date has not come yet."), inDia);
      }
      [inAno, inDia, selMes].forEach(i => i.removeAttribute("aria-invalid"));
      out.classList.remove("is-error");
      const r = idade(nasc, hoje, aniv);
      const anos = v => t(`${v} ${v === 1 ? "ano" : "anos"}`, `${v} ${v === 1 ? "year" : "years"} old`);

      if (r.anos !== null) math(out, `\\displaystyle \\text{${anos(r.anos)}}`);
      else if (r.dif === 0) math(out, `\\displaystyle \\text{${anos(0)}}`);
      else math(out, `\\displaystyle \\text{${t(`${r.dif - 1} ou ${r.dif} anos`, `${r.dif - 1} or ${r.dif} years old`)}}`);

      const L = [];
      L.push({ html: t("A conta é o ano de hoje menos o ano em que a pessoa nasceu.", "The subtraction is this year minus the year of birth."), tex: `${hoje.y} - ${nasc} = ${r.dif}` });
      if (r.dif > 0) {
        L.push({ html: t(`De cabeça, conte para cima, de ${nasc} até ${hoje.y}, parando nos anos redondos:`, `In your head, count up from ${nasc} to ${hoje.y}, stopping at round years:`) });
        r.saltos.forEach(j => L.push({ html: t(`De ${j.de} até ${j.para}: ${j.val}.`, `From ${j.de} to ${j.para}: ${j.val}.`), tex: `${j.de} + ${j.val} = ${j.para}` }));
        if (r.saltos.length > 1) L.push({ html: t("Some os saltos.", "Add up the jumps."), tex: `${r.saltos.map(j => j.val).join(" + ")} = ${r.dif}` });
        if (Math.floor(nasc / 100) === Math.floor(hoje.y / 100)) {
          const a2 = hoje.y % 100, b2 = nasc % 100;
          L.push({ html: t(`Os dois anos são do mesmo século: dá para olhar só os dois últimos algarismos, ${a2} − ${b2} = ${a2 - b2}.`, `Both years are in the same century: you can look at just the last two digits, ${a2} − ${b2} = ${a2 - b2}.`) });
        }
      }
      if (r.passou === true) L.push({ html: t(`O aniversário (${diaMes(aniv)}) já passou este ano: a pessoa já fez ${r.dif}.`, `The birthday (${diaMes(aniv)}) has already passed this year: the person has turned ${r.dif}.`), tex: `\\text{${t("idade", "age")}} = ${r.dif}` });
      else if (r.passou === false) L.push({ html: t(`O aniversário (${diaMes(aniv)}) ainda não chegou este ano: a pessoa vai fazer ${r.dif} e, por enquanto, tem um ano a menos.`, `The birthday (${diaMes(aniv)}) has not come yet this year: the person will turn ${r.dif} and, for now, is one year younger.`), tex: `\\text{${t("idade", "age")}} = ${r.dif} - 1 = ${r.dif - 1}` });
      else if (r.dif > 0) L.push({ html: t(`Sem o dia do aniversário, sobram duas respostas: ${r.dif} anos se ele já passou este ano, ${r.dif - 1} se ainda não. Escolha o dia e o mês para decidir.`, `Without the birthday, there are two answers: ${r.dif} if it has passed this year, ${r.dif - 1} if not. Choose the day and month to decide.`) });
      passos(ol, L);
      if (r.saltos.length) reta(fig, r.saltos, nasc, hoje.y, t(`Reta numérica de ${nasc} até ${hoje.y}`, `Number line from ${nasc} to ${hoje.y}`), String);
      else fig.replaceChildren();
      note.textContent = r.saltos.length ? t("A reta não está em escala.", "The number line is not to scale.") : "";
      saveParams({ nasc, dia: dTxt, mes: selMes.value });
    }

    section.addEventListener("input", draw);
    section.addEventListener("change", draw);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      const [a, d, m] = btn.dataset.exemplo.split(";");
      inAno.value = a; inDia.value = d || ""; selMes.value = m || "";
      draw();
    }));
    draw();
  }

  Licao.renderTex();
  const idadeCalc = document.querySelector("#idade-calc");
  if (idadeCalc) initIdade(idadeCalc);
  const comp = document.querySelector("#complementos");
  if (comp) initComplementos(comp);
  const calc = document.querySelector("#calculadora");
  const abrir = calc ? initCalc(calc) : () => {};
  const treino = document.querySelector("#treino");
  if (treino) initTreino(treino, abrir);
})();
