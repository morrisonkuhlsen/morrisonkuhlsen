/* Regras dos dois lados: o laboratório em que o leitor aplica a mesma
 * operação aos dois lados de a ? b e vê o que acontece com o sinal.
 *
 * A lógica (aplica) é pura e não toca no DOM, para ser testada em Node
 * contra força bruta: node scripts/... ou require deste arquivo. O veredito
 * sai da comparação dos números calculados, não de uma tabela de regras;
 * a frase de explicação (porque) é que cita a regra, e o teste confere que
 * as duas concordam em todos os valores dos controles.
 *
 * Os utilitários (fmtNum, math, el, saveParams, t) vêm de licao.js.
 */
const RegrasDoisLados = (() => {
  // Operações: f é a conta feita em cada lado; usaC diz se o c entra.
  const OPS = {
    soma:   { usaC: true,  f: (x, c) => x + c },
    sub:    { usaC: true,  f: (x, c) => x - c },
    mul:    { usaC: true,  f: (x, c) => x * c },
    div:    { usaC: true,  f: (x, c) => (c === 0 ? null : x / c) },
    neg:    { usaC: false, f: x => -x },
    inv:    { usaC: false, f: x => (x === 0 ? null : 1 / x) },
    quad:   { usaC: false, f: x => x * x },
    raiz:   { usaC: false, f: x => (x < 0 ? null : Math.sqrt(x)) },
    exp2:   { usaC: false, f: x => 2 ** x },
    expmeio:{ usaC: false, f: x => 0.5 ** x },
  };

  // −1, 0 ou 1, com tolerância para o ponto flutuante (√ e potências).
  function compara(p, q) {
    if (Math.abs(p - q) <= 1e-9 * Math.max(1, Math.abs(p), Math.abs(q))) return 0;
    return p < q ? -1 : 1;
  }

  /* O que acontece com a relação entre a e b depois da operação.
   * tipo: "mantem" (mesma relação), "vira" (< ↔ >), "some" (eram diferentes
   * e ficaram iguais), "igual" (eram iguais e continuam) ou "naoexiste". */
  function aplica(op, a, b, c) {
    const { f } = OPS[op];
    const A = f(a, c), B = f(b, c);
    const antes = compara(a, b);
    if (A === null || B === null) return { A, B, antes, depois: null, tipo: "naoexiste" };
    const depois = compara(A, B);
    let tipo;
    if (antes === 0) tipo = "igual";
    else if (depois === 0) tipo = "some";
    else tipo = depois === antes ? "mantem" : "vira";
    return { A, B, antes, depois, tipo };
  }

  /* O que a regra prevê, só pelos sinais de a, b e c (é o que a página ensina).
   * Devolve o tipo esperado ou "depende" quando a regra não decide sozinha
   * (quadrado com um lado negativo e o outro positivo). */
  function previsto(op, a, b, c) {
    if (a === b) {
      if ((op === "div" && c === 0) || (op === "inv" && a === 0) || (op === "raiz" && a < 0)) return "naoexiste";
      return "igual";
    }
    switch (op) {
      case "soma": case "sub": case "exp2": return "mantem";
      case "neg": case "expmeio": return "vira";
      case "mul": return c > 0 ? "mantem" : c < 0 ? "vira" : "some";
      case "div": return c > 0 ? "mantem" : c < 0 ? "vira" : "naoexiste";
      case "inv":
        if (a === 0 || b === 0) return "naoexiste";
        return (a > 0) === (b > 0) ? "vira" : "mantem";
      case "raiz": return a < 0 || b < 0 ? "naoexiste" : "mantem";
      case "quad":
        if (a >= 0 && b >= 0) return "mantem";
        if (a <= 0 && b <= 0) return "vira";
        return "depende";
    }
    return "depende";
  }

  return { OPS, aplica, previsto, compara };
})();

if (typeof module !== "undefined") module.exports = RegrasDoisLados;

/* ---------------------------------------------------------------- a página */

if (typeof document !== "undefined") (() => {
  const { t, fmt, fmtNum, fmtExato, texNum, tone, math, el, saveParams } = Licao;
  const { OPS, aplica } = RegrasDoisLados;

  const REL = { "-1": "<", "0": "=", "1": ">" };

  // Número para o KaTeX: o sinal de menos como "-" e entre parênteses quando negativo.
  const n = v => texNum(v).replace("−", "-");
  const p = v => (v < 0 ? `(${n(v)})` : n(v));

  // A conta de um lado, em TeX: "(-3) \cdot (-2)", "\sqrt{4}", "2^{-3}".
  function conta(op, x, c) {
    switch (op) {
      case "soma": return c < 0 ? `${n(x)} + (${n(c)})` : `${n(x)} + ${n(c)}`;
      case "sub": return c < 0 ? `${n(x)} - (${n(c)})` : `${n(x)} - ${n(c)}`;
      case "mul": return `${p(x)} \\cdot ${p(c)}`;
      case "div": return `\\dfrac{${n(x)}}{${n(c)}}`;
      case "neg": return `-${p(x)}`;
      case "inv": return `\\dfrac{1}{${n(x)}}`;
      case "quad": return `${p(x)}^2`;
      case "raiz": return `\\sqrt{${n(x)}}`;
      case "exp2": return `2^{${n(x)}}`;
      case "expmeio": return `\\left(\\tfrac{1}{2}\\right)^{${n(x)}}`;
    }
    return "";
  }

  // Valor para o KaTeX: "= 6" quando exato, "\approx 2{,}2361" quando arredondado.
  const valor = v => `${fmtExato(v) ? "=" : "\\approx"} ${fmtNum(v).replace("−", "-").replace(/[.,]/g, s => `{${s}}`).replace(/ × 10(.*)/, (_, e) => ` \\times 10^{${e}}`)}`;

  // A frase que cita a regra para os números da tela.
  function porque(op, a, b, c) {
    const ab = `${fmt(a)} e ${fmt(b)}`, abEn = `${fmt(a)} and ${fmt(b)}`;
    switch (op) {
      case "soma": case "sub":
        return t("Somar ou subtrair o mesmo número dos dois lados só anda com os dois pontos juntos na reta: a ordem não muda.",
          "Adding or subtracting the same number on both sides just moves both points together along the line: the order does not change.");
      case "mul":
        return c > 0 ? t(`O c = ${fmt(c)} é positivo: multiplicar estica a reta, mas não a vira.`, `c = ${fmt(c)} is positive: multiplying stretches the line but does not flip it.`)
          : c < 0 ? t(`O c = ${fmt(c)} é negativo: multiplicar espelha a reta em torno do zero, e o sinal vira.`, `c = ${fmt(c)} is negative: multiplying mirrors the line around zero, and the sign flips.`)
          : t("Multiplicar por zero leva tudo para o 0: dos dois lados sai 0, e a informação que havia se perde. Na equação, isso nunca é permitido.", "Multiplying by zero sends everything to 0: both sides become 0, and the information is lost. In an equation, it is never allowed.");
      case "div":
        return c > 0 ? t(`O c = ${fmt(c)} é positivo: dividir encolhe a reta, mas não a vira.`, `c = ${fmt(c)} is positive: dividing shrinks the line but does not flip it.`)
          : c < 0 ? t(`O c = ${fmt(c)} é negativo: dividir espelha a reta, e o sinal vira.`, `c = ${fmt(c)} is negative: dividing mirrors the line, and the sign flips.`)
          : t("Não existe divisão por zero. Essa operação nunca pode ser feita.", "There is no division by zero. This step can never be taken.");
      case "neg":
        return t("Multiplicar por −1 é multiplicar por um negativo: o sinal sempre vira. É o que acontece quando você tira o sinal de menos do x.", "Multiplying by −1 is multiplying by a negative: the sign always flips. That is what happens when you remove the minus sign from x.");
      case "inv":
        if (a === 0 || b === 0) return t("O inverso de 0 não existe (seria 1/0).", "The reciprocal of 0 does not exist (it would be 1/0).");
        return (a > 0) === (b > 0)
          ? t(`${ab} têm o mesmo sinal: inverter vira a desigualdade.`, `${abEn} have the same sign: taking reciprocals flips the inequality.`)
          : t(`${ab} têm sinais opostos: o inverso do negativo continua negativo e o do positivo continua positivo, então o sinal fica.`, `${abEn} have opposite signs: the reciprocal of the negative stays negative and that of the positive stays positive, so the sign stays.`);
      case "quad":
        if (a >= 0 && b >= 0) return t("Os dois lados são ≥ 0: elevar ao quadrado mantém o sinal.", "Both sides are ≥ 0: squaring keeps the sign.");
        if (a <= 0 && b <= 0) return t("Os dois lados são ≤ 0: elevar ao quadrado vira o sinal (o mais negativo tem o maior quadrado).", "Both sides are ≤ 0: squaring flips the sign (the more negative one has the larger square).");
        return t("Um lado é negativo e o outro positivo: o quadrado apaga o sinal, e o resultado depende de quem está mais longe do zero. Não há regra; só a conta diz.", "One side is negative and the other positive: squaring erases the sign, and the result depends on which is farther from zero. There is no rule; only the arithmetic tells.");
      case "raiz":
        return a < 0 || b < 0 ? t("Não existe raiz quadrada (real) de número negativo.", "There is no (real) square root of a negative number.")
          : t("Com os dois lados ≥ 0, a raiz quadrada é crescente: mantém o sinal.", "With both sides ≥ 0, the square root is increasing: it keeps the sign.");
      case "exp2":
        return t("A base 2 é maior que 1: a função 2ˣ é crescente e mantém o sinal.", "The base 2 is greater than 1: the function 2ˣ is increasing and keeps the sign.");
      case "expmeio":
        return t("A base 1/2 está entre 0 e 1: a função (1/2)ˣ é decrescente e vira o sinal.", "The base 1/2 is between 0 and 1: the function (1/2)ˣ is decreasing and flips the sign.");
    }
    return "";
  }

  function init(section) {
    const ins = {}, outs = {};
    ["a", "b", "c"].forEach(k => {
      ins[k] = section.querySelector(`input[name=${k}]`);
      outs[k] = section.querySelector(`.out-${k}`);
    });
    const cLabel = ins.c.closest("label");
    const botoes = Array.from(section.querySelectorAll("[data-op]"));
    const linhas = section.querySelector(".lab-lines");
    const veredito = section.querySelector(".rule-verdict");
    const nota = section.querySelector(".lab-note");

    const q = new URLSearchParams(location.search);
    ["a", "b", "c"].forEach(k => {
      const v = Number(q.get(k));
      if (q.has(k) && Number.isInteger(v) && v >= Number(ins[k].min) && v <= Number(ins[k].max)) ins[k].value = v;
    });
    let op = OPS[q.get("op")] ? q.get("op") : "mul";

    function linha(rotulo, tex) {
      const row = el("div", "rule-line");
      row.appendChild(el("span", "rule-side", rotulo));
      const m = el("span", "rule-math");
      math(m, tex);
      row.appendChild(m);
      return row;
    }

    function render() {
      const a = Number(ins.a.value), b = Number(ins.b.value), c = Number(ins.c.value);
      ["a", "b", "c"].forEach(k => { outs[k].textContent = fmt(Number(ins[k].value)); });
      cLabel.hidden = !OPS[op].usaC;
      botoes.forEach(bt => bt.setAttribute("aria-pressed", String(bt.dataset.op === op)));

      const r = aplica(op, a, b, c);
      const antes = `${tone(n(a), 2)} ${REL[r.antes]} ${tone(n(b), 5)}`;
      linhas.replaceChildren(linha(t("Antes", "Before"), antes));
      if (r.tipo === "naoexiste") {
        const lado = (r.A === null ? conta(op, a, c) : conta(op, b, c));
        linhas.appendChild(linha(t("Depois", "After"), `${lado} \\;\\text{${t("não existe", "does not exist")}}`));
      } else {
        const depois = `${tone(`${conta(op, a, c)} ${valor(r.A)}`, 2)} \\;${REL[r.depois]}\\; ${tone(`${conta(op, b, c)} ${valor(r.B)}`, 5)}`;
        linhas.appendChild(linha(t("Depois", "After"), depois));
      }

      const sinal = REL[r.antes], novo = REL[r.depois];
      const frases = {
        mantem: [t(`✓ O sinal se manteve: ${sinal} continua ${novo}.`, `✓ The sign stayed: ${sinal} is still ${novo}.`), "is-ok"],
        vira: [t(`↔ O sinal virou: ${sinal} passou a ${novo}.`, `↔ The sign flipped: ${sinal} became ${novo}.`), "is-flip"],
        some: [t("✗ Os lados eram diferentes e ficaram iguais: a desigualdade sumiu, e não dá para voltar.", "✗ The sides were different and became equal: the inequality vanished, and there is no way back."), "is-diff"],
        igual: [t("✓ Os dois lados eram iguais e continuam iguais: a mesma conta, com o mesmo número, dá o mesmo resultado.", "✓ Both sides were equal and stay equal: the same operation on the same number gives the same result."), "is-ok"],
        naoexiste: [t("✗ A operação não pode ser feita com esses números.", "✗ The operation cannot be done with these numbers."), "is-diff"],
      };
      const [frase, cls] = frases[r.tipo];
      veredito.className = `rule-verdict ${cls}`;
      veredito.textContent = frase;
      nota.textContent = r.antes === 0 && r.tipo === "igual"
        ? t("Numa igualdade, qualquer operação feita dos dois lados mantém a igualdade. O perigo é a volta: elevar ao quadrado ou multiplicar por zero junta números diferentes, e é aí que aparecem soluções falsas. Afaste a e b para ver as desigualdades.",
            "In an equality, any operation done to both sides keeps it equal. The danger is going back: squaring or multiplying by zero merges different numbers, and that is where false solutions come from. Move a and b apart to see inequalities.")
        : porque(op, a, b, c);
      saveParams({ a, b, c, op });
    }

    section.addEventListener("input", render);
    botoes.forEach(bt => bt.addEventListener("click", () => { op = bt.dataset.op; render(); }));
    render();
  }

  Licao.renderTex();
  const lab = document.querySelector("#lab");
  if (lab) init(lab);
})();
