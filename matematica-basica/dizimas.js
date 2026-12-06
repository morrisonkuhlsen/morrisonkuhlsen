/* Dízimas periódicas: a divisão que mostra por que os restos se repetem
 * (e os algarismos com eles), a calculadora da fração geratriz a partir da
 * notação com parênteses — 0,1(6) — e o card de 0,999… = 1. Os utilitários
 * vêm de licao.js, e as frases saem na língua da página (Licao.t): a vírgula
 * decimal vira ponto na página em inglês.
 */
(() => {
  const { t, EN, tone, math, el, saveParams } = Licao;
  const VIRG = EN ? "." : "{,}";   // separador decimal no TeX
  const SEP = EN ? "." : ",";      // separador decimal no texto e na entrada
  // Inteiros grandes com separador de milhar: 2.145 em PT, 2,145 em EN.
  const grupo = (v, mil) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, mil);
  const texInt = v => grupo(v, EN ? "{,}" : "{.}");
  const txtInt = v => grupo(v, EN ? "," : ".");
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

  /* ---------------------------------------------------------------- os restos */

  // A divisão n/d depois da vírgula: algarismos, restos e onde o ciclo começa.
  function expand(n, d) {
    const inteiro = Math.floor(n / d);
    let r = n % d;
    const digits = [], rests = [], seen = new Map();
    while (r !== 0 && !seen.has(r) && digits.length < 60) {
      seen.set(r, digits.length);
      rests.push(r);
      r *= 10;
      digits.push(Math.floor(r / d));
      r %= d;
    }
    return { inteiro, digits, rests, start: r === 0 ? -1 : seen.get(r), fim: r };
  }

  function initRestos(section) {
    const inN = section.querySelector("input[name=dn]");
    const inD = section.querySelector("input[name=dd]");
    const outN = section.querySelector(".out-dn");
    const outD = section.querySelector(".out-dd");
    const eq = section.querySelector(".diz-eq");
    const list = section.querySelector(".restos");
    const text = section.querySelector(".intro-text");
    const q = new URLSearchParams(location.search);
    if (q.has("dn")) inN.value = q.get("dn");
    if (q.has("dd")) inD.value = q.get("dd");

    function draw() {
      const n = Number(inN.value), d = Number(inD.value);
      outN.textContent = n;
      outD.textContent = d;
      const g = gcd(n, d);
      const { inteiro, digits, rests, start } = expand(n, d);
      const ante = start < 0 ? digits.join("") : digits.slice(0, start).join("");
      const per = start < 0 ? "" : digits.slice(start).join("");
      const dec = `${inteiro}${digits.length ? VIRG : ""}${ante}${per ? `\\overline{${tone(per, 1)}}` : ""}`;
      math(eq, `\\displaystyle \\frac{${n}}{${d}} = ${dec}${per ? ` = ${inteiro}${VIRG}${ante}${(per.repeat(Math.ceil(8 / per.length))).slice(0, Math.max(8, per.length))}\\ldots` : ""}`);

      // Uma linha por passo: resto, ×10, algarismo.
      list.replaceChildren(...rests.map((r, i) => {
        const li = el("li", start >= 0 && i >= start ? "is-ciclo" : null);
        if (start >= 0 && i === start) li.classList.add("is-volta");
        li.append(el("span", "resto", String(r)), el("span", "resto-op", `${r * 10} ÷ ${d} = ${digits[i]}`), el("span", "resto-dig", String(digits[i])));
        return li;
      }));
      const p = per.length, dr = d / g;
      const so25 = (() => { let x = dr; while (x % 2 === 0) x /= 2; while (x % 5 === 0) x /= 5; return x === 1; })();
      text.innerHTML = start < 0
        ? t(`<p>O resto chegou a <strong>0</strong>: a divisão acaba, e ${n}/${d} é um <strong>decimal exato</strong>. ${g > 1 ? `Simplificada, a fração é ${n / g}/${dr}, e o ` : "O "}${dr === 1 ? "denominador é 1" : `denominador ${dr} só tem os fatores primos 2 e 5`} — os mesmos de 10, 100, 1000. É sempre assim que um decimal termina.</p>`,
            `<p>The remainder reached <strong>0</strong>: the division ends, and ${n}/${d} is a <strong>terminating decimal</strong>. ${g > 1 ? `In lowest terms the fraction is ${n / g}/${dr}, and the ` : "The "}${dr === 1 ? "denominator is 1" : `denominator ${dr} has only the prime factors 2 and 5`} — the same as 10, 100, 1000. That is always how a decimal ends.</p>`)
        : t(`<p>Enquanto a divisão por ${d} não acaba, cada resto é um número de 1 a ${d - 1}: só há ${d - 1} possibilidades. Quando um resto <strong>se repete</strong> (o ${rests[start]}, destacado), a conta volta a fazer exatamente o que já fez, e os algarismos se repetem para sempre. O período, <strong>${per}</strong>, tem ${p} ${p === 1 ? "algarismo" : "algarismos"} — nunca mais que ${d - 1}.</p>`
            + `<p>${so25 ? "" : `${dr} tem um fator primo diferente de 2 e 5, por isso a divisão nunca acaba. `}${ante ? `Antes do período vem o anteperíodo, <strong>${ante}</strong>: ele aparece porque ${dr} também tem o fator 2 ou 5.` : `Não há anteperíodo: o período começa logo depois da vírgula, porque ${dr} não tem os fatores 2 nem 5. A dízima é <strong>simples</strong>.`}</p>`,
            `<p>As long as the division by ${d} has not ended, each remainder is a number from 1 to ${d - 1}: there are only ${d - 1} possibilities. When a remainder <strong>repeats</strong> (the ${rests[start]}, highlighted), the division goes back to doing exactly what it already did, and the digits repeat forever. The repeating block, <strong>${per}</strong>, has ${p} ${p === 1 ? "digit" : "digits"} — never more than ${d - 1}.</p>`
            + `<p>${so25 ? "" : `${dr} has a prime factor other than 2 and 5, which is why the division never ends. `}${ante ? `Before the repeating block comes a non-repeating part, <strong>${ante}</strong>: it appears because ${dr} also has the factor 2 or 5.` : `There is no non-repeating part: the repeating block starts right after the decimal point, because ${dr} has neither 2 nor 5 as a factor. The decimal is <strong>purely repeating</strong>.`}</p>`);
      saveParams({ dn: n, dd: d });
    }

    section.addEventListener("input", draw);
    draw();
  }

  /* ---------------------------------------------------------------- geratriz */

  // "2,1(45)" → { neg, I: "2", A: "1", P: "45" }; aceita também 0,333... e 0,1666...
  // Na página em inglês o separador decimal é o ponto: 2.1(45), 0.1666...
  function parse(s) {
    s = s.replace(/\s/g, "").replace("−", "-").replace(/…/g, "...");
    const d = SEP === "." ? "\\." : ",";
    let m = new RegExp(`^(-?)(\\d{1,9})${d}(\\d{0,8})\\((\\d{1,8})\\)$`).exec(s);
    if (m) return { neg: m[1] === "-", I: m[2], A: m[3], P: m[4] };
    // Reticências: o período é o menor bloco que se repete no fim (pelo menos 2 vezes).
    m = new RegExp(`^(-?)(\\d{1,9})${d}(\\d{2,16})\\.\\.\\.$`).exec(s);
    if (!m) return null;
    const ds = m[3];
    for (let p = 1; p <= ds.length / 2; p++) {
      for (let a = 0; a + 2 * p <= ds.length; a++) {
        const P = ds.slice(a, a + p), rest = ds.slice(a);
        if ((P.repeat(Math.ceil(rest.length / p) + 1)).startsWith(rest)) return { neg: m[1] === "-", I: m[2], A: ds.slice(0, a), P, adivinhado: true };
      }
    }
    return null;
  }

  function initCalc(section) {
    const input = section.querySelector("input[name=diz]");
    const result = section.querySelector(".calc-result");
    const steps = section.querySelector(".calc-steps");
    const note = section.querySelector(".calc-note");
    const q = new URLSearchParams(location.search);
    if (q.has("diz")) input.value = q.get("diz");

    function update() {
      saveParams({ diz: input.value.trim() });
      steps.replaceChildren();
      const x = parse(input.value);
      input.setAttribute("aria-invalid", String(!x));
      section.classList.toggle("has-error", !x);
      if (!x) {
        result.textContent = "";
        note.textContent = t("Escreva o período entre parênteses, como 0,(3), 0,1(6) ou 2,1(45), ou com reticências depois de pelo menos duas repetições, como 0,1666... (até 9 algarismos antes da vírgula e 8 no período).",
          "Write the repeating block in parentheses, like 0.(3), 0.1(6) or 2.1(45), or with an ellipsis after at least two repetitions, like 0.1666... (up to 9 digits before the decimal point and 8 in the repeating block).");
        return;
      }
      const { I, A, P } = x;
      const a = A.length, p = P.length;
      // x · 10^(a+p) − x · 10^a = inteiro: os períodos se cancelam.
      const big = BigInt(I + A + P), small = BigInt(I + A);
      let num = big - small, den = BigInt("9".repeat(p) + "0".repeat(a));
      const B = (u, v) => { while (v) [u, v] = [v, u % v]; return u; };
      const g = B(num, den);
      const sn = num / g, sd = den / g;
      const s = x.neg ? "-" : "";
      const per = `\\overline{${P}}`;
      const xTex = `${I}${VIRG}${A}${per}`;
      const add = (html, src) => {
        const li = el("li");
        const sp = el("span");
        sp.innerHTML = html;
        li.appendChild(sp);
        if (src) { const mm = el("span", "calc-math"); math(mm, src); li.appendChild(mm); }
        steps.appendChild(li);
      };
      const rep = `${P.repeat(Math.max(2, Math.ceil(6 / p)))}\\ldots`;
      // Os números do TeX levam separador de milhar; os da parte decimal, não.
      const pa = 10n ** BigInt(a), pap = 10n ** BigInt(a + p);
      if (x.adivinhado) add(t(`Pelas reticências, o período é <strong>${P}</strong>${A ? ` e o anteperíodo, ${A}` : ""}. Se a intenção era outra, escreva com parênteses.`,
        `From the ellipsis, the repeating block is <strong>${P}</strong>${A ? ` and the non-repeating part is ${A}` : ""}. If you meant something else, write it with parentheses.`), null);
      if (x.neg) add(t(`O sinal de menos fica de fora: faça a conta com o número positivo e ponha o sinal de volta no fim.`,
        `Leave the minus sign aside: work with the positive number and put the sign back at the end.`), null);
      add(t(`Chame a dízima de x.`, `Call the repeating decimal x.`), `x = ${texInt(I)}${VIRG}${A}${rep}`);
      if (a) add(t(`Multiplique por ${a === 1 ? "10" : `10${Licao.sup(a)} = ${txtInt(pa)}`} para levar o anteperíodo, ${A}, para antes da vírgula. Assim, depois da vírgula só sobra o período.`,
        `Multiply by ${a === 1 ? "10" : `10${Licao.sup(a)} = ${txtInt(pa)}`} to move the non-repeating part, ${A}, in front of the decimal point. Then only the repeating block is left after the point.`), `${texInt(pa)}x = ${texInt(BigInt(I + A))}${VIRG}${rep}`);
      add(t(`Multiplique por ${txtInt(pap)}, para passar também um período inteiro (${p} ${p === 1 ? "casa" : "casas"} a mais). Depois da vírgula fica a mesma cauda infinita.`,
        `Multiply by ${txtInt(pap)}, to also move one whole repeating block (${p} more ${p === 1 ? "place" : "places"}). After the point, the same infinite tail is left.`), `${texInt(pap)}x = ${texInt(big)}${VIRG}${rep}`);
      add(t(`<strong>Subtraia</strong> as duas: as caudas infinitas são iguais e se cancelam. Sobra uma conta com inteiros.`,
        `<strong>Subtract</strong> one from the other: the infinite tails are equal and cancel out. What is left is whole-number arithmetic.`),
        `${texInt(pap)}x - ${a ? texInt(pa) : ""}x = ${texInt(big)} - ${texInt(small)} \\quad\\Rightarrow\\quad ${texInt(den)}x = ${texInt(num)}`);
      add(t(`Divida e simplifique${g > 1n ? ` pelo MDC, ${txtInt(g)}` : " (a fração já está na forma mais simples)"}.`,
        `Divide and simplify${g > 1n ? ` by the GCD, ${txtInt(g)}` : " (the fraction is already in lowest terms)"}.`),
        `x = \\frac{${texInt(num)}}{${texInt(den)}}${g > 1n ? ` = ${tone(`\\frac{${texInt(sn)}}{${texInt(sd)}}`, 1)}` : ""}`);
      math(result, `${s}${xTex} = ${tone(sd === 1n ? `${s}${texInt(sn)}` : `${s}\\frac{${texInt(sn)}}{${texInt(sd)}}`, 1)}`);
      // A calculadora de Frações aceita até 7 algarismos em cima e embaixo.
      const cabe = sn < 10000000n && sd < 10000000n;
      const conv = `${t("fracoes.html", "fractions.html")}?conv=${s}${sn}/${sd}#converter`;
      note.innerHTML = sd === 1n
        ? t(`Deu um inteiro: é o caso do período 9, como 0,999… = 1. Veja abaixo por quê.`, `It came out a whole number: that happens with the repeating block 9, as in 0.999… = 1. See why below.`)
        : t(`Atalho: o numerador é “tudo até o fim do período, menos o que vem antes do período” (${txtInt(big)} − ${txtInt(small)}); o denominador tem um 9 para cada algarismo do período e um 0 para cada algarismo do anteperíodo (${txtInt(den)}).${cabe ? ` <a href="${conv}">Confira dividindo ${s}${txtInt(sn)}/${txtInt(sd)} →</a>` : ""}`,
            `Shortcut: the numerator is “everything up to the end of the repeating block, minus what comes before the block” (${txtInt(big)} − ${txtInt(small)}); the denominator has a 9 for each digit of the repeating block and a 0 for each digit of the non-repeating part (${txtInt(den)}).${cabe ? ` <a href="${conv}">Check by dividing ${s}${txtInt(sn)}/${txtInt(sd)} →</a>` : ""}`);
    }

    section.addEventListener("input", update);
    section.querySelectorAll("[data-exemplo]").forEach(btn => btn.addEventListener("click", () => {
      input.value = btn.dataset.exemplo;
      update();
    }));
    update();
  }

  Licao.renderTex();
  const restos = document.querySelector("#restos");
  if (restos) initRestos(restos);
  const calc = document.querySelector("#calc");
  if (calc) initCalc(calc);
})();
