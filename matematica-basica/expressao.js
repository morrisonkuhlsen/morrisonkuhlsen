/* Expressões que o leitor digita, divididas pela ordem das operações e pela
 * equação do 1º grau: frações exatas, o parser e a escrita em LaTeX.
 *
 * Os números são frações exatas { n, d } (d > 0): 1 ÷ 3 × 3 dá 1, não
 * 0,9999…. A árvore tem nós
 *   { t: "num", q } · { t: "x" } · { t: "neg", a } · { t: "grp", kind, a }
 *   { t: "bin", op, a, b, implicit }
 * com op em + − * / ^. Os parênteses, colchetes e chaves que o leitor
 * escreveu viram nós grp, para a conta mostrar a expressão como ele a
 * escreveu; implicit marca o produto sem sinal, como 2(3 + 4) ou 3x.
 *
 * lin reduz um lado de equação ou inequação do 1º grau a a·x + b.
 *
 * As contas das frações são feitas em BigInt e só voltam a Number depois de
 * simplificadas: um produto intermediário acima de 2⁵³ não perde algarismos.
 * O texto e o LaTeX dos decimais também saem dos inteiros, sem ponto
 * flutuante. As mensagens e o separador decimal seguem a língua da página.
 */
window.Expr = (() => {
  const { t, tone, EN } = Licao;
  const B = BigInt;

  /* ---------------------------------------------------------------- frações */

  const MAX = B(Number.MAX_SAFE_INTEGER);
  const babs = v => (v < 0n ? -v : v);
  const bgcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a || 1n; };
  // n e d podem chegar como Number (inteiro) ou BigInt.
  function Q(n, d = 1) {
    n = B(n); d = B(d);
    if (d === 0n) throw new Error(t("Divisão por zero: nenhum número vezes 0 dá um número diferente de 0, então a conta não tem resultado.",
      "Division by zero: no number times 0 gives a nonzero number, so the calculation has no result."));
    if (d < 0n) { n = -n; d = -d; }
    const g = bgcd(n, d);
    n /= g; d /= g;
    if (babs(n) > MAX || d > MAX) throw new Error(t("Os números ficaram grandes demais para a conta exata. Tente números menores.",
      "The numbers got too large for exact arithmetic. Try smaller numbers."));
    return { n: Number(n), d: Number(d) };
  }
  const add = (p, q) => Q(B(p.n) * B(q.d) + B(q.n) * B(p.d), B(p.d) * B(q.d));
  const sub = (p, q) => Q(B(p.n) * B(q.d) - B(q.n) * B(p.d), B(p.d) * B(q.d));
  const mul = (p, q) => Q(B(p.n) * B(q.n), B(p.d) * B(q.d));
  const div = (p, q) => Q(B(p.n) * B(q.d), B(p.d) * B(q.n));
  const neg = p => Q(-p.n, p.d);
  const isZero = p => p.n === 0;
  const isInt = p => p.d === 1;
  const val = p => p.n / p.d;
  function pow(p, e) {
    if (!isInt(e)) throw new Error(t("Expoente fracionário é raiz, não potência inteira — veja a página de raízes.",
      "A fractional exponent is a root, not a whole-number power — see the roots page."));
    const k = e.n;
    if (Math.abs(k) > 60) throw new Error(t("Expoente grande demais para a conta exata.", "Exponent too large for exact arithmetic."));
    if (k < 0 && isZero(p)) throw new Error(t("Zero elevado a expoente negativo seria 1 ÷ 0: não existe.", "Zero to a negative exponent would be 1 ÷ 0: it does not exist."));
    if (k === 0 && isZero(p)) throw new Error(t("0⁰ é indeterminado: a regra a⁰ = 1 pede 1, e a regra 0ⁿ = 0 pede 0.", "0⁰ is indeterminate: the rule a⁰ = 1 asks for 1, and the rule 0ⁿ = 0 asks for 0."));
    let r = Q(1);
    for (let i = 0; i < Math.abs(k); i++) r = mul(r, p);
    return k < 0 ? div(Q(1), r) : r;
  }

  // Quantas casas decimais a fração tem, se terminar em até `max` casas
  // (só quando o denominador é feito de 2 e 5); senão, -1.
  function casas(p, max = 8) {
    let d = p.d, k = 0;
    while (d % 10 === 0) { d /= 10; k++; }
    while (d % 2 === 0) { d /= 2; k++; }
    while (d % 5 === 0) { d /= 5; k++; }
    return d === 1 && k <= max ? k : -1;
  }

  // O decimal exato com k casas, a partir dos inteiros: 1.234,5 (PT) ou
  // 1,234.5 (EN). Só para frações que terminam em k casas (ver casas).
  function decimal(p, k) {
    const N = B(p.n) * 10n ** B(k) / B(p.d);
    const s = babs(N).toString().padStart(k + 1, "0");
    const ip = B(s.slice(0, s.length - k)).toLocaleString(EN ? "en-US" : "pt-BR");
    const fp = s.slice(s.length - k);
    return `${N < 0n ? "−" : ""}${ip}${k ? (EN ? "." : ",") + fp : ""}`;
  }

  // Em texto: 3, −2, 0,25, 1/3.
  function text(p) {
    const k = casas(p);
    return k >= 0 ? decimal(p, k) : `${p.n < 0 ? "−" : ""}${Math.abs(p.n)}/${p.d}`;
  }

  // Em LaTeX: 3, -2, 0{,}25, \frac{1}{3}.
  function tex(p) {
    const k = casas(p);
    if (k >= 0) return decimal(p, k).replace("−", "-").replace(/[.,]/g, c => `{${c}}`);
    return `${p.n < 0 ? "-" : ""}\\frac{${Math.abs(p.n)}}{${p.d}}`;
  }

  /* ---------------------------------------------------------------- parser */

  const CLOSE = { "(": ")", "[": "]", "{": "}" };
  const NOME = EN ? { "(": "parentheses", "[": "brackets", "{": "braces" } : { "(": "parênteses", "[": "colchetes", "{": "chaves" };
  // Na página em português a vírgula é o separador decimal; na inglesa, o ponto.
  const DEC = EN ? "." : ",";
  const NUM = EN ? /^\d+(\.\d+)?/ : /^\d+(,\d+)?/;
  const SEP_MSG = () => t("Use vírgula para os decimais (3,5) e não use ponto de milhar.", "Use a point for decimals (3.5) and no thousands separator.");

  function tokens(src, allowX) {
    const out = [];
    const s = src.replace(/\s+/g, "");
    if (!s) throw new Error(t("Digite uma expressão.", "Type an expression."));
    for (let i = 0; i < s.length;) {
      const c = s[i];
      const m = NUM.exec(s.slice(i));
      if (m) {
        const [ip, fp = ""] = m[0].split(DEC);
        if (ip.length + fp.length > 12) throw new Error(t("Números com no máximo 12 algarismos.", "Numbers with at most 12 digits."));
        out.push({ t: "num", q: Q(B(ip + fp), 10n ** B(fp.length)) });
        i += m[0].length;
        if (s[i] === "." || s[i] === ",") throw new Error(SEP_MSG());
        continue;
      }
      if (c === "." || c === ",") throw new Error(SEP_MSG());
      if (allowX && /[xX]/.test(c)) { out.push({ t: "x" }); i++; continue; }
      if ("+".includes(c)) out.push({ t: "op", op: "+" });
      else if ("-−–".includes(c)) out.push({ t: "op", op: "-" });
      else if ("*×·".includes(c)) out.push({ t: "op", op: "*" });
      else if ("/÷:".includes(c)) out.push({ t: "op", op: "/" });
      else if (c === "^") out.push({ t: "op", op: "^" });
      else if ("([{".includes(c)) out.push({ t: "open", kind: c });
      else if (")]}".includes(c)) out.push({ t: "close", kind: c });
      else if ("²³".includes(c)) { out.push({ t: "op", op: "^" }, { t: "num", q: Q(c === "²" ? 2 : 3) }); }
      else if (!allowX && /[xX]/.test(c)) throw new Error(t("Para multiplicar, use * ou ×. Para resolver uma equação com x, veja a página da equação do 1º grau.",
        "To multiply, use * or ×. To solve an equation in x, see the linear equations page."));
      else throw new Error(t(`Não reconheci o símbolo “${c}”. Use números, + − × ÷ ^ e parênteses.`, `I did not recognize the symbol “${c}”. Use numbers, + − × ÷ ^ and parentheses.`));
      i++;
    }
    return out;
  }

  // expr := term (± term)* · term := unary ((× | ÷) unary | produto implícito)*
  // unary := − unary | power · power := primary (^ unary)?
  function parse(src, { allowX = false } = {}) {
    const ts = tokens(src, allowX);
    let i = 0;
    const peek = () => ts[i];
    const isOp = op => ts[i]?.t === "op" && ts[i].op === op;

    function expr() {
      let a = term();
      while (isOp("+") || isOp("-")) {
        const op = ts[i++].op;
        a = { t: "bin", op, a, b: term() };
      }
      return a;
    }
    function term() {
      let a = unary();
      for (;;) {
        if (isOp("*") || isOp("/")) {
          const op = ts[i++].op;
          a = { t: "bin", op, a, b: unary() };
        } else if (peek() && (peek().t === "open" || peek().t === "x" || (peek().t === "num" && (a.t === "grp" || a.t === "x")))) {
          a = { t: "bin", op: "*", a, b: power(), implicit: true };
        } else return a;
      }
    }
    function unary() {
      if (isOp("-")) { i++; return { t: "neg", a: unary() }; }
      if (isOp("+")) { i++; return unary(); }
      return power();
    }
    function power() {
      const a = primary();
      if (isOp("^")) { i++; return { t: "bin", op: "^", a, b: unary() }; }
      return a;
    }
    function primary() {
      const tk = ts[i++];
      if (!tk) throw new Error(t("A expressão terminou no meio: falta um número depois do último sinal.", "The expression stopped halfway: a number is missing after the last sign."));
      if (tk.t === "num") return { t: "num", q: tk.q };
      if (tk.t === "x") return { t: "x" };
      if (tk.t === "open") {
        if (peek()?.t === "close") throw new Error(t(`Há ${NOME[tk.kind]} vazios.`, `There are empty ${NOME[tk.kind]}.`));
        const a = expr();
        const c = ts[i++];
        if (!c || c.t !== "close") throw new Error(t(`Faltou fechar ${NOME[tk.kind] === "chaves" ? "as" : "os"} ${NOME[tk.kind]} com “${CLOSE[tk.kind]}”.`, `The ${NOME[tk.kind]} were not closed with “${CLOSE[tk.kind]}”.`));
        if (c.kind !== CLOSE[tk.kind]) throw new Error(t(`Abriu com “${tk.kind}” e fechou com “${c.kind}”: feche com “${CLOSE[tk.kind]}”.`, `Opened with “${tk.kind}” and closed with “${c.kind}”: close with “${CLOSE[tk.kind]}”.`));
        return { t: "grp", kind: tk.kind, a };
      }
      if (tk.t === "close") throw new Error(fechouSemAbrir(tk.kind));
      throw new Error(t(`Faltou um número antes de “${{ "*": "×", "/": "÷" }[tk.op] || tk.op}”.`, `A number is missing before “${{ "*": "×", "/": "÷" }[tk.op] || tk.op}”.`));
    }

    const tree = expr();
    if (i < ts.length) {
      const tk = ts[i];
      throw new Error(tk.t === "close" ? fechouSemAbrir(tk.kind) : t("Sobrou alguma coisa no fim da expressão: confira os sinais.", "Something is left over at the end of the expression: check the signs."));
    }
    return tree;
  }
  const fechouSemAbrir = k => t(`Há um “${k}” fechando sem ter sido aberto.`, `There is a closing “${k}” that was never opened.`);

  /* ---------------------------------------------------------------- LaTeX */

  const OPTEX = { "+": "+", "-": "-", "*": "\\times", "/": "\\div" };
  const PAREN = { "(": ["\\left(", "\\right)"], "[": ["\\left[", "\\right]"], "{": ["\\left\\{", "\\right\\}"] };

  // hl: Map nó → tom. Número negativo ganha parênteses quando vem depois de
  // um sinal ou é base de potência: 2 − (−3), (−3)².
  function toTex(node, hl = new Map()) {
    function go(n, ctx) {
      let s;
      if (n.t === "num") {
        s = tex(n.q);
        const wrap = (n.q.n < 0 && (ctx === "right" || ctx === "base" || ctx === "neg")) || (ctx === "base" && !isInt(n.q));
        if (wrap) s = `(${s})`;
      } else if (n.t === "x") s = "x";
      else if (n.t === "neg") {
        s = `-${n.a.t === "neg" ? `(${go(n.a, "in")})` : go(n.a, "neg")}`;
        if (ctx === "right" || ctx === "base") s = `(${s})`;
      }
      else if (n.t === "grp") s = `${PAREN[n.kind][0]}${go(n.a, "in")}${PAREN[n.kind][1]}`;
      else if (n.op === "^") s = `{${go(n.a, "base")}}^{${go(n.b, "in")}}`;
      else if (n.implicit) s = `${go(n.a, "left")}${n.b.t === "num" ? "\\cdot " : ""}${go(n.b, "right")}`;
      else s = `${go(n.a, "left")} ${OPTEX[n.op]} ${go(n.b, "right")}`;
      return hl.has(n) ? tone(s, hl.get(n)) : s;
    }
    return go(node, "top");
  }

  /* ---------------------------------------------------------------- forma ax + b */

  // Para a equação e a inequação do 1º grau.

  const DOIS = () => t("Aparece x vezes x, que é x²: isso já é do 2º grau. Veja a página da equação do 2º grau.",
    "There is x times x, which is x²: that is already quadratic. See the quadratic equations page.");

  // Cada lado vira a·x + b, com a e b frações exatas.
  function lin(n) {
    if (n.t === "num") return { a: Q(0), b: n.q };
    if (n.t === "x") return { a: Q(1), b: Q(0) };
    if (n.t === "grp") return lin(n.a);
    if (n.t === "neg") { const l = lin(n.a); return { a: neg(l.a), b: neg(l.b) }; }
    const p = lin(n.a), q = lin(n.b);
    if (n.op === "+") return { a: add(p.a, q.a), b: add(p.b, q.b) };
    if (n.op === "-") return { a: sub(p.a, q.a), b: sub(p.b, q.b) };
    if (n.op === "*") {
      if (!isZero(p.a) && !isZero(q.a)) throw new Error(DOIS());
      return { a: add(mul(p.a, q.b), mul(q.a, p.b)), b: mul(p.b, q.b) };
    }
    if (n.op === "/") {
      if (!isZero(q.a)) throw new Error(t("Há x no denominador: isso não é do 1º grau como está. Multiplique os dois lados pelo denominador antes.",
        "There is x in the denominator: that is not linear as written. Multiply both sides by the denominator first."));
      if (isZero(q.b)) throw new Error(t("Divisão por zero: a conta não tem sentido.", "Division by zero: the calculation makes no sense."));
      return { a: div(p.a, q.b), b: div(p.b, q.b) };
    }
    // Potência: o expoente tem de ser um número; com x na base, só 0 ou 1.
    if (!isZero(q.a)) throw new Error(t("Há x no expoente: isso é exponencial, não do 1º grau.", "There is x in the exponent: that is exponential, not linear."));
    if (isZero(p.a)) return { a: Q(0), b: pow(p.b, q.b) };
    if (q.b.n === 1 && q.b.d === 1) return p;
    if (q.b.n === 0) return { a: Q(0), b: Q(1) };
    throw new Error(DOIS());
  }

  // 3x + 5, -x - 2, \frac{1}{2}x, 0.
  function linTex({ a, b }) {
    let s = "";
    if (!isZero(a)) {
      const abs = neg(a).n > 0 ? neg(a) : a;
      s = `${a.n < 0 ? "-" : ""}${abs.n === 1 && abs.d === 1 ? "" : tex(abs)}x`;
    }
    if (!isZero(b) || !s) {
      const minus = b.n < 0, abs = minus ? neg(b) : b;
      s += s ? ` ${minus ? "-" : "+"} ${tex(abs)}` : tex(b);
    }
    return s;
  }

  // O termo para somar aos dois lados: "- 2x", "+ 5".
  const termTex = (k, v) => {
    const minus = k.n < 0, abs = minus ? neg(k) : k;
    return `${minus ? "-" : "+"} ${v && abs.n === 1 && abs.d === 1 ? "" : tex(abs)}${v}`;
  };

  const subst = (n, q) => {
    if (n.t === "x") return { t: "num", q };
    if (n.t === "bin") return { ...n, a: subst(n.a, q), b: subst(n.b, q) };
    if (n.t === "grp" || n.t === "neg") return { ...n, a: subst(n.a, q) };
    return n;
  };

  return { Q, add, sub, mul, div, neg, pow, isZero, isInt, val, casas, text, tex, parse, toTex, NOME, lin, linTex, termTex, subst };
})();
