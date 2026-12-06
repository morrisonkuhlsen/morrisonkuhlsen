/* Primos e divisibilidade: o crivo de Eratóstenes passo a passo, os
 * critérios de divisibilidade aplicados ao número do leitor e a fatoração
 * em divisões sucessivas, com os divisores. A tabela de divisões e os chips
 * de divisores usam as classes do MDC e do MMC. Os utilitários vêm de
 * licao.js, e as frases saem na língua da página (Licao.t).
 */
(() => {
  const { t, EN, fmt, texNum, tone, math, el, saveParams, factor } = Licao;

  /* ---------------------------------------------------------------- crivo */

  function initCrivo(section) {
    const grid = section.querySelector(".crivo");
    const text = section.querySelector(".crivo-text");
    const count = section.querySelector(".crivo-count");
    const nav = {};
    section.querySelectorAll("[data-nav]").forEach(b => { nav[b.dataset.nav] = b; });
    const N = 100;

    // Os passos: cada primo até √100 risca os próprios múltiplos.
    const marca = new Array(N + 1).fill(0); // primo que riscou cada número
    const passos = [];
    for (let p = 2; p * p <= N; p++) {
      if (marca[p]) continue;
      const novos = [];
      for (let m = p * p; m <= N; m += p) if (!marca[m]) { marca[m] = p; novos.push(m); }
      passos.push({ p, novos });
    }
    const cells = [];
    for (let n = 1; n <= N; n++) {
      const c = el("li", "crivo-cell", String(n));
      cells[n] = c;
      grid.appendChild(c);
    }
    const q = new URLSearchParams(location.search);
    let k = Math.max(0, Math.min(passos.length + 1, Number(q.get("crivo")) || 0));

    function draw() {
      // k = 0: nada feito; 1…passos.length: primos já usados; o último: fim.
      const feitos = passos.slice(0, Math.min(k, passos.length));
      const riscadoPor = new Map();
      feitos.forEach(({ p, novos }) => novos.forEach(m => riscadoPor.set(m, p)));
      const atual = k >= 1 && k <= passos.length ? passos[k - 1].p : null;
      const fim = k > passos.length;
      for (let n = 1; n <= N; n++) {
        const c = cells[n];
        c.className = "crivo-cell";
        delete c.dataset.p;
        if (n === 1) c.classList.add("is-um");
        else if (riscadoPor.has(n)) {
          c.classList.add("is-out");
          c.dataset.p = riscadoPor.get(n);
          if (riscadoPor.get(n) === atual) c.classList.add("is-now");
        } else if (feitos.some(f => f.p === n) || fim) c.classList.add("is-prime");
        if (n === atual) c.classList.add("is-cur");
      }
      const primos = Array.from({ length: N }, (_, i) => i + 1).filter(n => n > 1 && !riscadoPor.has(n));
      if (k === 0) {
        text.innerHTML = t(`<p>Escreva os números de 1 a 100. O 1 fica de fora — não é primo (veja abaixo). Agora vá riscando: o primeiro número não riscado é primo, e todos os múltiplos dele não são.</p>`,
          `<p>Write the numbers from 1 to 100. The 1 is left out — it is not prime (see below). Now start crossing out: the first number not crossed out is prime, and all its multiples are not.</p>`);
      } else if (!fim) {
        const { p, novos } = passos[k - 1];
        const lista = `${novos.slice(0, 6).join(", ")}${novos.length > 6 ? "…" : ""}`;
        text.innerHTML = t(
          `<p>O <strong>${p}</strong> não foi riscado: é primo. Risque os múltiplos dele — ${lista} (${novos.length} novos).${p > 2 ? ` Comece no ${p}² = ${p * p}: os menores, como ${p} × 2, já foram riscados por primos menores.` : ""}</p>`,
          `<p><strong>${p}</strong> was not crossed out: it is prime. Cross out its multiples — ${lista} (${novos.length} new).${p > 2 ? ` Start at ${p}² = ${p * p}: the smaller ones, like ${p} × 2, were already crossed out by smaller primes.` : ""}</p>`);
      } else {
        text.innerHTML = t(
          `<p>Depois do 7, o próximo candidato seria 11, mas 11² = 121 já passa de 100: todo número composto até 100 tem um fator primo menor que 10, e já foi riscado. O que sobrou são os <strong>${primos.length} primos até 100</strong>.</p>`,
          `<p>After 7, the next candidate would be 11, but 11² = 121 is already past 100: every composite number up to 100 has a prime factor smaller than 10, and has already been crossed out. What is left are the <strong>${primos.length} primes up to 100</strong>.</p>`);
      }
      count.textContent = fim ? t("Fim", "Done") : t(`Passo ${k} de ${passos.length + 1}`, `Step ${k} of ${passos.length + 1}`);
      nav.first.disabled = nav.prev.disabled = k === 0;
      nav.next.disabled = nav.last.disabled = fim;
      saveParams({ crivo: k });
    }

    nav.first.addEventListener("click", () => { k = 0; draw(); });
    nav.prev.addEventListener("click", () => { k = Math.max(0, k - 1); draw(); });
    nav.next.addEventListener("click", () => { k = Math.min(passos.length + 1, k + 1); draw(); });
    nav.last.addEventListener("click", () => { k = passos.length + 1; draw(); });
    draw();
  }

  /* ---------------------------------------------------------------- critérios */

  const soma = s => s.split("").reduce((t, d) => t + Number(d), 0);
  const e_ = ok => (ok ? t("é", "is") : t("não é", "is not"));
  const CRITERIOS = [
    [2, s => t(`Termina em ${s.at(-1)}, ${Number(s.at(-1)) % 2 ? "ímpar" : "par"}.`, `Ends in ${s.at(-1)}, ${Number(s.at(-1)) % 2 ? "odd" : "even"}.`),
      s => Number(s.at(-1)) % 2 === 0, t("o último algarismo é par", "the last digit is even")],
    [3, s => t(`Soma dos algarismos: ${s.split("").join(" + ")} = ${soma(s)}`, `Digit sum: ${s.split("").join(" + ")} = ${soma(s)}`)
      + (soma(s) >= 10 ? t(` (e ${soma(s)} ${e_(soma(s) % 3 === 0)} múltiplo de 3)`, ` (and ${soma(s)} ${e_(soma(s) % 3 === 0)} a multiple of 3)`) : "") + ".",
      s => soma(s) % 3 === 0, t("a soma dos algarismos é múltiplo de 3", "the digit sum is a multiple of 3")],
    [4, s => t(`Os dois últimos formam ${Number(s.slice(-2))}, que ${e_(Number(s.slice(-2)) % 4 === 0)} múltiplo de 4.`, `The last two digits make ${Number(s.slice(-2))}, which ${e_(Number(s.slice(-2)) % 4 === 0)} a multiple of 4.`),
      s => Number(s.slice(-2)) % 4 === 0, t("os dois últimos algarismos formam múltiplo de 4", "the last two digits make a multiple of 4")],
    [5, s => t(`Termina em ${s.at(-1)}.`, `Ends in ${s.at(-1)}.`), s => /[05]$/.test(s), t("termina em 0 ou 5", "ends in 0 or 5")],
    [6, s => t(`${Number(s.at(-1)) % 2 ? "Não é par" : "É par"} e ${e_(soma(s) % 3 === 0)} divisível por 3.`, `It ${Number(s.at(-1)) % 2 ? "is not even" : "is even"} and ${e_(soma(s) % 3 === 0)} divisible by 3.`),
      s => Number(s.at(-1)) % 2 === 0 && soma(s) % 3 === 0, t("é divisível por 2 e por 3", "it is divisible by 2 and by 3")],
    [8, s => t(`Os três últimos formam ${Number(s.slice(-3))}, que ${e_(Number(s.slice(-3)) % 8 === 0)} múltiplo de 8.`, `The last three digits make ${Number(s.slice(-3))}, which ${e_(Number(s.slice(-3)) % 8 === 0)} a multiple of 8.`),
      s => Number(s.slice(-3)) % 8 === 0, t("os três últimos formam múltiplo de 8", "the last three digits make a multiple of 8")],
    [9, s => t(`Soma dos algarismos: ${soma(s)}.`, `Digit sum: ${soma(s)}.`), s => soma(s) % 9 === 0, t("a soma dos algarismos é múltiplo de 9", "the digit sum is a multiple of 9")],
    [10, s => t(`Termina em ${s.at(-1)}.`, `Ends in ${s.at(-1)}.`), s => s.at(-1) === "0", t("termina em 0", "ends in 0")],
    [11, s => {
      const ds = s.split("").reverse().map(Number);
      const imp = ds.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0), par = ds.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0);
      const mult = (imp - par) % 11 ? "" : t(", múltiplo de 11", ", a multiple of 11");
      return t(`Alternando a partir da direita: ${imp} − ${par} = ${fmt(imp - par)}${mult}.`, `Alternating from the right: ${imp} − ${par} = ${fmt(imp - par)}${mult}.`);
    }, s => {
      const ds = s.split("").reverse().map(Number);
      return ds.reduce((acc, d, i) => acc + (i % 2 ? -d : d), 0) % 11 === 0;
    }, t("a soma alternada dos algarismos é múltiplo de 11", "the alternating digit sum is a multiple of 11")],
  ];

  function divisors(n) {
    const out = [];
    for (let d = 1; d * d <= n; d++) if (n % d === 0) { out.push(d); if (d * d !== n) out.push(n / d); }
    return out.sort((a, b) => a - b);
  }

  function initCalc(section) {
    const input = section.querySelector("input[name=num]");
    const result = section.querySelector(".calc-result");
    const crit = section.querySelector(".crit-box");
    const ladder = section.querySelector(".ladder-box");
    const divs = section.querySelector(".divisors-box");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    if (q.has("num")) input.value = q.get("num");

    function update() {
      // O separador de milhar da língua da página pode vir digitado (1.452 ou
      // 1,452), mas só em grupos de três: "2.5" não vira 25.
      const bruto = input.value.trim();
      const s = (EN ? /^\d{1,3}(,\d{3})+$/ : /^\d{1,3}(\.\d{3})+$/).test(bruto) ? bruto.replace(/[.,]/g, "") : bruto;
      saveParams({ num: s });
      const ok = /^\d{1,9}$/.test(s) && Number(s) >= 2;
      input.setAttribute("aria-invalid", String(!ok));
      section.classList.toggle("has-error", !ok);
      steps.replaceChildren();
      if (!ok) {
        result.textContent = "";
        [crit, ladder, divs].forEach(b => b.replaceChildren());
        // 0 e 1 ganham o porquê: não são primos nem se fatoram em primos.
        note.textContent = /^\d+$/.test(s) && Number(s) < 2
          ? t(`${Number(s)} não é primo nem se escreve como produto de primos: os primos começam no 2. Digite um inteiro de 2 até 999.999.999.`,
            `${Number(s)} is not prime and is not a product of primes: the primes start at 2. Enter a whole number from 2 to 999,999,999.`)
          : t("Digite um inteiro de 2 até 999.999.999, sem vírgula decimal nem sinal.", "Enter a whole number from 2 to 999,999,999, with no decimal point or sign.");
        return;
      }
      const n = Number(s), str = String(n);
      const fs = factor(n);
      const primo = fs.size === 1 && fs.get(n) === 1;

      // Critérios: uma linha por divisor, com a conta feita no número.
      const ul = el("ul", "crit-list");
      CRITERIOS.forEach(([d, how, test, regra]) => {
        const yes = test(str);
        const li = el("li", yes ? "is-yes" : "is-no");
        li.append(el("strong", null, `${yes ? "✓" : "✗"} ${d}`), el("span", "crit-rule", `${regra[0].toUpperCase()}${regra.slice(1)}.`), el("span", null, how(str)));
        ul.appendChild(li);
      });
      crit.replaceChildren(ul);

      // Divisões sucessivas pelo menor primo que divide.
      const table = el("table", "ladder");
      const body = table.createTBody();
      let m = n;
      for (const [p, e] of fs) for (let i = 0; i < e; i++) {
        const tr = body.insertRow();
        tr.insertCell().textContent = fmt(m);
        const c = tr.insertCell();
        c.className = "ladder-prime";
        c.textContent = fmt(p);
        m /= p;
      }
      const last = body.insertRow();
      last.insertCell().textContent = "1";
      last.insertCell().className = "ladder-prime";
      ladder.replaceChildren(table);

      const tex = [...fs].map(([p, e]) => (e > 1 ? `${texNum(p)}^{${e}}` : texNum(p))).join(" \\times ");
      math(result, primo ? `${texNum(n)} \\text{ ${t("é", "is")} } ${tone(`\\text{${t("primo", "prime")}}`, 1)}` : `${texNum(n)} = ${tone(tex, 1)}`);

      const nd = [...fs.values()].reduce((t, e) => t * (e + 1), 1);
      if (n <= 100000) {
        const row = el("div", "chips");
        row.appendChild(el("span", "chips-label", t(`Os ${nd} divisores de ${fmt(n)}`, `The ${nd} divisors of ${fmt(n)}`)));
        const list = el("ul");
        divisors(n).forEach(d => list.appendChild(el("li", d === 1 || d === n ? "" : "is-common", fmt(d))));
        row.appendChild(list);
        divs.replaceChildren(row);
      } else divs.replaceChildren();

      const add = (html, src) => {
        const li = el("li");
        const p = el("span");
        p.innerHTML = html;
        li.appendChild(p);
        if (src) { const mm = el("span", "calc-math"); math(mm, src); li.appendChild(mm); }
        steps.appendChild(li);
      };
      if (primo && n < 4) {
        // 2 e 3: não há primo menor ou igual à raiz para testar.
        add(t(`${n} é maior que 1 e os únicos divisores dele são 1 e ${n}: <strong>${n} é primo</strong>.`,
          `${n} is greater than 1 and its only divisors are 1 and ${n}: <strong>${n} is prime</strong>.`), null);
      } else if (primo) {
        const r = fmt(Math.floor(Math.sqrt(n)));
        add(t(`Basta testar os primos até √${fmt(n)}, que fica entre ${r} e ${fmt(Math.floor(Math.sqrt(n)) + 1)}: se ${fmt(n)} = a × b com os dois fatores maiores que a raiz, o produto passaria de ${fmt(n)}. Nenhum primo até ${r} divide ${fmt(n)}, então <strong>${fmt(n)} é primo</strong>: só tem os divisores 1 e ele mesmo.`,
          `It is enough to test the primes up to √${fmt(n)}, which is between ${r} and ${fmt(Math.floor(Math.sqrt(n)) + 1)}: if ${fmt(n)} = a × b with both factors larger than the square root, the product would be more than ${fmt(n)}. No prime up to ${r} divides ${fmt(n)}, so <strong>${fmt(n)} is prime</strong>: its only divisors are 1 and itself.`), null);
      } else {
        add(t(`Divida pelo menor primo que dá divisão exata e repita com o quociente, até chegar a 1. Os primos da coluna da direita, multiplicados, dão o número.`,
          `Divide by the smallest prime that divides exactly and repeat with the quotient until you reach 1. The primes in the right-hand column, multiplied together, give the number.`), `${texNum(n)} = ${tex}`);
        add(t(`<strong>Quantos divisores.</strong> Cada divisor escolhe, para cada primo, um expoente de 0 até o máximo: ${[...fs].map(([p, e]) => `${e + 1} ${e + 1 === 1 ? "opção" : "opções"} para o ${p}`).join(", ")}.`,
          `<strong>How many divisors.</strong> Each divisor picks, for each prime, an exponent from 0 up to the maximum: ${[...fs].map(([p, e]) => `${e + 1} ${e + 1 === 1 ? "choice" : "choices"} for ${p}`).join(", ")}.`),
          `${[...fs.values()].map(e => `(${e} + 1)`).join(" \\times ")} = ${nd} \\text{ ${t("divisores", "divisors")}}`);
      }
      note.innerHTML = primo ? "" : t(`Com a fatoração de dois números, o <a href="mdc.html">MDC</a> e o <a href="mmc.html">MMC</a> saem comparando os expoentes.`,
        `With two numbers factored, the <a href="gcd.html">GCD</a> and the <a href="lcm.html">LCM</a> come from comparing the exponents.`);
    }

    section.addEventListener("input", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      input.value = btn.dataset.exemplo;
      update();
    }));
    update();
  }

  Licao.renderTex();
  const crivo = document.querySelector("#crivo");
  if (crivo) initCrivo(crivo);
  const calc = document.querySelector("#calc");
  if (calc) initCalc(calc);
})();
