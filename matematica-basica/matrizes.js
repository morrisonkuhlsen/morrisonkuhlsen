/* Matrizes: o produto linha por coluna com as matrizes que o leitor digita
 * (clicar numa casa do resultado mostra a conta dela, e a ordem trocada BA
 * aparece ao lado quando existe), e a inversa 2×2 pelo determinante, com a
 * conferência A·A⁻¹ = I calculada com os mesmos números e o sistema que ela
 * resolve. As contas da inversa são feitas em frações exatas. Os utilitários
 * vêm de licao.js; as frases saem na língua da página (Licao.t, aqui T).
 */
(() => {
  const { fmt, tone, math, el, saveParams } = Licao;
  const T = Licao.t;
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const LINHAS = n => plural(n, T("linha", "row"), T("linhas", "rows"));
  const COLUNAS = n => plural(n, T("coluna", "column"), T("colunas", "columns"));

  /* ---------------------------------------------------------------- frações */

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const fadd = (p, q) => F(p.n * q.d + q.n * p.d, p.d * q.d);
  const fmulInt = (k, p) => F(k * p.n, p.d);
  const ftex = p => (p.d === 1 ? `${p.n}` : `${p.n < 0 ? "-" : ""}\\frac{${Math.abs(p.n)}}{${p.d}}`);
  const pm = linhas => `\\begin{pmatrix} ${linhas.map(l => l.join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;
  const par = v => (v < 0 ? `(${v})` : `${v}`);

  /* ---------------------------------------------------------------- 1. produto */

  const PADRAO_A = [[2, 1, 3], [1, 0, 2], [0, 4, 1]];
  const PADRAO_B = [[3, 1, 0], [2, 5, 1], [1, 2, 4]];

  function initProduto(section) {
    const q = new URLSearchParams(location.search);
    const dims = {};
    ["m", "k", "n"].forEach(d => {
      const inp = section.querySelector(`input[name=${d}]`);
      const v = Number(q.get(d));
      if (q.has(d) && [1, 2, 3].includes(v)) inp.value = v;
      dims[d] = inp;
    });
    const ler = (s, padrao) => {
      const v = (s || "").split(",").map(Number);
      return padrao.map((l, i) => l.map((x, j) => (Number.isInteger(v[i * 3 + j]) && Math.abs(v[i * 3 + j]) <= 99 ? v[i * 3 + j] : x)));
    };
    const A = ler(q.get("A"), PADRAO_A), B = ler(q.get("B"), PADRAO_B);
    let sel = [0, 0];
    // Casas com texto que não é um inteiro de −99 a 99: o resultado espera.
    const ruins = new Set();
    const INTEIRO = /^\s*[-−]?\d{1,2}\s*$/;
    const boxA = section.querySelector(".mat-a"), boxB = section.querySelector(".mat-b"), boxC = section.querySelector(".mat-c");
    const conta = section.querySelector(".mat-conta"), dimTxt = section.querySelector(".mat-dims"), ba = section.querySelector(".mat-ba");

    // Uma grade de campos (para A e B) ou de botões (para o resultado).
    function grade(box, linhas, colunas, valor, opts = {}) {
      box.replaceChildren();
      box.style.setProperty("--cols", colunas);
      for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) {
        let c;
        if (opts.editavel) {
          c = el("input", "mat-cell");
          Object.assign(c, { type: "number", min: -99, max: 99, step: 1, value: valor(i, j) });
          c.setAttribute("inputmode", "numeric");
          c.setAttribute("aria-label", T(`${opts.nome}, linha ${i + 1}, coluna ${j + 1}`, `${opts.nome}, row ${i + 1}, column ${j + 1}`));
          const chave = `${opts.nome}:${i}:${j}`;
          c.addEventListener("input", () => {
            // Campo vazio, decimal ou fora de −99…99 não vira número escondido:
            // a casa fica marcada e o resultado mostra um aviso.
            const ok = INTEIRO.test(c.value) && Math.abs(Number(c.value.replace("−", "-"))) <= 99;
            c.classList.toggle("is-bad", !ok);
            c.setAttribute("aria-invalid", ok ? "false" : "true");
            if (ok) { ruins.delete(chave); opts.matriz[i][j] = Number(c.value.replace("−", "-")); } else ruins.add(chave);
            draw();
          });
        } else {
          c = el("button", "mat-cell is-res", valor(i, j) === null ? "?" : fmt(valor(i, j)));
          c.type = "button";
          if (valor(i, j) === null) c.disabled = true;
          c.setAttribute("aria-label", T(`Resultado, linha ${i + 1}, coluna ${j + 1}: `, `Result, row ${i + 1}, column ${j + 1}: `) + (valor(i, j) === null ? "?" : fmt(valor(i, j))));
          c.addEventListener("click", () => { sel = [i, j]; draw(); });
        }
        c.dataset.i = i; c.dataset.j = j;
        box.appendChild(c);
      }
    }

    const produto = (X, Y, m, k, n) => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => {
      let s = 0; for (let l = 0; l < k; l++) s += X[i][l] * Y[l][j]; return s;
    }));

    let montado = "";
    function draw() {
      const m = Number(dims.m.value), k = Number(dims.k.value), n = Number(dims.n.value);
      section.querySelectorAll(".out-m, .out-k, .out-n").forEach(o => (o.textContent = { "out-m": m, "out-k": k, "out-n": n }[o.className]));
      if (sel[0] >= m || sel[1] >= n) sel = [0, 0];
      // As grades de entrada só se refazem quando o tamanho muda (para não
      // tirar o foco de quem está digitando); refeitas, mostram os números
      // válidos guardados, e os avisos somem.
      const chave = `${m}${k}${n}`;
      if (chave !== montado) {
        ruins.clear();
        grade(boxA, m, k, (i, j) => A[i][j], { editavel: true, matriz: A, nome: "A" });
        grade(boxB, k, n, (i, j) => B[i][j], { editavel: true, matriz: B, nome: "B" });
        montado = chave;
      }
      if (ruins.size) {
        grade(boxC, m, n, () => null);
        conta.innerHTML = `<p class="mat-aviso">${T("Use números inteiros de −99 a 99 nas casas marcadas. O resultado volta assim que todas estiverem certas.", "Use whole numbers from −99 to 99 in the marked cells. The result comes back as soon as they are all valid.")}</p>`;
        dimTxt.textContent = "";
        ba.replaceChildren();
        return;
      }
      const C = produto(A, B, m, k, n);
      grade(boxC, m, n, (i, j) => C[i][j]);
      const [si, sj] = sel;
      boxA.querySelectorAll(".mat-cell").forEach(c => c.classList.toggle("is-on", Number(c.dataset.i) === si));
      boxB.querySelectorAll(".mat-cell").forEach(c => c.classList.toggle("is-on", Number(c.dataset.j) === sj));
      boxC.querySelectorAll(".mat-cell").forEach(c => c.classList.toggle("is-on", Number(c.dataset.i) === si && Number(c.dataset.j) === sj));

      const termos = [], vals = [];
      for (let l = 0; l < k; l++) { termos.push(`${tone(par(A[si][l]), 2)} \\cdot ${tone(par(B[l][sj]), 5)}`); vals.push(A[si][l] * B[l][sj]); }
      math(conta, `\\displaystyle c_{${si + 1}${sj + 1}} = ${termos.join(" + ")}${k > 1 ? ` = ${vals.map(par).join(" + ")}` : ""} = ${tone(C[si][sj], 1)}`);
      dimTxt.innerHTML = T(
        `A tem ${LINHAS(m)} e ${COLUNAS(k)}; B tem ${LINHAS(k)} e ${COLUNAS(n)}. O <strong>${k}</strong> de dentro tem de ser igual (cada número da linha de A precisa de um parceiro na coluna de B), e o resultado fica com o tamanho de fora: <strong>${m} × ${n}</strong>. A casa destacada usa a linha ${si + 1} de A e a coluna ${sj + 1} de B; clique em outra casa do resultado.`,
        `A has ${LINHAS(m)} and ${COLUNAS(k)}; B has ${LINHAS(k)} and ${COLUNAS(n)}. The inner <strong>${k}</strong> must match (each number in a row of A needs a partner in a column of B), and the result takes the outer size: <strong>${m} × ${n}</strong>. The highlighted cell uses row ${si + 1} of A and column ${sj + 1} of B; click another cell of the result.`);

      if (m === n) {
        const D = produto(B, A, k, n, k);
        const igual = k === m && D.every((l, i) => l.every((v, j) => v === C[i][j]));
        math(ba, `\\displaystyle AB = ${pm(C)} \\qquad BA = ${pm(D)}`);
        const txt = k !== m
          ? T(`AB é ${m} × ${m}, mas BA é ${k} × ${k}: nem do mesmo tamanho elas são.`, `AB is ${m} × ${m}, but BA is ${k} × ${k}: they are not even the same size.`)
          : igual
            ? T("Aqui AB e BA deram iguais. Acontece (com a identidade, por exemplo), mas não é a regra: mude um número e veja.", "Here AB and BA came out equal. It happens (with the identity, for instance), but it is not the rule: change a number and see.")
            : T("<strong>AB ≠ BA</strong>: na multiplicação de matrizes, a ordem importa.", "<strong>AB ≠ BA</strong>: in matrix multiplication, order matters.");
        ba.insertAdjacentHTML("beforeend", `<p class="mat-ba-txt">${txt}</p>`);
      } else {
        ba.innerHTML = `<p class="mat-ba-txt">${T(`BA não existe: B tem ${COLUNAS(n)} e A tem ${LINHAS(m)}, e esses números teriam de ser iguais.`, `BA does not exist: B has ${COLUNAS(n)} and A has ${LINHAS(m)}, and those numbers would have to match.`)}</p>`;
      }
      saveParams({ m, k, n, A: A.flat().join(","), B: B.flat().join(",") });
    }

    section.querySelectorAll("input[name=m], input[name=k], input[name=n]").forEach(i => i.addEventListener("input", draw));
    section.querySelectorAll("[data-exemplo]").forEach(b => b.addEventListener("click", () => {
      const [dm, dk, dn, sa, sb] = b.dataset.exemplo.split("|");
      dims.m.value = dm; dims.k.value = dk; dims.n.value = dn;
      const va = sa.split(",").map(Number), vb = sb.split(",").map(Number);
      // Os valores vêm em ordem de leitura do tamanho escolhido.
      for (let i = 0; i < Number(dm); i++) for (let j = 0; j < Number(dk); j++) A[i][j] = va[i * Number(dk) + j];
      for (let i = 0; i < Number(dk); i++) for (let j = 0; j < Number(dn); j++) B[i][j] = vb[i * Number(dn) + j];
      montado = ""; sel = [0, 0];
      draw();
    }));
    draw();
  }

  /* ---------------------------------------------------------------- 2. inversa 2×2 */

  function initInversa(section) {
    const nomes = ["ia", "ib", "ic", "id"], ins = {}, outs = {};
    const q = new URLSearchParams(location.search);
    nomes.forEach(n => {
      ins[n] = section.querySelector(`input[name=${n}]`);
      outs[n] = section.querySelector(`.out-${n}`);
      const v = Number(q.get(n));
      if (q.has(n) && Number.isInteger(v) && v >= -5 && v <= 5) ins[n].value = v;
    });
    const res = section.querySelector(".calc-result"), list = section.querySelector(".calc-steps"), note = section.querySelector(".calc-note");

    function draw() {
      const [a, b, c, d] = nomes.map(n => Number(ins[n].value));
      nomes.forEach((n, i) => (outs[n].textContent = fmt([a, b, c, d][i])));
      const det = a * d - b * c;
      const A = pm([[a, b], [c, d]]);
      const passos = [];
      passos.push({ tag: T("Determinante", "Determinant"), html: T("Multiplique os números da diagonal principal (a e d) e subtraia o produto dos da outra diagonal (b e c).", "Multiply the numbers on the main diagonal (a and d) and subtract the product of the other diagonal (b and c)."),
        tex: `\\det A = ${par(a)} \\cdot ${par(d)} - ${par(b)} \\cdot ${par(c)} = ${a * d} - ${par(b * c)} = ${tone(det, det === 0 ? 4 : 1)}` });
      if (det === 0) {
        math(res, `\\displaystyle A = ${A} \\qquad \\det A = 0`);
        passos.push({ tag: T("Sem inversa", "No inverse"), html: T("A fórmula pediria dividir pelo determinante, e ele é zero. E não é só a fórmula que falha: nenhuma matriz B dá A · B = I. As linhas de A são proporcionais (uma delas é a outra multiplicada por um número). É o caso das retas paralelas ou coincidentes dos <a href=\"sistemas.html#casos\">sistemas</a>.", "The formula would divide by the determinant, and it is zero. It is not only the formula that fails: no matrix B gives A · B = I. The rows of A are proportional (one of them is the other times a number). It is the case of parallel or coinciding lines in <a href=\"systems-of-equations.html#casos\">systems</a>."),
          tex: T(`A^{-1} \\ \\text{não existe}`, `A^{-1} \\ \\text{does not exist}`) });
        note.innerHTML = T("Uma matriz com determinante zero achata o plano numa reta (ou num ponto): pontos diferentes vão parar no mesmo lugar, e não há como desfazer.", "A matrix with determinant zero squashes the plane onto a line (or a point): different points land in the same place, and there is no way to undo it.");
      } else {
        const inv = [[F(d, det), F(-b, det)], [F(-c, det), F(a, det)]];
        const invT = pm(inv.map(l => l.map(ftex)));
        math(res, `\\displaystyle A^{-1} = ${tone(invT, 1)}`);
        passos.push({ tag: T("Troque e divida", "Swap and divide"), html: T("Troque de lugar os dois números da diagonal principal, troque o sinal dos outros dois e divida tudo pelo determinante.", "Swap the two numbers on the main diagonal, change the sign of the other two and divide everything by the determinant."),
          tex: `A^{-1} = \\frac{1}{${det}} ${pm([[d, -b], [-c, a]])} = ${invT}` });
        // A prova multiplica de verdade, em frações exatas, linha por coluna.
        const AI = [[a, b], [c, d]].map(l => [0, 1].map(j => fadd(fmulInt(l[0], inv[0][j]), fmulInt(l[1], inv[1][j]))));
        const eI = AI.every((l, i) => l.every((v, j) => v.d === 1 && v.n === (i === j ? 1 : 0)));
        passos.push({ tag: T("Prova", "Check"), html: T("Multiplique A pela inversa, linha por coluna: tem de dar a identidade I, com 1 na diagonal e 0 fora dela. A identidade faz nas matrizes o papel do 1 nos números.", "Multiply A by the inverse, row by column: it must give the identity I, with 1 on the diagonal and 0 elsewhere. The identity plays the role of 1 among numbers."),
          tex: `A \\cdot A^{-1} = ${A} ${invT} = ${pm(AI.map(l => l.map(ftex)))}${eI ? " = I" : ""}` });
        // ax + by sem "1x", "+ −" nem termos nulos.
        const eqTxt = (p, r) => {
          const t = [[p, "x"], [r, "y"]].filter(([v]) => v !== 0).map(([v, l], i) => {
            const abs = Math.abs(v) === 1 ? l : `${Math.abs(v)}${l}`;
            return i === 0 ? `${v < 0 ? "−" : ""}${abs}` : ` ${v < 0 ? "−" : "+"} ${abs}`;
          });
          return t.join("");
        };
        note.innerHTML = T(
          `Com A⁻¹, o sistema ${eqTxt(a, b)} = p e ${eqTxt(c, d)} = q se resolve para qualquer lado direito (p, q) multiplicando: (x, y) = A⁻¹ · (p, q). O determinante é o mesmo número a₁b₂ − a₂b₁ da página de <a href="sistemas.html#casos">sistemas</a>, que decide se há uma solução só.`,
          `With A⁻¹, the system ${eqTxt(a, b)} = p and ${eqTxt(c, d)} = q is solved for any right-hand side (p, q) by multiplying: (x, y) = A⁻¹ · (p, q). The determinant is the same number a₁b₂ − a₂b₁ from the <a href="systems-of-equations.html#casos">systems</a> page, which decides whether there is exactly one solution.`);
      }
      list.replaceChildren();
      passos.forEach(p => {
        const li = el("li");
        const s = el("span"); s.innerHTML = `<strong>${p.tag}.</strong> ${p.html}`;
        const mm = el("span", "calc-math"); math(mm, `\\displaystyle ${p.tex}`);
        li.append(s, mm); list.appendChild(li);
      });
      saveParams({ ia: a, ib: b, ic: c, id: d });
    }

    section.addEventListener("input", draw);
    draw();
  }

  Licao.renderTex();
  const s1 = document.querySelector("#produto");
  if (s1) initProduto(s1);
  const s2 = document.querySelector("#inversa");
  if (s2) initInversa(s2);
})();
