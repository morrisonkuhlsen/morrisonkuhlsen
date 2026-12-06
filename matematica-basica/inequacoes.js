/* Inequação do 1º grau: o desenho de por que o sinal vira ao multiplicar por
 * um negativo e a calculadora que resolve passo a passo, com o conjunto
 * solução na reta e em intervalo. O parser e a forma a·x + b vêm de
 * expressao.js; os utilitários, de licao.js. As frases saem na língua da
 * página (Licao.t).
 *
 * Intervalos com parênteses para a ponta que fica de fora e colchete para a
 * que entra: (2, +∞), (−∞, 5], [−1, 4). Em português, quando a ponta tem
 * vírgula decimal, o separador vira ponto e vírgula: [1,5; +∞).
 */
(() => {
  const { t, EN, fmt, texNum, tone, math, el, svg, saveParams } = Licao;
  const E = Expr;
  const { lin, linTex, termTex, subst } = E;

  const REL_TEX = { "<": "<", "<=": "\\le", ">": ">", ">=": "\\ge" };
  const REL_TXT = { "<": "<", "<=": "≤", ">": ">", ">=": "≥" };
  const FLIP = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" };
  const holds = (l, r, rel) => (rel === "<" ? l < r : rel === "<=" ? l <= r : rel === ">" ? l > r : l >= r);
  // Compara duas frações exatas sem passar por ponto flutuante.
  const cmp = (p, q) => Math.sign(E.sub(p, q).n);
  const holdsQ = (l, r, rel) => holds(cmp(l, r), 0, rel);

  /* ---------------------------------------------------------------- por que vira */

  function initVira(section) {
    const ins = {}, outs = {};
    ["vp", "vq", "vk"].forEach(k => {
      ins[k] = section.querySelector(`input[name=${k}]`);
      outs[k] = section.querySelector(`.out-${k}`);
    });
    const fig = section.querySelector(".vira-figure");
    const eq = section.querySelector(".vira-eq");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    Object.entries(ins).forEach(([k, i]) => { if (q.has(k)) i.value = q.get(k); });

    function draw(moved) {
      // O fator nunca é zero: pula na direção em que o slider andou.
      if (Number(ins.vk.value) === 0) ins.vk.value = moved === ins.vk && Number(ins.vk.dataset.last) < 0 ? 1 : -1;
      ins.vk.dataset.last = ins.vk.value;
      const p = Number(ins.vp.value), r = Number(ins.vq.value), k = Number(ins.vk.value);
      Object.entries(outs).forEach(([key, o]) => { o.textContent = fmt(Number(ins[key].value)); });
      const P = k * p, R = k * r;

      const W = 640, H = 170, L = 24, Rm = 24, Y1 = 40, Y2 = 130;
      const lo = Math.min(-6, P, R), hi = Math.max(6, P, R);
      const X = v => L + (v - lo) / (hi - lo) * (W - L - Rm);
      const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot reta", role: "img",
        "aria-label": t(`${fmt(p)} e ${fmt(r)} na reta de cima; multiplicados por ${fmt(k)}, ${fmt(P)} e ${fmt(R)} na de baixo`,
          `${fmt(p)} and ${fmt(r)} on the top line; multiplied by ${fmt(k)}, ${fmt(P)} and ${fmt(R)} on the bottom one`) });
      const every = hi - lo > 24 ? 3 : hi - lo > 14 ? 2 : 1;
      [Y1, Y2].forEach(Y => {
        svg("line", { x1: L - 8, x2: W - Rm + 8, y1: Y, y2: Y, class: "plot-axis is-x" }, g);
        for (let v = Math.ceil(lo); v <= hi; v++) {
          if (v % every && v !== 0) continue;
          svg("line", { x1: X(v), x2: X(v), y1: Y - 4, y2: Y + 4, class: v === 0 ? "plot-axis" : "plot-grid" }, g);
          const tt = svg("text", { x: X(v), y: Y + 20, class: `plot-tick${v === 0 ? " is-zero" : ""}`, "text-anchor": "middle" }, g);
          tt.textContent = fmt(v);
        }
      });
      // Cada número desce até a sua imagem: com k negativo, as linhas se cruzam.
      svg("line", { x1: X(p), y1: Y1, x2: X(P), y2: Y2, class: "vira-map is-p" }, g);
      svg("line", { x1: X(r), y1: Y1, x2: X(R), y2: Y2, class: "vira-map is-q" }, g);
      [[p, Y1, "reta-a"], [P, Y2, "reta-a"], [r, Y1, "reta-q"], [R, Y2, "reta-q"]].forEach(([v, Y, cls]) => svg("circle", { cx: X(v), cy: Y, r: 6, class: `plot-dot ${cls}` }, g));
      fig.replaceChildren(g);

      const rel = (a, b) => (a < b ? "<" : a > b ? ">" : "=");
      const r1 = rel(p, r), r2 = rel(P, R);
      const kp = k < 0 ? `(${fmt(k)})` : fmt(k);
      const estica = Math.abs(k) > 1;
      math(eq, `\\displaystyle ${tone(texNum(p), 2)} ${r1} ${tone(texNum(r), 5)} \\quad\\xrightarrow{\\;\\times\\, ${texNum(k).replace("−", "-")}\\;}\\quad ${tone(texNum(P), 2)} ${r2} ${tone(texNum(R), 5)}`);
      text.innerHTML = p === r
        ? t(`<p>Com os dois números iguais, não há desigualdade para virar. Afaste-os.</p>`, `<p>With both numbers equal, there is no inequality to flip. Move them apart.</p>`)
        : k > 0
          ? t(`<p>Multiplicar por ${fmt(k)}, positivo, ${estica ? "estica a reta" : "não muda nada (é multiplicar por 1)"} e mantém a ordem: quem estava à esquerda continua à esquerda. ${fmt(p)} ${r1} ${fmt(r)} e ${fmt(P)} ${r2} ${fmt(R)}: <strong>o sinal se mantém</strong>.</p>`,
              `<p>Multiplying by ${fmt(k)}, a positive number, ${estica ? "stretches the line" : "changes nothing (it is multiplying by 1)"} and keeps the order: whatever was on the left stays on the left. ${fmt(p)} ${r1} ${fmt(r)} and ${fmt(P)} ${r2} ${fmt(R)}: <strong>the sign stays</strong>.</p>`)
          : t(`<p>Multiplicar por ${kp}, negativo, <strong>espelha a reta</strong> em torno do zero${estica ? " (e a estica)" : ""}: o que estava à esquerda vai para a direita. As linhas se cruzam, e ${fmt(p)} ${r1} ${fmt(r)} vira ${fmt(P)} ${r2} ${fmt(R)}: <strong>o sinal vira</strong>.</p>`
              + `<p>Por isso, numa inequação, multiplicar ou dividir os dois lados por um número negativo obriga a trocar &lt; por &gt; (e ≤ por ≥).</p>`,
              `<p>Multiplying by ${kp}, a negative number, <strong>mirrors the line</strong> around zero${estica ? " (and stretches it)" : ""}: what was on the left goes to the right. The lines cross, and ${fmt(p)} ${r1} ${fmt(r)} becomes ${fmt(P)} ${r2} ${fmt(R)}: <strong>the sign flips</strong>.</p>`
              + `<p>That is why, in an inequality, multiplying or dividing both sides by a negative number forces you to swap &lt; for &gt; (and ≤ for ≥).</p>`);
      saveParams({ vp: p, vq: r, vk: k });
    }

    section.addEventListener("input", e => draw(e.target));
    draw();
  }

  /* ---------------------------------------------------------------- a solução na reta */

  function drawSolution(box, X, rel) {
    const W = 640, H = 70, L = 24, R = 24, Y = 30;
    const x0 = E.val(X), c = Math.round(x0);
    const lo = c - 6, hi = c + 6;
    const P = v => L + (v - lo) / (hi - lo) * (W - L - R);
    // Números longos não cabem a cada marca: aí só a do meio e as das pontas levam rótulo.
    const longo = fmt(c).length > 4;
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "plot reta", role: "img",
      "aria-label": t(`Solução: x ${REL_TXT[rel]} ${E.text(X)}`, `Solution: x ${REL_TXT[rel]} ${E.text(X)}`) });
    svg("line", { x1: L - 8, x2: W - R + 8, y1: Y, y2: Y, class: "plot-axis is-x" }, g);
    for (let v = lo; v <= hi; v++) {
      svg("line", { x1: P(v), x2: P(v), y1: Y - 4, y2: Y + 4, class: v === 0 ? "plot-axis" : "plot-grid" }, g);
      if (longo && v !== c && v !== lo + 1 && v !== hi - 1) continue;
      const tt = svg("text", { x: P(v), y: Y + 22, class: `plot-tick${v === 0 ? " is-zero" : ""}`, "text-anchor": "middle" }, g);
      tt.textContent = fmt(v);
    }
    const right = rel[0] === ">";
    const end = right ? W - R + 6 : L - 6;
    svg("line", { x1: P(x0), x2: end, y1: Y, y2: Y, class: "ineq-ray" }, g);
    const dir = right ? 1 : -1;
    svg("path", { d: `M${end + dir * 8},${Y} l${-dir * 12},-7 l0,14 z`, class: "ineq-head" }, g);
    svg("circle", { cx: P(x0), cy: Y, r: 7, class: `ineq-dot${rel.length === 1 ? " is-open" : ""}` }, g);
    box.replaceChildren(g);
  }

  // (−∞, 5) · [5, +∞) — parêntese exclui a ponta, colchete inclui; o infinito
  // nunca entra. Em português, ponta com vírgula decimal pede ponto e vírgula.
  function intervalo(X, rel) {
    const v = E.tex(X);
    const sep = !EN && v.includes("{,}") ? ";\\ " : ",\\ ";
    if (rel === "<") return `\\left(-\\infty${sep}${v}\\right)`;
    if (rel === "<=") return `\\left(-\\infty${sep}${v}\\right]`;
    if (rel === ">") return `\\left(${v}${sep}+\\infty\\right)`;
    return `\\left[${v}${sep}+\\infty\\right)`;
  }

  /* ---------------------------------------------------------------- resolver */

  function solve(src) {
    const m = src.match(/<=|>=|≤|≥|<|>/g);
    if (!m) throw new Error(t("Falta o sinal da desigualdade: use <, >, ≤ (ou <=) ou ≥ (ou >=), como em 3x + 5 < 20. Com =, é uma equação.",
      "The inequality sign is missing: use <, >, ≤ (or <=) or ≥ (or >=), as in 3x + 5 < 20. With =, it is an equation."));
    if (m.length > 1) throw new Error(t("Use um sinal de desigualdade só. Inequações duplas, como 1 < x < 5, resolva como duas.",
      "Use only one inequality sign. Solve double inequalities, like 1 < x < 5, as two separate ones."));
    if (src.replace(/[<>]=/g, "").includes("=")) throw new Error(t("Há um = além da desigualdade: use um sinal só.", "There is an = besides the inequality: use only one sign."));
    let rel = { "≤": "<=", "≥": ">=" }[m[0]] || m[0];
    const [sl, sr] = src.split(m[0]);
    const TL = E.parse(sl, { allowX: true }), TR = E.parse(sr, { allowX: true });
    const Lf = lin(TL), Rf = lin(TR);
    if (!JSON.stringify([TL, TR]).includes('"t":"x"')) throw new Error(t("Não há x na inequação. Escreva a incógnita como x.", "There is no x in the inequality. Write the unknown as x."));

    const steps = [];
    const R = () => REL_TEX[rel];
    steps.push({ html: t("A inequação, como foi escrita:", "The inequality as written:"), tex: `${E.toTex(TL)} ${R()} ${E.toTex(TR)}` });
    if (E.toTex(TL) !== linTex(Lf) || E.toTex(TR) !== linTex(Rf)) {
      steps.push({ tag: t("Simplifique", "Simplify"), html: t("Em cada lado, tire os parênteses e junte os termos semelhantes. Nada disso mexe no sinal.",
        "On each side, remove the parentheses and combine like terms. None of this touches the sign."), tex: `${linTex(Lf)} ${R()} ${linTex(Rf)}` });
    }

    let F1 = Lf, F2 = Rf;
    if (E.isZero(Lf.a) && !E.isZero(Rf.a)) {
      [F1, F2] = [Rf, Lf];
      rel = FLIP[rel];
      steps.push({ tag: INVERTA, html: t(`O x está só do lado direito. Leia a desigualdade ao contrário — “${E.text(Lf.b)} é menor que…” é o mesmo que “… é maior que ${E.text(Lf.b)}” —, e a ponta do sinal continua apontando para o mesmo número.`,
        `The x is only on the right side. Read the inequality backwards — “${E.text(Lf.b)} is less than…” is the same as “… is greater than ${E.text(Lf.b)}” — and the point of the sign still points at the same number.`),
        tex: `${linTex(F1)} ${R()} ${linTex(F2)}` });
    }

    let { a: a1, b: b1 } = F1;
    let b2 = F2.b;
    const a2 = F2.a;
    const L0 = E.Q(0);
    if (!E.isZero(a2)) {
      const A = E.sub(a1, a2);
      const k = E.text(a2.n > 0 ? a2 : E.neg(a2)), kx = `${k === "1" ? "" : k}x`;
      const desc = a2.n > 0 ? t(`subtraia ${kx} dos dois lados`, `subtract ${kx} from both sides`) : t(`some ${kx} aos dois lados`, `add ${kx} to both sides`);
      steps.push({ tag: t("Junte os x", "Collect the x terms"), html: t(`Traga os x para a esquerda: ${desc}. Somar ou subtrair dos dois lados não mexe no sinal.`,
        `Bring the x terms to the left: ${desc}. Adding or subtracting on both sides does not touch the sign.`),
        tex: `\\begin{aligned} ${linTex(F1)} ${tone(termTex(E.neg(a2), "x"), 4)} &${R()} ${linTex(F2)} ${tone(termTex(E.neg(a2), "x"), 4)} \\\\ ${linTex({ a: A, b: b1 })} &${R()} ${linTex({ a: L0, b: b2 })} \\end{aligned}` });
      a1 = A;
    }

    if (E.isZero(a1)) {
      const ok = holdsQ(b1, b2, rel);
      const des = `${E.text(b1)} ${REL_TXT[rel]} ${E.text(b2)}`;
      steps.push({ tag: ok ? t("Sempre vale", "Always true") : t("Nunca vale", "Never true"), html: ok
        ? t(`Os x sumiram e sobrou ${des}, que é verdade: vale para <strong>todo número real</strong>.`, `The x terms vanished, leaving ${des}, which is true: it holds for <strong>every real number</strong>.`)
        : t(`Os x sumiram e sobrou ${des}, que é falso: <strong>nenhum número</strong> serve.`, `The x terms vanished, leaving ${des}, which is false: <strong>no number</strong> works.`),
        tex: `${E.tex(b1)} ${R()} ${E.tex(b2)}` });
      return { steps, kind: ok ? "todos" : "nenhum" };
    }

    if (!E.isZero(b1)) {
      const C = E.sub(b2, b1);
      const desc = b1.n > 0 ? t(`subtraia ${E.text(b1)} dos dois lados`, `subtract ${E.text(b1)} from both sides`) : t(`some ${E.text(E.neg(b1))} aos dois lados`, `add ${E.text(E.neg(b1))} to both sides`);
      steps.push({ tag: t("Isole o x", "Isolate x"), html: t(`Deixe o termo com x sozinho: ${desc}. O sinal fica.`, `Leave the x term alone: ${desc}. The sign stays.`),
        tex: `\\begin{aligned} ${linTex({ a: a1, b: b1 })} ${tone(termTex(E.neg(b1), ""), 4)} &${R()} ${E.tex(b2)} ${tone(termTex(E.neg(b1), ""), 4)} \\\\ ${linTex({ a: a1, b: L0 })} &${R()} ${E.tex(C)} \\end{aligned}` });
      b2 = C;
    }

    const X = E.div(b2, a1);
    if (!(a1.n === 1 && a1.d === 1)) {
      const negativo = a1.n < 0, antes = rel;
      if (negativo) rel = FLIP[rel];
      const S = negativo ? tone(REL_TEX[rel], 4) : R();
      const viraTxt = t(`<strong>vire o sinal</strong>: ${REL_TXT[antes]} passa a ser ${REL_TXT[rel]}`, `<strong>flip the sign</strong>: ${REL_TXT[antes]} becomes ${REL_TXT[rel]}`);
      const lhs = linTex({ a: a1, b: L0 });
      if (a1.n === -1 && a1.d === 1) {
        steps.push({ tag: t("Troque o sinal e vire", "Change sign and flip"), html: t(`Sobrou −x. Multiplique os dois lados por −1, um número negativo, e ${viraTxt}.`, `−x is left. Multiply both sides by −1, a negative number, and ${viraTxt}.`),
          tex: `(-1) \\cdot (${lhs}) \\;${S}\\; (-1) \\cdot ${b2.n < 0 ? `(${E.tex(b2)})` : E.tex(b2)} \\quad\\Rightarrow\\quad x ${S} ${tone(E.tex(X), 1)}` });
      } else if (Math.abs(a1.n) === 1) {
        // x/3 ou −x/3: multiplicar pelo denominador (com o sinal) é o caminho curto.
        const mq = E.Q(a1.n * a1.d), mt = mq.n < 0 ? `(${E.tex(mq)})` : E.tex(mq), mx = E.text(mq);
        steps.push({ tag: negativo ? t("Multiplique e vire", "Multiply and flip") : t("Multiplique", "Multiply"), html: negativo
          ? t(`O x está dividido por ${E.text(E.neg(mq))} e com sinal de menos. Multiplique os dois lados por ${mx}, um número <strong>negativo</strong>, e ${viraTxt}.`, `The x is divided by ${E.text(E.neg(mq))} and has a minus sign. Multiply both sides by ${mx}, a <strong>negative</strong> number, and ${viraTxt}.`)
          : t(`O x está dividido por ${mx}. Multiplique os dois lados por ${mx}, positivo; o sinal fica como está.`, `The x is divided by ${mx}. Multiply both sides by ${mx}, a positive number; the sign stays as it is.`),
          tex: `${mt} \\cdot ${negativo ? `\\left(${lhs}\\right)` : lhs} \\;${S}\\; ${mt} \\cdot ${b2.n < 0 ? `(${E.tex(b2)})` : E.tex(b2)} \\quad\\Rightarrow\\quad x ${S} ${tone(E.tex(X), 1)}` });
      } else {
        steps.push({ tag: negativo ? t("Divida e vire", "Divide and flip") : t("Divida", "Divide"), html: negativo
          ? t(`O x está multiplicado por ${E.text(a1)}, um número <strong>negativo</strong>. Divida os dois lados por ${E.text(a1)} e ${viraTxt}.`, `The x is multiplied by ${E.text(a1)}, a <strong>negative</strong> number. Divide both sides by ${E.text(a1)} and ${viraTxt}.`)
          : t(`O x está multiplicado por ${E.text(a1)}, positivo. Divida os dois lados por ${E.text(a1)}; o sinal fica como está.`, `The x is multiplied by ${E.text(a1)}, a positive number. Divide both sides by ${E.text(a1)}; the sign stays as it is.`),
          tex: `\\dfrac{${lhs}}{${E.tex(a1)}} \\;${S}\\; \\dfrac{${E.tex(b2)}}{${E.tex(a1)}} \\quad\\Rightarrow\\quad x ${S} ${tone(E.tex(X), 1)}` });
      }
    }

    // Prova: um número de cada lado da fronteira e a própria fronteira, na
    // inequação original.
    const val = q => [E.add(E.mul(Lf.a, q), Lf.b), E.add(E.mul(Rf.a, q), Rf.b)];
    const relOrig = { "≤": "<=", "≥": ">=" }[m[0]] || m[0];
    const dentro = E.add(X, E.Q(rel[0] === ">" ? 1 : -1)), fora = E.add(X, E.Q(rel[0] === ">" ? -1 : 1));
    const teste = q => {
      const [l, r] = val(q);
      const ok = holdsQ(l, r, relOrig);
      return { ok, tex: `x = ${E.tex(q)}:\\quad ${E.toTex(subst(TL, q))} ${REL_TEX[relOrig]} ${E.toTex(subst(TR, q))} \\;\\Rightarrow\\; ${E.tex(l)} ${REL_TEX[relOrig]} ${E.tex(r)}\\ ${ok ? "\\checkmark" : `\\text{(${t("falso", "false")})}`}` };
    };
    const t1 = teste(dentro), t2 = teste(fora), t3 = teste(X);
    const xt = E.text(X);
    steps.push({ tag: t("Prova", "Check"), html: t(`Teste na inequação original um número de cada lado de ${xt} e o próprio ${xt}: ${E.text(dentro)} tem de servir e ${E.text(fora)} não. ${rel.length === 2 ? `O ${xt} serve, porque com ele os dois lados ficam iguais e o sinal tem o igual.` : `O ${xt} não serve: com ele os dois lados ficam iguais, e o sinal não tem o igual.`}`,
      `Test, in the original inequality, one number on each side of ${xt} and ${xt} itself: ${E.text(dentro)} must work and ${E.text(fora)} must not. ${rel.length === 2 ? `${xt} works, because it makes both sides equal and the sign includes equality.` : `${xt} does not work: it makes both sides equal, and the sign does not include equality.`}`),
      tex: `\\begin{aligned} &${t1.tex} \\\\ &${t2.tex} \\\\ &${t3.tex} \\end{aligned}`, prova: [t1.ok, t2.ok, t3.ok] });
    return { steps, kind: "uma", X, rel };
  }
  const INVERTA = t("Inverta", "Swap");

  function initCalc(section) {
    const input = section.querySelector("input[name=ineq]");
    const result = section.querySelector(".calc-result");
    const fig = section.querySelector(".ineq-figure");
    const list = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    if (q.has("ineq")) input.value = q.get("ineq");

    function update() {
      saveParams({ ineq: input.value.trim() });
      list.replaceChildren();
      let out;
      try { out = solve(input.value); } catch (e) {
        input.setAttribute("aria-invalid", "true");
        section.classList.add("has-error");
        result.textContent = "";
        fig.replaceChildren();
        const msg = e.message.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
        note.innerHTML = msg
          .replace("página da equação do 2º grau", '<a href="/matematica-basica/equacao-2grau.html">página da equação do 2º grau</a>')
          .replace("quadratic equations page", '<a href="/en/elementary-math/quadratic-equations.html">quadratic equations page</a>');
        return;
      }
      input.setAttribute("aria-invalid", "false");
      section.classList.remove("has-error");
      out.steps.forEach(s => {
        const li = el("li");
        const p = el("span");
        p.innerHTML = s.tag ? `<strong>${s.tag}.</strong> ${s.html}` : s.html;
        li.appendChild(p);
        const mm = el("span", "calc-math");
        math(mm, s.tex);
        li.appendChild(mm);
        list.appendChild(li);
      });
      if (out.kind === "uma") {
        const inclui = out.rel.length === 2, xt = E.text(out.X);
        // Dois blocos inteiros: na tela estreita a quebra cai entre eles, não no meio do intervalo.
        const des = el("span", "res-part"), sol = el("span", "res-part");
        math(des, `x ${REL_TEX[out.rel]} ${tone(E.tex(out.X), 1)}`);
        math(sol, `S = ${intervalo(out.X, out.rel)}`);
        result.replaceChildren(des, "\u2003", sol);
        drawSolution(fig, out.X, out.rel);
        note.textContent = t(`Na reta, a bolinha ${inclui ? "cheia" : "vazia"} marca o ${xt}: ${inclui ? "ele faz parte da solução" : "ele fica de fora"}. No intervalo, ${inclui ? "o colchete inclui" : "o parêntese exclui"} a ponta; o infinito sempre leva parêntese.`,
          `On the number line, the ${inclui ? "filled" : "open"} dot marks ${xt}: ${inclui ? "it is part of the solution" : "it is left out"}. In the interval, ${inclui ? "the bracket includes" : "the parenthesis excludes"} the endpoint; infinity always takes a parenthesis.`);
      } else {
        result.textContent = out.kind === "todos" ? t("Todo número real é solução", "Every real number is a solution") : t("Nenhum número é solução", "No number is a solution");
        fig.replaceChildren();
        note.textContent = "";
      }
    }

    section.addEventListener("input", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      input.value = btn.dataset.exemplo;
      update();
    }));
    update();
  }

  Licao.renderTex();
  const vira = document.querySelector("#vira");
  if (vira) initVira(vira);
  const calc = document.querySelector("#calc");
  if (calc) initCalc(calc);
})();
