---
layout: post
image: /assets/images/algebra1.avif
title: "Binômio ao Quadrado: a prova geométrica de (a+b)² = a² + 2ab + b²"
categories: [ALGEBRA, MATEMATICA]
lang: pt
tags: [Álgebra, Matemática, Julia, R, Python, Lean]
ref: binomio-quadrado
author: dante-bertuzzi
description: "Entenda por que (a + b)² = a² + 2ab + b² com prova geométrica interativa, prova algébrica, relações de Girard, fatoração e 12 exemplos resolvidos."
mathjax: true
---

Muita gente decora $(a + b)^2 = a^2 + 2ab + b^2$ na escola — e, numa hora de pressa, escreve $(a + b)^2 = a^2 + b^2$, esquecendo o termo $2ab$. Quando você enxerga essa identidade como a área de um quadrado dividido em quatro peças, esse erro praticamente desaparece: fica impossível esquecer os dois retângulos que completam a figura.

Neste post, mostramos a prova geométrica (que já aparece em Euclides, *Elementos*, Livro II, Proposição 4) com gadgets interativos, a prova algébrica que vale para quaisquer números reais, o exercício clássico de calcular $a^3 + b^3$ a partir de $a + b$ e $a^2 + b^2$, a ligação entre produtos notáveis, fatoração e relações de Girard (Viète), 12 exemplos resolvidos passo a passo, verificação em Julia, R e Python, e provas formais em Lean (`provas/Provas/ProdutosNotaveis.lean`).

---

## 1. A ideia geométrica (para $a > 0$ e $b > 0$)

Imagine dois comprimentos positivos $a > 0$ e $b > 0$, colocados lado a lado para formar um segmento de comprimento $a + b$. Construindo um quadrado de lado $a + b$, sua área total é $(a + b)^2$.

Divida esse quadrado em quatro regiões usando um corte vertical e um horizontal na fronteira entre $a$ e $b$:

- um quadrado de lado $a$, com área $a^2$;
- um quadrado de lado $b$, com área $b^2$;
- **dois** retângulos de lados $a$ e $b$, cada um com área $ab$.

Como as quatro peças cobrem o quadrado inteiro sem sobreposição, a área total é a soma das quatro áreas:

$$
(a + b)^2 = a^2 + ab + ab + b^2 = a^2 + 2ab + b^2.
$$

### Gadget interativo

Mova os controles abaixo para alterar $a$ e $b$ e ver a área total e as quatro peças se atualizarem ao mesmo tempo:

<style>
.bn-gadget {
  background: var(--paper-alt);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 1.25rem 1.4rem;
  max-width: 680px;
  margin: 1.4rem auto;
  color: var(--ink);
}
.bn-formula {
  text-align: center;
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 1rem;
}
.bn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.4rem;
  align-items: flex-start;
  justify-content: center;
}
.bn-controls {
  flex: 1 1 230px;
  min-width: 210px;
}
.bn-field {
  margin-bottom: 0.9rem;
}
.bn-label {
  display: flex;
  justify-content: space-between;
  color: var(--ink);
  font-size: 0.98rem;
  font-weight: 600;
  margin-bottom: 0.3rem;
}
.bn-slider {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
}
.bn-readout {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 0.7rem 0.9rem;
  font-size: 0.88rem;
  line-height: 1.75;
  color: var(--ink);
  margin-top: 0.8rem;
}
.bn-readout .bn-main {
  font-weight: 700;
  color: var(--ink);
}
.bn-readout .bn-sub {
  color: var(--ink-soft);
}
.bn-readout .bn-note {
  color: var(--ink-soft);
  font-size: 0.82rem;
}
.bn-vis {
  flex: 0 0 auto;
  text-align: center;
}
.bn-vis canvas {
  border-radius: 6px;
  display: block;
  margin: 0 auto;
}
.bn-caption {
  font-size: 0.78rem;
  color: var(--ink-soft);
  margin-top: 0.35rem;
}
.bn-bar {
  display: flex;
  height: 42px;
  border-radius: 6px;
  overflow: hidden;
  width: 100%;
  border: 1px solid var(--line);
}
.bn-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-top: 0.65rem;
  font-size: 0.84rem;
  color: var(--ink);
}
.bn-sq-row {
  display: flex;
  gap: 1.2rem;
  align-items: center;
  justify-content: center;
  margin-top: 1rem;
  flex-wrap: wrap;
}
.bn-op {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--ink);
}
.bn-res-big {
  font-size: 1.45rem;
  font-weight: 700;
  color: var(--accent);
}
</style>

<div id="binom-gadget" class="bn-gadget">
  <div class="bn-formula">$(a + b)^2 = a^2 + 2ab + b^2$</div>
  <div class="bn-row">
    <div class="bn-controls">
      <div class="bn-field">
        <label class="bn-label" for="slider-a">
          <span><em>a</em></span>
          <span id="val-a">5</span>
        </label>
        <input class="bn-slider" type="range" id="slider-a" aria-label="Valor de a" min="1" max="10" step="0.5" value="5" />
      </div>
      <div class="bn-field">
        <label class="bn-label" for="slider-b">
          <span><em>b</em></span>
          <span id="val-b">3</span>
        </label>
        <input class="bn-slider" type="range" id="slider-b" aria-label="Valor de b" min="1" max="10" step="0.5" value="3" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="line1" class="bn-main"></div>
        <div id="line2" class="bn-sub"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="binom-canvas" width="220" height="220"></canvas>
      <div class="bn-caption">quadrado de lado (a + b)</div>
    </div>
  </div>
</div>

<script>
window.__bnDrawers = window.__bnDrawers || [];
window.__bnFmt = function(n, dec) {
  var d = dec === undefined ? 2 : dec;
  var p = Math.pow(10, d);
  var r = Math.round(n * p) / p;
  if (r === 0) r = 0;
  return String(r).replace('.', ',');
};
window.__bnInk = function() {
  var st = getComputedStyle(document.documentElement);
  return (st.getPropertyValue('--ink') || '#14161c').trim();
};
(function() {
  var sliderA = document.getElementById('slider-a');
  var sliderB = document.getElementById('slider-b');
  var valA    = document.getElementById('val-a');
  var valB    = document.getElementById('val-b');
  var line1   = document.getElementById('line1');
  var line2   = document.getElementById('line2');
  var canvas  = document.getElementById('binom-canvas');
  var ctx     = canvas.getContext('2d');
  var SIZE = 220;
  var COLORS = { a2: '#89b4fa', ab: '#b4befe', b2: '#a6e3a1', text: '#1e1e2e', border: '#313244' };

  function draw(a, b) {
    var total = a + b, pad = 16, avail = SIZE - 2 * pad;
    var pxA = (a / total) * avail, pxB = (b / total) * avail;
    var ox = pad, oy = pad;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1;

    ctx.fillStyle = COLORS.a2; ctx.fillRect(ox, oy, pxA, pxA); ctx.strokeRect(ox, oy, pxA, pxA);
    ctx.fillStyle = COLORS.ab; ctx.fillRect(ox + pxA, oy, pxB, pxA); ctx.strokeRect(ox + pxA, oy, pxB, pxA);
    ctx.fillStyle = COLORS.ab; ctx.fillRect(ox, oy + pxA, pxA, pxB); ctx.strokeRect(ox, oy + pxA, pxA, pxB);
    ctx.fillStyle = COLORS.b2; ctx.fillRect(ox + pxA, oy + pxA, pxB, pxB); ctx.strokeRect(ox + pxA, oy + pxA, pxB, pxB);

    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.text;
    if (pxA > 28) ctx.fillText('a²', ox + pxA / 2, oy + pxA / 2);
    if (pxB > 20 && pxA > 20) {
      ctx.fillText('ab', ox + pxA + pxB / 2, oy + pxA / 2);
      ctx.fillText('ab', ox + pxA / 2, oy + pxA + pxB / 2);
    }
    if (pxB > 28) ctx.fillText('b²', ox + pxA + pxB / 2, oy + pxA + pxB / 2);

    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = window.__bnInk();
    ctx.textAlign = 'center';
    ctx.fillText('a', ox + pxA / 2, oy - 7);
    ctx.fillText('b', ox + pxA + pxB / 2, oy - 7);
    ctx.textAlign = 'right';
    ctx.fillText('a', ox - 5, oy + pxA / 2);
    ctx.fillText('b', ox - 5, oy + pxA + pxB / 2);
  }

  function update() {
    var a = parseFloat(sliderA.value);
    var b = parseFloat(sliderB.value);
    var f = window.__bnFmt;
    valA.textContent = f(a, 1);
    valB.textContent = f(b, 1);
    var sum = a + b, a2 = a * a, ab = a * b, b2 = b * b, tot = sum * sum;
    line1.textContent = '(a + b)² = (' + f(a, 1) + ' + ' + f(b, 1) + ')² = ' + f(sum, 1) + '² = ' + f(tot, 2);
    line2.textContent = 'a² + ab + ab + b² = ' + f(a2, 2) + ' + ' + f(ab, 2) + ' + ' + f(ab, 2) + ' + ' + f(b2, 2) + ' = ' + f(tot, 2);
    draw(a, b);
  }

  sliderA.addEventListener('input', update);
  sliderB.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();
})();
</script>

---

## 2. Prova algébrica (para quaisquer números reais)

A prova geométrica supõe $a > 0$ e $b > 0$ porque comprimentos e áreas são positivos. Mas a identidade vale para **qualquer** $a$ e $b$ reais — positivos, negativos ou zero (na verdade, em qualquer anel comutativo; provado em Lean em `provas/Provas/ProdutosNotaveis.lean`).

Pela definição de quadrado e pela propriedade distributiva:

$$
\begin{aligned}
(a + b)^2 &= (a + b)(a + b) \\
&= a(a + b) + b(a + b) \\
&= a^2 + ab + ba + b^2.
\end{aligned}
$$

Como a multiplicação de números reais é comutativa ($ab = ba$), somamos os dois termos do meio: $ab + ba = ab + ab = 2ab$. Portanto:

$$
(a + b)^2 = a^2 + 2ab + b^2.
$$

---

## 3. Onde a identidade aparece no Cálculo

O binômio ao quadrado aparece o tempo todo ao simplificar expressões, calcular derivadas pela definição e preparar integrais (as identidades algébricas abaixo estão provadas em Lean):

| Situação | Aplicação |
|---|---|
| Completar quadrados | $x^2 + 6x = (x + 3)^2 - 9$ |
| Fatoração | $x^2 + 2x + 1 = (x + 1)^2$ |
| [Limites](/limites/) e quociente diferencial | $\lim_{h \to 0}\dfrac{(x + h)^2 - x^2}{h} = \lim_{h \to 0}(2x + h) = 2x$ |
| Integrais | $\int (x + 1)^2\,dx = \int (x^2 + 2x + 1)\,dx = \dfrac{x^3}{3} + x^2 + x + C$ |

---

## 4. Exercício resolvido passo a passo

> **Questão:** sabendo que $a + b = 1$ e $a^2 + b^2 = 2$ (com $a, b \in \mathbb{R}$), calcule $a^3 + b^3$.

Repare que não precisamos descobrir $a$ e $b$ separadamente. Basta combinar dois produtos notáveis — o quadrado da soma e o cubo da soma (o resultado completo está provado em Lean).

### Passo 1: descobrir o produto $ab$

Partimos de $(a + b)^2 = a^2 + b^2 + 2ab$.

- **Dados:** $a + b = 1$ e $a^2 + b^2 = 2$ (do enunciado).
- **Substituição:**

$$
\begin{aligned}
(1)^2 &= 2 + 2ab \\
1 &= 2 + 2ab.
\end{aligned}
$$

- **Isolando $ab$:** subtraímos $2$ dos dois lados e dividimos por $2$:

$$
\begin{aligned}
1 - 2 &= 2ab \\
-1 &= 2ab \\
ab &= -\frac{1}{2}.
\end{aligned}
$$

### Passo 2: expressar $a^3 + b^3$ em termos de $a + b$ e $ab$

Começamos expandindo o cubo da soma $(a + b)^3 = (a + b)(a + b)^2$ (provado em Lean):

$$
\begin{aligned}
(a + b)^3 &= (a + b)(a^2 + 2ab + b^2) \\
&= a(a^2 + 2ab + b^2) + b(a^2 + 2ab + b^2) \\
&= (a^3 + 2a^2b + ab^2) + (a^2b + 2ab^2 + b^3) \\
&= a^3 + 3a^2b + 3ab^2 + b^3.
\end{aligned}
$$

Colocando $3ab$ em evidência nos dois termos centrais, temos $3a^2b + 3ab^2 = 3ab(a + b)$, logo:

$$
(a + b)^3 = a^3 + b^3 + 3ab(a + b).
$$

Subtraindo $3ab(a + b)$ dos dois lados:

$$
a^3 + b^3 = (a + b)^3 - 3ab(a + b).
$$

### Passo 3: substituir os valores conhecidos

Usando $a + b = 1$ (do enunciado) e $ab = -\dfrac{1}{2}$ (do Passo 1):

$$
\begin{aligned}
a^3 + b^3 &= (1)^3 - 3\!\left(-\frac{1}{2}\right)(1) \\
&= 1 + \frac{3}{2} \\
&= \frac{2}{2} + \frac{3}{2} = \frac{5}{2} = 2{,}5.
\end{aligned}
$$

### Passo 4: conferindo pelas relações de Girard (Viète)

Se $a$ e $b$ são raízes de um **polinômio mônico** de grau $2$ (coeficiente de $x^2$ igual a $1$), ele se escreve como:

$$
(x - a)(x - b) = x^2 - (a + b)x + ab = 0.
$$

Comparando com $x^2 + px + q = 0$, obtemos as **relações de Girard** (também chamadas de relações de Viète; provadas em Lean):

$$
a + b = -p \quad \text{(soma das raízes)}, \qquad ab = q \quad \text{(produto das raízes)}.
$$

Substituindo $a + b = 1$ e $ab = -\dfrac{1}{2}$, o polinômio cujas raízes são $a$ e $b$ é:

$$
x^2 - x - \frac{1}{2} = 0.
$$

(Note que o discriminante é $\Delta = (-1)^2 - 4(1)(-1/2) = 1 + 2 = 3 > 0$, o que confirma que existem de fato dois números reais $a = \frac{1 + \sqrt{3}}{2}$ e $b = \frac{1 - \sqrt{3}}{2}$ satisfazendo o enunciado.)

Isolando $x^2$ na equação e multiplicando os dois lados por $x$:

$$
x^2 = x + \frac{1}{2} \implies x^3 = x^2 + \frac{x}{2}.
$$

Como a igualdade vale para $x = a$ e para $x = b$, somamos as duas equações:

$$
a^3 + b^3 = \left(a^2 + \frac{a}{2}\right) + \left(b^2 + \frac{b}{2}\right) = (a^2 + b^2) + \frac{a + b}{2} = 2 + \frac{1}{2} = \frac{5}{2}.
$$

Os dois caminhos dão exatamente $\dfrac{5}{2}$.

---

## 5. Produtos notáveis, fatoração e relações de Girard: o ciclo

Os três tópicos formam um ciclo completo: **produtos notáveis** expandem, **fatoração** reverte a expansão, e as **relações de Girard** explicam como ler as raízes nos coeficientes.

1. **Produtos notáveis (da forma fatorada para a expandida):** multiplicações com padrão fixo, provadas em Lean para quaisquer reais:

$$
\begin{aligned}
(a + b)^2 &= a^2 + 2ab + b^2, \\
(a - b)^2 &= a^2 - 2ab + b^2, \\
(a + b)(a - b) &= a^2 - b^2.
\end{aligned}
$$

2. **Fatoração (o caminho inverso):** dado um polinômio expandido, encontrar fatores cujo produto o recupera — por exemplo, $x^2 - 5x + 6 = (x - 2)(x - 3)$.
3. **Relações de Girard (a ponte):** em um polinômio mônico $x^2 + px + q$, os coeficientes codificam diretamente a soma e o produto das raízes ($r_1 + r_2 = -p$ e $r_1 r_2 = q$). Ao fatorar como $(x - r_1)(x - r_2)$ e expandir pela distributiva, recuperamos $x^2 - (r_1 + r_2)x + r_1 r_2 = x^2 + px + q$.

---

## 6. Exemplos resolvidos: produtos notáveis

### Exemplo 1 — Quadrado da soma: $(x + 3)^2$

Aplicamos $(a + b)^2 = a^2 + 2ab + b^2$ com $a = x$ e $b = 3$:

$$
(x + 3)^2 = x^2 + 2 \cdot x \cdot 3 + 3^2 = x^2 + 6x + 9.
$$

<div id="g1" class="bn-gadget">
  <div class="bn-formula">$(x + 3)^2 = x^2 + 6x + 9$</div>
  <div class="bn-row">
    <div class="bn-controls">
      <div class="bn-field">
        <label class="bn-label" for="g1-sx"><span><em>x</em></span><span id="g1-vx">5</span></label>
        <input class="bn-slider" type="range" id="g1-sx" aria-label="Valor de x no Exemplo 1" min="1" max="10" step="0.5" value="5" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="g1-l1" class="bn-main"></div>
        <div id="g1-l2" class="bn-sub"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="g1-c" width="190" height="190"></canvas>
      <div class="bn-caption">quadrado de lado (x + 3)</div>
    </div>
  </div>
</div>
<script>
(function(){
  var sx = document.getElementById('g1-sx'), vx = document.getElementById('g1-vx');
  var l1 = document.getElementById('g1-l1'), l2 = document.getElementById('g1-l2');
  var cv = document.getElementById('g1-c'), ctx = cv.getContext('2d');
  var S = 190, pad = 16, bv = 3;
  var C = { a2: '#89b4fa', ab: '#b4befe', b2: '#a6e3a1', txt: '#1e1e2e', brd: '#313244' };
  function draw(x){
    var total = x + bv, av = S - 2 * pad, pA = (x / total) * av, pB = (bv / total) * av, ox = pad, oy = pad;
    ctx.clearRect(0, 0, S, S); ctx.strokeStyle = C.brd; ctx.lineWidth = 1;
    ctx.fillStyle = C.a2; ctx.fillRect(ox, oy, pA, pA); ctx.strokeRect(ox, oy, pA, pA);
    ctx.fillStyle = C.ab; ctx.fillRect(ox + pA, oy, pB, pA); ctx.strokeRect(ox + pA, oy, pB, pA);
    ctx.fillStyle = C.ab; ctx.fillRect(ox, oy + pA, pA, pB); ctx.strokeRect(ox, oy + pA, pA, pB);
    ctx.fillStyle = C.b2; ctx.fillRect(ox + pA, oy + pA, pB, pB); ctx.strokeRect(ox + pA, oy + pA, pB, pB);
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.txt;
    if (pA > 24) ctx.fillText('x²', ox + pA / 2, oy + pA / 2);
    if (pB > 16 && pA > 16) { ctx.fillText('3x', ox + pA + pB / 2, oy + pA / 2); ctx.fillText('3x', ox + pA / 2, oy + pA + pB / 2); }
    if (pB > 16) ctx.fillText('9', ox + pA + pB / 2, oy + pA + pB / 2);
    ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = window.__bnInk();
    ctx.textAlign = 'center'; ctx.fillText('x', ox + pA / 2, oy - 6); ctx.fillText('3', ox + pA + pB / 2, oy - 6);
    ctx.textAlign = 'right'; ctx.fillText('x', ox - 4, oy + pA / 2); ctx.fillText('3', ox - 4, oy + pA + pB / 2);
  }
  function update(){
    var x = parseFloat(sx.value), f = window.__bnFmt;
    vx.textContent = f(x, 1);
    var x2 = x * x, xb = x * bv, res = (x + 3) * (x + 3);
    l1.textContent = '(x + 3)² = (' + f(x, 1) + ' + 3)² = ' + f(x + 3, 1) + '² = ' + f(res, 2);
    l2.textContent = 'x² + 3x + 3x + 9 = ' + f(x2, 2) + ' + ' + f(xb, 2) + ' + ' + f(xb, 2) + ' + 9 = ' + f(res, 2);
    draw(x);
  }
  sx.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();
})();
</script>

### Exemplo 2 — Quadrado da diferença: $(2x - 5)^2$

Aplicamos $(a - b)^2 = a^2 - 2ab + b^2$ com $a = 2x$ e $b = 5$:

$$
(2x - 5)^2 = (2x)^2 - 2 \cdot (2x) \cdot 5 + 5^2 = 4x^2 - 20x + 25.
$$

Para a visualização por áreas abaixo, usamos $x \geq 3$ para que o lado restante $2x - 5$ seja positivo (a identidade algébrica vale para todo $x \in \mathbb{R}$):

<div id="g2" class="bn-gadget">
  <div class="bn-formula">$(2x - 5)^2 = 4x^2 - 20x + 25$</div>
  <div class="bn-row">
    <div class="bn-controls">
      <div class="bn-field">
        <label class="bn-label" for="g2-sx"><span><em>x</em></span><span id="g2-vx">5</span></label>
        <input class="bn-slider" type="range" id="g2-sx" aria-label="Valor de x no Exemplo 2" min="3" max="9" step="0.5" value="5" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="g2-l1" class="bn-main"></div>
        <div id="g2-l2" class="bn-sub"></div>
        <div id="g2-l3" class="bn-note"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="g2-c" width="190" height="190"></canvas>
      <div class="bn-caption">quadrado maior de lado 2x (para x &ge; 3)</div>
    </div>
  </div>
</div>
<script>
(function(){
  var sx = document.getElementById('g2-sx'), vx = document.getElementById('g2-vx');
  var l1 = document.getElementById('g2-l1'), l2 = document.getElementById('g2-l2'), l3 = document.getElementById('g2-l3');
  var cv = document.getElementById('g2-c'), ctx = cv.getContext('2d');
  var S = 190, pad = 18, bv = 5;
  var C = { res: '#89b4fa', strip: '#b4befe', b2: '#a6e3a1', txt: '#1e1e2e', brd: '#313244' };
  function draw(x){
    var a = 2 * x, rest = a - bv, av = S - 2 * pad, pR = (rest / a) * av, pB = (bv / a) * av, ox = pad, oy = pad;
    ctx.clearRect(0, 0, S, S); ctx.strokeStyle = C.brd; ctx.lineWidth = 1;
    ctx.fillStyle = C.res; ctx.fillRect(ox, oy, pR, pR); ctx.strokeRect(ox, oy, pR, pR);
    ctx.fillStyle = C.strip; ctx.fillRect(ox + pR, oy, pB, pR); ctx.strokeRect(ox + pR, oy, pB, pR);
    ctx.fillStyle = C.strip; ctx.fillRect(ox, oy + pR, pR, pB); ctx.strokeRect(ox, oy + pR, pR, pB);
    ctx.fillStyle = C.b2; ctx.fillRect(ox + pR, oy + pR, pB, pB); ctx.strokeRect(ox + pR, oy + pR, pB, pB);
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.txt;
    if (pR > 42) ctx.fillText('(2x−5)²', ox + pR / 2, oy + pR / 2);
    if (pB > 22 && pR > 38) {
      ctx.fillText('5(2x−5)', ox + pR + pB / 2, oy + pR / 2);
      ctx.fillText('5(2x−5)', ox + pR / 2, oy + pR + pB / 2);
    }
    if (pB > 18) ctx.fillText('25', ox + pR + pB / 2, oy + pR + pB / 2);
    ctx.font = 'bold 9.5px sans-serif'; ctx.fillStyle = window.__bnInk();
    ctx.textAlign = 'center';
    if (pR > 26) ctx.fillText('2x−5', ox + pR / 2, oy - 7);
    ctx.fillText('5', ox + pR + pB / 2, oy - 7);
    ctx.textAlign = 'right';
    ctx.fillText('5', ox - 4, oy + pR + pB / 2);
  }
  function update(){
    var x = parseFloat(sx.value), f = window.__bnFmt;
    vx.textContent = f(x, 1);
    var a = 2 * x, rest = a - bv, res = rest * rest;
    var t1 = 4 * x * x, t2 = 20 * x, strip = bv * rest;
    l1.textContent = '(2x − 5)² = (' + f(a, 1) + ' − 5)² = ' + f(rest, 1) + '² = ' + f(res, 2);
    l2.textContent = '4x² − 20x + 25 = ' + f(t1, 2) + ' − ' + f(t2, 2) + ' + 25 = ' + f(res, 2);
    l3.textContent = 'Área total (2x)² = ' + f(a * a, 2) + ' = ' + f(res, 2) + ' + 2·' + f(strip, 2) + ' + 25';
    draw(x);
  }
  sx.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();
})();
</script>

### Exemplo 3 — Produto da soma pela diferença: $(x + 7)(x - 7)$

Aplicamos $(a + b)(a - b) = a^2 - b^2$ com $a = x$ e $b = 7$:

$$
(x + 7)(x - 7) = x^2 - 7^2 = x^2 - 49.
$$

Para visualizar a diferença de áreas abaixo, usamos $x \geq 8$ (assim o canto de lado $7$ cabe dentro do quadrado de lado $x$):

<div id="g3" class="bn-gadget">
  <div class="bn-formula">$(x + 7)(x - 7) = x^2 - 49$</div>
  <div class="bn-row">
    <div class="bn-controls">
      <div class="bn-field">
        <label class="bn-label" for="g3-sx"><span><em>x</em></span><span id="g3-vx">10</span></label>
        <input class="bn-slider" type="range" id="g3-sx" aria-label="Valor de x no Exemplo 3" min="8" max="15" step="0.5" value="10" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="g3-l1" class="bn-main"></div>
        <div id="g3-l2" class="bn-sub"></div>
        <div id="g3-l3" class="bn-note"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="g3-c" width="190" height="190"></canvas>
      <div class="bn-caption">quadrado x² menos canto 7² (vermelho)</div>
    </div>
  </div>
</div>
<script>
(function(){
  var sx = document.getElementById('g3-sx'), vx = document.getElementById('g3-vx');
  var l1 = document.getElementById('g3-l1'), l2 = document.getElementById('g3-l2'), l3 = document.getElementById('g3-l3');
  var cv = document.getElementById('g3-c'), ctx = cv.getContext('2d');
  var S = 190, pad = 16, bv = 7;
  function draw(x){
    var av = S - 2 * pad, pX = av, pB = (bv / x) * av, ox = pad, oy = pad;
    ctx.clearRect(0, 0, S, S);
    ctx.strokeStyle = '#313244'; ctx.lineWidth = 1;
    ctx.fillStyle = '#89b4fa'; ctx.fillRect(ox, oy, pX, pX - pB); ctx.strokeRect(ox, oy, pX, pX - pB);
    ctx.fillStyle = '#b4befe'; ctx.fillRect(ox, oy + pX - pB, pX - pB, pB); ctx.strokeRect(ox, oy + pX - pB, pX - pB, pB);
    ctx.fillStyle = '#f38ba8'; ctx.fillRect(ox + pX - pB, oy + pX - pB, pB, pB); ctx.strokeRect(ox + pX - pB, oy + pX - pB, pB, pB);
    ctx.beginPath(); ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 1.5;
    ctx.moveTo(ox + pX - pB, oy + pX - pB); ctx.lineTo(ox + pX, oy + pX);
    ctx.moveTo(ox + pX, oy + pX - pB); ctx.lineTo(ox + pX - pB, oy + pX);
    ctx.stroke();
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1e1e2e';
    if (pX - pB > 18) ctx.fillText('x(x−7)', ox + pX / 2, oy + (pX - pB) / 2);
    if (pX - pB > 36 && pB > 14) ctx.fillText('7(x−7)', ox + (pX - pB) / 2, oy + pX - pB / 2);
    ctx.fillStyle = '#7f1d1d';
    if (pB > 18) ctx.fillText('49', ox + pX - pB / 2, oy + pX - pB / 2);
    ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = window.__bnInk();
    ctx.textAlign = 'center'; ctx.fillText('x', ox + pX / 2, oy - 6);
    ctx.textAlign = 'right'; ctx.fillText('x', ox - 4, oy + pX / 2);
  }
  function update(){
    var x = parseFloat(sx.value), f = window.__bnFmt;
    vx.textContent = f(x, 1);
    var x2 = x * x, res = x2 - 49, prod = (x + 7) * (x - 7);
    l1.textContent = 'x² − 49 = ' + f(x2, 2) + ' − 49 = ' + f(res, 2);
    l2.textContent = '(x + 7)(x − 7) = ' + f(x + 7, 1) + ' × ' + f(x - 7, 1) + ' = ' + f(prod, 2);
    l3.textContent = 'Região em L: x(x − 7) + 7(x − 7) = ' + f(x * (x - 7), 2) + ' + ' + f(7 * (x - 7), 2) + ' = ' + f(res, 2);
    draw(x);
  }
  sx.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();
})();
</script>

### Exemplo 4 — Cubo da soma: $(x + 2)^3$

Expandimos usando $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ com $a = x$ e $b = 2$:

$$
(x + 2)^3 = x^3 + 3 \cdot x^2 \cdot 2 + 3 \cdot x \cdot 2^2 + 2^3 = x^3 + 6x^2 + 12x + 8.
$$

<div id="g4" class="bn-gadget">
  <div class="bn-formula">$(x + 2)^3 = x^3 + 6x^2 + 12x + 8$</div>
  <div class="bn-field" style="max-width: 320px;">
    <label class="bn-label" for="g4-sx"><span><em>x</em></span><span id="g4-vx">4</span></label>
    <input class="bn-slider" type="range" id="g4-sx" aria-label="Valor de x no Exemplo 4" min="1" max="8" step="0.5" value="4" />
  </div>
  <div style="margin-top: 0.9rem;">
    <div id="g4-bar" class="bn-bar"></div>
    <div id="g4-legend" class="bn-legend"></div>
  </div>
  <div class="bn-readout" aria-live="polite">
    <div id="g4-l1" class="bn-main"></div>
    <div id="g4-l2" class="bn-sub"></div>
  </div>
</div>
<script>
(function(){
  var sx = document.getElementById('g4-sx'), vx = document.getElementById('g4-vx');
  var bar = document.getElementById('g4-bar'), leg = document.getElementById('g4-legend');
  var l1 = document.getElementById('g4-l1'), l2 = document.getElementById('g4-l2');
  var cols = ['#89b4fa', '#b4befe', '#a6e3a1', '#fab387'];
  function update(){
    var x = parseFloat(sx.value), f = window.__bnFmt;
    vx.textContent = f(x, 1);
    var t1 = x * x * x, t2 = 6 * x * x, t3 = 12 * x, t4 = 8, tot = t1 + t2 + t3 + t4;
    var vals = [t1, t2, t3, t4];
    bar.innerHTML = '';
    vals.forEach(function(v, i){
      var pct = (v / tot) * 100;
      var d = document.createElement('div');
      d.style.cssText = 'width:' + pct + '%;background:' + cols[i] + ';display:flex;align-items:center;justify-content:center;font-size:0.78rem;font-weight:700;color:#1e1e2e;overflow:hidden;';
      d.textContent = pct > 7 ? f(v, 3) : '';
      bar.appendChild(d);
    });
    leg.innerHTML = '';
    var names = ['x³ = ' + f(t1, 3), '6x² = ' + f(t2, 2), '12x = ' + f(t3, 1), '8'];
    names.forEach(function(n, i){
      var d = document.createElement('div');
      d.style.cssText = 'display:flex;align-items:center;gap:5px;';
      d.innerHTML = '<span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:' + cols[i] + '"></span>' + n;
      leg.appendChild(d);
    });
    l1.textContent = '(x + 2)³ = (' + f(x, 1) + ' + 2)³ = ' + f(x + 2, 1) + '³ = ' + f(tot, 3);
    l2.textContent = 'x³ + 6x² + 12x + 8 = ' + f(t1, 3) + ' + ' + f(t2, 2) + ' + ' + f(t3, 1) + ' + 8 = ' + f(tot, 3);
  }
  sx.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();
})();
</script>

### Exemplo 5 — Diferença de quadrados conjugados: $(3x + 1)^2 - (3x - 1)^2$

Expandimos cada quadrado separadamente:

$$
\begin{aligned}
(3x + 1)^2 &= 9x^2 + 6x + 1, \\
(3x - 1)^2 &= 9x^2 - 6x + 1.
\end{aligned}
$$

Subtraindo com atenção ao sinal de menos na frente dos parênteses:

$$
\begin{aligned}
(3x + 1)^2 - (3x - 1)^2 &= (9x^2 + 6x + 1) - (9x^2 - 6x + 1) \\
&= 9x^2 + 6x + 1 - 9x^2 + 6x - 1 \\
&= 12x.
\end{aligned}
$$

(Este é um caso particular da identidade $(a + b)^2 - (a - b)^2 = 4ab$, provada em Lean, com $a = 3x$ e $b = 1$: $4 \cdot 3x \cdot 1 = 12x$.)

<div id="g5" class="bn-gadget">
  <div class="bn-formula">$(3x + 1)^2 - (3x - 1)^2 = 12x$</div>
  <div class="bn-field" style="max-width: 320px;">
    <label class="bn-label" for="g5-sx"><span><em>x</em></span><span id="g5-vx">3</span></label>
    <input class="bn-slider" type="range" id="g5-sx" aria-label="Valor de x no Exemplo 5" min="1" max="8" step="0.5" value="3" />
  </div>
  <div class="bn-sq-row">
    <div class="bn-vis">
      <canvas id="g5-ca" width="104" height="104"></canvas>
      <div id="g5-la" class="bn-caption"></div>
    </div>
    <div class="bn-op">−</div>
    <div class="bn-vis">
      <canvas id="g5-cb" width="104" height="104"></canvas>
      <div id="g5-lb" class="bn-caption"></div>
    </div>
    <div class="bn-op">=</div>
    <div class="bn-vis">
      <div id="g5-res" class="bn-res-big"></div>
      <div class="bn-caption">= 12x</div>
    </div>
  </div>
  <div class="bn-readout" aria-live="polite">
    <div id="g5-l1" class="bn-main"></div>
    <div id="g5-l2" class="bn-sub"></div>
  </div>
</div>
<script>
(function(){
  var sx = document.getElementById('g5-sx'), vx = document.getElementById('g5-vx');
  var ca = document.getElementById('g5-ca'), ctxa = ca.getContext('2d');
  var cb = document.getElementById('g5-cb'), ctxb = cb.getContext('2d');
  var la = document.getElementById('g5-la'), lb = document.getElementById('g5-lb');
  var res = document.getElementById('g5-res'), l1 = document.getElementById('g5-l1'), l2 = document.getElementById('g5-l2');
  function drawSquare(ctx, size, color, label, S){
    var sc = Math.min(size / 25, 1) * (S - 6);
    ctx.clearRect(0, 0, S, S);
    var off = (S - sc) / 2;
    ctx.fillStyle = color; ctx.fillRect(off, off, sc, sc);
    ctx.strokeStyle = '#313244'; ctx.lineWidth = 1; ctx.strokeRect(off, off, sc, sc);
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1e1e2e';
    if (sc > 26) ctx.fillText(label, S / 2, S / 2);
  }
  function update(){
    var x = parseFloat(sx.value), f = window.__bnFmt;
    vx.textContent = f(x, 1);
    var sA = 3 * x + 1, sB = 3 * x - 1, aA = sA * sA, aB = sB * sB, diff = aA - aB;
    drawSquare(ctxa, sA, '#89b4fa', f(aA, 2), 104);
    drawSquare(ctxb, sB, '#b4befe', f(aB, 2), 104);
    la.textContent = '(3x + 1)² = ' + f(aA, 2);
    lb.textContent = '(3x − 1)² = ' + f(aB, 2);
    res.textContent = f(diff, 2);
    l1.textContent = '(3x + 1)² − (3x − 1)² = ' + f(aA, 2) + ' − ' + f(aB, 2) + ' = ' + f(diff, 2);
    l2.textContent = '12x = 12 × ' + f(x, 1) + ' = ' + f(12 * x, 2);
  }
  sx.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();

  new MutationObserver(function(){
    window.__bnDrawers.forEach(function(fn){ fn(); });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
</script>

---

## 7. Exemplos resolvidos: fatoração algébrica

Todas as sete fatorações abaixo estão provadas em Lean (`provas/Provas/ProdutosNotaveis.lean`).

### Exemplo 6 — Fator comum em evidência: $6x^2 + 9x$

O maior fator comum entre $6x^2 = 3x \cdot 2x$ e $9x = 3x \cdot 3$ é $3x$:

$$
6x^2 + 9x = 3x \cdot 2x + 3x \cdot 3 = 3x(2x + 3).
$$

**Verificação:** $3x \cdot 2x + 3x \cdot 3 = 6x^2 + 9x$.

### Exemplo 7 — Trinômio quadrado perfeito: $x^2 + 10x + 25$

Reconhecemos o padrão $a^2 + 2ab + b^2$ com $a = x$ e $b = 5$, conferindo o termo central ($2ab = 2 \cdot x \cdot 5 = 10x$) e o último ($b^2 = 5^2 = 25$):

$$
x^2 + 10x + 25 = (x + 5)^2.
$$

### Exemplo 8 — Diferença de quadrados: $4x^2 - 49$

Reconhecemos $a^2 - b^2$ com $a = 2x$ (pois $(2x)^2 = 4x^2$) e $b = 7$ (pois $7^2 = 49$):

$$
4x^2 - 49 = (2x + 7)(2x - 7).
$$

### Exemplo 9 — Trinômio mônico geral: $x^2 - 7x + 12$

Pelas relações de Girard, procuramos $r_1$ e $r_2$ tais que $r_1 + r_2 = 7$ e $r_1 \cdot r_2 = 12$:

| Par $(r_1;\, r_2)$ | Soma $r_1 + r_2$ | Produto $r_1 \cdot r_2$ |
|---|---|---|
| $1$ e $12$ | $13$ | $12$ |
| $2$ e $6$ | $8$ | $12$ |
| $3$ e $4$ | $7$ | $12$ |

Logo $r_1 = 3$ e $r_2 = 4$, e:

$$
x^2 - 7x + 12 = (x - 3)(x - 4).
$$

**Verificação:** $(x - 3)(x - 4) = x^2 - 4x - 3x + 12 = x^2 - 7x + 12$.

### Exemplo 10 — Trinômio com coeficiente líder $a \neq 1$: $2x^2 + 7x + 3$

Usamos o método do produto $a \cdot c = 2 \cdot 3 = 6$. Procuramos dois números com soma $7$ (coeficiente de $x$) e produto $6$: são $1$ e $6$. Quebramos $7x = x + 6x$ e fatoramos por agrupamento:

$$
\begin{aligned}
2x^2 + 7x + 3 &= 2x^2 + x + 6x + 3 \\
&= x(2x + 1) + 3(2x + 1) \\
&= (2x + 1)(x + 3).
\end{aligned}
$$

**Verificação:** $(2x + 1)(x + 3) = 2x^2 + 6x + x + 3 = 2x^2 + 7x + 3$.

### Exemplo 11 — Soma de cubos: $x^3 + 8$

Usamos a fatoração da soma de cubos $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$ (provada em Lean) com $a = x$ e $b = 2$ ($2^3 = 8$):

$$
x^3 + 8 = x^3 + 2^3 = (x + 2)(x^2 - 2x + 4).
$$

**Verificação:** $(x + 2)(x^2 - 2x + 4) = x^3 - 2x^2 + 4x + 2x^2 - 4x + 8 = x^3 + 8$.

### Exemplo 12 — Fatoração em duas etapas: $3x^3 - 12x$

1. **Fator comum:** colocamos $3x$ em evidência: $3x^3 - 12x = 3x(x^2 - 4)$.
2. **Diferença de quadrados:** $x^2 - 4 = (x + 2)(x - 2)$.

$$
3x^3 - 12x = 3x(x + 2)(x - 2).
$$

---

## 8. Conferindo no computador (Julia, R e Python)

O bloco abaixo testa $(a + b)^2 = a^2 + 2ab + b^2$ também para valores negativos (onde a prova por áreas não se aplica), mostra o erro de esquecer $2ab$, e confere o exercício da Seção 4 diretamente nas raízes exatas $a = \frac{1 + \sqrt{3}}{2}$ e $b = \frac{1 - \sqrt{3}}{2}$.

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

# 1) (a + b)² = a² + 2ab + b² vale para reais quaisquer (inclusive negativos)
println("1) Identidade (a + b)² vs. a² + 2ab + b² e o erro sem 2ab:")
for (a, b) in ((5.0, 3.0), (1.5, 1.5), (-4.0, 2.5))
    lhs  = (a + b)^2
    rhs  = a^2 + 2a*b + b^2
    erro = a^2 + b^2
    @printf("   a = %4.1f, b = %3.1f -&gt; (a+b)² = %6.2f,  a²+2ab+b² = %6.2f,  só a²+b² = %6.2f (falta 2ab = %6.2f)\n",
            a, b, lhs, rhs, erro, 2a*b)
end

# 2) Conferência direta do exercício resolvido: raízes de x² - x - 1/2 = 0
a = (1 + sqrt(3)) / 2
b = (1 - sqrt(3)) / 2
println("\n2) Raízes exatas de x² - x - 1/2 = 0:")
@printf("   a = %.6f,  b = %.6f\n", a, b)
@printf("   a + b   = %.4f  (dado: 1)\n", a + b)
@printf("   a² + b² = %.4f  (dado: 2)\n", a^2 + b^2)
@printf("   a * b   = %.4f  (obtido: -1/2 = -0.5)\n", a * b)
@printf("   a³ + b³ = %.4f  (obtido:  5/2 =  2.5)\n", a^3 + b^3)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Identidade (a + b)² vs. a² + 2ab + b² e o erro sem 2ab:
   a =  5.0, b = 3.0 -&gt; (a+b)² =  64.00,  a²+2ab+b² =  64.00,  só a²+b² =  34.00 (falta 2ab =  30.00)
   a =  1.5, b = 1.5 -&gt; (a+b)² =   9.00,  a²+2ab+b² =   9.00,  só a²+b² =   4.50 (falta 2ab =   4.50)
   a = -4.0, b = 2.5 -&gt; (a+b)² =   2.25,  a²+2ab+b² =   2.25,  só a²+b² =  22.25 (falta 2ab = -20.00)

2) Raízes exatas de x² - x - 1/2 = 0:
   a = 1.366025,  b = -0.366025
   a + b   = 1.0000  (dado: 1)
   a² + b² = 2.0000  (dado: 2)
   a * b   = -0.5000  (obtido: -1/2 = -0.5)
   a³ + b³ = 2.5000  (obtido:  5/2 =  2.5)</pre>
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
    <pre><code># 1) (a + b)² = a² + 2ab + b² vale para reais quaisquer (inclusive negativos)
pares &lt;- list(c(5.0, 3.0), c(1.5, 1.5), c(-4.0, 2.5))
cat("1) Identidade (a + b)² vs. a² + 2ab + b² e o erro sem 2ab:\n")
for (p in pares) {
  a &lt;- p[1]; b &lt;- p[2]
  lhs  &lt;- (a + b)^2
  rhs  &lt;- a^2 + 2 * a * b + b^2
  erro &lt;- a^2 + b^2
  cat(sprintf("   a = %4.1f, b = %3.1f -&gt; (a+b)² = %6.2f,  a²+2ab+b² = %6.2f,  só a²+b² = %6.2f (falta 2ab = %6.2f)\n",
              a, b, lhs, rhs, erro, 2 * a * b))
}

# 2) Conferência direta do exercício resolvido: raízes de x² - x - 1/2 = 0
a &lt;- (1 + sqrt(3)) / 2
b &lt;- (1 - sqrt(3)) / 2
cat("\n2) Raízes exatas de x² - x - 1/2 = 0:\n")
cat(sprintf("   a = %.6f,  b = %.6f\n", a, b))
cat(sprintf("   a + b   = %.4f  (dado: 1)\n", a + b))
cat(sprintf("   a² + b² = %.4f  (dado: 2)\n", a^2 + b^2))
cat(sprintf("   a * b   = %.4f  (obtido: -1/2 = -0.5)\n", a * b))
cat(sprintf("   a³ + b³ = %.4f  (obtido:  5/2 =  2.5)\n", a^3 + b^3))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Identidade (a + b)² vs. a² + 2ab + b² e o erro sem 2ab:
   a =  5.0, b = 3.0 -&gt; (a+b)² =  64.00,  a²+2ab+b² =  64.00,  só a²+b² =  34.00 (falta 2ab =  30.00)
   a =  1.5, b = 1.5 -&gt; (a+b)² =   9.00,  a²+2ab+b² =   9.00,  só a²+b² =   4.50 (falta 2ab =   4.50)
   a = -4.0, b = 2.5 -&gt; (a+b)² =   2.25,  a²+2ab+b² =   2.25,  só a²+b² =  22.25 (falta 2ab = -20.00)

2) Raízes exatas de x² - x - 1/2 = 0:
   a = 1.366025,  b = -0.366025
   a + b   = 1.0000  (dado: 1)
   a² + b² = 2.0000  (dado: 2)
   a * b   = -0.5000  (obtido: -1/2 = -0.5)
   a³ + b³ = 2.5000  (obtido:  5/2 =  2.5)</pre>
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

# 1) (a + b)² = a² + 2ab + b² vale para reais quaisquer (inclusive negativos)
print("1) Identidade (a + b)² vs. a² + 2ab + b² e o erro sem 2ab:")
for a, b in ((5.0, 3.0), (1.5, 1.5), (-4.0, 2.5)):
    lhs  = (a + b) ** 2
    rhs  = a**2 + 2 * a * b + b**2
    erro = a**2 + b**2
    print(f"   a = {a:4.1f}, b = {b:3.1f} -&gt; (a+b)² = {lhs:6.2f},  a²+2ab+b² = {rhs:6.2f},  só a²+b² = {erro:6.2f} (falta 2ab = {2*a*b:6.2f})")

# 2) Conferência direta do exercício resolvido: raízes de x² - x - 1/2 = 0
a = (1 + math.sqrt(3)) / 2
b = (1 - math.sqrt(3)) / 2
print("\n2) Raízes exatas de x² - x - 1/2 = 0:")
print(f"   a = {a:.6f},  b = {b:.6f}")
print(f"   a + b   = {a + b:.4f}  (dado: 1)")
print(f"   a² + b² = {a**2 + b**2:.4f}  (dado: 2)")
print(f"   a * b   = {a * b:.4f}  (obtido: -1/2 = -0.5)")
print(f"   a³ + b³ = {a**3 + b**3:.4f}  (obtido:  5/2 =  2.5)")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Identidade (a + b)² vs. a² + 2ab + b² e o erro sem 2ab:
   a =  5.0, b = 3.0 -&gt; (a+b)² =  64.00,  a²+2ab+b² =  64.00,  só a²+b² =  34.00 (falta 2ab =  30.00)
   a =  1.5, b = 1.5 -&gt; (a+b)² =   9.00,  a²+2ab+b² =   9.00,  só a²+b² =   4.50 (falta 2ab =   4.50)
   a = -4.0, b = 2.5 -&gt; (a+b)² =   2.25,  a²+2ab+b² =   2.25,  só a²+b² =  22.25 (falta 2ab = -20.00)

2) Raízes exatas de x² - x - 1/2 = 0:
   a = 1.366025,  b = -0.366025
   a + b   = 1.0000  (dado: 1)
   a² + b² = 2.0000  (dado: 2)
   a * b   = -0.5000  (obtido: -1/2 = -0.5)
   a³ + b³ = 2.5000  (obtido:  5/2 =  2.5)</pre>
</div>
  </div>
</div>

---

## 9. O que dá errado na prática (armadilhas comuns)

1. **Esquecer o termo $2ab$:** para números reais $a$ e $b$, temos $(a + b)^2 = a^2 + b^2$ **se, e somente se, $a = 0$ ou $b = 0$** (provado em Lean). Sempre que ambos são diferentes de zero, omitir $2ab$ erra exatamente por $2ab$: por exemplo, $(3 + 4)^2 = 49$, mas $3^2 + 4^2 = 25$ (falta $2 \cdot 3 \cdot 4 = 24$).
2. **Trocar o sinal de $b^2$ em $(a - b)^2$:** o último termo é **$+b^2$**, nunca $-b^2$, porque $(-b)^2 = +b^2$. Assim, $(x - 3)^2 = x^2 - 6x + 9$, não $x^2 - 6x - 9$.
3. **Esquecer o expoente no coeficiente:** em $(2x - 5)^2$, o primeiro termo é $(2x)^2 = 4x^2$, não $2x^2$.
4. **Distribuir o sinal de menos de forma incompleta:** em $(3x + 1)^2 - (3x - 1)^2$, o sinal negativo na frente do segundo parêntese troca o sinal de **todos** os termos internos ($-9x^2 + 6x - 1$).
5. **Tentar fatorar soma de quadrados nos reais:** $x^2 - 49 = (x + 7)(x - 7)$ fatora, mas $x^2 + 49$ **não** se fatora em polinômios reais de grau $1$ (pois $x^2 + 49 \geq 49 > 0$ para todo $x \in \mathbb{R}$).

---

## 10. Resumo

- **Quadrado da soma:** $(a + b)^2 = a^2 + 2ab + b^2$. Para $a, b > 0$, é a soma das áreas de quatro regiões dentro de um quadrado de lado $a + b$; pela distributiva, vale para quaisquer $a, b \in \mathbb{R}$.
- **Identidades irmãs:** $(a - b)^2 = a^2 - 2ab + b^2$, $(a + b)(a - b) = a^2 - b^2$ e $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$.
- **Ciclo da álgebra:** produtos notáveis expandem, fatoração reverte e as relações de Girard ($r_1 + r_2 = -p$, $r_1 r_2 = q$ em $x^2 + px + q$) conectam coeficientes e raízes.
- **Armadilha clássica:** $(a + b)^2 = a^2 + b^2$ só acontece quando $a = 0$ ou $b = 0$.

---

## 11. Referências

- Euclides. *The Thirteen Books of Euclid's Elements*, Vol. 1 (trad. e comentários de T. L. Heath). 2ª ed., Dover Publications, 1956. (Livro II, Proposição 4: versão geométrica de $(a + b)^2 = a^2 + 2ab + b^2$.)
- Girard, A. (1629). *Invention nouvelle en l'algèbre*. Willem Blaeu, Amsterdã. (Relações entre raízes e coeficientes de polinômios e somas de potências das raízes.)
- Lima, E. L., Carvalho, P. C. P., Wagner, E., & Morgado, A. C. (2016). *A Matemática do Ensino Médio*, Vol. 1. 11ª ed. Sociedade Brasileira de Matemática (SBM).
- Stewart, J. (2016). *Calculus: Early Transcendentals*. 8th ed. Cengage Learning.
