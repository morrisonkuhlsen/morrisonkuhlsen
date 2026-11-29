---
layout: post
image: /assets/images/triangulo-de-pascal.avif
title: "Triângulo de Pascal: padrões, combinações e identidades algébricas"
categories: [MATEMATICA, PROBABILIDADE, COMPUTACAO]
lang: pt
tags: [Álgebra, Combinatória, Probabilidade, Julia, R, Python, Lean]
ref: triangulo-de-pascal
author: dante-bertuzzi
description: "Entenda o Triângulo de Pascal: regra de construção, combinações, Binômio de Newton, padrões, probabilidade, caminhos em grade e widget interativo."
mathjax: true
---

Como uma regra tão simples — colocar $1$ nas bordas e somar dois números vizinhos para preencher a linha de baixo — pode gerar, de uma só vez, os coeficientes de $(a + b)^n$, a contagem de combinações, a distribuição Binomial e o número de caminhos em uma grade?

Neste post, construímos o **Triângulo de Pascal** do zero, ligamos suas entradas às combinações e ao Teorema Binomial, exploramos sete padrões clássicos, aplicamos a tabela em probabilidade e contagem de caminhos, e disponibilizamos um widget interativo com aritmética inteira exata. Os cálculos são conferidos em Julia, R e Python, e todas as propriedades gerais afirmadas no texto estão formalmente provadas em Lean (`provas/Provas/TrianguloPascal.lean`).

---

## 1. O que é o Triângulo de Pascal (e de onde vem o nome)

O **Triângulo de Pascal** é uma tabela triangular de números com $1$ em todas as bordas, em que cada número interno é a soma dos dois números imediatamente acima dele:

$$
\begin{array}{ccccccccc}
&&&&1&&&&\\
&&&1&&1&&&\\
&&1&&2&&1&&\\
&1&&3&&3&&1&\\
1&&4&&6&&4&&1
\end{array}
$$

A linha do topo é numerada como **linha $0$** (contém apenas o número $1$). Na linha $3$, temos $1,\ 3,\ 3,\ 1$. Para obter a linha $4$, colocamos $1$ no começo e no fim e somamos cada par de vizinhos:

$$
1 + 3 = 4, \qquad 3 + 3 = 6, \qquad 3 + 1 = 4.
$$

Resultado: $1,\ 4,\ 6,\ 4,\ 1$.

### Uma breve nota histórica

Apesar do nome consagrado no Ocidente, o triângulo foi estudado séculos antes de Blaise Pascal. Matemáticos persas como **Al-Karaji** (c. 953–1029) e **Omar Khayyam** já conheciam sua relação com as potências de um binômio; na China, **Jia Xian** (século XI) e **Yang Hui** (em 1261) apresentaram o mesmo arranjo — lá ele é conhecido como *Triângulo de Yang Hui*. Em **1654**, o francês **Blaise Pascal** redigiu o *Traité du triangle arithmétique* (publicado postumamente em **1665**), sistematizando suas propriedades, conectando-o a jogos de chance e usando o raciocínio de indução matemática.

### Onde ele aparece

| Área | Papel do Triângulo de Pascal |
|---|---|
| Álgebra | Coeficientes da expansão de $(a + b)^n$ |
| Combinatória | Contagem de escolhas sem ordem, $\binom{n}{k}$ |
| Probabilidade | Pesos combinatórios da distribuição Binomial |
| Geometria discreta | Número de caminhos mínimos em grades |
| Sequências numéricas | Potências de $2$, números triangulares e identidades de soma |

---

## 2. Relação com combinações e a identidade de Pascal

A linha $n$ do Triângulo de Pascal ($n = 0, 1, 2, \ldots$) lista, da esquerda para a direita, os **coeficientes binomiais**:

$$
\binom{n}{0},\ \binom{n}{1},\ \binom{n}{2},\ \ldots,\ \binom{n}{n}.
$$

A notação $\binom{n}{k}$ (lê-se "combinação de $n$ elementos tomados $k$ a $k$", ou "$n$ escolhe $k$") conta de quantas maneiras podemos escolher $k$ objetos dentre $n$ disponíveis **sem importar a ordem**. Para inteiros $0 \leq k \leq n$ (lembrando que $0! = 1$, por definição):

$$
\binom{n}{k} = \frac{n!}{k!\,(n - k)!}
$$

(Provado em Lean na forma equivalente sem divisão: $\binom{n}{k} \cdot k! \cdot (n - k)! = n!$.) Você também pode experimentar a fórmula na [calculadora interativa de coeficiente binomial](/formulas/coeficiente-binomial.html).

**Exemplo:** calcule $\binom{4}{2}$.

- **Dados:** $n = 4$ objetos no total, $k = 2$ escolhidos.
- **Substituição:** $\binom{4}{2} = \dfrac{4!}{2!\,(4 - 2)!} = \dfrac{4!}{2!\,2!}$.
- **Contas:** $4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24$ e $2! = 2 \cdot 1 = 2$, logo:

$$
\binom{4}{2} = \frac{24}{2 \cdot 2} = \frac{24}{4} = 6.
$$

- **Interpretação:** entre $4$ elementos, existem exatamente $6$ pares distintos — que é o número central da linha $4$ ($1,\ 4,\ \mathbf{6},\ 4,\ 1$).

### Por que somar dois números acima funciona? (Identidade de Pascal)

A regra de construção do triângulo se escreve formalmente como a **identidade de Pascal** (ou **relação de Stifel**), válida para quaisquer inteiros $n \geq 0$ e $k \geq 0$ (provada em Lean):

$$
\binom{n + 1}{k + 1} = \binom{n}{k} + \binom{n}{k + 1}.
$$

**Intuição combinatória:** imagine escolher $k + 1$ pessoas de um grupo de $n + 1$, e fixe uma pessoa específica (digamos, Ana). Toda escolha válida cai em um de dois casos disjuntos:

1. **Ana entra no grupo:** restam $k$ vagas para escolher entre as outras $n$ pessoas $\implies \binom{n}{k}$ escolhas.
2. **Ana fica de fora:** todas as $k + 1$ vagas precisam ser escolhidas entre as outras $n$ pessoas $\implies \binom{n}{k + 1}$ escolhas.

Somando os dois casos, obtemos todas as $\binom{n + 1}{k + 1}$ escolhas possíveis — exatamente a regra de somar os dois vizinhos da linha anterior.

---

## 3. Relação com o Teorema Binomial (Binômio de Newton)

Para todo inteiro $n \geq 0$ e quaisquer números reais $a$ e $b$, a expansão de $(a + b)^n$ é dada pelo **Teorema Binomial** (ou **Binômio de Newton**, provado em Lean, com a convenção $0^0 = 1$ no somatório):

$$
(a + b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n - k} b^k.
$$

Cada linha do triângulo fornece os coeficientes da potência correspondente (o caso $n = 2$ tem prova geométrica detalhada no post [Binômio ao quadrado](/binomio-quadrado/)):

| Linha $n$ | Potência | Expansão | Coeficientes |
|---:|---|---|---|
| $0$ | $(a + b)^0$ | $1$ | $1$ |
| $1$ | $(a + b)^1$ | $a + b$ | $1,\ 1$ |
| $2$ | $(a + b)^2$ | $a^2 + 2ab + b^2$ | $1,\ 2,\ 1$ |
| $3$ | $(a + b)^3$ | $a^3 + 3a^2b + 3ab^2 + b^3$ | $1,\ 3,\ 3,\ 1$ |
| $4$ | $(a + b)^4$ | $a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$ | $1,\ 4,\ 6,\ 4,\ 1$ |

Para $n = 5$, a linha é $1,\ 5,\ 10,\ 10,\ 5,\ 1$, portanto (provado em Lean):

$$
(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5.
$$

Note o padrão dos expoentes em cada parcela: o expoente de $a$ desce de $n$ até $0$, o de $b$ sobe de $0$ até $n$, e a soma dos dois expoentes é sempre $n$ (por exemplo, em $10a^3b^2$, temos $3 + 2 = 5$).

---

## 4. Widget interativo: Triângulo de Pascal

Use os controles abaixo para escolher quantas linhas exibir, qual linha $n$ destacar e os inteiros $a$ e $b$ em $(a + b)^n$. O cálculo usa aritmética inteira exata (`BigInt`), sem arredondamento:

<div id="pascal-widget">
  <div class="pascal-title">Triângulo de Pascal</div>
  <div class="pascal-subtitle">Coeficientes binomiais, combinações e identidades algébricas em tempo real.</div>

  <div class="pascal-controls">
    <div class="pascal-control">
      <label for="pascal-total-rows">
        <span>Linhas exibidas</span>
        <strong id="pascal-total-rows-value">9</strong>
      </label>
      <input type="range" id="pascal-total-rows" aria-label="Quantidade de linhas exibidas" min="3" max="13" step="1" value="9">
      <div class="pascal-latex-small" id="pascal-total-rows-latex"></div>
    </div>

    <div class="pascal-control">
      <label for="pascal-row">
        <span>Linha destacada: \(n\)</span>
        <strong id="pascal-row-value">4</strong>
      </label>
      <input type="range" id="pascal-row" aria-label="Linha destacada n" min="0" max="8" step="1" value="4">
      <div class="pascal-latex-small" id="pascal-row-latex"></div>
    </div>

    <div class="pascal-control">
      <label for="pascal-a">
        <span>Valor de \(a\)</span>
        <strong id="pascal-a-value">2</strong>
      </label>
      <input type="range" id="pascal-a" aria-label="Valor de a" min="-5" max="5" step="1" value="2">
      <div class="pascal-latex-small" id="pascal-a-latex"></div>
    </div>

    <div class="pascal-control">
      <label for="pascal-b">
        <span>Valor de \(b\)</span>
        <strong id="pascal-b-value">3</strong>
      </label>
      <input type="range" id="pascal-b" aria-label="Valor de b" min="-5" max="5" step="1" value="3">
      <div class="pascal-latex-small" id="pascal-b-latex"></div>
    </div>
  </div>

  <div id="pascal-triangle-box">
    <div id="pascal-triangle"></div>
  </div>

  <div class="pascal-output" aria-live="polite">
    <div class="pascal-output-title">Identidade algébrica da linha escolhida</div>
    <div id="pascal-identity"></div>
  </div>

  <div class="pascal-output" aria-live="polite">
    <div class="pascal-output-title">Forma geral com coeficientes binomiais</div>
    <div id="pascal-summation"></div>
  </div>

  <div class="pascal-output" aria-live="polite">
    <div class="pascal-output-title">Cálculo numérico exato com os valores escolhidos</div>
    <div id="pascal-numeric"></div>
  </div>
</div>

<style>
#pascal-widget {
  background: var(--paper-alt);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 1.5rem 1.25rem;
  max-width: 900px;
  margin: 1.5rem auto;
  color: var(--ink);
}
#pascal-widget * {
  box-sizing: border-box;
}
#pascal-widget .pascal-title {
  text-align: center;
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 0.35rem;
}
#pascal-widget .pascal-subtitle {
  text-align: center;
  color: var(--ink-soft);
  margin-bottom: 1.25rem;
  font-size: 0.92rem;
}
#pascal-widget .pascal-controls {
  display: grid;
  grid-template-columns: repeat(2, minmax(200px, 1fr));
  gap: 0.9rem;
  margin-bottom: 1.25rem;
}
#pascal-widget .pascal-control {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 0.8rem 1rem;
}
#pascal-widget .pascal-control label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  color: var(--ink);
  font-size: 0.94rem;
  font-weight: 600;
  margin-bottom: 0.45rem;
}
#pascal-widget .pascal-control strong {
  color: var(--ink);
  font-size: 1rem;
}
#pascal-widget input[type="range"] {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
}
#pascal-widget .pascal-latex-small {
  margin-top: 0.45rem;
  color: var(--ink-soft);
  font-size: 0.9rem;
  min-height: 1.4em;
}
#pascal-triangle-box {
  overflow-x: auto;
  padding: 1rem 0.5rem 1.2rem;
  background: var(--paper);
  border-radius: 10px;
  border: 1px solid var(--line);
}
#pascal-triangle {
  width: max-content;
  min-width: 100%;
}
#pascal-widget .pascal-row {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin: 6px 0;
}
#pascal-widget .pascal-cell {
  min-width: 38px;
  height: 34px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--paper-alt);
  border: 1px solid var(--line);
  color: var(--ink);
  font-weight: 700;
  font-size: 0.88rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}
#pascal-widget .pascal-cell.is-edge {
  border-color: var(--ink-faint);
}
#pascal-widget .pascal-row.is-selected .pascal-cell {
  background: var(--accent);
  color: var(--paper);
  border-color: var(--accent);
  transform: translateY(-1px);
}
#pascal-widget .pascal-row.is-selected .pascal-cell.is-edge {
  background: #b91c1c;
  border-color: #b91c1c;
  color: #ffffff;
}
#pascal-widget .pascal-output {
  margin-top: 1rem;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 0.85rem 1rem;
  color: var(--ink);
  line-height: 1.75;
  overflow-x: auto;
}
#pascal-widget .pascal-output-title {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--ink);
  margin-bottom: 0.35rem;
}
@media (max-width: 720px) {
  #pascal-widget .pascal-controls {
    grid-template-columns: 1fr;
  }
  #pascal-widget .pascal-cell {
    min-width: 34px;
    height: 30px;
    font-size: 0.82rem;
  }
}
</style>

<script>
(function() {
  var totalRowsSlider = document.getElementById('pascal-total-rows');
  var rowSlider = document.getElementById('pascal-row');
  var aSlider = document.getElementById('pascal-a');
  var bSlider = document.getElementById('pascal-b');

  var totalRowsValue = document.getElementById('pascal-total-rows-value');
  var rowValue = document.getElementById('pascal-row-value');
  var aValue = document.getElementById('pascal-a-value');
  var bValue = document.getElementById('pascal-b-value');

  var totalRowsLatex = document.getElementById('pascal-total-rows-latex');
  var rowLatex = document.getElementById('pascal-row-latex');
  var aLatex = document.getElementById('pascal-a-latex');
  var bLatex = document.getElementById('pascal-b-latex');

  var triangleBox = document.getElementById('pascal-triangle');
  var identityBox = document.getElementById('pascal-identity');
  var summationBox = document.getElementById('pascal-summation');
  var numericBox = document.getElementById('pascal-numeric');

  function binom(n, k) {
    if (k < 0 || k > n) return 0n;
    if (k === 0 || k === n) return 1n;
    var r = Math.min(k, n - k);
    var val = 1n;
    for (var i = 1; i <= r; i++) {
      val = (val * BigInt(n - r + i)) / BigInt(i);
    }
    return val;
  }

  function powBig(base, exp) {
    if (exp === 0) return 1n;
    var res = 1n, b = BigInt(base);
    for (var i = 0; i < exp; i++) res *= b;
    return res;
  }

  function fmtBig(v) {
    var s = v < 0n ? (-v).toString() : v.toString();
    var grouped = s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return v < 0n ? '-' + grouped : grouped;
  }

  function powTex(base, power) {
    if (power === 0) return '';
    if (power === 1) return base;
    return base + '^{' + power + '}';
  }

  function termTex(coef, aPow, bPow) {
    var aPart = powTex('a', aPow);
    var bPart = powTex('b', bPow);
    var variablePart = aPart + bPart;
    if (!variablePart) return coef.toString();
    if (coef === 1n) return variablePart;
    return coef.toString() + variablePart;
  }

  function expansionTex(n) {
    var terms = [];
    for (var k = 0; k <= n; k++) {
      terms.push(termTex(binom(n, k), n - k, k));
    }
    return '(a+b)^{' + n + '}=' + terms.join('+');
  }

  function signedTex(x) {
    return x < 0 ? '\\left(' + x + '\\right)' : String(x);
  }

  function numericExpansionTex(n, a, b) {
    var lhs = '\\left(' + signedTex(a) + (b < 0 ? String(b) : '+' + b) + '\\right)^{' + n + '}';
    if (n === 0) {
      var note = (a + b === 0) ? '\\quad\\text{(convenção }0^0=1\\text{)}' : '';
      return lhs + ' = 1' + note;
    }
    var symbolicTerms = [];
    var numericParts = [];
    var total = 0n;

    for (var k = 0; k <= n; k++) {
      var coef = binom(n, k);
      var aPow = n - k, bPow = k;
      var termVal = coef * powBig(a, aPow) * powBig(b, bPow);
      total += termVal;

      var parts = [];
      if (coef !== 1n) parts.push(coef.toString());
      if (aPow > 0) parts.push(signedTex(a) + (aPow > 1 ? '^{' + aPow + '}' : ''));
      if (bPow > 0) parts.push(signedTex(b) + (bPow > 1 ? '^{' + bPow + '}' : ''));
      symbolicTerms.push(parts.join('\\cdot '));

      if (k === 0) {
        numericParts.push(fmtBig(termVal));
      } else if (termVal < 0n) {
        numericParts.push(' - ' + fmtBig(-termVal));
      } else {
        numericParts.push(' + ' + fmtBig(termVal));
      }
    }

    var direct = powBig(a + b, n);
    return lhs + ' = ' + symbolicTerms.join(' + ') + ' = ' + numericParts.join('') + ' = ' + fmtBig(direct);
  }

  function typeset(el, tex, display) {
    el.innerHTML = display ? '\\[' + tex + '\\]' : '\\(' + tex + '\\)';
    if (window.MathJax && window.MathJax.typesetPromise) {
      if (window.MathJax.typesetClear) window.MathJax.typesetClear([el]);
      window.MathJax.typesetPromise([el]).catch(function() {});
    }
  }

  function drawTriangle(totalRows, selectedRow) {
    triangleBox.innerHTML = '';
    for (var n = 0; n < totalRows; n++) {
      var row = document.createElement('div');
      row.className = 'pascal-row' + (n === selectedRow ? ' is-selected' : '');
      for (var k = 0; k <= n; k++) {
        var cell = document.createElement('span');
        cell.className = 'pascal-cell' + (k === 0 || k === n ? ' is-edge' : '');
        cell.textContent = binom(n, k).toString();
        row.appendChild(cell);
      }
      triangleBox.appendChild(row);
    }
  }

  function update() {
    var totalRows = parseInt(totalRowsSlider.value, 10);
    var selectedRow = parseInt(rowSlider.value, 10);
    var a = parseInt(aSlider.value, 10);
    var b = parseInt(bSlider.value, 10);

    rowSlider.max = totalRows - 1;
    if (selectedRow > totalRows - 1) {
      selectedRow = totalRows - 1;
      rowSlider.value = selectedRow;
    }

    totalRowsValue.textContent = totalRows;
    rowValue.textContent = selectedRow;
    aValue.textContent = a;
    bValue.textContent = b;

    typeset(totalRowsLatex, '\\text{linhas} = ' + totalRows, false);
    typeset(rowLatex, 'n = ' + selectedRow, false);
    typeset(aLatex, 'a = ' + a, false);
    typeset(bLatex, 'b = ' + b, false);

    drawTriangle(totalRows, selectedRow);
    typeset(identityBox, expansionTex(selectedRow), true);
    typeset(
      summationBox,
      '(a+b)^{' + selectedRow + '} = \\sum_{k=0}^{' + selectedRow + '} \\binom{' + selectedRow + '}{k} a^{' + selectedRow + '-k} b^k',
      true
    );
    typeset(numericBox, numericExpansionTex(selectedRow, a, b), true);
  }

  [totalRowsSlider, rowSlider, aSlider, bSlider].forEach(function(slider) {
    slider.addEventListener('input', update);
  });
  update();
})();
</script>

---

## 5. Exemplos resolvidos à mão

### Exemplo 1 — Expandir $(a + b)^2$

A linha $2$ do triângulo é $1,\ 2,\ 1$. Aplicando os coeficientes às potências decrescentes de $a$ e crescentes de $b$:

$$
(a + b)^2 = 1a^2 + 2ab + 1b^2 = a^2 + 2ab + b^2.
$$

**Conferência pela distributiva:**

$$
(a + b)(a + b) = a(a + b) + b(a + b) = a^2 + ab + ba + b^2 = a^2 + 2ab + b^2.
$$

### Exemplo 2 — Expandir $(a + b)^3$

A linha $3$ é $1,\ 3,\ 3,\ 1$, logo:

$$
(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3.
$$

**Conferência multiplicando $(a^2 + 2ab + b^2)(a + b)$:**

$$
\begin{aligned}
(a^2 + 2ab + b^2)(a + b)
&= a^2(a + b) + 2ab(a + b) + b^2(a + b) \\
&= (a^3 + a^2b) + (2a^2b + 2ab^2) + (ab^2 + b^3) \\
&= a^3 + 3a^2b + 3ab^2 + b^3.
\end{aligned}
$$

### Exemplo 3 — Expandir $(x + y)^4$

A linha $4$ é $1,\ 4,\ 6,\ 4,\ 1$. Substituindo $a = x$ e $b = y$ (provado em Lean):

$$
(x + y)^4 = x^4 + 4x^3y + 6x^2y^2 + 4xy^3 + y^4.
$$

### Exemplo 4 — Coeficientes e sinal negativo: $(2x - 3)^3$

Quando os termos do binômio têm coeficientes ou sinais negativos, substituímos o bloco inteiro: $a = 2x$ e $b = -3$, usando a linha $3$ ($1,\ 3,\ 3,\ 1$; provado em Lean):

$$
\begin{aligned}
(2x - 3)^3 &= 1(2x)^3 + 3(2x)^2(-3) + 3(2x)(-3)^2 + 1(-3)^3 \\
&= 8x^3 + 3(4x^2)(-3) + 3(2x)(9) + (-27) \\
&= 8x^3 - 36x^2 + 54x - 27.
\end{aligned}
$$

**Teste rápido em $x = 1$:** lado esquerdo $(2 - 3)^3 = (-1)^3 = -1$; lado direito $8 - 36 + 54 - 27 = -1$. Bate!

---

## 6. Padrões importantes no Triângulo de Pascal

Todas as sete propriedades abaixo estão formalmente provadas em Lean (`provas/Provas/TrianguloPascal.lean`).

### 1. As laterais valem sempre $1$

$$
\binom{n}{0} = 1, \qquad \binom{n}{n} = 1.
$$

**Interpretação:** há apenas $1$ maneira de escolher nenhum elemento (o conjunto vazio) e apenas $1$ maneira de escolher todos os $n$ elementos.

### 2. Cada linha é simétrica

Para todo $0 \leq k \leq n$:

$$
\binom{n}{k} = \binom{n}{n - k}.
$$

Por exemplo, $\binom{5}{2} = \binom{5}{3} = 10$: escolher $2$ objetos entre $5$ equivale exatamente a escolher os $3$ que ficam de fora.

### 3. A soma da linha $n$ é $2^n$

Colocando $a = 1$ e $b = 1$ no Teorema Binomial, $(1 + 1)^n = 2^n$, logo:

$$
\sum_{k=0}^{n} \binom{n}{k} = \binom{n}{0} + \binom{n}{1} + \cdots + \binom{n}{n} = 2^n.
$$

| Linha $n$ | Números | Soma |
|---:|---|---:|
| $0$ | $1$ | $1 = 2^0$ |
| $1$ | $1 + 1$ | $2 = 2^1$ |
| $2$ | $1 + 2 + 1$ | $4 = 2^2$ |
| $3$ | $1 + 3 + 3 + 1$ | $8 = 2^3$ |
| $4$ | $1 + 4 + 6 + 4 + 1$ | $16 = 2^4$ |

**Interpretação:** um conjunto com $n$ elementos tem exatamente $2^n$ subconjuntos no total (cada elemento entra ou não entra).

### 4. A soma alternada de cada linha ($n \geq 1$) é zero

Colocando $a = 1$ e $b = -1$ no Teorema Binomial, $(1 - 1)^n = 0^n = 0$ para todo $n \geq 1$:

$$
\sum_{k=0}^{n} (-1)^k \binom{n}{k} = \binom{n}{0} - \binom{n}{1} + \binom{n}{2} - \cdots + (-1)^n \binom{n}{n} = 0 \qquad (n \geq 1).
$$

Por exemplo, na linha $4$: $1 - 4 + 6 - 4 + 1 = 0$. Em combinatória, isso significa que todo conjunto não vazio tem exatamente tantos subconjuntos de tamanho par quanto de tamanho ímpar.

### 5. A segunda diagonal forma os números naturais

$$
\binom{n}{1} = n \qquad (1,\ 2,\ 3,\ 4,\ 5,\ 6,\ \ldots).
$$

Com $6$ objetos, há $\binom{6}{1} = 6$ maneiras de escolher $1$ deles.

### 6. A terceira diagonal forma os números triangulares

$$
\binom{n}{2} = \frac{n(n - 1)}{2} \qquad (1,\ 3,\ 6,\ 10,\ 15,\ 21,\ \ldots \text{ para } n \geq 2).
$$

Por exemplo, $\binom{5}{2} = \dfrac{5 \cdot 4}{2} = 10$ (também igual ao número de pares — ou apertos de mão — entre $5$ pessoas).

### 7. A identidade do taco de hóquei

Somando entradas consecutivas ao longo de uma diagonal que começa na borda (com $r \geq 0$ fixo), o resultado aparece imediatamente abaixo na diagonal oposta — formando o desenho de um taco de hóquei:

$$
\sum_{j=0}^{m} \binom{r + j}{r} = \binom{r + m + 1}{r + 1}.
$$

Por exemplo, na diagonal dos números triangulares ($r = 2$, somando de $n = 2$ até $n = 6$):

$$
\binom{2}{2} + \binom{3}{2} + \binom{4}{2} + \binom{5}{2} + \binom{6}{2} = 1 + 3 + 6 + 10 + 15 = 35 = \binom{7}{3}.
$$

---

## 7. Aplicações: probabilidade e caminhos em grade

### Probabilidade e distribuição Binomial

Considere $3$ lançamentos **independentes** de uma **moeda justa** ($p = 1/2$ de dar cara em cada lançamento). Há $2^3 = 8$ resultados igualmente prováveis ($C$ = cara, $K$ = coroa):

$$
CCC,\ CCK,\ CKC,\ KCC,\ CKK,\ KCK,\ KKC,\ KKK.
$$

Agrupando pelo número de caras $X$, as contagens reproduzem exatamente a linha $3$ do Triângulo de Pascal ($1,\ 3,\ 3,\ 1$):

| Número de caras ($k$) | Quantidade de sequências | Probabilidade $P(X = k)$ |
|---:|---:|---:|
| $0$ | $\binom{3}{0} = 1$ | $1/8 = 0{,}125$ |
| $1$ | $\binom{3}{1} = 3$ | $3/8 = 0{,}375$ |
| $2$ | $\binom{3}{2} = 3$ | $3/8 = 0{,}375$ |
| $3$ | $\binom{3}{3} = 1$ | $1/8 = 0{,}125$ |

De forma geral, em $n$ tentativas **independentes**, cada uma com dois desfechos (sucesso ou fracasso) e probabilidade de sucesso constante $p \in [0, 1]$, o número de sucessos $X$ segue a **distribuição Binomial** (para $0 \leq k \leq n$):

$$
P(X = k) = \binom{n}{k} p^k (1 - p)^{n - k}.
$$

O fator $\binom{n}{k}$ (da linha $n$ do Triângulo de Pascal) conta quantas ordens diferentes contêm exatamente $k$ sucessos e $n - k$ fracassos. Para ver essa distribuição em ação com simulações e mais propriedades, veja [Mistérios do cara ou coroa](/cara-ou-coroa/).

### Contagem de caminhos em uma grade

Imagine sair do canto superior esquerdo $(0;\, 0)$ de uma grade $3 \times 2$ até o canto inferior direito $(3;\, 2)$, movendo-se **apenas para a direita (D) ou para baixo (B)**.

Todo caminho mínimo precisa de exatamente $3$ passos para a direita e $2$ passos para baixo — são $5$ passos no total. Escolher um caminho é escolher **quais $2$ dos $5$ passos serão para baixo** (os outros $3$ serão automaticamente para a direita):

$$
\binom{5}{2} = \frac{5!}{2!\,3!} = \frac{120}{2 \cdot 6} = 10 \text{ caminhos}.
$$

Mais ainda: em cada cruzamento da grade, só dá para chegar vindo de cima ou vindo da esquerda — portanto o número de caminhos até cada esquina é a soma dos dois vizinhos anteriores, reproduzindo o Triângulo de Pascal inclinado:

| Linha $\backslash$ Coluna | $0$ | $1$ | $2$ | $3$ |
|---:|---:|---:|---:|---:|
| **$0$** | $1$ | $1$ | $1$ | $1$ |
| **$1$** | $1$ | $2$ | $3$ | $4$ |
| **$2$** | $1$ | $3$ | $6$ | **$10$** |

---

## 8. Conferindo no computador (Julia, R e Python)

O bloco abaixo constrói o triângulo pela recorrência de Pascal (sem calcular fatoriais), confere a soma $2^n$ e a soma alternada $0$, testa a identidade do taco de hóquei e calcula $\binom{50}{5}$ usando as funções combinatórias nativas (que evitam estourar o limite numérico de $50!$).

<div class="code-tabs">
  <div class="code-tab" data-lang="julia">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Julia</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>using Printf

# 1) Construindo o Triângulo de Pascal pela recorrência (sem fatoriais)
function triangulo_pascal(n_max)
    linhas = [[1]]
    for n in 1:n_max
        ant = linhas[end]
        nova = [1; [ant[k] + ant[k + 1] for k in 1:(length(ant) - 1)]; 1]
        push!(linhas, nova)
    end
    return linhas
end

linhas = triangulo_pascal(6)
println("1) Linhas 0 a 6, soma da linha (2^n) e soma alternada:")
for (idx, linha) in enumerate(linhas)
    n = idx - 1
    soma = sum(linha)
    alt  = sum((isodd(k) ? 1 : -1) * v for (k, v) in enumerate(linha))
    @printf("   n = %d: %-24s  soma = %2d (2^%d = %2d)  alternada = %d\n",
            n, join(linha, " "), soma, n, 2^n, alt)
end

# 2) Identidade do taco de hóquei: soma de C(j, 2) para j = 2..6 = C(7, 3)
diag = [binomial(j, 2) for j in 2:6]
println("\n2) Taco de hóquei (diagonal r = 2, até n = 6):")
@printf("   %s = %d  |  C(7, 3) = %d\n", join(diag, " + "), sum(diag), binomial(7, 3))

# 3) Exemplo prático: caminhos em grade 3 x 2 e Binomial(n = 3, p = 1/2)
println("\n3) Aplicações:")
@printf("   Caminhos numa grade 3x2: C(5, 2) = %d\n", binomial(5, 2))
@printf("   Moeda justa (n = 3): P(X = 2) = %d / %d = %.4f\n", binomial(3, 2), 2^3, binomial(3, 2) / 2^3)
@printf("   Sem overflow em n = 50: C(50, 5) = %d\n", binomial(50, 5))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Linhas 0 a 6, soma da linha (2^n) e soma alternada:
   n = 0: 1                         soma =  1 (2^0 =  1)  alternada = 1
   n = 1: 1 1                       soma =  2 (2^1 =  2)  alternada = 0
   n = 2: 1 2 1                     soma =  4 (2^2 =  4)  alternada = 0
   n = 3: 1 3 3 1                   soma =  8 (2^3 =  8)  alternada = 0
   n = 4: 1 4 6 4 1                 soma = 16 (2^4 = 16)  alternada = 0
   n = 5: 1 5 10 10 5 1             soma = 32 (2^5 = 32)  alternada = 0
   n = 6: 1 6 15 20 15 6 1          soma = 64 (2^6 = 64)  alternada = 0

2) Taco de hóquei (diagonal r = 2, até n = 6):
   1 + 3 + 6 + 10 + 15 = 35  |  C(7, 3) = 35

3) Aplicações:
   Caminhos numa grade 3x2: C(5, 2) = 10
   Moeda justa (n = 3): P(X = 2) = 3 / 8 = 0.3750
   Sem overflow em n = 50: C(50, 5) = 2118760</pre>
</div>
  </div>
  <div class="code-tab" data-lang="r">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">R</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code># 1) Construindo o Triângulo de Pascal pela recorrência (sem fatoriais)
triangulo_pascal &lt;- function(n_max) {
  linhas &lt;- list(1L)
  for (n in seq_len(n_max)) {
    ant &lt;- linhas[[n]]
    meio &lt;- if (length(ant) &gt; 1L) ant[-length(ant)] + ant[-1L] else integer(0)
    linhas[[n + 1L]] &lt;- c(1L, meio, 1L)
  }
  linhas
}

linhas &lt;- triangulo_pascal(6)
cat("1) Linhas 0 a 6, soma da linha (2^n) e soma alternada:\n")
for (idx in seq_along(linhas)) {
  n &lt;- idx - 1L
  linha &lt;- linhas[[idx]]
  soma &lt;- sum(linha)
  sinais &lt;- ifelse((seq_along(linha) - 1L) %% 2L == 0L, 1L, -1L)
  alt &lt;- sum(sinais * linha)
  cat(sprintf("   n = %d: %-24s  soma = %2d (2^%d = %2d)  alternada = %d\n",
              n, paste(linha, collapse = " "), soma, n, 2L^n, alt))
}

# 2) Identidade do taco de hóquei: soma de C(j, 2) para j = 2..6 = C(7, 3)
diag &lt;- choose(2:6, 2)
cat("\n2) Taco de hóquei (diagonal r = 2, até n = 6):\n")
cat(sprintf("   %s = %d  |  C(7, 3) = %d\n",
            paste(diag, collapse = " + "), sum(diag), choose(7, 3)))

# 3) Exemplo prático: caminhos em grade 3 x 2 e Binomial(n = 3, p = 1/2)
cat("\n3) Aplicações:\n")
cat(sprintf("   Caminhos numa grade 3x2: C(5, 2) = %d\n", choose(5, 2)))
cat(sprintf("   Moeda justa (n = 3): P(X = 2) = %d / %d = %.4f\n",
            choose(3, 2), 2^3, choose(3, 2) / 2^3))
cat(sprintf("   Sem overflow em n = 50: C(50, 5) = %.0f\n", choose(50, 5)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Linhas 0 a 6, soma da linha (2^n) e soma alternada:
   n = 0: 1                         soma =  1 (2^0 =  1)  alternada = 1
   n = 1: 1 1                       soma =  2 (2^1 =  2)  alternada = 0
   n = 2: 1 2 1                     soma =  4 (2^2 =  4)  alternada = 0
   n = 3: 1 3 3 1                   soma =  8 (2^3 =  8)  alternada = 0
   n = 4: 1 4 6 4 1                 soma = 16 (2^4 = 16)  alternada = 0
   n = 5: 1 5 10 10 5 1             soma = 32 (2^5 = 32)  alternada = 0
   n = 6: 1 6 15 20 15 6 1          soma = 64 (2^6 = 64)  alternada = 0

2) Taco de hóquei (diagonal r = 2, até n = 6):
   1 + 3 + 6 + 10 + 15 = 35  |  C(7, 3) = 35

3) Aplicações:
   Caminhos numa grade 3x2: C(5, 2) = 10
   Moeda justa (n = 3): P(X = 2) = 3 / 8 = 0.3750
   Sem overflow em n = 50: C(50, 5) = 2118760</pre>
</div>
  </div>
  <div class="code-tab" data-lang="python">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Python</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>import math

# 1) Construindo o Triângulo de Pascal pela recorrência (sem fatoriais)
def triangulo_pascal(n_max):
    linhas = [[1]]
    for _ in range(n_max):
        ant = linhas[-1]
        nova = [1] + [ant[k] + ant[k + 1] for k in range(len(ant) - 1)] + [1]
        linhas.append(nova)
    return linhas

linhas = triangulo_pascal(6)
print("1) Linhas 0 a 6, soma da linha (2^n) e soma alternada:")
for n, linha in enumerate(linhas):
    soma = sum(linha)
    alt  = sum((1 if k % 2 == 0 else -1) * v for k, v in enumerate(linha))
    texto = " ".join(map(str, linha))
    print(f"   n = {n}: {texto:&lt;24}  soma = {soma:2d} (2^{n} = {2**n:2d})  alternada = {alt}")

# 2) Identidade do taco de hóquei: soma de C(j, 2) para j = 2..6 = C(7, 3)
diag = [math.comb(j, 2) for j in range(2, 7)]
print("\n2) Taco de hóquei (diagonal r = 2, até n = 6):")
print(f"   {' + '.join(map(str, diag))} = {sum(diag)}  |  C(7, 3) = {math.comb(7, 3)}")

# 3) Exemplo prático: caminhos em grade 3 x 2 e Binomial(n = 3, p = 1/2)
print("\n3) Aplicações:")
print(f"   Caminhos numa grade 3x2: C(5, 2) = {math.comb(5, 2)}")
print(f"   Moeda justa (n = 3): P(X = 2) = {math.comb(3, 2)} / {2**3} = {math.comb(3, 2) / 2**3:.4f}")
print(f"   Sem overflow em n = 50: C(50, 5) = {math.comb(50, 5)}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Linhas 0 a 6, soma da linha (2^n) e soma alternada:
   n = 0: 1                         soma =  1 (2^0 =  1)  alternada = 1
   n = 1: 1 1                       soma =  2 (2^1 =  2)  alternada = 0
   n = 2: 1 2 1                     soma =  4 (2^2 =  4)  alternada = 0
   n = 3: 1 3 3 1                   soma =  8 (2^3 =  8)  alternada = 0
   n = 4: 1 4 6 4 1                 soma = 16 (2^4 = 16)  alternada = 0
   n = 5: 1 5 10 10 5 1             soma = 32 (2^5 = 32)  alternada = 0
   n = 6: 1 6 15 20 15 6 1          soma = 64 (2^6 = 64)  alternada = 0

2) Taco de hóquei (diagonal r = 2, até n = 6):
   1 + 3 + 6 + 10 + 15 = 35  |  C(7, 3) = 35

3) Aplicações:
   Caminhos numa grade 3x2: C(5, 2) = 10
   Moeda justa (n = 3): P(X = 2) = 3 / 8 = 0.3750
   Sem overflow em n = 50: C(50, 5) = 2118760</pre>
</div>
  </div>
</div>

---

## 9. O que dá errado na prática (armadilhas comuns)

1. **Contar linhas começando de $1$ em vez de $0$:** o topo ($1$) é a **linha $0$**; a linha $4$ é $1,\ 4,\ 6,\ 4,\ 1$ (a quinta linha contando do topo). Dica rápida: o segundo número da linha $n$ é sempre o próprio $n$!
2. **Esquecer os coeficientes e sinais internos em $(cx + d)^n$:** em $(2x - 3)^3$, os números da linha $3$ ($1,\ 3,\ 3,\ 1$) não são os coeficientes finais — é preciso elevar $(2x)$ e $(-3)$ às potências certas, o que produz $8,\ -36,\ 54,\ -27$.
3. **Usar a Binomial quando as tentativas não são independentes:** em sorteios **sem reposição** (como cartas de um baralho ou bolinhas de loteria), a probabilidade muda a cada retirada — o modelo correto é a [distribuição hipergeométrica](/pt/glossario#distribuicao-hipergeometrica), não a Binomial.
4. **Calcular $n!$ antes de dividir no computador:** em inteiros de 64 bits, $21!$ já estoura; em ponto flutuante padrão, $171!$ vira `Inf`. Use sempre `binomial(n, k)` (Julia), `choose(n, k)` (R), `math.comb(n, k)` (Python) ou a recorrência de Pascal.

---

## 10. Resumo

- O **Triângulo de Pascal** começa na linha $0$ com $1$ e constrói cada linha somando dois vizinhos da linha anterior: $\binom{n + 1}{k + 1} = \binom{n}{k} + \binom{n}{k + 1}$.
- A entrada $k$ da linha $n$ é o coeficiente binomial $\binom{n}{k} = \frac{n!}{k!\,(n - k)!}$ ($0 \leq k \leq n$).
- Pelo **Teorema Binomial**, a linha $n$ dá os coeficientes de $(a + b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n - k} b^k$.
- Propriedades-chave: bordas $1$, simetria $\binom{n}{k} = \binom{n}{n - k}$, soma da linha $2^n$, soma alternada $0$ ($n \geq 1$), naturais na 2ª diagonal, números triangulares na 3ª e identidade do taco de hóquei.
- Na prática, o triângulo organiza os pesos da distribuição Binomial (sob independência e $p$ constante) e a contagem de caminhos mínimos em grades.

---

## 11. Referências

- Pascal, B. (1665). *Traité du triangle arithmétique* (redigido em 1654; publicado postumamente em Paris).
- Graham, R. L., Knuth, D. E., & Patashnik, O. (1994). *Concrete Mathematics: A Foundation for Computer Science*. 2nd ed. Addison-Wesley. (Cap. 5: *Binomial Coefficients*.)
- Brualdi, R. A. (2010). *Introductory Combinatorics*. 5th ed. Pearson. (Cap. 5: *Binomial Coefficients*.)
- Ross, S. (2019). *A First Course in Probability*. 10th ed. Pearson.
