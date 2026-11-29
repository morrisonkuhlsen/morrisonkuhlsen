---
layout: post
image: /assets/images/algebra1.avif
title: "Binomial Squared: the geometric proof of (a+b)² = a² + 2ab + b²"
categories: [ALGEBRA, MATHEMATICS]
lang: en
tags: [Algebra, Mathematics, Julia, R, Python, Lean]
ref: binomio-quadrado
author: dante-bertuzzi
description: "Understand why (a + b)² = a² + 2ab + b² with interactive geometric gadgets, algebraic proof, Vieta's formulas, factoring and 12 worked examples."
mathjax: true
---

Almost everyone memorizes $(a + b)^2 = a^2 + 2ab + b^2$ in school — and, in a hurry, writes $(a + b)^2 = a^2 + b^2$, dropping the $2ab$ term. Once you see this identity as the area of a square split into four pieces, that mistake practically vanishes: you cannot overlook the two rectangles that complete the figure.

In this post, we walk through the geometric proof (which already appears in Euclid's *Elements*, Book II, Proposition 4) with interactive gadgets, the algebraic proof valid for all real numbers, the classic problem of finding $a^3 + b^3$ from $a + b$ and $a^2 + b^2$, the link between special products, factoring, and Vieta's formulas (Girard's relations), 12 step-by-step worked examples, checks in Julia, R, and Python, and formal Lean proofs (`provas/Provas/ProdutosNotaveis.lean`).

---

## 1. The geometric idea (for $a > 0$ and $b > 0$)

Imagine two positive lengths $a > 0$ and $b > 0$, laid end to end to form a segment of length $a + b$. Building a square of side $a + b$ gives a total area of $(a + b)^2$.

Split that square into four regions with one vertical cut and one horizontal cut at the boundary between $a$ and $b$:

- one square of side $a$, with area $a^2$;
- one square of side $b$, with area $b^2$;
- **two** rectangles of sides $a$ and $b$, each with area $ab$.

Because the four pieces cover the whole square without overlap, the total area is the sum of the four areas:

$$
(a + b)^2 = a^2 + ab + ab + b^2 = a^2 + 2ab + b^2.
$$

### Interactive gadget

Move the sliders below to change $a$ and $b$ and watch the total area and all four pieces update together:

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
        <input class="bn-slider" type="range" id="slider-a" aria-label="Value of a" min="1" max="10" step="0.5" value="5" />
      </div>
      <div class="bn-field">
        <label class="bn-label" for="slider-b">
          <span><em>b</em></span>
          <span id="val-b">3</span>
        </label>
        <input class="bn-slider" type="range" id="slider-b" aria-label="Value of b" min="1" max="10" step="0.5" value="3" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="line1" class="bn-main"></div>
        <div id="line2" class="bn-sub"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="binom-canvas" width="220" height="220"></canvas>
      <div class="bn-caption">square of side (a + b)</div>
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
  return String(r);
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

## 2. Algebraic proof (for all real numbers)

The geometric proof assumes $a > 0$ and $b > 0$ because lengths and areas are positive. The algebraic identity, however, holds for **any** real numbers $a$ and $b$ — positive, negative, or zero (in fact, in any commutative ring; proved in Lean in `provas/Provas/ProdutosNotaveis.lean`).

By the definition of squaring and the distributive law:

$$
\begin{aligned}
(a + b)^2 &= (a + b)(a + b) \\
&= a(a + b) + b(a + b) \\
&= a^2 + ab + ba + b^2.
\end{aligned}
$$

Because multiplication of real numbers is commutative ($ab = ba$), the two middle terms combine: $ab + ba = ab + ab = 2ab$. Therefore:

$$
(a + b)^2 = a^2 + 2ab + b^2.
$$

---

## 3. Where the identity appears in Calculus

The square of a binomial shows up constantly when simplifying expressions, computing derivatives from the definition, and setting up integrals (the algebraic identities below are proved in Lean):

| Situation | Application |
|---|---|
| Completing the square | $x^2 + 6x = (x + 3)^2 - 9$ |
| Factoring | $x^2 + 2x + 1 = (x + 1)^2$ |
| [Limits](/limits/) and difference quotient | $\lim_{h \to 0}\dfrac{(x + h)^2 - x^2}{h} = \lim_{h \to 0}(2x + h) = 2x$ |
| Integrals | $\int (x + 1)^2\,dx = \int (x^2 + 2x + 1)\,dx = \dfrac{x^3}{3} + x^2 + x + C$ |

---

## 4. Worked exercise (step by step)

> **Problem:** given $a + b = 1$ and $a^2 + b^2 = 2$ (with $a, b \in \mathbb{R}$), compute $a^3 + b^3$.

Notice that we do not need to find $a$ and $b$ individually. Combining two special products — the square of a sum and the cube of a sum — is enough (the complete result is proved in Lean).

### Step 1: find the product $ab$

Start from $(a + b)^2 = a^2 + b^2 + 2ab$.

- **Given:** $a + b = 1$ and $a^2 + b^2 = 2$.
- **Substitution:**

$$
\begin{aligned}
(1)^2 &= 2 + 2ab \\
1 &= 2 + 2ab.
\end{aligned}
$$

- **Solving for $ab$:** subtract $2$ from both sides and divide by $2$:

$$
\begin{aligned}
1 - 2 &= 2ab \\
-1 &= 2ab \\
ab &= -\frac{1}{2}.
\end{aligned}
$$

### Step 2: write $a^3 + b^3$ in terms of $a + b$ and $ab$

Expand the cube of a sum $(a + b)^3 = (a + b)(a + b)^2$ (proved in Lean):

$$
\begin{aligned}
(a + b)^3 &= (a + b)(a^2 + 2ab + b^2) \\
&= a(a^2 + 2ab + b^2) + b(a^2 + 2ab + b^2) \\
&= (a^3 + 2a^2b + ab^2) + (a^2b + 2ab^2 + b^3) \\
&= a^3 + 3a^2b + 3ab^2 + b^3.
\end{aligned}
$$

Factor $3ab$ out of the two middle terms: $3a^2b + 3ab^2 = 3ab(a + b)$, so:

$$
(a + b)^3 = a^3 + b^3 + 3ab(a + b).
$$

Subtract $3ab(a + b)$ from both sides:

$$
a^3 + b^3 = (a + b)^3 - 3ab(a + b).
$$

### Step 3: substitute the known values

Using $a + b = 1$ (given) and $ab = -\dfrac{1}{2}$ (from Step 1):

$$
\begin{aligned}
a^3 + b^3 &= (1)^3 - 3\!\left(-\frac{1}{2}\right)(1) \\
&= 1 + \frac{3}{2} \\
&= \frac{2}{2} + \frac{3}{2} = \frac{5}{2} = 2.5.
\end{aligned}
$$

### Step 4: checking with Vieta's formulas (Girard's relations)

If $a$ and $b$ are the roots of a **monic polynomial** of degree $2$ (leading coefficient $1$), it factors as:

$$
(x - a)(x - b) = x^2 - (a + b)x + ab = 0.
$$

Comparing with $x^2 + px + q = 0$ yields **Vieta's formulas** (also known as Girard's relations; proved in Lean):

$$
a + b = -p \quad \text{(sum of roots)}, \qquad ab = q \quad \text{(product of roots)}.
$$

Substituting $a + b = 1$ and $ab = -\dfrac{1}{2}$, the polynomial whose roots are $a$ and $b$ is:

$$
x^2 - x - \frac{1}{2} = 0.
$$

(Note that its discriminant is $\Delta = (-1)^2 - 4(1)(-1/2) = 1 + 2 = 3 > 0$, confirming that two real numbers $a = \frac{1 + \sqrt{3}}{2}$ and $b = \frac{1 - \sqrt{3}}{2}$ indeed satisfy the problem.)

Isolate $x^2$ in the equation and multiply both sides by $x$:

$$
x^2 = x + \frac{1}{2} \implies x^3 = x^2 + \frac{x}{2}.
$$

Since this holds for both $x = a$ and $x = b$, add the two equations:

$$
a^3 + b^3 = \left(a^2 + \frac{a}{2}\right) + \left(b^2 + \frac{b}{2}\right) = (a^2 + b^2) + \frac{a + b}{2} = 2 + \frac{1}{2} = \frac{5}{2}.
$$

Both methods agree on $\dfrac{5}{2}$.

---

## 5. Special products, factoring, and Vieta's formulas: the cycle

These three tools form a single cycle: **special products** expand, **factoring** reverses the expansion, and **Vieta's formulas** show how the roots sit inside the coefficients.

1. **Special products (factored to expanded form):** fixed-pattern products, proved in Lean for all real numbers:

$$
\begin{aligned}
(a + b)^2 &= a^2 + 2ab + b^2, \\
(a - b)^2 &= a^2 - 2ab + b^2, \\
(a + b)(a - b) &= a^2 - b^2.
\end{aligned}
$$

2. **Factoring (the reverse direction):** given an expanded polynomial, find factors whose product reproduces it — for instance, $x^2 - 5x + 6 = (x - 2)(x - 3)$.
3. **Vieta's formulas (the bridge):** in a monic quadratic $x^2 + px + q$, the coefficients directly encode the sum and product of the roots ($r_1 + r_2 = -p$ and $r_1 r_2 = q$). Factoring as $(x - r_1)(x - r_2)$ and expanding by distribution brings back $x^2 - (r_1 + r_2)x + r_1 r_2 = x^2 + px + q$.

---

## 6. Worked examples: special products

### Example 1 — Square of a sum: $(x + 3)^2$

Apply $(a + b)^2 = a^2 + 2ab + b^2$ with $a = x$ and $b = 3$:

$$
(x + 3)^2 = x^2 + 2 \cdot x \cdot 3 + 3^2 = x^2 + 6x + 9.
$$

<div id="g1" class="bn-gadget">
  <div class="bn-formula">$(x + 3)^2 = x^2 + 6x + 9$</div>
  <div class="bn-row">
    <div class="bn-controls">
      <div class="bn-field">
        <label class="bn-label" for="g1-sx"><span><em>x</em></span><span id="g1-vx">5</span></label>
        <input class="bn-slider" type="range" id="g1-sx" aria-label="Value of x in Example 1" min="1" max="10" step="0.5" value="5" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="g1-l1" class="bn-main"></div>
        <div id="g1-l2" class="bn-sub"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="g1-c" width="190" height="190"></canvas>
      <div class="bn-caption">square of side (x + 3)</div>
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

### Example 2 — Square of a difference: $(2x - 5)^2$

Apply $(a - b)^2 = a^2 - 2ab + b^2$ with $a = 2x$ and $b = 5$:

$$
(2x - 5)^2 = (2x)^2 - 2 \cdot (2x) \cdot 5 + 5^2 = 4x^2 - 20x + 25.
$$

For the area visualization below, we use $x \geq 3$ so the remaining side $2x - 5$ stays positive (the algebraic identity holds for every $x \in \mathbb{R}$):

<div id="g2" class="bn-gadget">
  <div class="bn-formula">$(2x - 5)^2 = 4x^2 - 20x + 25$</div>
  <div class="bn-row">
    <div class="bn-controls">
      <div class="bn-field">
        <label class="bn-label" for="g2-sx"><span><em>x</em></span><span id="g2-vx">5</span></label>
        <input class="bn-slider" type="range" id="g2-sx" aria-label="Value of x in Example 2" min="3" max="9" step="0.5" value="5" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="g2-l1" class="bn-main"></div>
        <div id="g2-l2" class="bn-sub"></div>
        <div id="g2-l3" class="bn-note"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="g2-c" width="190" height="190"></canvas>
      <div class="bn-caption">outer square of side 2x (for x &ge; 3)</div>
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
    l3.textContent = 'Total area (2x)² = ' + f(a * a, 2) + ' = ' + f(res, 2) + ' + 2·' + f(strip, 2) + ' + 25';
    draw(x);
  }
  sx.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();
})();
</script>

### Example 3 — Product of sum and difference: $(x + 7)(x - 7)$

Apply $(a + b)(a - b) = a^2 - b^2$ with $a = x$ and $b = 7$:

$$
(x + 7)(x - 7) = x^2 - 7^2 = x^2 - 49.
$$

To visualize the difference of areas below, we use $x \geq 8$ so the $7 \times 7$ corner fits inside the $x \times x$ square:

<div id="g3" class="bn-gadget">
  <div class="bn-formula">$(x + 7)(x - 7) = x^2 - 49$</div>
  <div class="bn-row">
    <div class="bn-controls">
      <div class="bn-field">
        <label class="bn-label" for="g3-sx"><span><em>x</em></span><span id="g3-vx">10</span></label>
        <input class="bn-slider" type="range" id="g3-sx" aria-label="Value of x in Example 3" min="8" max="15" step="0.5" value="10" />
      </div>
      <div class="bn-readout" aria-live="polite">
        <div id="g3-l1" class="bn-main"></div>
        <div id="g3-l2" class="bn-sub"></div>
        <div id="g3-l3" class="bn-note"></div>
      </div>
    </div>
    <div class="bn-vis">
      <canvas id="g3-c" width="190" height="190"></canvas>
      <div class="bn-caption">square x² minus 7² corner (red)</div>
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
    l3.textContent = 'L-shape: x(x − 7) + 7(x − 7) = ' + f(x * (x - 7), 2) + ' + ' + f(7 * (x - 7), 2) + ' = ' + f(res, 2);
    draw(x);
  }
  sx.addEventListener('input', update);
  window.__bnDrawers.push(update);
  update();
})();
</script>

### Example 4 — Cube of a sum: $(x + 2)^3$

Expand using $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ with $a = x$ and $b = 2$:

$$
(x + 2)^3 = x^3 + 3 \cdot x^2 \cdot 2 + 3 \cdot x \cdot 2^2 + 2^3 = x^3 + 6x^2 + 12x + 8.
$$

<div id="g4" class="bn-gadget">
  <div class="bn-formula">$(x + 2)^3 = x^3 + 6x^2 + 12x + 8$</div>
  <div class="bn-field" style="max-width: 320px;">
    <label class="bn-label" for="g4-sx"><span><em>x</em></span><span id="g4-vx">4</span></label>
    <input class="bn-slider" type="range" id="g4-sx" aria-label="Value of x in Example 4" min="1" max="8" step="0.5" value="4" />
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

### Example 5 — Difference of conjugate squares: $(3x + 1)^2 - (3x - 1)^2$

Expand each square separately:

$$
\begin{aligned}
(3x + 1)^2 &= 9x^2 + 6x + 1, \\
(3x - 1)^2 &= 9x^2 - 6x + 1.
\end{aligned}
$$

Subtract carefully, distributing the minus sign across the entire second parenthesis:

$$
\begin{aligned}
(3x + 1)^2 - (3x - 1)^2 &= (9x^2 + 6x + 1) - (9x^2 - 6x + 1) \\
&= 9x^2 + 6x + 1 - 9x^2 + 6x - 1 \\
&= 12x.
\end{aligned}
$$

(This is a special case of $(a + b)^2 - (a - b)^2 = 4ab$, proved in Lean, with $a = 3x$ and $b = 1$: $4 \cdot 3x \cdot 1 = 12x$.)

<div id="g5" class="bn-gadget">
  <div class="bn-formula">$(3x + 1)^2 - (3x - 1)^2 = 12x$</div>
  <div class="bn-field" style="max-width: 320px;">
    <label class="bn-label" for="g5-sx"><span><em>x</em></span><span id="g5-vx">3</span></label>
    <input class="bn-slider" type="range" id="g5-sx" aria-label="Value of x in Example 5" min="1" max="8" step="0.5" value="3" />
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

## 7. Worked examples: algebraic factoring

All seven factorizations below are proved in Lean (`provas/Provas/ProdutosNotaveis.lean`).

### Example 6 — Greatest common factor: $6x^2 + 9x$

The greatest common factor of $6x^2 = 3x \cdot 2x$ and $9x = 3x \cdot 3$ is $3x$:

$$
6x^2 + 9x = 3x \cdot 2x + 3x \cdot 3 = 3x(2x + 3).
$$

**Check:** $3x \cdot 2x + 3x \cdot 3 = 6x^2 + 9x$.

### Example 7 — Perfect square trinomial: $x^2 + 10x + 25$

Match the pattern $a^2 + 2ab + b^2$ with $a = x$ and $b = 5$, checking the middle term ($2ab = 2 \cdot x \cdot 5 = 10x$) and the constant ($b^2 = 5^2 = 25$):

$$
x^2 + 10x + 25 = (x + 5)^2.
$$

### Example 8 — Difference of squares: $4x^2 - 49$

Match $a^2 - b^2$ with $a = 2x$ (since $(2x)^2 = 4x^2$) and $b = 7$ (since $7^2 = 49$):

$$
4x^2 - 49 = (2x + 7)(2x - 7).
$$

### Example 9 — General monic trinomial: $x^2 - 7x + 12$

By Vieta's formulas, look for $r_1$ and $r_2$ with $r_1 + r_2 = 7$ and $r_1 \cdot r_2 = 12$:

| Pair $(r_1, r_2)$ | Sum $r_1 + r_2$ | Product $r_1 \cdot r_2$ |
|---|---|---|
| $1$ and $12$ | $13$ | $12$ |
| $2$ and $6$ | $8$ | $12$ |
| $3$ and $4$ | $7$ | $12$ |

So $r_1 = 3$ and $r_2 = 4$, giving:

$$
x^2 - 7x + 12 = (x - 3)(x - 4).
$$

**Check:** $(x - 3)(x - 4) = x^2 - 4x - 3x + 12 = x^2 - 7x + 12$.

### Example 10 — Non-monic trinomial ($a \neq 1$): $2x^2 + 7x + 3$

Use the $ac$-method: $a \cdot c = 2 \cdot 3 = 6$. Look for two numbers with sum $7$ (the $x$-coefficient) and product $6$: they are $1$ and $6$. Split $7x = x + 6x$ and factor by grouping:

$$
\begin{aligned}
2x^2 + 7x + 3 &= 2x^2 + x + 6x + 3 \\
&= x(2x + 1) + 3(2x + 1) \\
&= (2x + 1)(x + 3).
\end{aligned}
$$

**Check:** $(2x + 1)(x + 3) = 2x^2 + 6x + x + 3 = 2x^2 + 7x + 3$.

### Example 11 — Sum of cubes: $x^3 + 8$

Apply the sum-of-cubes identity $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$ (proved in Lean) with $a = x$ and $b = 2$ ($2^3 = 8$):

$$
x^3 + 8 = x^3 + 2^3 = (x + 2)(x^2 - 2x + 4).
$$

**Check:** $(x + 2)(x^2 - 2x + 4) = x^3 - 2x^2 + 4x + 2x^2 - 4x + 8 = x^3 + 8$.

### Example 12 — Two-step factoring: $3x^3 - 12x$

1. **Common factor:** pull out $3x$: $3x^3 - 12x = 3x(x^2 - 4)$.
2. **Difference of squares:** $x^2 - 4 = (x + 2)(x - 2)$.

$$
3x^3 - 12x = 3x(x + 2)(x - 2).
$$

---

## 8. Checking on a computer (Julia, R, and Python)

The block below tests $(a + b)^2 = a^2 + 2ab + b^2$ on negative numbers too (where the area diagram no longer applies), measures the error of dropping $2ab$, and verifies the Section 4 exercise directly on the exact roots $a = \frac{1 + \sqrt{3}}{2}$ and $b = \frac{1 - \sqrt{3}}{2}$.

<div class="code-tabs">
  <div class="code-tab" data-lang="julia">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Julia</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copy
    </button>
  </div>
  <div class="code-content">
    <pre><code>using Printf

# 1) (a + b)² = a² + 2ab + b² holds for all reals (including negatives)
println("1) Identity (a + b)² vs. a² + 2ab + b² and the error without 2ab:")
for (a, b) in ((5.0, 3.0), (1.5, 1.5), (-4.0, 2.5))
    lhs  = (a + b)^2
    rhs  = a^2 + 2a*b + b^2
    miss = a^2 + b^2
    @printf("   a = %4.1f, b = %3.1f -&gt; (a+b)² = %6.2f,  a²+2ab+b² = %6.2f,  only a²+b² = %6.2f (missing 2ab = %6.2f)\n",
            a, b, lhs, rhs, miss, 2a*b)
end

# 2) Direct check of the worked exercise: roots of x² - x - 1/2 = 0
a = (1 + sqrt(3)) / 2
b = (1 - sqrt(3)) / 2
println("\n2) Exact roots of x² - x - 1/2 = 0:")
@printf("   a = %.6f,  b = %.6f\n", a, b)
@printf("   a + b   = %.4f  (given: 1)\n", a + b)
@printf("   a² + b² = %.4f  (given: 2)\n", a^2 + b^2)
@printf("   a * b   = %.4f  (found: -1/2 = -0.5)\n", a * b)
@printf("   a³ + b³ = %.4f  (found:  5/2 =  2.5)\n", a^3 + b^3)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Identity (a + b)² vs. a² + 2ab + b² and the error without 2ab:
   a =  5.0, b = 3.0 -&gt; (a+b)² =  64.00,  a²+2ab+b² =  64.00,  only a²+b² =  34.00 (missing 2ab =  30.00)
   a =  1.5, b = 1.5 -&gt; (a+b)² =   9.00,  a²+2ab+b² =   9.00,  only a²+b² =   4.50 (missing 2ab =   4.50)
   a = -4.0, b = 2.5 -&gt; (a+b)² =   2.25,  a²+2ab+b² =   2.25,  only a²+b² =  22.25 (missing 2ab = -20.00)

2) Exact roots of x² - x - 1/2 = 0:
   a = 1.366025,  b = -0.366025
   a + b   = 1.0000  (given: 1)
   a² + b² = 2.0000  (given: 2)
   a * b   = -0.5000  (found: -1/2 = -0.5)
   a³ + b³ = 2.5000  (found:  5/2 =  2.5)</pre>
</div>
  </div>
  <div class="code-tab" data-lang="r">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">R</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copy
    </button>
  </div>
  <div class="code-content">
    <pre><code># 1) (a + b)² = a² + 2ab + b² holds for all reals (including negatives)
pairs &lt;- list(c(5.0, 3.0), c(1.5, 1.5), c(-4.0, 2.5))
cat("1) Identity (a + b)² vs. a² + 2ab + b² and the error without 2ab:\n")
for (p in pairs) {
  a &lt;- p[1]; b &lt;- p[2]
  lhs  &lt;- (a + b)^2
  rhs  &lt;- a^2 + 2 * a * b + b^2
  miss &lt;- a^2 + b^2
  cat(sprintf("   a = %4.1f, b = %3.1f -&gt; (a+b)² = %6.2f,  a²+2ab+b² = %6.2f,  only a²+b² = %6.2f (missing 2ab = %6.2f)\n",
              a, b, lhs, rhs, miss, 2 * a * b))
}

# 2) Direct check of the worked exercise: roots of x² - x - 1/2 = 0
a &lt;- (1 + sqrt(3)) / 2
b &lt;- (1 - sqrt(3)) / 2
cat("\n2) Exact roots of x² - x - 1/2 = 0:\n")
cat(sprintf("   a = %.6f,  b = %.6f\n", a, b))
cat(sprintf("   a + b   = %.4f  (given: 1)\n", a + b))
cat(sprintf("   a² + b² = %.4f  (given: 2)\n", a^2 + b^2))
cat(sprintf("   a * b   = %.4f  (found: -1/2 = -0.5)\n", a * b))
cat(sprintf("   a³ + b³ = %.4f  (found:  5/2 =  2.5)\n", a^3 + b^3))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Identity (a + b)² vs. a² + 2ab + b² and the error without 2ab:
   a =  5.0, b = 3.0 -&gt; (a+b)² =  64.00,  a²+2ab+b² =  64.00,  only a²+b² =  34.00 (missing 2ab =  30.00)
   a =  1.5, b = 1.5 -&gt; (a+b)² =   9.00,  a²+2ab+b² =   9.00,  only a²+b² =   4.50 (missing 2ab =   4.50)
   a = -4.0, b = 2.5 -&gt; (a+b)² =   2.25,  a²+2ab+b² =   2.25,  only a²+b² =  22.25 (missing 2ab = -20.00)

2) Exact roots of x² - x - 1/2 = 0:
   a = 1.366025,  b = -0.366025
   a + b   = 1.0000  (given: 1)
   a² + b² = 2.0000  (given: 2)
   a * b   = -0.5000  (found: -1/2 = -0.5)
   a³ + b³ = 2.5000  (found:  5/2 =  2.5)</pre>
</div>
  </div>
  <div class="code-tab" data-lang="python">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Python</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copy
    </button>
  </div>
  <div class="code-content">
    <pre><code>import math

# 1) (a + b)² = a² + 2ab + b² holds for all reals (including negatives)
print("1) Identity (a + b)² vs. a² + 2ab + b² and the error without 2ab:")
for a, b in ((5.0, 3.0), (1.5, 1.5), (-4.0, 2.5)):
    lhs  = (a + b) ** 2
    rhs  = a**2 + 2 * a * b + b**2
    miss = a**2 + b**2
    print(f"   a = {a:4.1f}, b = {b:3.1f} -&gt; (a+b)² = {lhs:6.2f},  a²+2ab+b² = {rhs:6.2f},  only a²+b² = {miss:6.2f} (missing 2ab = {2*a*b:6.2f})")

# 2) Direct check of the worked exercise: roots of x² - x - 1/2 = 0
a = (1 + math.sqrt(3)) / 2
b = (1 - math.sqrt(3)) / 2
print("\n2) Exact roots of x² - x - 1/2 = 0:")
print(f"   a = {a:.6f},  b = {b:.6f}")
print(f"   a + b   = {a + b:.4f}  (given: 1)")
print(f"   a² + b² = {a**2 + b**2:.4f}  (given: 2)")
print(f"   a * b   = {a * b:.4f}  (found: -1/2 = -0.5)")
print(f"   a³ + b³ = {a**3 + b**3:.4f}  (found:  5/2 =  2.5)")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Identity (a + b)² vs. a² + 2ab + b² and the error without 2ab:
   a =  5.0, b = 3.0 -&gt; (a+b)² =  64.00,  a²+2ab+b² =  64.00,  only a²+b² =  34.00 (missing 2ab =  30.00)
   a =  1.5, b = 1.5 -&gt; (a+b)² =   9.00,  a²+2ab+b² =   9.00,  only a²+b² =   4.50 (missing 2ab =   4.50)
   a = -4.0, b = 2.5 -&gt; (a+b)² =   2.25,  a²+2ab+b² =   2.25,  only a²+b² =  22.25 (missing 2ab = -20.00)

2) Exact roots of x² - x - 1/2 = 0:
   a = 1.366025,  b = -0.366025
   a + b   = 1.0000  (given: 1)
   a² + b² = 2.0000  (given: 2)
   a * b   = -0.5000  (found: -1/2 = -0.5)
   a³ + b³ = 2.5000  (found:  5/2 =  2.5)</pre>
</div>
  </div>
</div>

---

## 9. What goes wrong in practice (common pitfalls)

1. **Dropping the $2ab$ term:** for real numbers $a$ and $b$, $(a + b)^2 = a^2 + b^2$ holds **if and only if $a = 0$ or $b = 0$** (proved in Lean). Whenever both are non-zero, omitting $2ab$ misses the true answer by exactly $2ab$: for instance, $(3 + 4)^2 = 49$, whereas $3^2 + 4^2 = 25$ (off by $2 \cdot 3 \cdot 4 = 24$).
2. **Flipping the sign of $b^2$ in $(a - b)^2$:** the final term is **$+b^2$**, never $-b^2$, because $(-b)^2 = +b^2$. Thus $(x - 3)^2 = x^2 - 6x + 9$, not $x^2 - 6x - 9$.
3. **Forgetting to square the coefficient:** in $(2x - 5)^2$, the leading term is $(2x)^2 = 4x^2$, not $2x^2$.
4. **Distributing a leading minus sign only halfway:** in $(3x + 1)^2 - (3x - 1)^2$, the minus sign before the second parenthesis flips the sign of **every** term inside ($-9x^2 + 6x - 1$).
5. **Trying to factor a sum of squares over the reals:** $x^2 - 49 = (x + 7)(x - 7)$ factors cleanly, but $x^2 + 49$ does **not** factor into degree-$1$ real polynomials (since $x^2 + 49 \geq 49 > 0$ for every $x \in \mathbb{R}$).

---

## 10. Summary

- **Square of a sum:** $(a + b)^2 = a^2 + 2ab + b^2$. For $a, b > 0$, it is the sum of four areas inside a square of side $a + b$; by distribution, it holds for all $a, b \in \mathbb{R}$.
- **Companion identities:** $(a - b)^2 = a^2 - 2ab + b^2$, $(a + b)(a - b) = a^2 - b^2$, and $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$.
- **The algebra cycle:** special products expand, factoring reverses, and Vieta's formulas ($r_1 + r_2 = -p$, $r_1 r_2 = q$ for $x^2 + px + q$) link coefficients and roots.
- **Classic trap:** $(a + b)^2 = a^2 + b^2$ happens only when $a = 0$ or $b = 0$.

---

## 11. References

- Euclid. *The Thirteen Books of Euclid's Elements*, Vol. 1 (trans. and commentary by T. L. Heath). 2nd ed., Dover Publications, 1956. (Book II, Proposition 4: geometric version of $(a + b)^2 = a^2 + 2ab + b^2$.)
- Girard, A. (1629). *Invention nouvelle en l'algèbre*. Willem Blaeu, Amsterdam. (Relations between polynomial roots and coefficients, and power sums of roots.)
- Lima, E. L., Carvalho, P. C. P., Wagner, E., & Morgado, A. C. (2016). *A Matemática do Ensino Médio*, Vol. 1. 11th ed. Sociedade Brasileira de Matemática (SBM). (In Portuguese.)
- Stewart, J. (2016). *Calculus: Early Transcendentals*. 8th ed. Cengage Learning.
