/* Multiplicação de cabeça: as técnicas de cálculo mental (por partes, com o
 * retângulo cortado em pedaços; arredondar e compensar; dobrar e dividir pela
 * metade; ×5, ×25 e ×50 pelo 10, 100 e 1.000; fatores; ×11; quadrado dos
 * terminados em 5; soma pela diferença; e os zeros do fim), a calculadora que
 * aplica cada uma aos números do leitor, o retângulo do começo e o treino.
 *
 * O núcleo (MultMental) só faz contas com inteiros e devolve os passos como
 * números; o texto e o desenho saem desses mesmos números. Ele roda também
 * no Node (module.exports), para o teste contra a conta direta.
 */
const MultMental = (() => {
  const p10 = k => 10 ** k;
  const len = n => String(n).length;
  const digito = (n, k) => Math.floor(n / p10(k)) % 10;
  const zerosFinais = n => {
    if (n === 0) return 0;
    let z = 0;
    while (n % 10 === 0) { n /= 10; z++; }
    return z;
  };
  const sobe = (n, k) => Math.ceil(n / p10(k)) * p10(k);
  // Quantos algarismos diferentes de zero: 300 tem 1, 250 tem 2.
  const naoNulos = n => String(n).replace(/0/g, "").length;
  // As partes de um número pelas casas, da maior para a menor: 305 → [300, 5].
  function casas(n) {
    const r = [];
    for (let k = len(n) - 1; k >= 0; k--) if (digito(n, k)) r.push(digito(n, k) * p10(k));
    return r;
  }

  function casaPerto(b) {
    for (let k = len(b); k >= 1; k--) {
      const c = sobe(b, k) - b;
      if (c > 0 && c <= 2 * p10(k - 1)) return k;
    }
    return null;
  }

  /* Zeros do fim: saem dos dois fatores e voltam todos no produto.
   * 300 × 40 = (3 × 4) e mais 3 zeros. */
  function reduz(a, b) {
    if (a === 0 || b === 0) return { za: 0, zb: 0, z: 0, a, b };
    const za = zerosFinais(a), zb = zerosFinais(b);
    return { za, zb, z: za + zb, a: a / p10(za), b: b / p10(zb) };
  }

  /* 1. Por partes (a propriedade distributiva): corta o retângulo M × m em
   * pedaços pelas casas. Se m tem um algarismo, só M é cortado; senão, os
   * dois, como no modelo de área. */
  function partes(M, m) {
    const col = casas(M);
    const lin = m < 10 ? [m] : casas(m);
    const prod = lin.map(y => col.map(x => x * y));
    const r = prod.flat().reduce((s, v) => s + v, 0);
    return { id: "partes", col, lin, prod, r };
  }

  /* 2. Arredondar e compensar: x quase redondo vira R = x + c; multiplica
   * por R e tira as c vezes a mais. 7 × 49 = 7 × 50 − 7 × 1. */
  function compensar(a, b) {
    const cand = [[a, b], [b, a]].filter(([x]) => x % 10 !== 0 && x > 1).map(([x, y]) => {
      const k = casaPerto(x);
      return k === null ? null : { x, y, R: sobe(x, k), c: sobe(x, k) - x, k };
    }).filter(Boolean);
    if (!cand.length) return null;
    cand.sort((p, q) => p.c / p10(p.k) - q.c / p10(q.k) || naoNulos(p.R) - naoNulos(q.R));
    const { x, y, R, c } = cand[0];
    return { id: "compensar", x, y, R, c, yR: y * R, yc: y * c, r: y * R - y * c };
  }

  /* 3. Dobrar e dividir pela metade: x termina em 5 (ou 25, 50, 75) e y é
   * par. Dobrar x e dividir y por 2 não muda o produto; repete enquanto x
   * não fica redondo. 25 × 16 = 50 × 8 = 100 × 4. */
  function dobraMetade(a, b) {
    const tenta = (x, y) => {
      const cadeia = [[x, y]];
      while (y % 2 === 0 && (x % 10 === 5 || [25, 50, 75].includes(x % 100)) && cadeia.length < 8) {
        x *= 2; y /= 2;
        cadeia.push([x, y]);
      }
      return cadeia.length > 1 ? cadeia : null;
    };
    const op = [tenta(a, b), tenta(b, a)].filter(Boolean);
    if (!op.length) return null;
    // Fica a que termina no número mais redondo.
    op.sort((p, q) => naoNulos(p[p.length - 1][0]) - naoNulos(q[q.length - 1][0]) || p.length - q.length);
    const cadeia = op[0], [xf, yf] = cadeia[cadeia.length - 1];
    return { id: "metade", cadeia, r: xf * yf };
  }

  /* 4. ×5, ×25, ×50, ×125: multiplica por 10, 100 ou 1.000 e divide. */
  const POR_DEZ = { 5: [10, 2], 25: [100, 4], 50: [100, 2], 125: [1000, 8] };
  function porDez(a, b) {
    const f = POR_DEZ[b] ? b : POR_DEZ[a] ? a : null;
    if (f === null) return null;
    const y = f === b ? a : b;
    if (POR_DEZ[y] && y < f) return porDez(f, y); // 5 × 25: divide pelo maior
    const [P, q] = POR_DEZ[f];
    // A divisão por 4 e por 8 é metade da metade (da metade).
    const metades = [];
    let v = y * P;
    for (let d = q; d > 1; d /= 2) { metades.push([v, v / 2]); v /= 2; }
    return { id: "pordez", f, y, P, q, yP: y * P, metades, r: (y * P) / q };
  }

  /* 5. Fatores: o fator pequeno vira um produto, com os 2 no fim (dobrar é
   * fácil). 7 × 12 = 7 × 3 × 2 × 2: 21, 42, 84. */
  const COMPOSTOS = [4, 6, 8, 12, 14, 16, 18];
  function fatores(a, b) {
    const cand = [a, b].filter(x => COMPOSTOS.includes(x));
    if (!cand.length) return null;
    const m = Math.min(...cand), y = m === a ? b : a;
    let impar = m, dobras = 0;
    while (impar % 2 === 0) { impar /= 2; dobras++; }
    const cadeia = [];
    let v = y;
    if (impar > 1) { cadeia.push({ op: impar, de: v, para: v * impar }); v *= impar; }
    for (let i = 0; i < dobras; i++) { cadeia.push({ op: 2, de: v, para: v * 2 }); v *= 2; }
    return { id: "fatores", m, y, impar, dobras, cadeia, r: v };
  }

  /* 6. ×11: o primeiro e o último algarismos descem; no meio, a soma de cada
   * par de vizinhos; o que passa de 9 vai um para a esquerda. */
  function onze(a, b) {
    const y = a === 11 ? b : b === 11 ? a : null;
    if (y === null || y < 10) return null;
    const ds = String(y).split("").map(Number);
    // Colunas da direita para a esquerda: o último algarismo, as somas dos
    // vizinhos, o primeiro algarismo.
    const col = [ds[ds.length - 1]];
    for (let i = ds.length - 1; i > 0; i--) col.push(ds[i - 1] + ds[i]);
    col.push(ds[0]);
    let vai = 0;
    const res = [];
    const passo = col.map(s => {
      const tot = s + vai, d = tot % 10, v = Math.floor(tot / 10);
      const p = { soma: s, vaiEntra: vai, tot, d, vaiSai: v };
      res.push(d); vai = v;
      return p;
    });
    if (vai) res.push(vai);
    const r = Number(res.reverse().join(""));
    return { id: "onze", y, ds, passo, vaiFinal: vai, r };
  }

  /* 7. Quadrado de um número terminado em 5: (10q + 5)² = 100·q(q + 1) + 25.
   * 35² = 3 × 4 = 12, e 25 no fim: 1.225. */
  function quadrado5(a, b) {
    if (a !== b || a % 10 !== 5 || a < 15) return null;
    const q = (a - 5) / 10;
    return { id: "quadrado5", q, qq: q * (q + 1), r: q * (q + 1) * 100 + 25 };
  }

  /* 8. Soma pela diferença: os dois estão à mesma distância d de um número
   * redondo c. a × b = (c + d)(c − d) = c² − d². 31 × 29 = 900 − 1. */
  function somaDif(a, b) {
    if (a === b || (a + b) % 2) return null;
    const c = (a + b) / 2, d = Math.abs(a - b) / 2;
        // Só vale a pena perto do redondo: d até um quinto de c (31 × 29 sim;
    // 17 × 3 = 100 − 49, não).
    if (c % 10 !== 0 || naoNulos(c) !== 1 || 5 * d > c) return null;
    return { id: "somadif", c, d, c2: c * c, d2: d * d, r: c * c - d * d };
  }

  /* Qual técnica deixa a conta mais curta, com o motivo. Recebe os números
   * já sem os zeros do fim. */
  function sugestao(A, B, tec) {
    if (A === 0 || B === 0 || A === 1 || B === 1) return { id: null, motivo: "trivial" };
    if (A < 10 && B < 10) return { id: null, motivo: "tabuada" };
    if (tec.quadrado5) return { id: "quadrado5", motivo: "quadrado5" };
    if (tec.somadif) return { id: "somadif", motivo: "somadif" };
    if (tec.pordez) return { id: "pordez", motivo: "pordez" };
    if (tec.onze) return { id: "onze", motivo: "onze" };
    if (tec.metade) {
      const [xf] = tec.metade.cadeia[tec.metade.cadeia.length - 1];
      if (naoNulos(xf) === 1) return { id: "metade", motivo: "metade" };
    }
    const C = tec.compensar;
    if (C && C.c <= 2 && (naoNulos(C.R) === 1 || (C.y < 10 && naoNulos(C.R) <= 2))) return { id: "compensar", motivo: "quase-redondo" };
    if (tec.fatores && tec.fatores.impar === 1 && tec.fatores.y < 1000) return { id: "fatores", motivo: "dobras" };
    return { id: "partes", motivo: "geral" };
  }

  /* Tudo de uma vez: a, b inteiros ≥ 0. */
  function resolve(a, b) {
    const red = reduz(a, b);
    const A = red.a, B = red.b;
    const M = Math.max(A, B), m = Math.min(A, B);
    const tecnicas = {};
    if (A > 1 && B > 1 && !(A < 10 && B < 10)) {
      tecnicas.partes = partes(M, m);
      for (const f of [compensar, dobraMetade, porDez, fatores, onze, quadrado5, somaDif]) {
        const T = f(A, B);
        if (T) tecnicas[T.id] = T;
      }
    }
    return { a, b, red, M, m, tecnicas, sug: sugestao(A, B, tecnicas), r: a * b };
  }

  /* Noves fora: o resto da divisão por 9 é o da soma dos algarismos. */
  const somaAlg = n => String(n).split("").reduce((s, c) => s + Number(c), 0);
  function noves(n) {
    const passos = [n];
    while (passos[passos.length - 1] >= 10) passos.push(somaAlg(passos[passos.length - 1]));
    const u = passos[passos.length - 1];
    return { passos, resto: u === 9 ? 0 : u };
  }

  return { p10, len, digito, zerosFinais, naoNulos, casas, casaPerto, reduz, partes, compensar, dobraMetade, porDez, fatores, onze, quadrado5, somaDif, sugestao, resolve, noves };
})();

if (typeof module !== "undefined") module.exports = MultMental;

/* ================================================================ página */

if (typeof document !== "undefined") (() => {
  const { t, fmt, texNum, tone, math, el, svg, saveParams } = Licao;
  const EN = Licao.EN;
  const { p10, len, naoNulos } = MultMental;
  const n = v => fmt(v, 0);
  const tn = v => texNum(v, 0);
  const vezes = "×";

  function lerInt(s, max = 9) {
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

  /* O retângulo cortado em pedaços: colunas pelas partes de M, linhas pelas
   * partes de m, e o produto de cada pedaço dentro dele. Fora de escala: a
   * largura cresce com o número de algarismos da parte, para o pedaço das
   * unidades não sumir ao lado do das centenas. */
  function area(box, col, lin, prod, rotulo) {
    // A largura acompanha a caixa (até 640): no celular, o texto não encolhe.
    const W = Math.round(Math.max(300, Math.min(640, box.clientWidth || 640))), L = W < 480 ? 44 : 60, T = 34;
    const peso = v => 1 + Math.log10(v);
    const wTot = col.reduce((s, v) => s + peso(v), 0), hTot = lin.reduce((s, v) => s + peso(v), 0);
    const largura = W - L - 10;
    const altura = Math.min(W < 480 ? 200 : 260, Math.max(70 * lin.length, 70));
    const H = T + altura + 12;
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot mm-area", role: "img", "aria-label": rotulo });
    let y = T;
    lin.forEach((ly, i) => {
      const h = peso(ly) / hTot * altura;
      let x = L;
      const ty = svg("text", { x: L - 8, y: y + h / 2 + 5, class: "plot-tick mm-fator is-b", "text-anchor": "end" }, g);
      ty.textContent = n(ly);
      col.forEach((cx, j) => {
        const w = peso(cx) / wTot * largura;
        svg("rect", { x, y, width: w, height: h, class: `mm-peca is-${(i + j) % 2 ? "par" : "impar"}` }, g);
        const tx = svg("text", { x: x + w / 2, y: y + h / 2 + 5, class: "plot-tick mm-prod", "text-anchor": "middle" }, g);
        tx.textContent = n(prod[i][j]);
        if (i === 0) {
          const tc = svg("text", { x: x + w / 2, y: T - 10, class: "plot-tick mm-fator is-a", "text-anchor": "middle" }, g);
          tc.textContent = n(cx);
        }
        x += w;
      });
      y += h;
    });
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
    if (/^\d+$/.test(q.get("ra") || "") && +q.get("ra") >= 11 && +q.get("ra") <= 99) inA.value = q.get("ra");
    if (/^\d+$/.test(q.get("rb") || "") && +q.get("rb") >= 2 && +q.get("rb") <= 99) inB.value = q.get("rb");

    function draw() {
      const a = Number(inA.value), b = Number(inB.value);
      outA.textContent = a; outB.textContent = b;
      const M = Math.max(a, b), m = Math.min(a, b);
      const P = MultMental.partes(M, m);
      area(fig, P.col, P.lin, P.prod, t(`Retângulo de ${M} por ${m} cortado em pedaços`, `A ${M} by ${m} rectangle cut into pieces`));
      const pedacos = P.prod.flat();
      const termos = P.lin.flatMap((y, i) => P.col.map((x, j) => `${tone(tn(x), 2)} \\times ${tone(tn(y), 5)}`));
      math(res, `\\displaystyle ${tone(tn(M), 2)} \\times ${tone(tn(m), 5)} = ${termos.join(" + ")} = ${pedacos.map(tn).join(" + ")} = ${tone(tn(P.r), 1)}`);
      text.innerHTML = pedacos.length === 1
        ? t(`<p>Sem nada para cortar: é um fato da tabuada.</p>`, `<p>Nothing to cut: it is a times-table fact.</p>`)
        : t(`<p>O retângulo de ${M} por ${m} tem ${n(P.r)} quadradinhos. Cortado pelas casas, ele vira ${pedacos.length} pedaços, e cada pedaço é uma conta da tabuada seguida de zeros. Somando os pedaços, volta o retângulo inteiro.</p>`,
            `<p>The ${M} by ${m} rectangle has ${n(P.r)} small squares. Cut along the place values, it becomes ${pedacos.length} pieces, and each piece is a times-table fact followed by zeros. Adding the pieces gives back the whole rectangle.</p>`);
      saveParams({ ra: a, rb: b });
    }
    section.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- calculadora */

  const NOMES = {
    partes: t("Por partes", "In parts"),
    compensar: t("Arredondar e compensar", "Round and compensate"),
    metade: t("Dobrar e dividir pela metade", "Double and halve"),
    pordez: t("Pelo 10, 100 ou 1.000", "Through 10, 100 or 1,000"),
    fatores: t("Fatores", "Factors"),
    onze: t("Vezes 11", "Times 11"),
    quadrado5: t("Quadrado terminado em 5", "Square ending in 5"),
    somadif: t("Soma pela diferença", "Sum times difference"),
  };

  function passosTecnica(id, T) {
    const L = [];
    const conta = (x, op, y, r) => `${tn(x)} ${op} ${tn(y)} = ${tn(r)}`;
    if (id === "partes") {
      const { col, lin, prod } = T;
      if (lin.length === 1) {
        L.push({ html: t("Separe o número maior pelas casas e multiplique cada parte.", "Split the larger number by place value and multiply each part."),
          tex: `${tone(tn(col.reduce((s, v) => s + v, 0)), 2)} = ${col.map(tn).join(" + ")}` });
      } else {
        L.push({ html: t("Separe os dois números pelas casas: o retângulo vira um pedaço para cada par de partes.", "Split both numbers by place value: the rectangle becomes one piece for each pair of parts."),
          tex: `${tone(tn(col.reduce((s, v) => s + v, 0)), 2)} = ${col.map(tn).join(" + ")} \\qquad ${tone(tn(lin.reduce((s, v) => s + v, 0)), 5)} = ${lin.map(tn).join(" + ")}` });
      }
      lin.forEach((y, i) => col.forEach((x, j) => {
        const zx = MultMental.zerosFinais(x), zy = MultMental.zerosFinais(y), zz = zx + zy;
        const fx = x / p10(zx), fy = y / p10(zy);
        L.push({ html: zz
          ? t(`${n(fx)} × ${n(fy)} = ${n(fx * fy)}, e mais ${zz === 1 ? "um zero" : `${zz} zeros`}.`, `${n(fx)} × ${n(fy)} = ${n(fx * fy)}, plus ${zz === 1 ? "one zero" : `${zz} zeros`}.`)
          : t("Tabuada.", "Times table."),
          tex: conta(x, "\\times", y, prod[i][j]) });
      }));
      const ps = prod.flat();
      if (ps.length > 1) L.push({ html: t("Some os pedaços.", "Add the pieces."), tex: `${ps.map(tn).join(" + ")} = ${tn(T.r)}` });
    } else if (id === "compensar") {
      L.push({ html: t(`${n(T.x)} está perto de ${n(T.R)}: faltam ${n(T.c)}. Multiplique por ${n(T.R)} no lugar de ${n(T.x)}.`,
        `${n(T.x)} is close to ${n(T.R)}: it is ${n(T.c)} short. Multiply by ${n(T.R)} instead of ${n(T.x)}.`),
        tex: `${tone(tn(T.x), 5)} = ${tn(T.R)} - ${tn(T.c)}` });
      L.push({ html: t("Multiplique pelo número redondo.", "Multiply by the round number."), tex: conta(T.y, "\\times", T.R, T.yR) });
      L.push({ html: T.c === 1
        ? t(`Você contou ${n(T.y)} uma vez a mais: tire ${n(T.y)}.`, `You counted ${n(T.y)} one time too many: take away ${n(T.y)}.`)
        : t(`Você contou ${n(T.y)} ${n(T.c)} vezes a mais: tire ${n(T.y)} × ${n(T.c)} = ${n(T.yc)}.`, `You counted ${n(T.y)} ${n(T.c)} times too many: take away ${n(T.y)} × ${n(T.c)} = ${n(T.yc)}.`),
        tex: conta(T.yR, "-", T.yc, T.r) });
    } else if (id === "metade") {
      L.push({ html: t("Dobre um fator e divida o outro pela metade: o produto não muda. Repita até um deles ficar redondo.", "Double one factor and halve the other: the product does not change. Repeat until one of them is round.") });
      T.cadeia.forEach(([x, y], i) => {
        if (i === 0) return;
        const [x0, y0] = T.cadeia[i - 1];
        L.push({ html: t(`Dobro de ${n(x0)} é ${n(x)}; metade de ${n(y0)} é ${n(y)}.`, `Double ${n(x0)} is ${n(x)}; half of ${n(y0)} is ${n(y)}.`), tex: `${tn(x0)} \\times ${tn(y0)} = ${tn(x)} \\times ${tn(y)}` });
      });
      const [xf, yf] = T.cadeia[T.cadeia.length - 1];
      L.push({ html: t("Agora a conta é fácil.", "Now it is easy."), tex: conta(xf, "\\times", yf, T.r) });
    } else if (id === "pordez") {
      const nome = { 2: t("metade", "half"), 4: t("metade da metade", "half of half"), 8: t("metade da metade da metade", "half of half of half") }[T.q];
      L.push({ html: t(`${n(T.f)} é ${n(T.P)} dividido por ${n(T.q)}. Multiplique por ${n(T.P)} (acrescente ${len(T.P) - 1 === 1 ? "um zero" : `${len(T.P) - 1} zeros`}) e depois divida por ${n(T.q)}.`,
        `${n(T.f)} is ${n(T.P)} divided by ${n(T.q)}. Multiply by ${n(T.P)} (append ${len(T.P) - 1 === 1 ? "a zero" : `${len(T.P) - 1} zeros`}), then divide by ${n(T.q)}.`),
        tex: `${tn(T.f)} = ${tn(T.P)} \\div ${tn(T.q)}` });
      L.push({ html: t(`Multiplique por ${n(T.P)}.`, `Multiply by ${n(T.P)}.`), tex: conta(T.y, "\\times", T.P, T.yP) });
      L.push({ html: t(`Dividir por ${n(T.q)} é tirar a ${nome}.`, `Dividing by ${n(T.q)} is taking ${nome}.`), tex: T.metades.map(([v, h]) => `${tn(v)} \\div 2 = ${texNum(h, 4)}`).join(" \\qquad ") });
    } else if (id === "fatores") {
      const fs = [...(T.impar > 1 ? [T.impar] : []), ...Array(T.dobras).fill(2)];
      L.push({ html: T.impar === 1
        ? t(`${n(T.m)} = ${fs.join(" × ")}: multiplicar por ${n(T.m)} é dobrar ${T.dobras} vezes.`, `${n(T.m)} = ${fs.join(" × ")}: multiplying by ${n(T.m)} is doubling ${T.dobras} times.`)
        : t(`${n(T.m)} = ${fs.join(" × ")}: multiplique por ${T.impar} e depois dobre ${T.dobras === 1 ? "uma vez" : `${T.dobras} vezes`}.`, `${n(T.m)} = ${fs.join(" × ")}: multiply by ${T.impar}, then double ${T.dobras === 1 ? "once" : `${T.dobras} times`}.`),
        tex: `${tn(T.y)} \\times ${tn(T.m)} = ${tn(T.y)} \\times ${fs.join(" \\times ")}` });
      T.cadeia.forEach(p => L.push({ html: p.op === 2 ? t("Dobre.", "Double.") : t(`Multiplique por ${p.op}.`, `Multiply by ${p.op}.`), tex: conta(p.de, "\\times", p.op, p.para) }));
    } else if (id === "onze") {
      const ds = T.ds;
      L.push({ html: t(`Vezes 11 é vezes 10 mais uma vez: ${n(T.y)} × 11 = ${n(T.y * 10)} + ${n(T.y)}. Somando, cada algarismo do resultado é a soma de dois vizinhos de ${n(T.y)}.`,
        `Times 11 is times 10 plus once more: ${n(T.y)} × 11 = ${n(T.y * 10)} + ${n(T.y)}. When you add them, each digit of the answer is the sum of two neighbours in ${n(T.y)}.`),
        tex: conta(T.y * 10, "+", T.y, T.r) });
      const nomeCasa = k => k === 0 ? t("Último algarismo", "Last digit") : k === T.passo.length - 1 ? t("Primeiro algarismo", "First digit") : t("Vizinhos", "Neighbours");
      T.passo.forEach((p, k) => {
        const viz = k === 0 ? `${ds[ds.length - 1]}` : k === T.passo.length - 1 ? `${ds[0]}` : `${ds[ds.length - 1 - k]} + ${ds[ds.length - k]}`;
        const entra = p.vaiEntra ? ` + ${p.vaiEntra}` : "";
        const soma = viz.includes("+") || p.vaiEntra;
        L.push({ html: `${nomeCasa(k)}${soma ? "" : ` (${viz})`}${p.vaiEntra ? t(", mais o vai um", ", plus the carry") : ""}${p.vaiSai ? t(`: escreva ${p.d} e vai ${p.vaiSai}.`, `: write ${p.d}, carry ${p.vaiSai}.`) : t(`: escreva ${p.d}.`, `: write ${p.d}.`)}`,
          tex: soma ? `${viz}${entra} = ${p.tot}` : null });
      });
      if (T.vaiFinal) L.push({ html: t(`Sobrou o vai ${T.vaiFinal}: ele vira o primeiro algarismo.`, `The carry ${T.vaiFinal} is left over: it becomes the first digit.`) });
      L.push({ html: t("Leia da esquerda para a direita.", "Read from left to right."), tex: `${tn(T.y)} \\times 11 = ${tn(T.r)}` });
    } else if (id === "quadrado5") {
      const a = T.q * 10 + 5;
      L.push({ html: t(`Tire o 5 do fim: sobra ${n(T.q)}. Multiplique ${n(T.q)} pelo número seguinte, ${n(T.q + 1)}.`, `Drop the final 5: ${n(T.q)} is left. Multiply ${n(T.q)} by the next number, ${n(T.q + 1)}.`), tex: conta(T.q, "\\times", T.q + 1, T.qq) });
      L.push({ html: t("Escreva 25 no fim.", "Write 25 at the end."), tex: `${tn(a)}^2 = ${tn(T.qq)}\\,|\\,25 = ${tn(T.r)}` });
    } else if (id === "somadif") {
      L.push({ html: t(`Os dois estão à mesma distância, ${n(T.d)}, de ${n(T.c)}: um é ${n(T.c)} + ${n(T.d)} e o outro, ${n(T.c)} − ${n(T.d)}.`,
        `Both are the same distance, ${n(T.d)}, from ${n(T.c)}: one is ${n(T.c)} + ${n(T.d)} and the other ${n(T.c)} − ${n(T.d)}.`),
        tex: `(${tn(T.c)} + ${tn(T.d)}) \\times (${tn(T.c)} - ${tn(T.d)}) = ${tn(T.c)}^2 - ${tn(T.d)}^2` });
      L.push({ html: t("Os dois quadrados.", "The two squares."), tex: `${tn(T.c)}^2 = ${tn(T.c2)} \\qquad ${tn(T.d)}^2 = ${tn(T.d2)}` });
      L.push({ html: t("Tire um do outro.", "Subtract."), tex: conta(T.c2, "-", T.d2, T.r) });
    }
    return L;
  }

  function motivo(sug, A, B) {
    switch (sug.motivo) {
      case "tabuada": return t("É um fato da tabuada.", "It is a times-table fact.");
      case "trivial": return t("Vezes 0 dá 0; vezes 1 dá o próprio número.", "Times 0 is 0; times 1 is the number itself.");
      case "quadrado5": return t("É o quadrado de um número terminado em 5: há um atalho.", "It is the square of a number ending in 5: there is a shortcut.");
      case "somadif": return t("Os dois estão à mesma distância de um número redondo.", "Both are the same distance from a round number.");
      case "pordez": return t("Um dos fatores é 5, 25, 50 ou 125: passe pelo 10, 100 ou 1.000.", "One factor is 5, 25, 50 or 125: go through 10, 100 or 1,000.");
      case "onze": return t("Um dos fatores é 11: some os vizinhos.", "One factor is 11: add the neighbours.");
      case "metade": return t("Um fator termina em 5 e o outro é par: dobre um e divida o outro.", "One factor ends in 5 and the other is even: double one and halve the other.");
      case "quase-redondo": return t("Um dos fatores está quase redondo: multiplique pelo redondo e tire o que passou.", "One factor is almost round: multiply by the round number and take away the extra.");
      case "dobras": return t("Multiplicar por 4, 8 ou 16 é dobrar 2, 3 ou 4 vezes.", "Multiplying by 4, 8 or 16 is doubling 2, 3 or 4 times.");
      default: return t("Sem atalho evidente: multiplique por partes e some os pedaços.", "No obvious shortcut: multiply in parts and add the pieces.");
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
      const formato = t("inteiro, sem sinal, com até 9 algarismos (pode usar ponto de milhar: 2.500)", "whole number, without a sign, up to 9 digits (thousands commas are fine: 2,500)");
      if (Number.isNaN(a)) return erro(t(`Digite o primeiro fator: um número ${formato}.`, `Enter the first factor: a ${formato}.`), inA);
      if (Number.isNaN(b)) return erro(t(`Digite o segundo fator: um número ${formato}.`, `Enter the second factor: a ${formato}.`), inB);
      if (a * b > Number.MAX_SAFE_INTEGER) return erro(t("O produto passa de 9 quatrilhões: grande demais para esta calculadora.", "The product is over 9 quadrillion: too large for this calculator."), inB);
      [inA, inB].forEach(i => i.removeAttribute("aria-invalid"));
      out.classList.remove("is-error");
      const R = MultMental.resolve(a, b);
      const { za, zb, z, a: A, b: B } = R.red;
      math(out, `\\displaystyle ${tone(tn(a), 2)} \\times ${tone(tn(b), 5)} = ${tone(tn(R.r), 1)}`);

      const antes = [], depois = [];
      if (z > 0) {
        antes.push({ html: t(`Deixe de lado os zeros do fim (${za} de ${n(a)} e ${zb} de ${n(b)}: ${z} no total) e multiplique o resto.`,
          `Set aside the zeros at the end (${za} from ${n(a)} and ${zb} from ${n(b)}: ${z} in all) and multiply what is left.`),
          tex: `${tn(a)} \\times ${tn(b)} \\;\\to\\; ${tn(A)} \\times ${tn(B)}` });
        depois.push({ html: t(`Devolva ${z === 1 ? "o zero" : `os ${z} zeros`}.`, `Put back the ${z === 1 ? "zero" : `${z} zeros`}.`),
          tex: `${tn(A * B)} \\times ${tn(p10(z))} = ${tn(R.r)}` });
      }

      const ids = Object.keys(R.tecnicas);
      if (!ids.length) {
        sugEl.textContent = motivo(R.sug, A, B);
        tabs.replaceChildren(); fig.replaceChildren();
        passos(ol, [...antes, { html: motivo(R.sug, A, B), tex: `${tn(A)} \\times ${tn(B)} = ${tn(A * B)}` }, ...depois]);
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
      const pecas = escolha === "partes" ? T.prod.flat().length : 0;
      if (escolha === "partes" && pecas <= 12) area(fig, T.col, T.lin, T.prod, t(`Retângulo de ${n(R.M)} por ${n(R.m)} cortado em ${pecas} pedaços`, `A ${n(R.M)} by ${n(R.m)} rectangle cut into ${pecas} pieces`));
      else fig.replaceChildren();
      passos(ol, [...antes, ...passosTecnica(escolha, T), ...depois]);
      note.textContent = escolha === "partes" && pecas <= 12 ? t("O retângulo não está em escala: os pedaços grandes foram encolhidos para caber no desenho.", "The rectangle is not to scale: big pieces were shrunk to fit the drawing.") : "";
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
  const NIVEIS = {
    1: () => [sorteia(2, 9), sorteia(2, 9)],
    2: () => { let a; do a = sorteia(12, 99); while (a % 10 === 0); return [a, sorteia(3, 9)]; },
    3: () => [sorteia(12, 98), escolhe([5, 25, 50, 11])],
    4: () => [sorteia(3, 12), escolhe([9, 19, 29, 39, 49, 98, 99, 199])],
    5: () => { const x = escolhe([15, 25, 35, 45, 125]); return [x, 2 * sorteia(2, 12)]; },
    6: () => { const a = sorteia(2, 9) * p10(sorteia(1, 3)), b = sorteia(2, 9) * p10(sorteia(1, 3)); return [a, b]; },
    7: () => { let a, b; do { a = sorteia(11, 39); b = sorteia(11, 29); } while (a % 10 === 0 || b % 10 === 0); return [a, b]; },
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
      if (Math.random() < 0.5) atual.reverse();
      respondida = false;
      math(conta, `\\displaystyle ${tone(tn(atual[0]), 2)} \\times ${tone(tn(atual[1]), 5)} = \\;?`);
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
      const [a, b] = atual, certo = a * b;
      if (!respondida) { feitos++; if (r === certo) certos++; respondida = true; }
      const R = MultMental.resolve(a, b);
      const ver = R.sug.id
        ? `<p><a href="?a=${a}&amp;b=${b}#calculadora" class="mt-ver">${t(`Ver esta conta na calculadora (sugestão: ${NOMES[R.sug.id].toLowerCase()})`, `See this one in the calculator (suggestion: ${NOMES[R.sug.id].toLowerCase()})`)} →</a></p>`
        : `<p><a href="?a=${a}&amp;b=${b}#calculadora" class="mt-ver">${t("Ver esta conta na calculadora", "See this one in the calculator")} →</a></p>`;
      fb.innerHTML = (r === certo
        ? t(`<p class="is-ok">✓ Certo: ${n(a)} ${vezes} ${n(b)} = ${n(certo)}.</p>`, `<p class="is-ok">✓ Right: ${n(a)} ${vezes} ${n(b)} = ${n(certo)}.</p>`)
        : t(`<p class="is-diff">✗ Não é ${n(r)}: ${n(a)} ${vezes} ${n(b)} = ${n(certo)}.</p>`, `<p class="is-diff">✗ Not ${n(r)}: ${n(a)} ${vezes} ${n(b)} = ${n(certo)}.</p>`)) + ver;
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
