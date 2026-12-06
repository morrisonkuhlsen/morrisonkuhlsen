/* Matemática elementar: o índice e as páginas de cada assunto.
 *
 * Cada calculadora é um <section class="calc" data-calc="nome"> com um campo
 * name="n" para a lista de inteiros. CALCS[nome] recebe a lista já conferida
 * e devolve o resultado, os passos (texto + LaTeX), uma nota em HTML e, se
 * houver, os blocos extras da página (tabela de divisões, divisores…).
 * O estado fica em ?n=, como nas fórmulas, para o resultado poder ser
 * compartilhado.
 *
 * As calculadoras servem às duas línguas: a página em inglês tem
 * <html lang="en"> e carrega este mesmo arquivo.
 */
(() => {
  const MAX = 1e6;    // maior número aceito
  const MAX_COUNT = 8; // quantos números de uma vez

  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en");
  const t = (pt, en) => (EN ? en : pt);
  const fmt = n => n.toLocaleString(EN ? "en-US" : "pt-BR");
  const MDC = t("MDC", "GCD"), MMC = t("MMC", "LCM");
  // Os links entre as duas lições são relativos: mdc.html ↔ mmc.html em
  // matematica-basica/, gcd.html ↔ lcm.html em en/elementary-math/.
  const PAG_MDC = t("mdc.html", "gcd.html"), PAG_MMC = t("mmc.html", "lcm.html");
  // No KaTeX, ponto e vírgula entre chaves não ganham espaço de pontuação.
  const texNum = n => fmt(n).replace(/[.,]/g, c => `{${c}}`);
  const tone = (src, n) => `\\htmlData{tone=${n}}{${src}}`;
  const args = ns => ns.map(texNum).join(",\\ ");

  // \htmlData só para pintar trechos com data-tone; nada além disso é confiável.
  const MATH_OPTS = { throwOnError: false, strict: false, trust: c => c.command === "\\htmlData" };
  const math = (el, src) => (window.katex ? katex.render(src, el, MATH_OPTS) : (el.textContent = src));

  /* ---------------------------------------------------------------- aritmética */

  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

  // Fatoração por tentativa: com números até 10⁶, basta testar até 1000.
  function factor(n) {
    const fs = new Map();
    for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
      while (n % p === 0) { fs.set(p, (fs.get(p) || 0) + 1); n /= p; }
    }
    if (n > 1) fs.set(n, (fs.get(n) || 0) + 1);
    return fs;
  }

  const smallestPrime = n => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return p; return n; };

  // 2⁴ · 3 · 7. Primos em `hi` saem pintados com a cor do resultado.
  function texFactors(fs, hi) {
    if (!fs.size) return "1";
    return Array.from(fs).map(([p, e]) => {
      const t = e > 1 ? `${texNum(p)}^{${e}}` : texNum(p);
      return hi && hi.has(p) ? tone(t, 1) : t;
    }).join(" \\cdot ");
  }

  const aligned = rows => `\\begin{aligned}${rows.join(" \\\\ ")}\\end{aligned}`;

  function divisors(n) {
    const lo = [], hi = [];
    for (let d = 1; d * d <= n; d++) {
      if (n % d) continue;
      lo.push(d);
      if (d * d !== n) hi.unshift(n / d);
    }
    return lo.concat(hi);
  }

  /* ---------------------------------------------------------------- calculadoras */

  const CALCS = {
    mdc(ns) {
      if (ns.length < 2) return { error: t("Digite pelo menos dois números.", "Enter at least two numbers.") };
      if (ns.includes(0)) return { error: t("Use números a partir de 1: todo número divide o zero, então o MDC com 0 não diz nada de útil.", "Use numbers from 1 up: every number divides zero, so the GCD with 0 tells you nothing useful.") };

      const g = ns.reduce(gcd);
      const facts = ns.map(factor);
      // Primos que aparecem em todos, com o menor expoente.
      const common = new Map();
      for (const [p, e] of facts[0]) {
        if (facts.every(f => f.has(p))) common.set(p, Math.min(e, ...facts.map(f => f.get(p))));
      }
      const commonSet = new Set(common.keys());

      const steps = [
        [t("Fatore cada número em primos. Os primos que aparecem em todos estão destacados:", "Factor each number into primes. The primes that appear in all of them are highlighted:"),
          aligned(ns.map((n, i) => `${texNum(n)} &= ${texFactors(facts[i], commonSet)}`))],
        common.size
          ? [t("Multiplique os primos comuns, cada um com o menor expoente em que aparece:", "Multiply the common primes, each with the smallest exponent it has:"),
            `\\text{${MDC}} = ${texFactors(common)} = ${tone(texNum(g), 1)}`]
          : [t("Nenhum primo aparece em todos, então o único divisor comum é 1:", "No prime appears in all of them, so the only common divisor is 1:"),
            `\\text{${MDC}} = ${tone("1", 1)}`],
      ];

      // Euclides de dois em dois: MDC(a, b, c) = MDC(MDC(a, b), c).
      let acc = ns[0];
      ns.slice(1).forEach((x, k) => {
        let a = Math.max(acc, x), b = Math.min(acc, x);
        const rows = [];
        while (b) {
          const q = Math.floor(a / b), r = a % b;
          rows.push(`${texNum(a)} &= ${texNum(q)} \\cdot ${r ? texNum(b) : tone(texNum(b), 1)} + ${texNum(r)}`);
          [a, b] = [b, r];
        }
        const label = ns.length > 2 ? ` — ${MDC}(${fmt(Math.max(acc, x))}, ${fmt(Math.min(acc, x))})` : "";
        steps.push([
          (k === 0 ? t("Confira pelo algoritmo de Euclides: divida o maior pelo menor e troque o par por (divisor, resto) até o resto dar zero. O último divisor é o MDC",
            "Check with the Euclidean algorithm: divide the larger by the smaller and replace the pair with (divisor, remainder) until the remainder is zero. The last divisor is the GCD")
            : t("Continue com o próximo número", "Go on with the next number")) + label + ":",
          aligned(rows),
        ]);
        acc = gcd(acc, x);
      });

      const quocientes = ns.map(n => `${fmt(n)} ÷ ${fmt(g)} = ${fmt(n / g)}`);
      let note = t(`Conferindo: ${quocientes.join("; ")}. Nenhuma divisão deixa resto, e nenhum número maior que ${fmt(g)} divide todos.`,
        `Check: ${quocientes.join("; ")}. No division leaves a remainder, and no number larger than ${fmt(g)} divides them all.`);
      if (g === 1) note += t(" Quando o MDC é 1, dizemos que os números são <strong>primos entre si</strong>.", " When the GCD is 1, the numbers are called <strong>coprime</strong> (relatively prime).");
      note += ` <a href="${PAG_MMC}?n=${ns.join(",")}">${t("Veja o MMC dos mesmos números →", "See the LCM of the same numbers →")}</a>`;

      return {
        result: `\\text{${MDC}}(${args(ns)}) = ${tone(texNum(g), 1)}`,
        steps,
        note,
        divisors: ns.length <= 4 ? { ns, g } : null,
      };
    },

    mmc(ns) {
      if (ns.length < 2) return { error: t("Digite pelo menos dois números.", "Enter at least two numbers.") };
      if (ns.includes(0)) return { error: t("Use números a partir de 1: o único múltiplo comum com o 0 é o próprio 0.", "Use numbers from 1 up: the only common multiple with 0 is 0 itself.") };

      const l = ns.reduce((a, b) => a / gcd(a, b) * b);
      if (!Number.isSafeInteger(l)) return { error: t("O MMC desses números passa de 9 quatrilhões, além do que dá para calcular com exatidão aqui. Tente números menores.", "The LCM of these numbers is over 9 quadrillion, beyond what can be computed exactly here. Try smaller numbers.") };

      // A tabela de divisões: divide todos pelo menor primo que divide algum
      // deles; quem não é divisível desce igual.
      const rows = [];
      let cur = ns.slice();
      while (cur.some(n => n > 1)) {
        const p = Math.min(...cur.filter(n => n > 1).map(smallestPrime));
        const hit = cur.map(n => n % p === 0);
        rows.push({ vals: cur, p, hit });
        cur = cur.map((n, i) => (hit[i] ? n / p : n));
      }
      rows.push({ vals: cur, p: null, hit: cur.map(() => false) });

      const primes = rows.filter(r => r.p).map(r => r.p);
      const facts = ns.map(factor);
      const top = new Map();
      facts.forEach(f => f.forEach((e, p) => top.set(p, Math.max(e, top.get(p) || 0))));
      const sorted = new Map(Array.from(top).sort((a, b) => a[0] - b[0]));
      // Destaca, em cada número, o primo que entra com o maior expoente.
      const winner = f => new Set(Array.from(f).filter(([p, e]) => e === top.get(p)).map(([p]) => p));

      const steps = [
        [t("Na tabela acima, divida todos pelo menor primo que divide algum deles; quem não for divisível desce igual. Repita até a última linha ser toda de 1.",
          "In the table above, divide all of them by the smallest prime that divides at least one; a number that is not divisible comes down unchanged. Repeat until the last row is all 1s."), null],
        [t("Multiplique os primos da coluna da direita:", "Multiply the primes in the right-hand column:"),
          // Só com 1s não há primo na coluna: o produto vazio é 1.
          primes.length ? `${primes.map(texNum).join(" \\cdot ")} = ${texFactors(sorted)} = ${tone(texNum(l), 1)}` : tone("1", 1)],
        [t("Confira pela fatoração: o MMC leva cada primo com o maior expoente em que ele aparece (destacado):", "Check with prime factorization: the LCM takes each prime with the largest exponent it has (highlighted):"),
          aligned(ns.map((n, i) => `${texNum(n)} &= ${texFactors(facts[i], winner(facts[i]))}`)
            .concat(`\\text{${MMC}} &= ${texFactors(sorted)} = ${tone(texNum(l), 1)}`))],
      ];
      if (ns.length === 2) {
        const g = gcd(ns[0], ns[1]);
        steps.push([t("Com dois números, há um atalho: o produto deles é igual a MDC × MMC.", "With two numbers there is a shortcut: their product equals GCD × LCM."),
          `\\text{${MMC}} = \\dfrac{${texNum(ns[0])} \\cdot ${texNum(ns[1])}}{\\text{${MDC}}(${args(ns)})} = \\dfrac{${texNum(ns[0] * ns[1])}}{${texNum(g)}} = ${tone(texNum(l), 1)}`]);
      }

      const vezes = ns.map(n => `${fmt(l)} = ${fmt(l / n)} × ${fmt(n)}`);
      const note = t(`Conferindo: ${vezes.join("; ")}. ${fmt(l)} está na tabuada de todos, e nenhum número menor está.`,
        `Check: ${vezes.join("; ")}. ${fmt(l)} is in the times table of every one of them, and no smaller number is.`)
        + ` <a href="${PAG_MDC}?n=${ns.join(",")}">${t("Veja o MDC dos mesmos números →", "See the GCD of the same numbers →")}</a>`;

      return {
        result: `\\text{${MMC}}(${args(ns)}) = ${tone(texNum(l), 1)}`,
        steps,
        note,
        ladder: rows,
        multiples: ns.length <= 4 && l / Math.min(...ns) <= 30 ? { ns, l } : null,
      };
    },
  };

  /* ---------------------------------------------------------------- blocos extras */

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  function renderLadder(box, rows) {
    const table = el("table", "ladder");
    const cap = el("caption", "visually-hidden", t("Tabela de divisões sucessivas: cada linha divide os números pelo primo da direita.", "Table of successive divisions: each row divides the numbers by the prime on the right."));
    table.appendChild(cap);
    const body = table.createTBody();
    rows.forEach(r => {
      const tr = body.insertRow();
      r.vals.forEach((v, i) => {
        const td = tr.insertCell();
        td.textContent = fmt(v);
        if (r.hit[i]) td.className = "is-hit";
      });
      const td = tr.insertCell();
      td.className = "ladder-prime";
      td.textContent = r.p ? fmt(r.p) : "";
    });
    box.replaceChildren(table);
  }

  // Uma linha de "chips" por número; os comuns ganham contorno, o MDC é cheio.
  function renderDivisors(box, { ns, g }) {
    const lists = ns.map(divisors);
    const common = new Set(divisors(g));
    box.replaceChildren();
    ns.forEach((n, i) => {
      const row = el("div", "chips");
      row.appendChild(el("span", "chips-label", t(`Divisores de ${fmt(n)}`, `Divisors of ${fmt(n)}`)));
      const ul = el("ul");
      lists[i].forEach(d => {
        const li = el("li", d === g ? "is-best" : common.has(d) ? "is-common" : "", fmt(d));
        ul.appendChild(li);
      });
      row.appendChild(ul);
      box.appendChild(row);
    });
    box.appendChild(el("p", "chips-legend", t(
      `Com contorno, os divisores comuns: ${Array.from(common).map(fmt).join(", ")}. O maior deles, ${fmt(g)}, é o MDC.`,
      `Outlined, the common divisors: ${Array.from(common).map(fmt).join(", ")}. The largest of them, ${fmt(g)}, is the GCD.`)));
  }

  function renderMultiples(box, { ns, l }) {
    box.replaceChildren();
    ns.forEach(n => {
      const row = el("div", "chips");
      row.appendChild(el("span", "chips-label", t(`Múltiplos de ${fmt(n)}`, `Multiples of ${fmt(n)}`)));
      const ul = el("ul");
      for (let m = n; m <= l; m += n) ul.appendChild(el("li", m === l ? "is-best" : "", fmt(m)));
      row.appendChild(ul);
      box.appendChild(row);
    });
    box.appendChild(el("p", "chips-legend", t(
      `Cada lista para no primeiro número que aparece em todas: ${fmt(l)}, o MMC.`,
      `Each list stops at the first number that appears in all of them: ${fmt(l)}, the LCM.`)));
  }

  /* ---------------------------------------------------------------- calculadora */

  function readList(s) {
    const parts = s.split(/[\s,;]+/).filter(Boolean);
    if (!parts.length) return { error: t("Digite os números separados por vírgula ou espaço.", "Enter the numbers separated by commas or spaces.") };
    if (parts.some(p => !/^\d+$/.test(p))) return { error: t("Use só números inteiros positivos, sem pontos, vírgulas decimais ou sinais.", "Use whole positive numbers only, with no decimal points, thousands separators or signs.") };
    const ns = parts.map(Number);
    if (ns.length > MAX_COUNT) return { error: t(`Use no máximo ${MAX_COUNT} números de uma vez.`, `Use at most ${MAX_COUNT} numbers at a time.`) };
    if (ns.some(n => n > MAX)) return { error: t(`Use números até ${fmt(MAX)}.`, `Use numbers up to ${fmt(MAX)}.`) };
    return { ns };
  }

  function initCalc(section) {
    const calc = CALCS[section.dataset.calc];
    const input = section.querySelector("input[name]");
    const result = section.querySelector(".calc-result");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const extras = {
      ladder: [section.querySelector(".ladder-box"), renderLadder],
      divisors: [section.querySelector(".divisors-box"), renderDivisors],
      multiples: [section.querySelector(".multiples-box"), renderMultiples],
    };

    const params = new URLSearchParams(location.search);
    if (params.has(input.name)) input.value = params.get(input.name);

    function update() {
      const read = readList(input.value);
      const out = read.error ? read : calc(read.ns);
      input.setAttribute("aria-invalid", String(!!read.error));
      section.classList.toggle("has-error", !!out.error);
      steps.replaceChildren();
      Object.entries(extras).forEach(([key, [box, render]]) => {
        if (!box) return;
        const data = out.error ? null : out[key];
        box.closest("[data-extra]").hidden = !data;
        if (data) render(box, data);
      });
      if (out.error) {
        result.textContent = "";
        note.textContent = out.error;
        return;
      }
      math(result, out.result);
      out.steps.forEach(([text, src]) => {
        const li = el("li");
        li.appendChild(el("span", null, text));
        if (src) {
          const m = el("span", "calc-math");
          math(m, src);
          li.appendChild(m);
        }
        steps.appendChild(li);
      });
      note.innerHTML = out.note;
    }

    // replaceState, não pushState: cada tecla viraria uma entrada no histórico.
    input.addEventListener("input", () => {
      update();
      const q = new URLSearchParams(location.search);
      q.set(input.name, input.value.trim());
      history.replaceState(null, "", `${location.pathname}?${q}${location.hash}`);
    });

    // Exemplos clicáveis: <button data-exemplo="12, 18">.
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      input.value = btn.dataset.exemplo;
      input.dispatchEvent(new Event("input"));
    }));

    update();
  }

  /* ---------------------------------------------------------------- índice */

  // Filtro do índice, como o das fórmulas: cada palavra digitada tem de
  // aparecer no nome ou na descrição do card, sem ligar para acento.
  // Enter abre a primeira lição que sobrou.
  function initFilter(input) {
    const cards = Array.from(document.querySelectorAll(".formula-card"));
    const groups = Array.from(document.querySelectorAll(".formula-group"));
    const empty = document.querySelector(".filter-empty");
    const count = document.querySelector(".filter-count");
    // Sem acento e no singular, para "fracao" achar "frações": ões/ães viram
    // ão (já sem til, "ao") e cai o s final. π vale como "pi".
    const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/π/g, " pi ").split(/[^a-z0-9]+/).filter(Boolean)
      .map(w => w.replace(/(oes|aes)$/, "ao").replace(/(.{3,})s$/, "$1")).join(" ");
    const haystack = new Map(cards.map(c => [
      c, fold(c.querySelector(".card-name").textContent + " " + c.querySelector(".card-blurb").textContent)
    ]));

    input.addEventListener("input", () => {
      const terms = fold(input.value).split(" ").filter(Boolean);
      cards.forEach(c => {
        c.parentElement.hidden = !terms.every(t => haystack.get(c).includes(t));
      });
      let any = false;
      groups.forEach(g => {
        const visible = g.querySelector("li:not([hidden])");
        g.hidden = !visible;
        any = any || !!visible;
      });
      empty.hidden = any;
      // A faixa ocupa quase a tela: sem a contagem, o filtro parece não fazer nada.
      const n = cards.filter(c => !c.parentElement.hidden).length;
      count.textContent = !terms.length ? "" : !n ? "Nenhuma lição encontrada."
        : `${n} ${n === 1 ? "lição encontrada" : "lições encontradas"} — Enter abre ${n === 1 ? "ela" : "a primeira"}.`;
    });

    input.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      const first = cards.find(c => !c.parentElement.hidden);
      if (first && input.value.trim()) location.href = first.href;
    });
  }

  const filtro = document.querySelector("#filtro");
  if (filtro) initFilter(filtro);

  document.querySelectorAll(".calc[data-calc]").forEach(initCalc);
  document.querySelectorAll("[data-tex]").forEach(e => math(e, "\\displaystyle " + e.dataset.tex));
})();
