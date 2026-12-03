/* Adição de cabeça: as técnicas de cálculo mental (por partes com a ponte
 * pelo 10, arredondar e compensar, passar de um para o outro, quase dobros e
 * juntar o que fecha dezena), a calculadora que aplica cada uma aos números
 * do leitor, a soma de uma lista e o treino.
 *
 * O núcleo (SomaMental) só faz contas com inteiros e devolve os passos como
 * números; o texto e o desenho saem desses mesmos números. Ele roda também
 * no Node (module.exports), para o teste contra a conta direta.
 */
const SomaMental = (() => {
  const p10 = k => 10 ** k;
  const len = n => String(n).length;
  const digito = (n, k) => Math.floor(n / p10(k)) % 10;
  const zerosFinais = n => {
    if (n === 0) return 0;
    let z = 0;
    while (n % 10 === 0) { n /= 10; z++; }
    return z;
  };
  const sobe = (n, k) => Math.ceil(n / p10(k)) * p10(k); // próximo múltiplo de 10^k (n, se já é)

  /* A casa k (≥ 1) mais alta em que o que falta para o número redondo é
   * pequeno, no máximo 2 unidades da casa de baixo (29 → 30, 198 → 200,
   * 4.987 → 5.000). Sem casa assim, null. */
  function casaPerto(b) {
    for (let k = len(b); k >= 1; k--) {
      const c = sobe(b, k) - b;
      if (c > 0 && c <= 2 * p10(k - 1)) return k;
    }
    return null;
  }

  /* 1. Por partes: começa pelo maior e soma cada casa do menor, da maior
   * para a menor. Quando a casa passa de 10 (77 + 8), o salto para no
   * número redondo: 77 + 3 = 80, 80 + 5 = 85. Nas casas acima das unidades,
   * a ponte só entra se há algarismo à esquerda e se o salto cai mesmo num
   * redondo (nada embaixo): 7 mil + 5 mil = 12 mil é um fato básico; 47 mil
   * + 8 mil passa pelo 50 mil; 191 + 20 vai direto a 211. */
  function partes(a, b) {
    const saltos = [];
    let x = a;
    for (let k = len(b) - 1; k >= 0; k--) {
      const d = digito(b, k);
      if (d === 0) continue;
      const ck = digito(x, k);
      if (ck > 0 && ck + d > 10 && (k === 0 || (Math.floor(x / p10(k)) >= 10 && x % p10(k) === 0))) {
        const ate = (10 - ck) * p10(k);
        saltos.push({ de: x, val: ate, para: x + ate, casa: k, ponte: 1 });
        x += ate;
        saltos.push({ de: x, val: d * p10(k) - ate, para: x + d * p10(k) - ate, casa: k, ponte: 2 });
        x += d * p10(k) - ate;
      } else {
        saltos.push({ de: x, val: d * p10(k), para: x + d * p10(k), casa: k });
        x += d * p10(k);
      }
    }
    return { id: "partes", saltos, r: x };
  }

  // Qual dos dois está mais perto de um número redondo (por cima), e quanto falta.
  function quasRedondo(a, b) {
    const cand = [a, b].filter(x => x % 10 !== 0).map(x => {
      const k = casaPerto(x);
      return { x, k: k ?? 1, perto: k !== null, c: sobe(x, k ?? 1) - x };
    });
    if (!cand.length) return null;
    // O que está perto ganha; entre os dois, o de menor falta relativa.
    cand.sort((p, q) => (q.perto - p.perto) || (p.c / p10(p.k) - q.c / p10(q.k)) || (q.x - p.x));
    return cand[0];
  }

  /* 2. Arredondar e compensar: soma o redondo R (maior que o número) e tira
   * o que somou a mais, c = R − número. */
  function compensar(a, b) {
    const q = quasRedondo(a, b);
    if (!q) return null;
    const outro = q.x === b ? a : b;
    const R = q.x + q.c;
    return { id: "compensar", x: q.x, outro, R, c: q.c, perto: q.perto,
      saltos: [{ de: outro, val: R, para: outro + R }, { de: outro + R, val: -q.c, para: outro + R - q.c }], r: outro + R - q.c };
  }

  /* 3. Passar de um para o outro: tira c de um número e dá ao outro, até
   * este ficar redondo. A soma não muda. Precisa que o primeiro tenha c. */
  function passar(a, b) {
    const q = quasRedondo(a, b);
    if (!q) return null;
    const outro = q.x === b ? a : b;
    if (outro < q.c || outro === 0) return null;
    return { id: "passar", x: q.x, outro, c: q.c, x2: q.x + q.c, outro2: outro - q.c, r: q.x + q.c + outro - q.c };
  }

  /* 4. Quase dobros: os dois estão perto. Dobre o menor e some a diferença
   * (6 + 7 = 6 + 6 + 1). Com os dois iguais, é só o dobro. */
  function dobro(a, b) {
    const m = Math.min(a, b), M = Math.max(a, b), d = M - m;
    if (m === 0 || d > Math.max(2, Math.floor(m / 5))) return null;
    return { id: "dobro", m, d, dobro: 2 * m, r: 2 * m + d };
  }

  /* Zeros em comum: 2.400.000 + 870.000 = (2.400 + 870) milhares. */
  function reduz(a, b) {
    const z = a === 0 || b === 0 ? 0 : Math.min(zerosFinais(a), zerosFinais(b));
    return { z, a: a / p10(z), b: b / p10(z) };
  }

  // Nenhuma casa passa de 9 (não há vai um).
  const semVaiUm = (a, b) => {
    for (let k = 0; k < Math.max(len(a), len(b)); k++) if (digito(a, k) + digito(b, k) > 9) return false;
    return true;
  };

  /* Qual técnica deixa a conta mais curta, com o motivo. Recebe os números
   * já sem os zeros em comum. */
  function sugestao(a, b) {
    if (a === 0 || b === 0) return { id: null, motivo: "trivial" };
    if (semVaiUm(a, b)) return { id: "partes", motivo: "sem-vai-um" };
    const d = dobro(a, b);
    if (d && Math.max(a, b) >= 5) return { id: "dobro", motivo: "quase-dobro" };
    // Dois algarismos de uma casa só: a ponte pelo 10 (8 + 5 = 8 + 2 + 3).
    if (a < 10 && b < 10) return { id: "partes", motivo: "ponte" };
    const c = compensar(a, b);
    // Compensar só ajuda se a correção for pequena (até 2) e o redondo for
    // fácil de somar (até dois algarismos não nulos: 200, 5.000, 350; 1.240 não).
    if (c && c.perto && c.c <= 2 && String(c.R).replace(/0/g, "").length <= 2) return { id: "compensar", motivo: "quase-redondo" };
    return { id: "partes", motivo: "geral" };
  }

  /* Tudo de uma vez: a, b inteiros ≥ 0. Por partes começa pelo maior. */
  function resolve(a, b) {
    const red = reduz(a, b);
    const A = red.a, B = red.b;
    const M = Math.max(A, B), m = Math.min(A, B); // já sem os zeros em comum
    const tecnicas = {};
    if (A > 0 && B > 0) {
      tecnicas.partes = partes(M, m);
      const c = compensar(A, B); if (c) tecnicas.compensar = c;
      const p = passar(A, B); if (p) tecnicas.passar = p;
      const d = dobro(A, B); if (d) tecnicas.dobro = d;
    }
    return { a, b, red, M, m, trocou: A < B, tecnicas, sug: sugestao(A, B), r: a + b };
  }

  /* Uma lista: junta os pares cujos últimos algarismos fecham 10 (o total é
   * redondo), soma os redondos e, por fim, o que sobrou. Se todos terminam
   * em zeros, o "último algarismo" é o de antes dos zeros que todos têm:
   * 1.290 + 410 fecha centena. Os números que já são redondos nessa casa vão
   * direto para os redondos. */
  function lista(nums) {
    const nz = nums.filter(x => x > 0);
    const z = nz.length ? Math.min(...nz.map(zerosFinais)) : 0;
    const u = p10(z);
    const ult = x => Math.floor(x / u) % 10;
    const usado = nums.map(() => false);
    const pares = [];
    for (let i = 0; i < nums.length; i++) {
      if (usado[i] || ult(nums[i]) === 0) continue;
      for (let j = i + 1; j < nums.length; j++) {
        if (usado[j] || ult(nums[j]) === 0) continue;
        if ((ult(nums[i]) + ult(nums[j])) % 10 === 0) {
          usado[i] = usado[j] = true;
          pares.push({ i, j, x: nums[i], y: nums[j], s: nums[i] + nums[j] });
          break;
        }
      }
    }
    const redondos = nums.filter((x, i) => !usado[i] && ult(x) === 0);
    const sobra = nums.filter((x, i) => !usado[i] && ult(x) !== 0);
    // Os redondos (somas dos pares e os que já eram), somados em fila.
    const fila = [...pares.map(p => p.s), ...redondos];
    const parciais = [];
    let acc = fila.length ? fila[0] : 0;
    for (let k = 1; k < fila.length; k++) { parciais.push({ de: acc, val: fila[k], para: acc + fila[k] }); acc += fila[k]; }
    const totRed = acc;
    const fim = [];
    sobra.forEach(x => { fim.push({ de: acc, val: x, para: acc + x }); acc += x; });
    return { z, pares, redondos, sobra, fila, parciais, totRed, fim, r: acc };
  }

  /* Noves fora: o resto da divisão por 9 é o da soma dos algarismos. */
  const somaAlg = n => String(n).split("").reduce((s, c) => s + Number(c), 0);
  function noves(n) {
    const passos = [n];
    while (passos[passos.length - 1] >= 10) passos.push(somaAlg(passos[passos.length - 1]));
    const u = passos[passos.length - 1];
    return { passos, resto: u === 9 ? 0 : u };
  }

  return { p10, len, digito, zerosFinais, casaPerto, partes, compensar, passar, dobro, reduz, semVaiUm, sugestao, resolve, lista, noves, somaAlg };
})();

if (typeof module !== "undefined") module.exports = SomaMental;

/* ================================================================ página */

if (typeof document !== "undefined") (() => {
  const { t, fmt, texNum, tone, math, el, svg, saveParams } = Licao;
  const EN = Licao.EN;
  const { p10, len, digito } = SomaMental;
  const n = v => fmt(v, 0);
  const tn = v => texNum(v, 0);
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
   * 52300; em inglês, 52,300), até `max` algarismos. NaN se não for isso. */
  function lerInt(s, max = 12) {
    const x = String(s).trim().replace(/\s/g, "");
    const sep = EN ? "," : ".";
    const ok = /^\d+$/.test(x) || new RegExp(`^\\d{1,3}(\\${sep}\\d{3})+$`).test(x);
    if (!ok) return NaN;
    const d = x.split(sep).join("").replace(/^0+(?=\d)/, "");
    return d.length <= max ? Number(d) : NaN;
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
        math(m, `\\displaystyle {${p.tex}}`);
        li.appendChild(m);
      }
      ol.appendChild(li);
    });
  }

  /* Reta numérica vazia, fora de escala (a distância cresce com o número de
   * algarismos do salto). Somar (para a direita) passa por cima; tirar (a
   * compensação), por baixo. */
  function reta(box, saltos, ini, fim, rotulo) {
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
    const temBaixo = saltos.some(j => j.val < 0);
    const Y = 84, H = temBaixo ? 196 : 140;
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot reta mt-reta", role: "img", "aria-label": rotulo });
    svg("line", { x1: L - 24, x2: W - R + 24, y1: Y, y2: Y, class: "plot-axis is-x" }, g);
    saltos.forEach(j => {
      const x1 = pos.get(j.de), x2 = pos.get(j.para);
      const emCima = j.val > 0;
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
    let ultimo = -Infinity, linha = 0;
    vals.forEach(v => {
      const x = pos.get(v);
      linha = x - ultimo < 72 ? 1 - linha : 0;
      ultimo = x;
      const cls = v === ini ? " reta-a" : v === fim ? " reta-r" : " mt-meio";
      svg("circle", { cx: x, cy: Y, r: v === ini || v === fim ? 6 : 4.5, class: `plot-dot${cls}` }, g);
      const yl = (temBaixo ? Y + 68 : Y + 24) + linha * 16;
      const tx = svg("text", { x, y: yl, class: "plot-tick", "text-anchor": "middle" }, g);
      tx.textContent = n(v);
    });
    box.replaceChildren(g);
  }

  /* Passar de um para o outro: duas barras empilhadas, em escala; o pedaço
   * c sai do fim de uma e entra no fim da outra. O total não muda. */
  function barras(box, T, rotulo) {
    const W = 640, L = 20, Rm = 20, H = 150;
    const tot = T.r;
    const X = v => L + v / tot * (W - L - Rm);
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot ma-barras", role: "img", "aria-label": rotulo });
    const linhaBarra = (y, partes, rot) => {
      let x0 = 0;
      partes.forEach(([v, cls]) => {
        svg("rect", { x: X(x0), y, width: Math.max(1, X(x0 + v) - X(x0)), height: 30, class: `ma-seg ${cls}` }, g);
        x0 += v;
      });
      const tx = svg("text", { x: W / 2, y: y + 48, class: "plot-tick", "text-anchor": "middle" }, g);
      tx.textContent = rot;
    };
    linhaBarra(10, [[T.outro - T.c, "is-a"], [T.c, "is-c"], [T.x, "is-b"]], `${n(T.outro)} + ${n(T.x)} = ${n(T.r)}`);
    linhaBarra(84, [[T.outro - T.c, "is-a"], [T.x, "is-b"], [T.c, "is-c"]], `${n(T.outro2)} + ${n(T.x2)} = ${n(T.r)}`);
    box.replaceChildren(g);
  }

  /* ---------------------------------------------------------------- lista */

  // Separa uma lista digitada: números separados por "+", espaço ou ";".
  function lerLista(s) {
    const partes = String(s).split(/[+;\s]+/).filter(Boolean);
    if (partes.length < 2 || partes.length > 12) return null;
    const nums = partes.map(p => lerInt(p, 9));
    return nums.some(Number.isNaN) ? null : nums;
  }

  function initLista(section) {
    const inL = section.querySelector("input[name=lista]");
    const out = section.querySelector(".calc-result");
    const ol = section.querySelector(".calc-steps");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    if (q.has("lista")) inL.value = q.get("lista");

    function draw() {
      const nums = lerLista(inL.value);
      if (!nums) {
        out.classList.add("is-error");
        out.textContent = t("Digite de 2 a 12 números inteiros, sem sinal, com até 9 algarismos, separados por + (exemplo: 14 + 39 + 16).",
          "Enter 2 to 12 whole numbers, without a sign, up to 9 digits each, separated by + (for example: 14 + 39 + 16).");
        inL.setAttribute("aria-invalid", "true");
        ol.replaceChildren(); text.replaceChildren();
        return;
      }
      inL.removeAttribute("aria-invalid");
      out.classList.remove("is-error");
      const L = SomaMental.lista(nums);
      math(out, `\\displaystyle ${nums.map(v => tone(tn(v), 2)).join(" + ")} = ${tone(tn(L.r), 1)}`);
      const P = [];
      if (L.pares.length) {
        const u = p10(L.z), ult = x => Math.floor(x / u) % 10;
        P.push({ html: L.z === 0
          ? t("Procure pares cujas unidades fecham 10: a soma de cada par termina em zero.", "Look for pairs whose ones digits make 10: each pair adds up to a number ending in zero.")
          : t(`Todos terminam em ${L.z === 1 ? "zero" : `${L.z} zeros`}. Procure pares cujos algarismos das ${bloco(L.z)} fecham 10: a soma de cada par fica redonda.`,
              `They all end in ${L.z === 1 ? "a zero" : `${L.z} zeros`}. Look for pairs whose ${bloco(L.z)} digits make 10: each pair adds up to a rounder number.`) });
        L.pares.forEach(p => P.push({ html: t(`${ult(p.x)} + ${ult(p.y)} = 10: junte ${n(p.x)} e ${n(p.y)}.`, `${ult(p.x)} + ${ult(p.y)} = 10: put ${n(p.x)} and ${n(p.y)} together.`),
          tex: `${tone(tn(p.x), 2)} + ${tone(tn(p.y), 2)} = ${tn(p.s)}` }));
      } else {
        P.push({ html: t("Nenhum par de unidades fecha 10 nesta lista: some em fila, por partes.", "No pair of ones digits makes 10 in this list: add them one after another, in parts.") });
      }
      if (L.redondos.length) P.push({ html: L.z === 0
        ? t(`Já ${L.redondos.length === 1 ? "é redondo" : "são redondos"}: ${L.redondos.map(n).join(", ")}.`, `Already round: ${L.redondos.map(n).join(", ")}.`)
        : t(`Já ${L.redondos.length === 1 ? "é redondo" : "são redondos"} nas ${bloco(L.z + 1)}: ${L.redondos.map(n).join(", ")}.`, `Already round in ${bloco(L.z + 1)}: ${L.redondos.map(n).join(", ")}.`) });
      if (L.fila.length > 1) P.push({ html: t("Some os números redondos: só as dezenas (ou centenas) trabalham.", "Add the round numbers: only the tens (or hundreds) do any work."),
        tex: `${L.fila.map(tn).join(" + ")} = ${tn(L.totRed)}` });
      L.fim.forEach(j => P.push({ html: t(`Some o que sobrou: ${n(j.val)}.`, `Add what is left: ${n(j.val)}.`), tex: `${tn(j.de)} + ${tn(j.val)} = ${tn(j.para)}` }));
      passos(ol, P);
      text.innerHTML = t(`<p>A ordem das parcelas não muda a soma, nem a maneira de agrupá-las. Por isso dá para escolher a ordem que deixa a conta mais fácil.</p>`,
        `<p>Changing the order of the numbers, or how you group them, does not change the sum. So you can pick the order that makes it easiest.</p>`);
      saveParams({ lista: nums.join("+") });
    }
    section.addEventListener("input", draw);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      inL.value = btn.dataset.exemplo.split(";").map(v => n(Number(v))).join(" + ");
      draw();
    }));
    draw();
  }

  /* ---------------------------------------------------------------- calculadora */

  const NOMES = {
    partes: t("Por partes", "In parts"),
    compensar: t("Arredondar e compensar", "Round and compensate"),
    passar: t("Passar de um para o outro", "Move from one to the other"),
    dobro: t("Quase dobro", "Near double"),
  };

  // Os passos de cada técnica, gerados pelos números dela.
  function passosTecnica(id, T, R) {
    const L = [];
    const conta = (x, op, y, r) => `${tn(x)} ${op} ${tn(y)} = ${tn(r)}`;
    if (id === "partes") {
      const { M, m } = R;
      if (R.trocou) L.push({ html: t(`Comece pelo maior, ${n(M)}: a ordem das parcelas não muda a soma.`, `Start with the larger number, ${n(M)}: the order does not change the sum.`), tex: `${tn(m)} + ${tn(M)} = ${tn(M)} + ${tn(m)}` });
      const partesB = [];
      for (let k = len(m) - 1; k >= 0; k--) if (digito(m, k)) partesB.push(digito(m, k) * p10(k));
      if (partesB.length > 1) L.push({ html: t("Separe o outro número por casas e some uma parte de cada vez, começando pela maior.", "Split the other number by place value and add one part at a time, largest first."),
        tex: `${tone(tn(m), 2)} = ${partesB.map(tn).join(" + ")}` });
      const S = T.saltos;
      for (let i = 0; i < S.length; i++) {
        const j = S[i];
        if (j.ponte === 1) {
          const j2 = S[i + 1];
          const tot = j.val + j2.val;
          L.push({ html: t(`Somar ${n(tot)} a ${n(j.de)} passa do número redondo ${n(j.para)}. Vá até ele primeiro (some ${n(j.val)}) e depois some o resto: ${n(tot)} = ${n(j.val)} + ${n(j2.val)}.`,
            `Adding ${n(tot)} to ${n(j.de)} goes past the round number ${n(j.para)}. Go to it first (add ${n(j.val)}), then add the rest: ${n(tot)} = ${n(j.val)} + ${n(j2.val)}.`),
            tex: `${conta(j.de, "+", j.val, j.para)} \\qquad ${conta(j2.de, "+", j2.val, j2.para)}` });
          i++;
        } else {
          L.push({ html: t(`Some ${n(j.val)}.`, `Add ${n(j.val)}.`), tex: conta(j.de, "+", j.val, j.para) });
        }
      }
    } else if (id === "compensar") {
      L.push({ html: t(`${n(T.x)} está perto de ${n(T.R)}: faltam ${n(T.c)}. Some ${n(T.R)} no lugar de ${n(T.x)}.`,
        `${n(T.x)} is close to ${n(T.R)}: it is ${n(T.c)} short. Add ${n(T.R)} instead of ${n(T.x)}.`),
        tex: `${tone(tn(T.x), 2)} = ${tn(T.R)} - ${tn(T.c)}` });
      L.push({ html: t("Some o número redondo.", "Add the round number."), tex: conta(T.outro, "+", T.R, T.outro + T.R) });
      L.push({ html: t(`Você somou ${n(T.c)} a mais do que devia: tire.`, `You added ${n(T.c)} too many: take them away.`), tex: conta(T.outro + T.R, "-", T.c, T.r) });
      if (!T.perto) L.push({ html: t(`Funciona sempre, mas aqui faltam ${n(T.c)} para o número redondo. A técnica rende mais quando um dos números termina em 8 ou 9 (ou 98, 99, 998…): aí a correção é pequena.`,
        `It always works, but here the round number is ${n(T.c)} away. The technique pays off when one number ends in 8 or 9 (or 98, 99, 998…): then the correction is small.`) });
    } else if (id === "passar") {
      L.push({ html: t(`Para ${n(T.x)} virar ${n(T.x2)}, faltam ${n(T.c)}. Tire esses ${n(T.c)} de ${n(T.outro)} e dê a ${n(T.x)}: o total não muda.`,
        `${n(T.x)} needs ${n(T.c)} more to become ${n(T.x2)}. Take those ${n(T.c)} from ${n(T.outro)} and give them to ${n(T.x)}: the total does not change.`),
        tex: `${tn(T.outro)} + ${tn(T.x)} = (${tn(T.outro)} - ${tn(T.c)}) + (${tn(T.x)} + ${tn(T.c)})` });
      L.push({ html: t("Agora um dos números é redondo.", "Now one of the numbers is round."), tex: conta(T.outro2, "+", T.x2, T.r) });
    } else if (id === "dobro") {
      const { m, d } = T;
      if (d === 0) {
        L.push({ html: t(`Os dois números são iguais: a soma é o dobro de ${n(m)}.`, `The two numbers are equal: the sum is double ${n(m)}.`), tex: `${tn(m)} + ${tn(m)} = 2 \\times ${tn(m)} = ${tn(T.r)}` });
      } else {
        L.push({ html: t(`Os dois estão perto: o maior é o menor mais ${n(d)}.`, `The two are close: the larger is the smaller plus ${n(d)}.`), tex: `${tn(m + d)} = ${tn(m)} + ${tn(d)}` });
        L.push({ html: t(`Dobre o menor.`, `Double the smaller one.`), tex: `${tn(m)} + ${tn(m)} = ${tn(T.dobro)}` });
        L.push({ html: t(`Some a diferença.`, `Add the difference.`), tex: conta(T.dobro, "+", d, T.r) });
      }
      // Dobrar um número de vários algarismos: casa por casa.
      const casas = [];
      for (let k = len(m) - 1; k >= 0; k--) if (digito(m, k)) casas.push(digito(m, k) * p10(k));
      if (casas.length > 1) L.push({ html: t(`O dobro de ${n(m)} sai por partes: dobre cada casa e junte.`, `Double ${n(m)} in parts: double each place and put them together.`),
        tex: `2 \\times ${tn(m)} = ${casas.map(c => tn(2 * c)).join(" + ")} = ${tn(2 * m)}` });
    }
    return L;
  }

  function motivo(sug, A, B) {
    switch (sug.motivo) {
      case "ponte": return t(`A soma passa de 10: complete o 10 primeiro e some o resto (a ponte pelo 10).`, `The sum goes past 10: make 10 first, then add the rest (bridging through 10).`);
      case "sem-vai-um": return t("Nenhuma casa passa de 9: some casa por casa, sem vai um.", "No place goes past 9: add place by place, with no carrying.");
      case "quase-dobro": return A === B ? t("Os dois são iguais: é um dobro.", "The two are equal: it is a double.") : t(`${n(A)} e ${n(B)} estão perto um do outro: use o dobro do menor.`, `${n(A)} and ${n(B)} are close together: use double the smaller one.`);
      case "quase-redondo": return t("Um dos números está quase redondo: some o redondo e tire o que passou.", "One of the numbers is almost round: add the round number and take away the extra.");
      default: return t("Sem atalho evidente: some por partes, passando pelos números redondos.", "No obvious shortcut: add in parts, going through round numbers.");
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
      if (Number.isNaN(a)) return erro(t(`Digite a primeira parcela: um número ${formato}.`, `Enter the first addend: a ${formato}.`), inA);
      if (Number.isNaN(b)) return erro(t(`Digite a segunda parcela: um número ${formato}.`, `Enter the second addend: a ${formato}.`), inB);
      [inA, inB].forEach(i => i.removeAttribute("aria-invalid"));
      out.classList.remove("is-error");
      const R = SomaMental.resolve(a, b);
      const { z, a: A, b: B } = R.red;
      math(out, `\\displaystyle ${tone(tn(a), 2)} + ${tone(tn(b), 2)} = ${tone(tn(R.r), 1)}`);

      const antes = [], depois = [];
      if (z > 0) {
        antes.push({ html: t(`Os dois terminam em ${z === 1 ? "zero" : `${z} zeros`}: conte em ${bloco(z)} e deixe esses zeros de lado por enquanto.`,
          `Both end in ${z === 1 ? "a zero" : `${z} zeros`}: count in ${bloco(z)} and set those zeros aside for now.`),
          tex: `${tn(a)} + ${tn(b)} \\;\\to\\; ${tn(A)} + ${tn(B)}\\ \\text{${bloco(z)}}` });
        depois.push({ html: t(`Devolva ${z === 1 ? "o zero" : `os ${z} zeros`}: ${n(A + B)} ${bloco(z)}.`, `Put back the ${z === 1 ? "zero" : `${z} zeros`}: ${n(A + B)} ${bloco(z)}.`),
          tex: `${tn(A + B)} \\times ${tn(p10(z))} = ${tn(R.r)}` });
      }

      const ids = Object.keys(R.tecnicas);
      if (!ids.length) {
        sugEl.textContent = t("Somar zero não muda nada: a soma é a outra parcela.", "Adding zero changes nothing: the sum is the other addend.");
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
      const rotulo = t(`Desenho da técnica “${NOMES[escolha]}” para ${n(A)} + ${n(B)}`, `Drawing of the “${NOMES[escolha]}” technique for ${n(A)} + ${n(B)}`);
      if (escolha === "partes") reta(fig, T.saltos, T.saltos[0].de, T.r, rotulo);
      else if (escolha === "compensar") reta(fig, T.saltos, T.outro, T.r, rotulo);
      else if (escolha === "passar") barras(fig, T, rotulo);
      else fig.replaceChildren();

      passos(ol, [...antes, ...passosTecnica(escolha, T, R), ...depois]);
      note.textContent = escolha === "passar"
        ? t("As barras estão em escala: o pedaço que muda de lugar não muda o comprimento total.", "The bars are to scale: the piece that moves does not change the total length.")
        : escolha === "dobro" ? ""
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
    // Até 20, sempre passando do 10.
    1: () => { const a = sorteia(2, 9); return [a, sorteia(11 - a, 9)]; },
    2: () => { let a, b; do { a = sorteia(11, 89); b = sorteia(11, 89); } while (a % 10 === 0 || b % 10 === 0 || (a % 10) + (b % 10) < 10 || a + b > 150); return [a, b]; },
    // Uma parcela quase redonda: 9, 19, …, 98, 99.
    3: () => { const r = sorteia(1, 9) * 10, x = r - sorteia(1, 2); return Math.random() < 0.5 ? [sorteia(12, 89), x] : [x, sorteia(12, 89)]; },
    4: () => { const a = sorteia(6, 90); return [a, a + sorteia(1, 2)]; },
    5: () => { let a, b; do { a = sorteia(101, 899); b = sorteia(101, 899); } while (a % 10 === 0 || b % 10 === 0); return [a, b]; },
    // Lista de 4 números com dois pares que fecham dezena.
    6: () => {
      const u1 = sorteia(1, 9), u2 = sorteia(1, 9);
      const nums = [sorteia(1, 6) * 10 + u1, sorteia(1, 6) * 10 + (10 - u1), sorteia(1, 6) * 10 + u2, sorteia(1, 6) * 10 + (10 - u2)];
      for (let i = nums.length - 1; i > 0; i--) { const j = sorteia(0, i); [nums[i], nums[j]] = [nums[j], nums[i]]; }
      return nums;
    },
    7: () => { const z = sorteia(2, 3); let A, B; do { A = sorteia(120, 990); B = sorteia(120, 990); } while (A % 10 === 0 || B % 10 === 0); return [A * p10(z), B * p10(z)]; },
  };

  function initTreino(section, abrirCalc, abrirLista) {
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
      math(conta, `\\displaystyle ${atual.map(v => tone(tn(v), 2)).join(" + ")} = \\;?`);
      inR.value = "";
      inR.removeAttribute("aria-invalid");
      fb.replaceChildren();
    }

    function confere() {
      const r = lerInt(inR.value, 15);
      if (Number.isNaN(r)) {
        inR.setAttribute("aria-invalid", "true");
        fb.textContent = t("Digite a resposta como número inteiro.", "Type your answer as a whole number.");
        return;
      }
      inR.removeAttribute("aria-invalid");
      const certo = atual.reduce((s, v) => s + v, 0);
      if (!respondida) { feitos++; if (r === certo) certos++; respondida = true; }
      const conta = atual.map(n).join(" + ");
      const eLista = atual.length > 2;
      const sug = eLista ? null : SomaMental.resolve(atual[0], atual[1]).sug;
      const prova = eLista ? "" : t(` Prova real: ${n(certo)} ${menos} ${n(atual[1])} = ${n(atual[0])}.`, ` Check: ${n(certo)} ${menos} ${n(atual[1])} = ${n(atual[0])}.`);
      const link = eLista
        ? `<a href="?lista=${atual.join("+")}#lista" class="mt-ver">${t("Ver esta lista agrupada", "See this list grouped")} →</a>`
        : `<a href="?a=${atual[0]}&amp;b=${atual[1]}#calculadora" class="mt-ver">${t(`Ver esta conta na calculadora (sugestão: ${NOMES[sug.id].toLowerCase()})`, `See this one in the calculator (suggestion: ${NOMES[sug.id].toLowerCase()})`)} →</a>`;
      fb.innerHTML = (r === certo
        ? t(`<p class="is-ok">✓ Certo: ${conta} = ${n(certo)}.</p>`, `<p class="is-ok">✓ Right: ${conta} = ${n(certo)}.</p>`)
        : t(`<p class="is-diff">✗ Não é ${n(r)}: ${conta} = ${n(certo)}.${prova}</p>`, `<p class="is-diff">✗ Not ${n(r)}: ${conta} = ${n(certo)}.${prova}</p>`))
        + `<p>${link}</p>`;
      fb.querySelector(".mt-ver").addEventListener("click", e => {
        e.preventDefault();
        if (eLista) { abrirLista(atual); document.getElementById("lista").scrollIntoView({ behavior: "smooth" }); }
        else { abrirCalc(atual[0], atual[1]); document.getElementById("calculadora").scrollIntoView({ behavior: "smooth" }); }
      });
      placar.textContent = t(`${certos} de ${feitos} ${feitos === 1 ? "conta certa" : "contas certas"} nesta visita.`, `${certos} of ${feitos} right in this visit.`);
    }

    form.addEventListener("submit", e => { e.preventDefault(); confere(); });
    section.querySelector("[data-nova]").addEventListener("click", nova);
    sel.addEventListener("change", nova);
    nova();
  }

  Licao.renderTex();
  const listaSec = document.querySelector("#lista");
  if (listaSec) initLista(listaSec);
  const abrirLista = nums => {
    const inL = listaSec.querySelector("input[name=lista]");
    inL.value = nums.map(n).join(" + ");
    inL.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const calc = document.querySelector("#calculadora");
  const abrir = calc ? initCalc(calc) : () => {};
  const treino = document.querySelector("#treino");
  if (treino) initTreino(treino, abrir, abrirLista);
})();
