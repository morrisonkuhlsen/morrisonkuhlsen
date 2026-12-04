/* Divisão de cabeça: as técnicas de cálculo mental (a tabuada ao contrário;
 * por partes, cortando o dividendo em pedaços que o divisor divide; arredondar
 * e compensar; metades seguidas; dividir em etapas pelos fatores do divisor;
 * ÷5, ÷25, ÷50 e ÷125 pelo 10, 100 e 1.000; e os zeros do fim), a calculadora
 * que aplica cada uma aos números do leitor, o retângulo do começo e o treino.
 *
 * O núcleo (DivMental) só faz contas com inteiros e devolve os passos como
 * números; o texto e o desenho saem desses mesmos números. Ele roda também
 * no Node (module.exports), para o teste contra a conta direta.
 */
const DivMental = (() => {
  const p10 = k => 10 ** k;
  const len = n => String(n).length;
  const zerosFinais = n => {
    if (n === 0) return 0;
    let z = 0;
    while (n % 10 === 0) { n /= 10; z++; }
    return z;
  };
  // Quantos algarismos diferentes de zero: 300 tem 1, 250 tem 2.
  const naoNulos = n => String(n).replace(/0/g, "").length;
  // As partes de um número pelas casas, da maior para a menor: 305 → [300, 5].
  function casas(n) {
    const r = [];
    for (let k = len(n) - 1; k >= 0; k--) {
      const d = Math.floor(n / p10(k)) % 10;
      if (d) r.push(d * p10(k));
    }
    return r;
  }

  /* Zeros do fim: os mesmos zeros saem do dividendo e do divisor, e o
   * quociente não muda (700 ÷ 300 = 7 ÷ 3). O resto muda: ele volta
   * multiplicado pela mesma potência de 10 (710 ÷ 300: 71 ÷ 30 = 2 resto 11,
   * e o resto de verdade é 110). */
  function reduz(a, b) {
    const z = a === 0 ? 0 : Math.min(zerosFinais(a), zerosFinais(b));
    return { z, a: a / p10(z), b: b / p10(z) };
  }

  /* 1. Tabuada ao contrário: divisor até 10 e quociente até 10. Que número
   * vezes B chega a A (ou mais perto, sem passar)? */
  function fato(A, B) {
    const q = Math.floor(A / B), r = A % B;
    if (B > 10 || q > 10 || q < 1) return null;
    return { id: "fato", q, r, Bq: B * q };
  }

  /* 2. Por partes: o quociente sai pelas casas. Cada pedaço do dividendo é o
   * divisor vezes uma parte redonda do quociente (92 ÷ 4: 80 = 4 × 20 e
   * 12 = 4 × 3). O que não dá mais um pedaço é o resto. */
  function partes(A, B) {
    const q = Math.floor(A / B), r = A % B;
    if (q < 1) return null;
    let sobra = A;
    const pedacos = casas(q).map(qi => {
      const p = B * qi, antes = sobra;
      sobra -= p;
      return { qi, p, antes, depois: sobra };
    });
    return { id: "partes", pedacos, q, r };
  }

  /* 3. Arredondar e compensar: o dividendo está logo abaixo de um múltiplo
   * redondo do divisor. 196 ÷ 4 = (200 − 4) ÷ 4 = 50 − 1. Só quando a divisão
   * é exata. */
  function compensar(A, B) {
    if (A % B) return null;
    const q = A / B;
    if (q % 10 === 0 || q < 5) return null;
    for (let k = len(q); k >= 1; k--) {
      const R = Math.ceil(q / p10(k)) * p10(k), c = R - q;
      if (c > 0 && c <= 2 * p10(k - 1) && naoNulos(R) === 1) {
        return { id: "compensar", R, c, BR: B * R, Bc: B * c, q, r: 0 };
      }
    }
    return null;
  }

  /* 4. Metades seguidas: ÷4 é tirar a metade duas vezes; ÷8, três; ÷16,
   * quatro. 104 ÷ 8 = 52 ÷ 4 = 26 ÷ 2 = 13. Divisão exata. */
  const POTENCIAS2 = { 4: 2, 8: 3, 16: 4, 32: 5 };
  function metades(A, B) {
    if (!POTENCIAS2[B] || A % B) return null;
    const cadeia = [A];
    for (let i = 0; i < POTENCIAS2[B]; i++) cadeia.push(cadeia[cadeia.length - 1] / 2);
    return { id: "metades", cadeia, q: A / B, r: 0 };
  }

  /* 5. Em etapas, pelos fatores do divisor: ÷6 é ÷2 e depois ÷3; ÷12 é
   * metade, metade e ÷3; ÷45 é ÷9 e depois ÷5. As metades vêm primeiro (são
   * as mais fáceis); sem metades, o fator maior primeiro. Divisão exata. */
  function fatores(A, B) {
    if (A % B || POTENCIAS2[B] || B > 81) return null;
    let impar = B, dobras = 0;
    while (impar % 2 === 0) { impar /= 2; dobras++; }
    let etapas = null;
    if (dobras > 0 && impar > 1 && impar <= 9) etapas = [...Array(dobras).fill(2), impar];
    else if (dobras === 0) {
      for (let f = 9; f >= 3; f--) {
        if (B % f === 0 && B / f >= 3 && B / f <= f) { etapas = [f, B / f]; break; }
      }
    }
    if (!etapas) return null;
    const cadeia = [A];
    etapas.forEach(f => cadeia.push(cadeia[cadeia.length - 1] / f));
    return { id: "fatores", etapas, cadeia, q: A / B, r: 0 };
  }

  /* 6. ÷5, ÷25, ÷50, ÷125: multiplica os dois por 2, 4, 2 ou 8 e o divisor
   * vira 10, 100 ou 1.000. 475 ÷ 25 = 1.900 ÷ 100 = 19. Divisão exata. */
  const POR_DEZ = { 5: [2, 10], 25: [4, 100], 50: [2, 100], 125: [8, 1000] };
  function porDez(A, B) {
    if (!POR_DEZ[B] || A % B) return null;
    const [k, P] = POR_DEZ[B];
    return { id: "pordez", k, P, Ak: A * k, q: A / B, r: 0 };
  }

  /* Qual técnica deixa a conta mais curta, com o motivo. Recebe os números
   * já sem os zeros do fim. */
  function sugestao(A, B, tec) {
    if (B === 1) return { id: null, motivo: "um" };
    if (A === 0) return { id: null, motivo: "zero" };
    if (A < B) return { id: null, motivo: "menor" };
    if (tec.fato) return { id: "fato", motivo: "tabuada" };
    // 7.200 ÷ 9: o quociente é um número redondo, um pedaço só.
    if (tec.partes && tec.partes.pedacos.length === 1) return { id: "partes", motivo: A % B ? "resto" : "um-pedaco" };
    if (tec.pordez) return { id: "pordez", motivo: "pordez" };
    if (tec.compensar && tec.compensar.c === 1) return { id: "compensar", motivo: "quase-redondo" };
    if (tec.metades) return { id: "metades", motivo: "metades" };
    // Com divisor de um algarismo, por partes costuma ser mais curto
    // (618 ÷ 6 = 100 + 3); as etapas rendem com 12, 15, 45…
    if (tec.fatores && B > 9) return { id: "fatores", motivo: "fatores" };
    return { id: "partes", motivo: A % B ? "resto" : "geral" };
  }

  /* Tudo de uma vez: a ≥ 0, b ≥ 1 inteiros. */
  function resolve(a, b) {
    const red = reduz(a, b);
    const A = red.a, B = red.b;
    const tecnicas = {};
    if (B > 1 && A >= B) {
      for (const f of [fato, partes, compensar, metades, fatores, porDez]) {
        const T = f(A, B);
        if (T) tecnicas[T.id] = T;
      }
    }
    const q = Math.floor(a / b), r = a % b;
    return { a, b, red, A, B, tecnicas, sug: sugestao(A, B, tecnicas), q, r, rRed: A % B };
  }

  /* O quociente em decimal, com inteiros (BigInt): exato quando a fração
   * reduzida só tem 2 e 5 no denominador e acaba em até 9 casas; senão,
   * arredondado em 4 casas (meio para cima), marcado como aproximado. */
  function decimal(a, b) {
    const mdc = (x, y) => (y === 0 ? x : mdc(y, x % y));
    const g = mdc(a, b);
    let d = b / g, e2 = 0, e5 = 0;
    while (d % 2 === 0) { d /= 2; e2++; }
    while (d % 5 === 0) { d /= 5; e5++; }
    const casasEx = Math.max(e2, e5);
    const exato = d === 1 && casasEx <= 9;
    const casasD = exato ? casasEx : 4;
    const A = BigInt(a), B = BigInt(b), P = 10n ** BigInt(casasD);
    let n = (A * P) / B;
    if (!exato && (A * P) % B * 2n >= B) n += 1n;
    const s = n.toString().padStart(casasD + 1, "0");
    const inteira = s.slice(0, s.length - casasD), frac = s.slice(s.length - casasD);
    return { exato, casas: casasD, inteira, frac };
  }

  /* Noves fora: o resto da divisão por 9 é o da soma dos algarismos. */
  const somaAlg = n => String(n).split("").reduce((s, c) => s + Number(c), 0);
  function noves(n) {
    const passos = [n];
    while (passos[passos.length - 1] >= 10) passos.push(somaAlg(passos[passos.length - 1]));
    const u = passos[passos.length - 1];
    return { passos, resto: u === 9 ? 0 : u };
  }

  return { p10, len, zerosFinais, naoNulos, casas, reduz, fato, partes, compensar, metades, fatores, porDez, sugestao, resolve, decimal, noves };
})();

if (typeof module !== "undefined") module.exports = DivMental;

/* ================================================================ página */

if (typeof document !== "undefined") (() => {
  const { t, fmt, texNum, tone, math, el, svg, saveParams } = Licao;
  const EN = Licao.EN;
  const { p10 } = DivMental;
  const n = v => fmt(v, 0);
  const tn = v => texNum(v, 0);
  const sepDec = EN ? "." : ",";
  const restoTex = EN ? "\\text{ remainder }" : "\\text{ resto }";
  const restoTxt = t("resto", "remainder");

  function lerInt(s, max) {
    const x = String(s).trim().replace(/\s/g, "");
    const sep = EN ? "," : ".";
    const ok = /^\d+$/.test(x) || new RegExp(`^\\d{1,3}(\\${sep}\\d{3})+$`).test(x);
    if (!ok) return NaN;
    const d = x.split(sep).join("").replace(/^0+(?=\d)/, "");
    return d.length <= max ? Number(d) : NaN;
  }

  // O quociente em decimal, já escrito: "18,4" ou "≈ 14,2857".
  function decTxt(a, b) {
    const D = DivMental.decimal(a, b);
    const inteira = n(Number(D.inteira));
    return { ...D, txt: D.casas ? `${inteira}${sepDec}${D.frac}` : inteira };
  }
  const decTex = s => s.replace(/[.,]/g, c => `{${c}}`);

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

  /* O retângulo da divisão: o dividendo é a área, o divisor é a altura
   * (o número de fileiras), e a largura que se procura é o quociente. Cada
   * pedaço é o divisor vezes uma parte do quociente; o resto fica num canto,
   * sem completar uma coluna. Fora de escala: a largura cresce com o número
   * de algarismos da parte, para o pedaço das unidades não sumir. */
  function area(box, B, pedacos, r, rotulo) {
    const W = Math.round(Math.max(300, Math.min(640, box.clientWidth || 640))), L = W < 480 ? 44 : 60, T = 34;
    const peso = v => 1 + Math.log10(v);
    const pesoResto = r ? 0.7 : 0;
    const wTot = pedacos.reduce((s, p) => s + peso(p.qi), 0) + pesoResto;
    const largura = W - L - 10;
    const altura = W < 480 ? 130 : 160;
    const H = T + altura + (r ? 30 : 12);
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot mm-area", role: "img", "aria-label": rotulo });
    const ty = svg("text", { x: L - 8, y: T + altura / 2 + 5, class: "plot-tick mm-fator is-b", "text-anchor": "end" }, g);
    ty.textContent = n(B);
    let x = L;
    pedacos.forEach((p, j) => {
      const w = peso(p.qi) / wTot * largura;
      svg("rect", { x, y: T, width: w, height: altura, class: `mm-peca is-${j % 2 ? "par" : "impar"}` }, g);
      const tx = svg("text", { x: x + w / 2, y: T + altura / 2 + 5, class: "plot-tick mm-prod", "text-anchor": "middle" }, g);
      tx.textContent = n(p.p);
      const tc = svg("text", { x: x + w / 2, y: T - 10, class: "plot-tick mm-fator is-a", "text-anchor": "middle" }, g);
      tc.textContent = n(p.qi);
      x += w;
    });
    if (r) {
      // O resto: r quadradinhos, menos que uma coluna inteira de B.
      const w = pesoResto / wTot * largura, h = r / B * altura;
      svg("rect", { x: x + 4, y: T + altura - h, width: w - 4, height: h, class: "md-resto" }, g);
      const tr = svg("text", { x: x + w / 2 + 2, y: T + altura + 20, class: "plot-tick md-resto-txt", "text-anchor": "middle" }, g);
      tr.textContent = `${restoTxt} ${n(r)}`;
    }
    box.replaceChildren(g);
  }

  /* ---------------------------------------------------------------- retângulo */

  function initRetangulo(section) {
    const inA = section.querySelector("input[name=ra]");
    const inB = section.querySelector("input[name=rb]");
    const outA = section.querySelector(".out-ra");
    const outB = section.querySelector(".out-rb");
    const fig = section.querySelector(".reta-box");
    const res = section.querySelector(".calc-result");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    if (/^\d+$/.test(q.get("ra") || "") && +q.get("ra") >= 10 && +q.get("ra") <= 199) inA.value = q.get("ra");
    if (/^\d+$/.test(q.get("rb") || "") && +q.get("rb") >= 2 && +q.get("rb") <= 9) inB.value = q.get("rb");

    function draw() {
      const a = Number(inA.value), b = Number(inB.value);
      outA.textContent = a; outB.textContent = b;
      const P = DivMental.partes(a, b);
      area(fig, b, P.pedacos, P.r, t(`Retângulo de ${a} quadradinhos em ${b} fileiras, cortado em pedaços`, `A rectangle of ${a} small squares in ${b} rows, cut into pieces`));
      const soma = P.pedacos.map(p => tn(p.p)).join(" + ") + (P.r ? ` + ${tn(P.r)}` : "");
      const quoc = P.pedacos.map(p => tn(p.qi)).join(" + ");
      const fim = P.r ? `${tone(tn(P.q), 1)}${restoTex}${tone(tn(P.r), 4)}` : tone(tn(P.q), 1);
      const meio = P.pedacos.length > 1 ? ` = ${quoc}` : "";
      math(res, `\\displaystyle ${tone(tn(a), 2)} \\div ${tone(tn(b), 5)}:\\quad ${tn(a)} = ${soma} \\;\\Rightarrow\\; ${meio ? `${quoc} = ` : ""}${fim}`);
      const pedTxt = P.pedacos.map(p => n(p.p)).join(t(" e ", " and "));
      const colTxt = P.pedacos.map(p => n(p.qi)).join(t(" e ", " and "));
      const sobra = P.r
        ? t(` Sobram ${n(P.r)} ${P.r === 1 ? "quadradinho, que não completa" : "quadradinhos, que não completam"} uma coluna de ${b}: é o resto.`,
            ` ${n(P.r)} ${P.r === 1 ? "square is" : "squares are"} left over, not enough for a column of ${b}: that is the remainder.`)
        : "";
      text.innerHTML = t(
        `<p>Dividir ${a} por ${b} é arrumar ${a} quadradinhos em ${b} fileiras e perguntar quantas colunas cabem. Corte o retângulo em pedaços que a tabuada do ${b} resolve: ${P.pedacos.length > 1 ? `os pedaços ${pedTxt} têm ${colTxt} colunas, ${P.q} ao todo` : `o pedaço ${pedTxt} tem ${colTxt} colunas`}.${sobra}</p>`,
        `<p>Dividing ${a} by ${b} is arranging ${a} small squares in ${b} rows and asking how many columns fit. Cut the rectangle into pieces the ${b} times table can handle: ${P.pedacos.length > 1 ? `the pieces ${pedTxt} have ${colTxt} columns, ${P.q} in all` : `the piece ${pedTxt} has ${colTxt} columns`}.${sobra}</p>`);
      saveParams({ ra: a, rb: b });
    }
    section.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- calculadora */

  const NOMES = {
    fato: t("Tabuada ao contrário", "Times table backwards"),
    partes: t("Por partes", "In parts"),
    compensar: t("Arredondar e compensar", "Round and compensate"),
    metades: t("Metades seguidas", "Halving again and again"),
    fatores: t("Em etapas", "In stages"),
    pordez: t("Pelo 10, 100 ou 1.000", "Through 10, 100 or 1,000"),
  };

  function passosTecnica(id, T, A, B) {
    const L = [];
    const conta = (x, op, y, r) => `${tn(x)} ${op} ${tn(y)} = ${tn(r)}`;
    if (id === "fato") {
      L.push({ html: T.r
        ? t(`Que número vezes ${n(B)} chega mais perto de ${n(A)} sem passar? ${n(B)} × ${n(T.q)} = ${n(T.Bq)}; ${n(B)} × ${n(T.q + 1)} = ${n(B * (T.q + 1))} já passa.`,
            `What number times ${n(B)} gets closest to ${n(A)} without going over? ${n(B)} × ${n(T.q)} = ${n(T.Bq)}; ${n(B)} × ${n(T.q + 1)} = ${n(B * (T.q + 1))} is too much.`)
        : t(`Que número vezes ${n(B)} dá ${n(A)}? Pela tabuada do ${n(B)}:`, `What number times ${n(B)} makes ${n(A)}? From the ${n(B)} times table:`),
        tex: conta(B, "\\times", T.q, T.Bq) });
      if (T.r) L.push({ html: t("O que sobra é o resto.", "What is left is the remainder."), tex: conta(A, "-", T.Bq, T.r) });
    } else if (id === "partes") {
      L.push({ html: t(`Corte ${n(A)} em pedaços que ${n(B)} divide, começando pelo maior pedaço redondo que cabe.`, `Cut ${n(A)} into pieces that ${n(B)} divides, starting with the largest round piece that fits.`) });
      T.pedacos.forEach(p => {
        // O próximo número redondo da mesma casa: depois de 20, 30; depois de 3, 4.
        const prox = p.qi + p10(String(p.qi).length - 1);
        L.push({ html: t(`Maior pedaço redondo que cabe em ${n(p.antes)}: ${n(B)} × ${n(p.qi)} = ${n(p.p)} (${n(B)} × ${n(prox)} = ${n(B * prox)} já passa). Sobram ${n(p.depois)}.`,
          `Largest round piece that fits in ${n(p.antes)}: ${n(B)} × ${n(p.qi)} = ${n(p.p)} (${n(B)} × ${n(prox)} = ${n(B * prox)} is too much). ${n(p.depois)} left.`),
          tex: `${conta(B, "\\times", p.qi, p.p)} \\qquad ${conta(p.antes, "-", p.p, p.depois)}` });
      });
      if (T.pedacos.length > 1) L.push({ html: t("Some as partes do quociente.", "Add up the parts of the quotient."), tex: `${T.pedacos.map(p => tn(p.qi)).join(" + ")} = ${tn(T.q)}` });
      L.push({ html: T.r
        ? t(`Sobraram ${n(T.r)}, menos que ${n(B)}: é o resto.`, `${n(T.r)} is left, less than ${n(B)}: that is the remainder.`)
        : t("Não sobrou nada: a divisão é exata.", "Nothing is left: the division is exact."),
        tex: `${tn(A)} \\div ${tn(B)} = ${tn(T.q)}${T.r ? `${restoTex}${tn(T.r)}` : ""}` });
    } else if (id === "compensar") {
      L.push({ html: t(`${n(A)} está logo abaixo de ${n(T.BR)}, que é ${n(B)} × ${n(T.R)}: faltam ${n(T.Bc)}.`, `${n(A)} is just below ${n(T.BR)}, which is ${n(B)} × ${n(T.R)}: it is ${n(T.Bc)} short.`),
        tex: `${tn(A)} = ${tn(T.BR)} - ${tn(T.Bc)}` });
      L.push({ html: t("Divida cada parte por " + n(B) + ".", "Divide each part by " + n(B) + "."),
        tex: `${tn(T.BR)} \\div ${tn(B)} = ${tn(T.R)} \\qquad ${tn(T.Bc)} \\div ${tn(B)} = ${tn(T.c)}` });
      L.push({ html: t(`Do quociente redondo, tire o que foi contado a mais.`, `From the round quotient, take away what was counted too much.`), tex: conta(T.R, "-", T.c, T.q) });
    } else if (id === "metades") {
      const k = T.cadeia.length - 1;
      L.push({ html: t(`${n(B)} = ${Array(k).fill(2).join(" × ")}: dividir por ${n(B)} é tirar a metade ${k} vezes.`, `${n(B)} = ${Array(k).fill(2).join(" × ")}: dividing by ${n(B)} is halving ${k} times.`) });
      T.cadeia.slice(1).forEach((v, i) => L.push({ html: t("Metade.", "Half."), tex: conta(T.cadeia[i], "\\div", 2, v) }));
    } else if (id === "fatores") {
      L.push({ html: t(`${n(B)} = ${T.etapas.join(" × ")}: divida por um fator de cada vez.`, `${n(B)} = ${T.etapas.join(" × ")}: divide by one factor at a time.`) });
      T.etapas.forEach((f, i) => L.push({ html: f === 2 ? t("Metade.", "Half.") : t(`Divida por ${f}.`, `Divide by ${f}.`), tex: conta(T.cadeia[i], "\\div", f, T.cadeia[i + 1]) }));
    } else if (id === "pordez") {
      L.push({ html: t(`${n(B)} vezes ${n(T.k)} dá ${n(T.P)}. Multiplique os dois números por ${n(T.k)}: o quociente não muda, e dividir por ${n(T.P)} é tirar zeros.`,
        `${n(B)} times ${n(T.k)} is ${n(T.P)}. Multiply both numbers by ${n(T.k)}: the quotient does not change, and dividing by ${n(T.P)} is dropping zeros.`),
        tex: `${tn(A)} \\div ${tn(B)} = (${tn(A)} \\times ${tn(T.k)}) \\div (${tn(B)} \\times ${tn(T.k)})` });
      L.push({ html: T.k === 4 ? t("Vezes 4 é dobrar duas vezes.", "Times 4 is doubling twice.") : T.k === 8 ? t("Vezes 8 é dobrar três vezes.", "Times 8 is doubling three times.") : t("Dobre.", "Double."),
        tex: conta(A, "\\times", T.k, T.Ak) });
      const z = String(T.P).length - 1;
      L.push({ html: t(`Divida por ${n(T.P)}: tire ${z === 1 ? "um zero" : `${z} zeros`}.`, `Divide by ${n(T.P)}: drop ${z === 1 ? "a zero" : `${z} zeros`}.`), tex: conta(T.Ak, "\\div", T.P, T.q) });
    }
    return L;
  }

  function motivo(sug) {
    switch (sug.motivo) {
      case "um": return t("Dividir por 1 dá o próprio número.", "Dividing by 1 gives the number itself.");
      case "zero": return t("Zero dividido por qualquer número (que não seja zero) dá zero.", "Zero divided by any number (other than zero) is zero.");
      case "menor": return t("O dividendo é menor que o divisor: o divisor não cabe nenhuma vez, o quociente é 0 e tudo sobra.", "The dividend is smaller than the divisor: the divisor fits zero times, the quotient is 0 and everything is left over.");
      case "tabuada": return t("Divisor e quociente estão na tabuada: é a tabuada ao contrário.", "Divisor and quotient are in the times table: it is the times table backwards.");
      case "um-pedaco": return t("O quociente é um número redondo: é a tabuada seguida de zeros.", "The quotient is a round number: it is the times table followed by zeros.");
      case "pordez": return t("O divisor é 5, 25, 50 ou 125: multiplique os dois e passe pelo 10, 100 ou 1.000.", "The divisor is 5, 25, 50 or 125: multiply both and go through 10, 100 or 1,000.");
      case "quase-redondo": return t("O dividendo está logo abaixo de um múltiplo redondo do divisor.", "The dividend is just below a round multiple of the divisor.");
      case "metades": return t("Dividir por 4, 8 ou 16 é tirar a metade 2, 3 ou 4 vezes.", "Dividing by 4, 8 or 16 is halving 2, 3 or 4 times.");
      case "fatores": return t("O divisor se quebra em fatores pequenos: divida por um de cada vez.", "The divisor breaks into small factors: divide by one at a time.");
      case "resto": return t("A divisão não é exata: por partes, o que sobra no fim é o resto.", "The division is not exact: in parts, what is left at the end is the remainder.");
      default: return t("Sem atalho evidente: corte o dividendo em pedaços que o divisor divide.", "No obvious shortcut: cut the dividend into pieces the divisor divides.");
    }
  }

  function initCalc(section) {
    const inA = section.querySelector("input[name=a]");
    const inB = section.querySelector("input[name=b]");
    const out = section.querySelector(".calc-result");
    const decEl = section.querySelector(".md-decimal");
    const sugEl = section.querySelector(".mt-sug");
    const tabs = section.querySelector(".mt-tecnicas");
    const fig = section.querySelector(".reta-box");
    const ol = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note:not(.md-decimal)");
    const q = new URLSearchParams(location.search);
    if (q.has("a")) inA.value = q.get("a");
    if (q.has("b")) inB.value = q.get("b");
    let escolha = q.get("t");

    function erro(msg, campo) {
      out.classList.add("is-error");
      out.textContent = msg;
      [inA, inB].forEach(i => (i === campo ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid")));
      [decEl, sugEl, tabs, fig, ol].forEach(e => e.replaceChildren());
      note.textContent = "";
    }

    function draw() {
      const a = lerInt(inA.value, 12), b = lerInt(inB.value, 9);
      const formato = m => t(`inteiro, sem sinal, com até ${m} algarismos (pode usar ponto de milhar: 2.500)`, `whole number, without a sign, up to ${m} digits (thousands commas are fine: 2,500)`);
      if (Number.isNaN(a)) return erro(t(`Digite o dividendo: um número ${formato(12)}.`, `Enter the dividend: a ${formato(12)}.`), inA);
      if (Number.isNaN(b)) return erro(t(`Digite o divisor: um número ${formato(9)}.`, `Enter the divisor: a ${formato(9)}.`), inB);
      if (b === 0) return erro(t("Não existe divisão por zero: nenhum número vezes 0 dá o dividendo (a não ser o próprio 0, e aí qualquer número serviria). Digite um divisor diferente de zero.", "There is no division by zero: no number times 0 gives the dividend (except 0 itself, and then any number would do). Enter a divisor other than zero."), inB);
      [inA, inB].forEach(i => i.removeAttribute("aria-invalid"));
      out.classList.remove("is-error");
      const R = DivMental.resolve(a, b);
      const { z, a: A, b: B } = R.red;
      math(out, `\\displaystyle ${tone(tn(a), 2)} \\div ${tone(tn(b), 5)} = ${tone(tn(R.q), 1)}${R.r ? `${restoTex}${tone(tn(R.r), 4)}` : ""}`);
      if (R.r) {
        const D = decTxt(a, b);
        decEl.innerHTML = D.exato
          ? t(`Em decimal: ${n(a)} ÷ ${n(b)} = ${D.txt}.`, `As a decimal: ${n(a)} ÷ ${n(b)} = ${D.txt}.`)
          : t(`Em decimal: ${n(a)} ÷ ${n(b)} ≈ ${D.txt} (arredondado em 4 casas; as casas não acabam, como numa <a href="dizimas.html">dízima periódica</a>).`,
              `As a decimal: ${n(a)} ÷ ${n(b)} ≈ ${D.txt} (rounded to 4 places; the digits never end, as in a repeating decimal).`);
      } else decEl.replaceChildren();

      const antes = [], depois = [];
      if (z > 0) {
        antes.push({ html: t(`Corte ${z === 1 ? "o zero" : `os ${z} zeros`} que o dividendo e o divisor têm no fim: o quociente não muda.`,
          `Drop the ${z === 1 ? "zero" : `${z} zeros`} that the dividend and the divisor both have at the end: the quotient does not change.`),
          tex: `${tn(a)} \\div ${tn(b)} \\;\\to\\; ${tn(A)} \\div ${tn(B)}` });
        if (R.rRed) depois.push({ html: t(`O resto não sai igual: ele volta com ${z === 1 ? "o zero cortado" : `os ${z} zeros cortados`}.`, `The remainder does not stay the same: it gets back the ${z === 1 ? "zero" : `${z} zeros`} you dropped.`),
          tex: `${tn(R.rRed)} \\times ${tn(p10(z))} = ${tn(R.r)}` });
      }
      if (R.r) depois.push({ html: t("Prova real: divisor × quociente + resto tem de dar o dividendo.", "Check: divisor × quotient + remainder must give the dividend."),
        tex: `${tn(b)} \\times ${tn(R.q)} + ${tn(R.r)} = ${tn(b * R.q)} + ${tn(R.r)} = ${tn(a)}` });
      else depois.push({ html: t("Prova real: divisor × quociente tem de dar o dividendo.", "Check: divisor × quotient must give the dividend."), tex: `${tn(b)} \\times ${tn(R.q)} = ${tn(a)}` });

      const ids = Object.keys(R.tecnicas);
      if (!ids.length) {
        sugEl.textContent = motivo(R.sug);
        tabs.replaceChildren(); fig.replaceChildren();
        passos(ol, [...antes, { html: motivo(R.sug), tex: `${tn(A)} \\div ${tn(B)} = ${tn(Math.floor(A / B))}${A % B ? `${restoTex}${tn(A % B)}` : ""}` }, ...depois]);
        note.textContent = "";
        saveParams({ a, b });
        return;
      }
      if (!ids.includes(escolha)) escolha = R.sug.id;
      sugEl.innerHTML = `<strong>${t("Sugestão", "Suggestion")}: ${NOMES[R.sug.id]}.</strong> ${motivo(R.sug)}`;

      tabs.replaceChildren(...ids.map(id => {
        const bt = el("button", null, NOMES[id] + (id === R.sug.id ? " ★" : ""));
        bt.type = "button";
        bt.setAttribute("aria-pressed", String(id === escolha));
        if (id === R.sug.id) bt.setAttribute("aria-label", `${NOMES[id]} (${t("sugerida", "suggested")})`);
        bt.addEventListener("click", () => { escolha = id; draw(); });
        return bt;
      }));

      const T = R.tecnicas[escolha];
      const desenha = escolha === "partes" && T.pedacos.length <= 9;
      if (desenha) area(fig, B, T.pedacos, T.r, t(`Retângulo de ${n(A)} quadradinhos em ${n(B)} fileiras, cortado em ${T.pedacos.length} ${T.pedacos.length === 1 ? "pedaço" : "pedaços"}`, `A rectangle of ${n(A)} small squares in ${n(B)} rows, cut into ${T.pedacos.length} ${T.pedacos.length === 1 ? "piece" : "pieces"}`));
      else fig.replaceChildren();
      passos(ol, [...antes, ...passosTecnica(escolha, T, A, B), ...depois]);
      const semZeros = z > 0 ? t(` O desenho é da conta sem os zeros cortados, ${n(A)} ÷ ${n(B)}.`, ` The drawing shows the division without the dropped zeros, ${n(A)} ÷ ${n(B)}.`) : "";
      note.textContent = desenha ? t("O retângulo não está em escala: os pedaços grandes foram encolhidos para caber no desenho.", "The rectangle is not to scale: big pieces were shrunk to fit the drawing.") + semZeros : "";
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
  const escolhe = lista => lista[sorteia(0, lista.length - 1)];
  // Cada nível devolve [dividendo, divisor].
  const NIVEIS = {
    1: () => { const b = sorteia(2, 9); return [b * sorteia(2, 9), b]; },
    2: () => { const b = sorteia(2, 9); return [b * sorteia(11, Math.floor(99 / b)), b]; },
    3: () => { const b = escolhe([2, 4, 8]); return [b * sorteia(11, 60), b]; },
    4: () => { const b = escolhe([5, 25, 50]); return [b * sorteia(3, b === 5 ? 40 : 24), b]; },
    5: () => { const b = sorteia(2, 9) * p10(sorteia(1, 2)); return [b * sorteia(2, 9) * p10(sorteia(0, 2)), b]; },
    6: () => { const b = sorteia(3, 9); let a; do a = sorteia(20, 99); while (a % b === 0); return [a, b]; },
    7: () => { const b = sorteia(3, 9); return [b * sorteia(21, Math.floor(999 / b)), b]; },
  };

  function initTreino(section, abrir) {
    const sel = section.querySelector("select[name=nivel]");
    const conta = section.querySelector(".mt-pergunta");
    const inQ = section.querySelector("input[name=quociente]");
    const inR = section.querySelector("input[name=resto]");
    const fb = section.querySelector(".mt-feedback");
    const placar = section.querySelector(".mt-placar");
    const form = section.querySelector("form");
    let atual = null, certos = 0, feitos = 0, respondida = false;

    function nova() {
      atual = NIVEIS[sel.value]();
      respondida = false;
      math(conta, `\\displaystyle ${tone(tn(atual[0]), 2)} \\div ${tone(tn(atual[1]), 5)} = \\;?`);
      inQ.value = ""; inR.value = "";
      [inQ, inR].forEach(i => i.removeAttribute("aria-invalid"));
      fb.replaceChildren();
    }

    function confere() {
      const qd = lerInt(inQ.value, 12);
      const rd = inR.value.trim() === "" ? 0 : lerInt(inR.value, 12);
      if (Number.isNaN(qd)) {
        inQ.setAttribute("aria-invalid", "true");
        fb.textContent = t("Digite o quociente como número inteiro.", "Type the quotient as a whole number.");
        return;
      }
      if (Number.isNaN(rd)) {
        inR.setAttribute("aria-invalid", "true");
        fb.textContent = t("Digite o resto como número inteiro (ou deixe vazio, se não sobra nada).", "Type the remainder as a whole number (or leave it empty if nothing is left).");
        return;
      }
      [inQ, inR].forEach(i => i.removeAttribute("aria-invalid"));
      const [a, b] = atual, qc = Math.floor(a / b), rc = a % b;
      const ok = qd === qc && rd === rc;
      if (!respondida) { feitos++; if (ok) certos++; respondida = true; }
      const R = DivMental.resolve(a, b);
      const certo = `${n(a)} ÷ ${n(b)} = ${n(qc)}${rc ? ` ${restoTxt} ${n(rc)}` : ""}`;
      const dele = `${n(qd)}${rd ? ` ${restoTxt} ${n(rd)}` : ""}`;
      const ver = `<p><a href="?a=${a}&amp;b=${b}#calculadora" class="mt-ver">${R.sug.id
        ? t(`Ver esta conta na calculadora (sugestão: ${NOMES[R.sug.id].toLowerCase()})`, `See this one in the calculator (suggestion: ${NOMES[R.sug.id].toLowerCase()})`)
        : t("Ver esta conta na calculadora", "See this one in the calculator")} →</a></p>`;
      fb.innerHTML = (ok
        ? t(`<p class="is-ok">✓ Certo: ${certo}.</p>`, `<p class="is-ok">✓ Right: ${certo}.</p>`)
        : t(`<p class="is-diff">✗ Não é ${dele}: ${certo}.</p>`, `<p class="is-diff">✗ Not ${dele}: ${certo}.</p>`)) + ver;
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

  Licao.renderTex();
  const ret = document.querySelector("#retangulo");
  if (ret) initRetangulo(ret);
  const calc = document.querySelector("#calculadora");
  const abrir = calc ? initCalc(calc) : () => {};
  const treino = document.querySelector("#treino");
  if (treino) initTreino(treino, abrir);
})();
