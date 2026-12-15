---
layout: post
image: /assets/images/capa-100-dados.avif
title: "100 dice, 14 calculations: probability by hand, from the first 6 to the Central Limit Theorem"
categories: [PROBABILITY, STATISTICS, JULIA]
tags: [Probability, Simulation, Julia, R, Python]
lang: en
ref: contas-com-100-dados
author: dante-bertuzzi
description: "Fourteen calculations by hand with dice: mean, variance, binomial, geometric, sum of 100 dice, chi-square, half-life, two 6s in a row and Bayes' theorem."
mathjax: true
slug: math-with-100-dice
---

I bought 100 six-sided dice. Dice are the cheapest material there is for learning probability: every calculation in this post can be checked by rolling the dice on a table. There are 14 calculations, from the simplest (the mean of one die) to the ones that only work with many dice (the sum of 100 dice, a fairness test and a "half-life").

Every calculation follows the same script: the data of the problem, the formula, the numbers in place of the letters, the arithmetic one operation at a time, the result and what it means. The code, in Julia, R and Python, checks the arithmetic.

**Assumptions used throughout the post:** each die is fair (all six faces have the same chance, $\frac{1}{6}$) and the rolls are independent (the result of one die changes nothing about the others). Section 11 shows how to test the first assumption with your own dice, and section 14 is the exception: there, one of the 100 dice is loaded.

---

## 1) One die: mean and variance

**Data:** the faces $x = 1, 2, 3, 4, 5, 6$, each with probability $P(x) = \frac{1}{6}$.

**Formulas.** The mean (or expected value) is the sum of each value times its probability:

$$
E[X] = \sum x \cdot P(x).
$$

The variance measures how much the results spread around the mean. Using the shortcut,

$$
\mathrm{Var}(X) = E[X^2] - (E[X])^2,
$$

where $E[X^2] = \sum x^2 \cdot P(x)$. The standard deviation is the square root of the variance, and it is in the same unit as the results (points on the die).

**Calculation, face by face:**

| Face $x$ | $P(x)$ | $x \cdot P(x)$ | $x^2$ | $x^2 \cdot P(x)$ |
|---:|---:|---:|---:|---:|
| 1 | $\dfrac{1}{6}$ | $\dfrac{1}{6}$ | 1 | $\dfrac{1}{6}$ |
| 2 | $\dfrac{1}{6}$ | $\dfrac{2}{6}$ | 4 | $\dfrac{4}{6}$ |
| 3 | $\dfrac{1}{6}$ | $\dfrac{3}{6}$ | 9 | $\dfrac{9}{6}$ |
| 4 | $\dfrac{1}{6}$ | $\dfrac{4}{6}$ | 16 | $\dfrac{16}{6}$ |
| 5 | $\dfrac{1}{6}$ | $\dfrac{5}{6}$ | 25 | $\dfrac{25}{6}$ |
| 6 | $\dfrac{1}{6}$ | $\dfrac{6}{6}$ | 36 | $\dfrac{36}{6}$ |
| **Sum** | **1** | **$\dfrac{21}{6}$** | | **$\dfrac{91}{6}$** |

- $E[X] = \dfrac{21}{6} = 3.5$
- $E[X^2] = \dfrac{91}{6} = 15.1667$
- $(E[X])^2 = \left(\dfrac{21}{6}\right)^2 = \dfrac{441}{36}$

$$
\begin{aligned}
\mathrm{Var}(X) &= \frac{91}{6} - \frac{441}{36} \\
&= \frac{546}{36} - \frac{441}{36} \\
&= \frac{105}{36} = \frac{35}{12} = 2.9167
\end{aligned}
$$

- standard deviation: $\sqrt{\dfrac{35}{12}} = 1.7078$

**Interpretation.** The mean 3.5 is a face that never comes up: it is the balance point of many rolls, not a possible result. Rolling the die many times, the average of the results gets close to 3.5, and each roll is typically about 1.7 points away from it.

## 2) Two dice: the sum

**Data:** two dice; each of the 6 results of the first one pairs with each of the 6 of the second, which gives $6 \times 6 = 36$ combinations, all with the same chance $\frac{1}{36}$.

**Counting.** The table shows the sum of each combination:

| 1st \ 2nd | 1 | 2 | 3 | 4 | 5 | 6 |
|---:|---:|---:|---:|---:|---:|---:|
| **1** | 2 | 3 | 4 | 5 | 6 | 7 |
| **2** | 3 | 4 | 5 | 6 | 7 | 8 |
| **3** | 4 | 5 | 6 | 7 | 8 | 9 |
| **4** | 5 | 6 | 7 | 8 | 9 | 10 |
| **5** | 6 | 7 | 8 | 9 | 10 | 11 |
| **6** | 7 | 8 | 9 | 10 | 11 | 12 |

Counting how many times each sum appears:

| Sum | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Cases | 1 | 2 | 3 | 4 | 5 | 6 | 5 | 4 | 3 | 2 | 1 |
| Probability | 0.0278 | 0.0556 | 0.0833 | 0.1111 | 0.1389 | 0.1667 | 0.1389 | 0.1111 | 0.0833 | 0.0556 | 0.0278 |

The sum 7 is the most likely: $\frac{6}{36} = \frac{1}{6} = 0.1667$. The 2 and the 12 come up in only one way each: $\frac{1}{36} = 0.0278$.

**Mean and variance of the sum.** The mean of a sum is the sum of the means (linearity of expectation): $3.5 + 3.5 = 7$. Since the two dice are independent, the variance of the sum is also the sum of the variances: $\frac{35}{12} + \frac{35}{12} = \frac{70}{12} = \frac{35}{6} = 5.8333$, and the standard deviation is $\sqrt{\frac{35}{6}} = 2.4152$. Both were checked by adding up the 36 combinations one by one (see "Formal proofs").

**Interpretation.** Adding two dice does not give equally likely results, as one die does: the middle values have more combinations. This is the first step of what, with many dice, becomes the normal curve (section 9).

## 3) At least one 6 in four rolls

**Data:** 4 rolls of one die; in each, the chance of **not** getting a 6 is $\frac{5}{6}$.

**Idea.** "At least one 6" includes getting one 6, two, three or four: many cases. It is simpler to compute the opposite, **no 6**, and use the complement rule:

$$
P(\text{at least one 6}) = 1 - P(\text{no 6}).
$$

**Formula.** Since the rolls are independent, the chance of no 6 in all four is the product of the chances for each one:

$$
P(\text{no 6}) = \frac{5}{6}\cdot\frac{5}{6}\cdot\frac{5}{6}\cdot\frac{5}{6} = \left(\frac{5}{6}\right)^4.
$$

**Calculation:**

- $5^4 = 5 \cdot 5 \cdot 5 \cdot 5 = 625$
- $6^4 = 6 \cdot 6 \cdot 6 \cdot 6 = 1{,}296$
- $P(\text{no 6}) = \dfrac{625}{1{,}296} = 0.482253$
- $P(\text{at least one 6}) = 1 - \dfrac{625}{1{,}296} = \dfrac{671}{1{,}296} = 0.517747$

**Result:** 51.77%.

**Interpretation.** In four rolls, getting at least one 6 is slightly more likely than not. Repeating the "roll 4 times" experience many times, about 52 out of every 100 repetitions have a 6.

## 4) Double 6 in 24 throws: two games that look the same

**Data:** 24 throws of **two** dice; in each throw, the chance of the pair (6, 6) is $\frac{1}{36}$ (one combination out of 36), and the chance of **not** getting it is $\frac{35}{36}$.

**Formula** (same reasoning as section 3):

$$
P(\text{at least one double 6}) = 1 - \left(\frac{35}{36}\right)^{24}.
$$

**Calculation.** Here the numbers are too large to write out ($36^{24}$ has 38 digits), so the power was done with a calculator:

- $\dfrac{35}{36} = 0.972222$
- $\left(\dfrac{35}{36}\right)^{24} = 0.508596$
- $1 - 0.508596 = 0.491404$

**Result:** 49.14%.

**Why the two games look the same.** A naive proportion rule would say: the game in section 3 has 4 tries with chance $\frac{1}{6}$, and $4 \times \frac{1}{6} = \frac{2}{3}$; this one has 24 tries with chance $\frac{1}{36}$, and $24 \times \frac{1}{36} = \frac{2}{3}$. Same number, so same chance? No: the true chances are 51.77% and 49.14%, one above and one below 50%.

The rule of multiplying the number of tries by the chance is wrong because it adds up the chances of events that can happen together (a 6 on the 1st **and** on the 2nd roll). With 7 rolls, for example, it would give $\frac{7}{6}$, a "probability" above 1. The complement rule does not have this problem.

## 5) Six dice, six different faces

**Data:** 6 dice rolled at once. Question: what is the chance that all six faces come up, each one once?

**Formula.** Picture the dice landing one at a time. The 1st can show any face ($\frac{6}{6}$); the 2nd must show one of the 5 faces not yet seen ($\frac{5}{6}$); the 3rd, one of the 4 left ($\frac{4}{6}$); and so on until the 6th, which must show the only missing face ($\frac{1}{6}$). By independence:

$$
P(\text{six different faces}) = \frac{6}{6}\cdot\frac{5}{6}\cdot\frac{4}{6}\cdot\frac{3}{6}\cdot\frac{2}{6}\cdot\frac{1}{6} = \frac{6!}{6^6}.
$$

**Calculation:**

- numerator: $6! = 6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 720$
- denominator: $6^6 = 46{,}656$
- $\dfrac{720}{46{,}656} = \dfrac{5}{324} = 0.015432$

The running product, die by die: 1, 0.833333, 0.555556, 0.277778, 0.092593, 0.015432.

**Result:** 1.54%, or about 1 roll in 65.

**And with 7 dice?** The chance that all faces are different is zero: there are 7 dice and only 6 faces, so at least two faces must repeat (pigeonhole principle). It is the same calculation as the [birthday paradox](/birthday-paradox/), with 6 "days" instead of 365.

The calculations in sections 2 to 5 can be checked without any formula, by listing every case on the computer: the 36 combinations of two dice and the 46,656 throws of six dice.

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

# Section 2: the 36 combinations of two dice, counted one by one
counts = zeros(Int, 12)
for a in 1:6, b in 1:6
    counts[a + b] += 1
end
for s in 2:12
    @printf("sum %2d: %d of 36 = %.4f\n", s, counts[s], counts[s] / 36)
end

# Sections 3 and 4: complement rule, with exact fractions
one_six_in_4 = 1 - (5 // 6)^4
double_six_in_24 = 1 - (big(35) // 36)^24
@printf("\nAt least one 6 in 4 rolls:          %.4f\n", one_six_in_4)
@printf("At least one double 6 in 24 throws: %.4f\n", double_six_in_24)

# Section 5: the 6^6 = 46,656 throws of six dice, counting those with six different faces
different = count(allunique(j) for j in Iterators.product(ntuple(_ -&gt; 1:6, 6)...))
@printf("\nSix dice with different faces: %d of %d = %.4f\n", different, 6^6, different / 6^6)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">sum  2: 1 of 36 = 0.0278
sum  3: 2 of 36 = 0.0556
sum  4: 3 of 36 = 0.0833
sum  5: 4 of 36 = 0.1111
sum  6: 5 of 36 = 0.1389
sum  7: 6 of 36 = 0.1667
sum  8: 5 of 36 = 0.1389
sum  9: 4 of 36 = 0.1111
sum 10: 3 of 36 = 0.0833
sum 11: 2 of 36 = 0.0556
sum 12: 1 of 36 = 0.0278

At least one 6 in 4 rolls:          0.5177
At least one double 6 in 24 throws: 0.4914

Six dice with different faces: 720 of 46656 = 0.0154</pre>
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
    <pre><code># Section 2: the 36 combinations of two dice, counted one by one
combinations &lt;- expand.grid(a = 1:6, b = 1:6)
counts &lt;- table(combinations$a + combinations$b)
for (s in names(counts)) {
  cat(sprintf("sum %2s: %d of 36 = %.4f\n", s, counts[[s]], counts[[s]] / 36))
}

# Sections 3 and 4: complement rule
one_six_in_4 &lt;- 1 - (5 / 6)^4
double_six_in_24 &lt;- 1 - (35 / 36)^24
cat(sprintf("\nAt least one 6 in 4 rolls:          %.4f\n", one_six_in_4))
cat(sprintf("At least one double 6 in 24 throws: %.4f\n", double_six_in_24))

# Section 5: the 6^6 = 46,656 throws of six dice, counting those with six different faces
throws &lt;- as.matrix(expand.grid(rep(list(1:6), 6)))
different &lt;- sum(apply(throws, 1, function(j) !anyDuplicated(j)))
cat(sprintf("\nSix dice with different faces: %d of %d = %.4f\n",
            different, nrow(throws), different / nrow(throws)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">sum  2: 1 of 36 = 0.0278
sum  3: 2 of 36 = 0.0556
sum  4: 3 of 36 = 0.0833
sum  5: 4 of 36 = 0.1111
sum  6: 5 of 36 = 0.1389
sum  7: 6 of 36 = 0.1667
sum  8: 5 of 36 = 0.1389
sum  9: 4 of 36 = 0.1111
sum 10: 3 of 36 = 0.0833
sum 11: 2 of 36 = 0.0556
sum 12: 1 of 36 = 0.0278

At least one 6 in 4 rolls:          0.5177
At least one double 6 in 24 throws: 0.4914

Six dice with different faces: 720 of 46656 = 0.0154</pre>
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
    <pre><code>from collections import Counter
from fractions import Fraction
from itertools import product

# Section 2: the 36 combinations of two dice, counted one by one
counts = Counter(a + b for a, b in product(range(1, 7), repeat=2))
for s in range(2, 13):
    print(f"sum {s:2d}: {counts[s]} of 36 = {counts[s] / 36:.4f}")

# Sections 3 and 4: complement rule, with exact fractions
one_six_in_4 = 1 - Fraction(5, 6) ** 4
double_six_in_24 = 1 - Fraction(35, 36) ** 24
print(f"\nAt least one 6 in 4 rolls:          {float(one_six_in_4):.4f}")
print(f"At least one double 6 in 24 throws: {float(double_six_in_24):.4f}")

# Section 5: the 6^6 = 46,656 throws of six dice, counting those with six different faces
different = sum(len(set(j)) == 6 for j in product(range(1, 7), repeat=6))
print(f"\nSix dice with different faces: {different} of {6**6} = {different / 6**6:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">sum  2: 1 of 36 = 0.0278
sum  3: 2 of 36 = 0.0556
sum  4: 3 of 36 = 0.0833
sum  5: 4 of 36 = 0.1111
sum  6: 5 of 36 = 0.1389
sum  7: 6 of 36 = 0.1667
sum  8: 5 of 36 = 0.1389
sum  9: 4 of 36 = 0.1111
sum 10: 3 of 36 = 0.0833
sum 11: 2 of 36 = 0.0556
sum 12: 1 of 36 = 0.0278

At least one 6 in 4 rolls:          0.5177
At least one double 6 in 24 throws: 0.4914

Six dice with different faces: 720 of 46656 = 0.0154</pre>
</div>
  </div>
</div>

## 6) How many 6s come up in 100 dice

**Data:** $n = 100$ dice; for each one, the chance of a 6 is $p = \frac{1}{6}$. Let $X$ be the number of 6s among the 100.

**Model.** Each die is a trial with two outcomes (6 or not), with the same chance and independent of the others. Under these conditions, $X$ follows a binomial distribution with $n = 100$ and $p = \frac{1}{6}$:

$$
P(X = k) = \binom{n}{k} p^k (1-p)^{n-k},
$$

where $\binom{n}{k}$ is the number of ways to choose which $k$ of the $n$ dice showed a 6.

**Mean and standard deviation** (binomial formulas):

- mean: $n p = 100 \times \dfrac{1}{6} = 16.6667$
- variance: $n p (1-p) = 100 \times \dfrac{1}{6} \times \dfrac{5}{6} = \dfrac{500}{36} = 13.8889$
- standard deviation: $\sqrt{13.8889} = 3.7268$

**Example: the chance of exactly 18 sixes.**

**Substitution:**

$$
P(X = 18) = \binom{100}{18}\left(\frac{1}{6}\right)^{18}\left(\frac{5}{6}\right)^{82}.
$$

**Calculation**, factor by factor (with a calculator):

- $\binom{100}{18} = 30{,}664{,}510{,}802{,}988{,}208{,}300 \approx 3.0665 \times 10^{19}$
- $\left(\dfrac{1}{6}\right)^{18} = \dfrac{1}{101{,}559{,}956{,}668{,}416} \approx 9.8464 \times 10^{-15}$
- $\left(\dfrac{5}{6}\right)^{82} \approx 3.2147 \times 10^{-7}$
- first product: $3.0665 \times 10^{19} \times 9.8464 \times 10^{-15} = 301{,}935.05$
- second product: $301{,}935.05 \times 3.2147 \times 10^{-7}$
- result: $0.097062$

Each product used the full factors, not the rounded ones shown in the list.

**Result:** $P(X = 18) = 9.71\%$.

**Other values** (from the code below):

- $P(X = 16) = 10.65\%$ and $P(X = 17) = 10.52\%$ are the two most likely values; no single value goes above 11%;
- $P(X = 0) = \left(\dfrac{5}{6}\right)^{100} = 1.2075 \times 10^{-8}$: no 6 in 100 dice happens about once in 83 million;
- $P(X \ge 25) = 2.17\%$: 25 or more sixes is rare, but not impossible.

**Interpretation.** The mean 16.67 is not a possible result (the number of 6s is a whole number); the typical result is between 13 and 20 sixes, about one standard deviation (3.73) from the mean.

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
    <pre><code>using Distributions, Printf

# Number of 6s in 100 dice: binomial with n = 100 and p = 1/6
number_of_sixes = Binomial(100, 1 / 6)

@printf("Mean:           %.4f\n", mean(number_of_sixes))
@printf("Standard dev.:  %.4f\n", std(number_of_sixes))
@printf("P(X = 0):       %.4e\n", pdf(number_of_sixes, 0))
@printf("P(X = 16):      %.4f\n", pdf(number_of_sixes, 16))
@printf("P(X = 17):      %.4f\n", pdf(number_of_sixes, 17))
@printf("P(X = 18):      %.4f\n", pdf(number_of_sixes, 18))
@printf("P(X &gt;= 25):     %.4f\n", 1 - cdf(number_of_sixes, 24))   # complement of P(X &lt;= 24)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Mean:           16.6667
Standard dev.:  3.7268
P(X = 0):       1.2075e-08
P(X = 16):      0.1065
P(X = 17):      0.1052
P(X = 18):      0.0971
P(X &gt;= 25):     0.0217</pre>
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
    <pre><code># Number of 6s in 100 dice: binomial with n = 100 and p = 1/6
n &lt;- 100
p &lt;- 1 / 6

cat(sprintf("Mean:           %.4f\n", n * p))
cat(sprintf("Standard dev.:  %.4f\n", sqrt(n * p * (1 - p))))
cat(sprintf("P(X = 0):       %.4e\n", dbinom(0, n, p)))
cat(sprintf("P(X = 16):      %.4f\n", dbinom(16, n, p)))
cat(sprintf("P(X = 17):      %.4f\n", dbinom(17, n, p)))
cat(sprintf("P(X = 18):      %.4f\n", dbinom(18, n, p)))
cat(sprintf("P(X &gt;= 25):     %.4f\n", pbinom(24, n, p, lower.tail = FALSE)))   # P(X &gt; 24)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Mean:           16.6667
Standard dev.:  3.7268
P(X = 0):       1.2075e-08
P(X = 16):      0.1065
P(X = 17):      0.1052
P(X = 18):      0.0971
P(X &gt;= 25):     0.0217</pre>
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
    <pre><code>from scipy.stats import binom

# Number of 6s in 100 dice: binomial with n = 100 and p = 1/6
number_of_sixes = binom(100, 1 / 6)

print(f"Mean:           {number_of_sixes.mean():.4f}")
print(f"Standard dev.:  {number_of_sixes.std():.4f}")
print(f"P(X = 0):       {number_of_sixes.pmf(0):.4e}")
print(f"P(X = 16):      {number_of_sixes.pmf(16):.4f}")
print(f"P(X = 17):      {number_of_sixes.pmf(17):.4f}")
print(f"P(X = 18):      {number_of_sixes.pmf(18):.4f}")
print(f"P(X &gt;= 25):     {number_of_sixes.sf(24):.4f}")   # sf(24) = P(X &gt; 24)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Mean:           16.6667
Standard dev.:  3.7268
P(X = 0):       1.2075e-08
P(X = 16):      0.1065
P(X = 17):      0.1052
P(X = 18):      0.0971
P(X &gt;= 25):     0.0217</pre>
</div>
  </div>
</div>

## 7) How long until the first 6

**Data:** one die rolled until a 6 comes up. Let $T$ be the number of rolls until the first 6, counting the roll in which it comes up ($T = 1, 2, 3, \dots$).

**Formula.** The first 6 comes up on roll $k$ when the first $k - 1$ rolls are not 6 and the $k$-th one is:

$$
P(T = k) = \left(\frac{5}{6}\right)^{k-1}\cdot\frac{1}{6}.
$$

This is the geometric distribution, in the version that counts trials until the 1st success (another version counts only the failures before it).

**Calculation, for the first rolls:**

| $k$ | $\left(\dfrac{5}{6}\right)^{k-1}$ | $P(T = k)$ |
|---:|---:|---:|
| 1 | 1 | 0.1667 |
| 2 | 0.8333 | 0.1389 |
| 3 | 0.6944 | 0.1157 |
| 4 | 0.5787 | 0.0965 |
| 5 | 0.4823 | 0.0804 |
| 6 | 0.4019 | 0.0670 |

**Taking more than $k$ rolls** is the same as the first $k$ rolls not being 6: $P(T > k) = \left(\frac{5}{6}\right)^k$. For $k = 6$: $\left(\frac{5}{6}\right)^6 = 0.3349$. That is, 33.49% of the time the 6 takes more than 6 rolls.

**The mean.** The mean is $E[T] = \sum_{k \ge 1} k \cdot \left(\frac{5}{6}\right)^{k-1} \cdot \left(\frac{1}{6}\right)$. This infinite sum has a known value: for a number $q$ between 0 and 1, $\sum_{k \ge 1} k\, q^{k-1} = \frac{1}{(1-q)^2}$. With $q = \frac{5}{6}$:

- $1 - q = \dfrac{1}{6}$
- $(1 - q)^2 = \dfrac{1}{36}$
- $\sum_{k \ge 1} k \left(\dfrac{5}{6}\right)^{k-1} = 36$
- $E[T] = 36 \times \dfrac{1}{6} = 6$

In general, if each trial succeeds with chance $p$, the mean is $\frac{1}{p}$ (proved in Lean; see "Formal proofs").

**Interpretation.** On average, the first 6 takes 6 rolls. But "mean 6" does not mean "it comes within 6 rolls": a third of the time it takes longer. And a little more than half the time it comes by the 4th roll: $P(T \le 4) = 1 - \left(\frac{5}{6}\right)^4 = 51.77\%$, the same calculation as in section 3.

## 8) How long until you see all six faces

**Data:** one die rolled until every one of the six faces has shown up at least once.

**Idea.** Split the wait into stages. In stage $j$, $j$ different faces have already appeared, and each roll brings a new face with chance $\frac{6 - j}{6}$. Each stage is a geometric wait (section 7), with mean $\frac{1}{p} = \frac{6}{6 - j}$. The total wait is the sum of the stages, and the mean of a sum is the sum of the means.

**Calculation:**

| Stage | Faces already seen | Chance of a new face | Mean wait |
|---:|---:|---:|---:|
| 1 | 0 | $\dfrac{6}{6}$ | $\dfrac{6}{6}$ = 1 |
| 2 | 1 | $\dfrac{5}{6}$ | $\dfrac{6}{5}$ = 1.2 |
| 3 | 2 | $\dfrac{4}{6}$ | $\dfrac{6}{4}$ = 1.5 |
| 4 | 3 | $\dfrac{3}{6}$ | $\dfrac{6}{3}$ = 2 |
| 5 | 4 | $\dfrac{2}{6}$ | $\dfrac{6}{2}$ = 3 |
| 6 | 5 | $\dfrac{1}{6}$ | $\dfrac{6}{1}$ = 6 |
| **Total** | | | **14.7** |

**Result:** on average, it takes 14.7 rolls to see all six faces.

**Interpretation.** The last face alone takes 6 rolls on average, more than the first three together ($1 + 1.2 + 1.5 = 3.7$). It is the same problem as filling a sticker album: the last stickers are the ones that take longest (see the post [How much does it cost to complete the World Cup sticker album?](/figurinhas-copa/), in Portuguese).

## 9) The sum of the 100 dice

**Data:** 100 dice rolled at once; $S$ is the sum of the faces.

**Mean and variance.** The mean of the sum is the sum of the means, and, since the dice are independent, the variance of the sum is the sum of the variances (section 1):

- mean: $100 \times 3.5 = 350$
- variance: $100 \times \dfrac{35}{12} = \dfrac{3{,}500}{12} = 291.6667$
- standard deviation: $\sqrt{291.6667} = 17.0783$

**Question 1: what is the chance that the sum is 380 or more?**

The exact calculation exists, but it is long: the sum goes from 100 to 600, and each value has a huge number of combinations. The Central Limit Theorem (CLT) says that the sum of many independent, identical variables is close to a normal distribution. With 100 dice, the approximation should be good (below it is compared with the exact calculation).

**Continuity correction.** The sum only takes whole values, and the normal is continuous. To approximate "$S \ge 380$", we use the point 379.5, halfway between 379 and 380.

**Z-score:**

$$
z = \frac{379.5 - 350}{17.0783} = \frac{29.5}{17.0783} = 1.7273.
$$

**Reading the Z table.** Rounding to $z = 1.73$, the standard normal table gives $P(Z \le 1.73) = 0.9582$. So:

$$
P(S \ge 380) \approx 1 - 0.9582 = 0.0418.
$$

With the full $z$ (1.7273, not rounded), software gives 0.0421. The exact calculation, done on the computer by adding the probability of each value from 380 to 600, gives **0.0420**.

**Question 2: what is the chance that the sum falls between 330 and 370 (inclusive)?**

With the continuity correction, the interval goes from 329.5 to 370.5:


$$
\begin{aligned}
z_1 &= \frac{329.5 - 350}{17.0783} = \frac{-20.5}{17.0783} \\
&= -1.2004 \\[6pt]
z_2 &= \frac{370.5 - 350}{17.0783} = \frac{20.5}{17.0783} \\
&= 1.2004
\end{aligned}
$$

- Z table, with $z = 1.20$: $P(Z \le 1.20) = 0.8849$
- by the symmetry of the normal: $P(-1.20 \le Z \le 1.20) = 2 \times 0.8849 - 1 = 0.7698$

With the full $z$, software gives 0.7700; the exact calculation gives **0.7697**.

**Interpretation.** Rolling the 100 dice, the sum falls between 330 and 370 about 77% of the time, and goes above 379 about 4% of the time. The normal approximation was off in the third decimal place. "With 100 dice the approximation is good" was checked here against the exact calculation; the famous "$n \ge 30$" rule is just a rule of thumb, not a theorem.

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
    <pre><code>using Distributions, Printf

# Exact distribution of the sum: start with "sum 0 for sure" and, for each die,
# spread the probability of each sum over the 6 faces (convolution)
dist = [1.0]                      # dist[i] = P(sum = i - 1)
for _ in 1:100
    new = zeros(length(dist) + 6)
    for (i, prob) in enumerate(dist), face in 1:6
        new[i + face] += prob / 6
    end
    global dist = new
end
P(s) = dist[s + 1]                # P(sum = s)

exact_380 = sum(P(s) for s in 380:600)
exact_330_370 = sum(P(s) for s in 330:370)

# Normal approximation with continuity correction: mean 350, variance 100 · 35/12
normal = Normal(350, sqrt(100 * 35 / 12))
approx_380 = 1 - cdf(normal, 379.5)
approx_330_370 = cdf(normal, 370.5) - cdf(normal, 329.5)

@printf("P(sum &gt;= 380):        exact %.4f   normal %.4f\n", exact_380, approx_380)
@printf("P(330 &lt;= sum &lt;= 370): exact %.4f   normal %.4f\n", exact_330_370, approx_330_370)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">P(sum &gt;= 380):        exact 0.0420   normal 0.0421
P(330 &lt;= sum &lt;= 370): exact 0.7697   normal 0.7700</pre>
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
    <pre><code># Exact distribution of the sum: start with "sum 0 for sure" and, for each die,
# spread the probability of each sum over the 6 faces (convolution)
dist &lt;- 1                          # dist[i] = P(sum = i - 1)
for (die in 1:100) {
  new &lt;- numeric(length(dist) + 6)
  for (face in 1:6) {
    positions &lt;- seq_along(dist) + face
    new[positions] &lt;- new[positions] + dist / 6
  }
  dist &lt;- new
}
P &lt;- function(s) dist[s + 1]       # P(sum = s)

exact_380 &lt;- sum(P(380:600))
exact_330_370 &lt;- sum(P(330:370))

# Normal approximation with continuity correction: mean 350, variance 100 · 35/12
sd_sum &lt;- sqrt(100 * 35 / 12)
approx_380 &lt;- pnorm(379.5, 350, sd_sum, lower.tail = FALSE)
approx_330_370 &lt;- pnorm(370.5, 350, sd_sum) - pnorm(329.5, 350, sd_sum)

cat(sprintf("P(sum &gt;= 380):        exact %.4f   normal %.4f\n", exact_380, approx_380))
cat(sprintf("P(330 &lt;= sum &lt;= 370): exact %.4f   normal %.4f\n", exact_330_370, approx_330_370))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">P(sum &gt;= 380):        exact 0.0420   normal 0.0421
P(330 &lt;= sum &lt;= 370): exact 0.7697   normal 0.7700</pre>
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
    <pre><code>import numpy as np
from scipy.stats import norm

# Exact distribution of the sum: start with "sum 0 for sure" and, for each die,
# convolve with the distribution of one die (faces 0 to 6, with face 0 impossible)
one_die = np.array([0] + [1 / 6] * 6)   # one_die[k] = P(face = k)
dist = np.array([1.0])                  # dist[s] = P(sum = s)
for _ in range(100):
    dist = np.convolve(dist, one_die)

exact_380 = dist[380:].sum()
exact_330_370 = dist[330:371].sum()

# Normal approximation with continuity correction: mean 350, variance 100 · 35/12
sd_sum = np.sqrt(100 * 35 / 12)
approx_380 = norm.sf(379.5, 350, sd_sum)
approx_330_370 = norm.cdf(370.5, 350, sd_sum) - norm.cdf(329.5, 350, sd_sum)

print(f"P(sum &gt;= 380):        exact {exact_380:.4f}   normal {approx_380:.4f}")
print(f"P(330 &lt;= sum &lt;= 370): exact {exact_330_370:.4f}   normal {approx_330_370:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">P(sum &gt;= 380):        exact 0.0420   normal 0.0421
P(330 &lt;= sum &lt;= 370): exact 0.7697   normal 0.7700</pre>
</div>
  </div>
</div>

## 10) One roll of the 100 dice: mean, standard deviation and interval

Now with real data, or almost: the 100 results below come from a roll **simulated on a computer** (Julia, seed 2026), so that every reader gets the same numbers. With your own dice, replace the list in the code.

**Data** (frequency of each face, counted from the list in the code):

| Face $x$ | Frequency $f$ | $f \cdot x$ | $f \cdot x^2$ |
|---:|---:|---:|---:|
| 1 | 17 | 17 | 17 |
| 2 | 11 | 22 | 44 |
| 3 | 16 | 48 | 144 |
| 4 | 19 | 76 | 304 |
| 5 | 19 | 95 | 475 |
| 6 | 18 | 108 | 648 |
| **Sum** | **100** | **366** | **1,632** |

**Sample mean:** $\bar{x} = \frac{366}{100} = 3.66$.

**Sample standard deviation.** Since these 100 results are a **sample** (not every possible roll), the divisor is $n - 1 = 99$. Using the sum-of-squares shortcut:

$$
s^2 = \frac{\sum f x^2 - \frac{(\sum f x)^2}{n}}{n - 1}.
$$

- $(\sum f x)^2 = 366^2 = 133{,}956$
- $\dfrac{133{,}956}{100} = 1{,}339.56$
- $1{,}632 - 1{,}339.56 = 292.44$
- $s^2 = \dfrac{292.44}{99} = 2.9539$
- $s = \sqrt{2.9539} = 1.7187$

Comparing with section 1: the sample mean (3.66) came out close to 3.5, and the sample standard deviation (1.7187) close to 1.7078.

**95% interval for the mean.** Since the sum (and therefore the mean) of 100 independent dice is well approximated by the normal distribution (section 9) and, under the fair-die assumption, the standard deviation of each roll is known ($\sigma = 1.7078$, section 1), the standard error of the mean of 100 rolls is

$$
\frac{\sigma}{\sqrt{n}} = \frac{1.7078}{\sqrt{100}} = \frac{1.7078}{10} = 0.17078.
$$

For 95% confidence, we use $z = 1.96$ (Z table: $P(Z \le 1.96) = 0.975$):

- margin: $1.96 \times 0.17078 = 0.3347$
- interval: $3.66 - 0.3347 = 3.3253$ and $3.66 + 0.3347 = 3.9947$, that is, $[3.3253, 3.9947]$

**Interpretation.** The interval contains 3.5, the mean of a fair die. The "95%" is about the **method**: if you repeated the roll of the 100 dice many times and built an interval like this each time, about 95% of those intervals would contain the true mean. It does not mean there is a 95% chance that the mean is in **this** specific interval.

## 11) Are the dice fair? The chi-square test

**Question.** Are the frequencies from section 10 (17, 11, 16, 19, 19, 18) consistent with a fair die, or does face 2, which came up only 11 times, point to a problem?

**Hypotheses.** The null hypothesis ($H_0$) is "all six faces have chance $\frac{1}{6}$"; the alternative is "at least one face has a different chance".

**Expected.** Under $H_0$, each face should come up $E = \frac{100}{6} = 16.6667$ times. A usual condition for the test is that each expected count be at least 5 (another rule of thumb); here it is 16.67.

**Test statistic:**

$$
\chi^2 = \sum \frac{(O - E)^2}{E},
$$

where $O$ is the observed frequency of each face.

**Calculation, face by face:**

| Face | $O$ | $O - E$ | $(O - E)^2$ | $\dfrac{(O - E)^2}{E}$ |
|---:|---:|---:|---:|---:|
| 1 | 17 | 0.3333 | 0.1111 | 0.0067 |
| 2 | 11 | −5.6667 | 32.1111 | 1.9267 |
| 3 | 16 | −0.6667 | 0.4444 | 0.0267 |
| 4 | 19 | 2.3333 | 5.4444 | 0.3267 |
| 5 | 19 | 2.3333 | 5.4444 | 0.3267 |
| 6 | 18 | 1.3333 | 1.7778 | 0.1067 |
| **Sum** | **100** | **0** | | **2.7200** |

The sum used the full values; in exact fractions, $\chi^2 = \frac{408}{150} = 2.72$. A shortcut that gives the same result when the expected count is the same for every face: $\chi^2 = \frac{6}{n} \sum O^2 - n = 0.06 \times 1{,}712 - 100 = 102.72 - 100 = 2.72$.

**Degrees of freedom and critical value.** There are 6 faces and one constraint (the frequencies add up to 100), so $6 - 1 = 5$ degrees of freedom. In the chi-square table with 5 degrees of freedom and a 5% significance level, the critical value is 11.07. The p-value (from software) is 0.7431.

**Result:** $\chi^2 = 2.72$, well below 11.07; $H_0$ is not rejected.

**Interpretation and limits.**

- The observed frequencies are consistent with a fair die: differences of this size are common in 100 rolls of fair dice (the p-value 0.7431 says that, with fair dice, a $\chi^2$ of 2.72 or more would happen in about 74% of rolls).
- "Not rejecting $H_0$" does **not prove** the dice are fair. With 100 rolls, the test only sees large biases. An example with made-up numbers: if face 6 had chance $\dfrac{1}{4}$ (and the others $0.15$ each), the test with 100 rolls would detect the bias only about 35% of the time (simulation estimate, with 200,000 repetitions).
- Here each of the 100 dice was rolled once, and the test treats the 100 results as coming from a single "average die". To test one specific die, roll that die many times.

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
    <pre><code>using Statistics, Distributions, Printf

# One roll of the 100 dice (simulated on a computer); replace it with your own results
dice = [4, 2, 4, 4, 1, 2, 5, 6, 3, 6, 2, 6, 5, 1, 6, 1, 2, 2, 4, 5,
           4, 5, 6, 6, 6, 5, 3, 1, 4, 3, 3, 4, 5, 6, 4, 3, 4, 5, 5, 5,
           1, 6, 5, 3, 2, 5, 6, 4, 1, 4, 3, 5, 2, 6, 1, 6, 4, 2, 5, 1,
           6, 1, 3, 5, 2, 3, 5, 4, 4, 6, 5, 5, 1, 3, 3, 1, 1, 6, 5, 4,
           2, 4, 6, 1, 3, 6, 6, 1, 4, 3, 2, 4, 1, 3, 3, 4, 1, 3, 1, 5]

frequency = [count(==(face), dice) for face in 1:6]
println("Frequencies of faces 1 to 6: ", frequency)
@printf("Sum: %d   Mean: %.4f   Standard deviation (divisor n - 1): %.4f\n",
        sum(dice), mean(dice), std(dice))

# Section 10: 95% interval for the mean, with the standard deviation of a fair die (σ² = 35/12)
standard_error = sqrt(35 / 12) / sqrt(length(dice))
z = quantile(Normal(), 0.975)
@printf("95%% interval: [%.4f, %.4f]\n", mean(dice) - z * standard_error, mean(dice) + z * standard_error)

# Section 11: chi-square goodness-of-fit test against a fair die
expected = length(dice) / 6
chi2 = sum((frequency .- expected) .^ 2 ./ expected)
@printf("Chi-square: %.4f   p-value (5 degrees of freedom): %.4f\n", chi2, 1 - cdf(Chisq(5), chi2))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Frequencies of faces 1 to 6: [17, 11, 16, 19, 19, 18]
Sum: 366   Mean: 3.6600   Standard deviation (divisor n - 1): 1.7187
95% interval: [3.3253, 3.9947]
Chi-square: 2.7200   p-value (5 degrees of freedom): 0.7431</pre>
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
    <pre><code># One roll of the 100 dice (simulated on a computer); replace it with your own results
dice &lt;- c(4, 2, 4, 4, 1, 2, 5, 6, 3, 6, 2, 6, 5, 1, 6, 1, 2, 2, 4, 5,
       4, 5, 6, 6, 6, 5, 3, 1, 4, 3, 3, 4, 5, 6, 4, 3, 4, 5, 5, 5,
       1, 6, 5, 3, 2, 5, 6, 4, 1, 4, 3, 5, 2, 6, 1, 6, 4, 2, 5, 1,
       6, 1, 3, 5, 2, 3, 5, 4, 4, 6, 5, 5, 1, 3, 3, 1, 1, 6, 5, 4,
       2, 4, 6, 1, 3, 6, 6, 1, 4, 3, 2, 4, 1, 3, 3, 4, 1, 3, 1, 5)

frequency &lt;- tabulate(dice, nbins = 6)
cat("Frequencies of faces 1 to 6:", frequency, "\n")
cat(sprintf("Sum: %d   Mean: %.4f   Standard deviation (divisor n - 1): %.4f\n",
            sum(dice), mean(dice), sd(dice)))

# Section 10: 95% interval for the mean, with the standard deviation of a fair die (σ² = 35/12)
standard_error &lt;- sqrt(35 / 12) / sqrt(length(dice))
z &lt;- qnorm(0.975)
cat(sprintf("95%% interval: [%.4f, %.4f]\n",
            mean(dice) - z * standard_error, mean(dice) + z * standard_error))

# Section 11: chi-square goodness-of-fit test against a fair die
test &lt;- chisq.test(frequency, p = rep(1 / 6, 6))
cat(sprintf("Chi-square: %.4f   p-value (5 degrees of freedom): %.4f\n",
            test$statistic, test$p.value))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Frequencies of faces 1 to 6: 17 11 16 19 19 18 
Sum: 366   Mean: 3.6600   Standard deviation (divisor n - 1): 1.7187
95% interval: [3.3253, 3.9947]
Chi-square: 2.7200   p-value (5 degrees of freedom): 0.7431</pre>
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
    <pre><code>import numpy as np
from scipy.stats import chisquare, norm

# One roll of the 100 dice (simulated on a computer); replace it with your own results
dice = np.array([4, 2, 4, 4, 1, 2, 5, 6, 3, 6, 2, 6, 5, 1, 6, 1, 2, 2, 4, 5,
                  4, 5, 6, 6, 6, 5, 3, 1, 4, 3, 3, 4, 5, 6, 4, 3, 4, 5, 5, 5,
                  1, 6, 5, 3, 2, 5, 6, 4, 1, 4, 3, 5, 2, 6, 1, 6, 4, 2, 5, 1,
                  6, 1, 3, 5, 2, 3, 5, 4, 4, 6, 5, 5, 1, 3, 3, 1, 1, 6, 5, 4,
                  2, 4, 6, 1, 3, 6, 6, 1, 4, 3, 2, 4, 1, 3, 3, 4, 1, 3, 1, 5])

frequency = np.bincount(dice, minlength=7)[1:]
print("Frequencies of faces 1 to 6:", frequency.tolist())
print(f"Sum: {dice.sum()}   Mean: {dice.mean():.4f}   "
      f"Standard deviation (divisor n - 1): {dice.std(ddof=1):.4f}")

# Section 10: 95% interval for the mean, with the standard deviation of a fair die (σ² = 35/12)
standard_error = np.sqrt(35 / 12) / np.sqrt(len(dice))
z = norm.ppf(0.975)
print(f"95% interval: [{dice.mean() - z * standard_error:.4f}, {dice.mean() + z * standard_error:.4f}]")

# Section 11: chi-square goodness-of-fit test against a fair die (equal expected count for each face)
test = chisquare(frequency)
print(f"Chi-square: {test.statistic:.4f}   p-value (5 degrees of freedom): {test.pvalue:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Frequencies of faces 1 to 6: [17, 11, 16, 19, 19, 18]
Sum: 366   Mean: 3.6600   Standard deviation (divisor n - 1): 1.7187
95% interval: [3.3253, 3.9947]
Chi-square: 2.7200   p-value (5 degrees of freedom): 0.7431</pre>
</div>
  </div>
</div>

## 12) Half-life with dice

**The experiment.** Roll the 100 dice, remove the ones that showed 6 and roll the rest again. Repeat until none are left.

**Data:** in each round, each die still in play leaves with chance $\frac{1}{6}$ and stays with chance $\frac{5}{6}$.

**Formula.** After $k$ rounds, each die is still in play with chance $\left(\frac{5}{6}\right)^k$ (it had to avoid a 6 in $k$ rounds in a row). The expected number of dice remaining is

$$
N_k = 100 \cdot \left(\frac{5}{6}\right)^k.
$$

**Calculation, round by round** (each row is the previous one times $\frac{5}{6}$):

| Round $k$ | Expected $N_k$ |
|---:|---:|
| 0 | 100.00 |
| 1 | 83.33 |
| 2 | 69.44 |
| 3 | 57.87 |
| 4 | 48.23 |
| 5 | 40.19 |
| 6 | 33.49 |
| 7 | 27.91 |
| 8 | 23.26 |

**The half-life** is the number of rounds for the expected value to drop to half: $\left(\frac{5}{6}\right)^k = \frac{1}{2}$. Taking the natural logarithm of both sides:

- $k \cdot \ln\left(\dfrac{5}{6}\right) = \ln\left(\dfrac{1}{2}\right)$
- $k \cdot (-\ln\left(\dfrac{6}{5}\right)) = -\ln 2$
- $k = \dfrac{\ln 2}{\ln\left(\dfrac{6}{5}\right)}$
- $\ln 2 = 0.693147$ and $\ln\left(\dfrac{6}{5}\right) = \ln 1.2 = 0.182322$
- $k = \dfrac{0.693147}{0.182322} = 3.8018$

**Result:** the half-life is 3.80 rounds. In the table: after 3 rounds the expected value is still 57.87 (more than half); after 4, it is already 48.23.

**Interpretation.** The number of dice always drops by the same **proportion** ($\frac{1}{6}$ of those left), not by the same amount. That is why the drop is fast at first and slow at the end: it is a decreasing exponential function, the same idea of half-life as in the lesson [Exponential Growth](/en/elementary-math/exponential-growth.html). The code simulates the experiment once in each language:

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
    <pre><code>using Random, Printf

Random.seed!(123)
remaining = 100
round_number = 0
println("round  remaining  expected")
@printf("%6d  %9d  %8.2f\n", round_number, remaining, 100.0)
while remaining &gt; 0
    global round_number += 1
    roll = rand(1:6, remaining)            # roll the dice that are left
    global remaining -= count(==(6), roll)  # remove the ones that showed 6
    round_number &lt;= 10 &amp;&amp; @printf("%6d  %9d  %8.2f\n", round_number, remaining, 100 * (5 / 6)^round_number)
end
println("The last die was removed in round $round_number")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">round  remaining  expected
     0        100    100.00
     1         83     83.33
     2         71     69.44
     3         57     57.87
     4         45     48.23
     5         38     40.19
     6         32     33.49
     7         27     27.91
     8         25     23.26
     9         21     19.38
    10         16     16.15
The last die was removed in round 27</pre>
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
    <pre><code>set.seed(123)
remaining &lt;- 100
round_number &lt;- 0
cat("round  remaining  expected\n")
cat(sprintf("%6d  %9d  %8.2f\n", round_number, remaining, 100))
while (remaining &gt; 0) {
  round_number &lt;- round_number + 1
  roll &lt;- sample.int(6, remaining, replace = TRUE)   # roll the dice that are left
  remaining &lt;- remaining - sum(roll == 6)             # remove the ones that showed 6
  if (round_number &lt;= 10) {
    cat(sprintf("%6d  %9d  %8.2f\n", round_number, remaining, 100 * (5 / 6)^round_number))
  }
}
cat(sprintf("The last die was removed in round %d\n", round_number))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">round  remaining  expected
     0        100    100.00
     1         79     83.33
     2         59     69.44
     3         52     57.87
     4         49     48.23
     5         41     40.19
     6         36     33.49
     7         32     27.91
     8         24     23.26
     9         17     19.38
    10         15     16.15
The last die was removed in round 26</pre>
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
    <pre><code>import numpy as np

rng = np.random.default_rng(123)
remaining = 100
round_number = 0
print("round  remaining  expected")
print(f"{round_number:6d}  {remaining:9d}  {100:8.2f}")
while remaining &gt; 0:
    round_number += 1
    roll = rng.integers(1, 7, size=remaining)   # roll the dice that are left
    remaining -= int((roll == 6).sum())          # remove the ones that showed 6
    if round_number &lt;= 10:
        print(f"{round_number:6d}  {remaining:9d}  {100 * (5 / 6) ** round_number:8.2f}")
print(f"The last die was removed in round {round_number}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">round  remaining  expected
     0        100    100.00
     1         86     83.33
     2         73     69.44
     3         65     57.87
     4         52     48.23
     5         47     40.19
     6         37     33.49
     7         33     27.91
     8         28     23.26
     9         24     19.38
    10         19     16.15
The last die was removed in round 38</pre>
</div>
  </div>
</div>

Each language has its own random number generator, so the three experiments are different, and all of them stay close to the expected values in the first rounds. The last die was removed in round 27 (Julia), 26 (R) and 38 (Python). How long the **last** die takes varies a lot: on average it is 28.95 rounds, and the chance that the game lasts 38 rounds or more is 11.10%. These numbers come from the chance that every die is already out after $k$ rounds, which is $\left(1 - \left(\frac{5}{6}\right)^k\right)^{100}$: each die is out with chance $1 - \left(\frac{5}{6}\right)^k$, and the 100 dice are independent.

<figure>
  <img src="/assets/images/grafico-dados-decaimento-en.avif" alt="Chart of the number of dice remaining over 30 rounds. Twenty thin gray lines, one per simulation, go down from 100 to near zero, spread around a thick blue line, the expected curve 100 times (5/6) to the power k. A dotted orange horizontal line marks 50 dice, and a dashed orange vertical line marks the half-life at 3.80 rounds; the two cross on the blue curve." width="1500" height="930" loading="lazy">
  <figcaption>Figure 1: twenty simulations of the experiment (gray) and the expected number of dice remaining (blue). The simulations spread around the expected curve, which drops to half in 3.80 rounds.</figcaption>
</figure>

The code for the figure, in the three languages:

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
    <pre><code>using Plots, Random

# One full simulation: how many dice remain after each round (up to 30 rounds)
function simulate(rounds)
    remaining = [100]
    for _ in 1:rounds
        n = remaining[end]
        push!(remaining, n - count(==(6), rand(1:6, n)))
    end
    return remaining
end

Random.seed!(123)
rounds = 0:30
plot(xlabel = "Round", ylabel = "Dice remaining",
     title = "100 dice: each round, the ones showing 6 are removed", legend = :topright,
     size = (1000, 620), dpi = 150, xlims = (0, 30), ylims = (0, 100),
     left_margin = 5Plots.mm, bottom_margin = 4Plots.mm)
for i in 1:20
    plot!(rounds, simulate(30), color = "#8b91a0", alpha = 0.6, lw = 1,
          label = i == 1 ? "20 simulations" : "")
end
plot!(rounds, 100 .* (5 / 6) .^ rounds, color = "#2540d8", lw = 3,
      label = "Expected: 100 · (5/6)ᵏ")
hline!([50], color = "#d9631e", ls = :dot, label = "Half (50 dice)")
vline!([log(2) / log(6 / 5)], color = "#d9631e", ls = :dash, label = "Half-life: 3.80 rounds")
savefig("decay.png")</code></pre>
  </div>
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
    <pre><code>library(ggplot2)

# One full simulation: how many dice remain after each round (up to 30 rounds)
simulate &lt;- function(rounds) {
  remaining &lt;- 100
  for (r in 1:rounds) {
    n &lt;- remaining[length(remaining)]
    remaining &lt;- c(remaining, n - sum(sample.int(6, n, replace = TRUE) == 6))
  }
  remaining
}

set.seed(123)
rounds &lt;- 0:30
simulations &lt;- do.call(rbind, lapply(1:20, function(i)
  data.frame(round = rounds, remaining = simulate(30), simulation = i)))
expected &lt;- data.frame(round = rounds, remaining = 100 * (5 / 6)^rounds)

plot_ &lt;- ggplot() +
  geom_line(data = simulations, aes(round, remaining, group = simulation,
                                   colour = "20 simulations"), alpha = 0.6) +
  geom_line(data = expected, aes(round, remaining,
                                 colour = "Expected: 100 · (5/6)ᵏ"), linewidth = 1.3) +
  geom_hline(yintercept = 50, colour = "#d9631e", linetype = "dotted") +
  geom_vline(xintercept = log(2) / log(6 / 5), colour = "#d9631e", linetype = "dashed") +
  scale_colour_manual(values = c("#8b91a0", "#2540d8")) +
  labs(x = "Round", y = "Dice remaining", colour = NULL,
       title = "100 dice: each round, the ones showing 6 are removed",
       caption = "Dotted line: half (50 dice). Dashed line: half-life, 3.80 rounds.") +
  theme_minimal() + theme(legend.position = "bottom")
ggsave("decay.png", plot_, width = 8, height = 5, dpi = 150)</code></pre>
  </div>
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
    <pre><code>import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(123)

# One full simulation: how many dice remain after each round (up to 30 rounds)
def simulate(rounds):
    remaining = [100]
    for _ in range(rounds):
        n = remaining[-1]
        remaining.append(n - int((rng.integers(1, 7, size=n) == 6).sum()))
    return remaining

rounds = np.arange(31)
fig, ax = plt.subplots(figsize=(8, 5))
for i in range(20):
    ax.plot(rounds, simulate(30), color="#8b91a0", alpha=0.6, lw=1,
            label="20 simulations" if i == 0 else None)
ax.plot(rounds, 100 * (5 / 6) ** rounds, color="#2540d8", lw=3, label="Expected: 100 · (5/6)ᵏ")
ax.axhline(50, color="#d9631e", ls=":", label="Half (50 dice)")
ax.axvline(np.log(2) / np.log(6 / 5), color="#d9631e", ls="--", label="Half-life: 3.80 rounds")
ax.set(xlabel="Round", ylabel="Dice remaining", xlim=(0, 30), ylim=(0, 100),
       title="100 dice: each round, the ones showing 6 are removed")
ax.legend(loc="upper right")
fig.savefig("decay.png", dpi=150, bbox_inches="tight")</code></pre>
  </div>
</div>
  </div>
</div>

## 13) Two 6s in a row in n rolls

**Question.** Rolling a die $n$ times, what is the chance of getting two 6s in a row, at some point, at least once?

**Data:** one die rolled $n$ times, in sequence; on each roll, the chance of a 6 is $\frac{1}{6}$ and the chance of no 6 is $\frac{5}{6}$.

**The shortcut that does not work.** In $n$ rolls there are $n - 1$ pairs of neighbors (1st and 2nd, 2nd and 3rd, and so on), and each pair is a double 6 with chance $\frac{1}{6} \cdot \frac{1}{6} = \frac{1}{36}$. It is tempting to repeat section 4 and write $1 - \left(\frac{35}{36}\right)^{n-1}$. But there each throw used two fresh dice; here neighboring pairs **share a roll** (the 2nd is in both the first pair and the second), so they are not independent, and the multiplication is not valid.

**Idea.** The complement again: let $a_n$ be the chance of **not** having two 6s in a row in $n$ rolls. Look at the start of the sequence. To avoid two 6s in a row, there are only two paths:

- the 1st roll is not a 6 (chance $\frac{5}{6}$), and the remaining $n - 1$ have no two 6s in a row (chance $a_{n-1}$);
- the 1st is a 6 and the 2nd is not (chance $\frac{1}{6} \cdot \frac{5}{6} = \frac{5}{36}$), and the remaining $n - 2$ have no two 6s in a row (chance $a_{n-2}$).

**Formula.** The two paths cannot happen together, so the chances add up. For $n \ge 2$:

$$
a_n = \frac{5}{6}\, a_{n-1} + \frac{5}{36}\, a_{n-2},
$$

with $a_0 = a_1 = 1$ (with fewer than two rolls, there are certainly no two 6s in a row). The chance we want is $P_n = 1 - a_n$. A formula like this, in which each value comes from the previous ones, is a **recurrence relation**.

**Calculation, for 4 rolls:**

$$
\begin{aligned}
a_2 &= \frac{5}{6} \cdot 1 + \frac{5}{36} \cdot 1 \\
&= \frac{30}{36} + \frac{5}{36} = \frac{35}{36} \\[6pt]
a_3 &= \frac{5}{6} \cdot \frac{35}{36} + \frac{5}{36} \cdot 1 \\
&= \frac{175}{216} + \frac{30}{216} = \frac{205}{216} \\[6pt]
a_4 &= \frac{5}{6} \cdot \frac{205}{216} + \frac{5}{36} \cdot \frac{35}{36} \\
&= \frac{1{,}025}{1{,}296} + \frac{175}{1{,}296} = \frac{1{,}200}{1{,}296} \\[6pt]
P_4 &= 1 - \frac{1{,}200}{1{,}296} = \frac{96}{1{,}296} = 0.0741
\end{aligned}
$$

**Result for 4 rolls:** 7.41%. Carrying on the same calculation by computer, and comparing it with the wrong shortcut:

| Rolls $n$ | Chance of two 6s in a row | Wrong shortcut $1 - \left(\dfrac{35}{36}\right)^{n-1}$ |
|---:|---:|---:|
| 2 | 2.78% | 2.78% |
| 3 | 5.09% | 5.48% |
| 4 | 7.41% | 8.10% |
| 6 | 11.85% | 13.14% |
| 10 | 20.12% | 22.39% |
| 20 | 37.55% | 41.45% |
| 29 | 49.96% | 54.56% |
| 30 | 51.18% | 55.82% |
| 50 | 70.16% | 74.85% |
| 100 | 91.29% | 93.85% |

From 3 rolls on, the shortcut overstates the chance. The reason is that double 6s come in clusters: the sequence 6, 6, 6 already has two pairs, but it counts as a single sequence.

**Direct formula, for any $n$.** This recurrence has a solution that does not need the previous values:

$$
\begin{aligned}
P_n = 1 &- \frac{15 + 7\sqrt{5}}{30}\left(\frac{5 + 3\sqrt{5}}{12}\right)^n \\
&- \frac{15 - 7\sqrt{5}}{30}\left(\frac{5 - 3\sqrt{5}}{12}\right)^n
\end{aligned}
$$

The numbers in parentheses, $0.975684$ and $-0.142350$, are the roots of $r^2 = \frac{5}{6} r + \frac{5}{36}$, the equation that appears when looking for solutions of the form $a_n = r^n$. The coefficients, $1.021749$ and $-0.021749$, are the ones that make $a_0 = a_1 = 1$. For $n = 100$, the second term is practically zero, which leaves:

$$
\begin{aligned}
P_{100} &\approx 1 - 1.021749 \times 0.975684^{100} \\
&= 1 - 0.0871 = 0.9129
\end{aligned}
$$

This is the same value as in the table (calculated with all the decimal places).

**How long until the first two 6s in a row.** Let $m$ be the mean number of rolls until two 6s in a row, starting from scratch, and $u$ the mean number of rolls **still to go** when the last one was a 6. Each roll costs 1 and leads to one of the two situations, or to the end:

- from scratch: $m = 1 + \dfrac{5}{6} m + \dfrac{1}{6} u$ (no 6, still from scratch; a 6, $u$ to go);
- after a 6: $u = 1 + \dfrac{5}{6} m$ (no 6, back to scratch; a 6, done).

Putting the second into the first:

$$
\begin{aligned}
m &= 1 + \frac{5}{6} m + \frac{1}{6}\left(1 + \frac{5}{6} m\right) \\
m &= \frac{7}{6} + \frac{30}{36} m + \frac{5}{36} m \\
m - \frac{35}{36} m &= \frac{7}{6} \\
\frac{1}{36} m &= \frac{7}{6} \\
m &= 36 \cdot \frac{7}{6} = 42
\end{aligned}
$$

**Interpretation.** In 100 rolls, two 6s in a row are almost the rule: they show up about 91% of the time. Reading the simulated list from section 10 in order, as if it were one die rolled 100 times, they are there too. The chance passes 50% from 30 rolls on, but the mean wait is 42, because a few very long waits pull the mean up. And if a 6 has just come up, the chance that the next roll is a 6 is still $\frac{1}{6}$: two 6s in a row, on their own, are not a sign of a loaded die or of a "lucky streak".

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

# P(n) = chance of two 6s in a row, at least once, in n rolls.
# The loop keeps the chance that it has NOT happened: a(n) = 5/6 · a(n-1) + 5/36 · a(n-2)
function chance_two_in_a_row(n)
    previous, current = 1.0, 1.0            # a(0) and a(1): with fewer than 2 rolls, it cannot happen
    for _ in 2:n
        previous, current = current, 5 / 6 * current + 5 / 36 * previous
    end
    return 1 - current
end

# Brute-force check: all 6^6 sequences of 6 rolls
has_pair(s) = any(s[i] == 6 &amp;&amp; s[i+1] == 6 for i in 1:length(s)-1)
cases = count(has_pair, Iterators.product(ntuple(_ -&gt; 1:6, 6)...))
@printf("6 rolls: %d of %d = %.4f (recurrence: %.4f)\n\n",
        cases, 6^6, cases / 6^6, chance_two_in_a_row(6))

for n in [2, 3, 4, 6, 10, 20, 29, 30, 50, 100]
    @printf("n = %3d: %.4f\n", n, chance_two_in_a_row(n))
end

# Mean wait: sum of the chances that it has not happened yet after 0, 1, 2, ... rolls
mean_wait = sum(1 - chance_two_in_a_row(n) for n in 0:2000)
@printf("\nMean wait: %.2f rolls\n", mean_wait)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 rolls: 5531 of 46656 = 0.1185 (recurrence: 0.1185)

n =   2: 0.0278
n =   3: 0.0509
n =   4: 0.0741
n =   6: 0.1185
n =  10: 0.2012
n =  20: 0.3755
n =  29: 0.4996
n =  30: 0.5118
n =  50: 0.7016
n = 100: 0.9129

Mean wait: 42.00 rolls</pre>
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
    <pre><code># P(n) = chance of two 6s in a row, at least once, in n rolls.
# The loop keeps the chance that it has NOT happened: a(n) = 5/6 · a(n-1) + 5/36 · a(n-2)
chance_two_in_a_row &lt;- function(n) {
  previous &lt;- 1                           # a(0) and a(1): with fewer than 2 rolls, it cannot happen
  current &lt;- 1
  for (i in seq_len(max(n - 1, 0))) {
    following &lt;- 5 / 6 * current + 5 / 36 * previous
    previous &lt;- current
    current &lt;- following
  }
  1 - current
}

# Brute-force check: all 6^6 sequences of 6 rolls
sequences &lt;- as.matrix(expand.grid(rep(list(1:6), 6)))
has_pair &lt;- rowSums(sequences[, 1:5] == 6 &amp; sequences[, 2:6] == 6) &gt; 0
cat(sprintf("6 rolls: %d of %d = %.4f (recurrence: %.4f)\n\n",
            sum(has_pair), nrow(sequences), mean(has_pair), chance_two_in_a_row(6)))

for (n in c(2, 3, 4, 6, 10, 20, 29, 30, 50, 100)) {
  cat(sprintf("n = %3d: %.4f\n", n, chance_two_in_a_row(n)))
}

# Mean wait: sum of the chances that it has not happened yet after 0, 1, 2, ... rolls
mean_wait &lt;- sum(1 - sapply(0:2000, chance_two_in_a_row))
cat(sprintf("\nMean wait: %.2f rolls\n", mean_wait))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 rolls: 5531 of 46656 = 0.1185 (recurrence: 0.1185)

n =   2: 0.0278
n =   3: 0.0509
n =   4: 0.0741
n =   6: 0.1185
n =  10: 0.2012
n =  20: 0.3755
n =  29: 0.4996
n =  30: 0.5118
n =  50: 0.7016
n = 100: 0.9129

Mean wait: 42.00 rolls</pre>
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
    <pre><code>from itertools import pairwise, product

# P(n) = chance of two 6s in a row, at least once, in n rolls.
# The loop keeps the chance that it has NOT happened: a(n) = 5/6 · a(n-1) + 5/36 · a(n-2)
def chance_two_in_a_row(n):
    previous, current = 1.0, 1.0            # a(0) and a(1): with fewer than 2 rolls, it cannot happen
    for _ in range(2, n + 1):
        previous, current = current, 5 / 6 * current + 5 / 36 * previous
    return 1 - current

# Brute-force check: all 6^6 sequences of 6 rolls
cases = sum((6, 6) in pairwise(s) for s in product(range(1, 7), repeat=6))
print(f"6 rolls: {cases} of {6**6} = {cases / 6**6:.4f} "
      f"(recurrence: {chance_two_in_a_row(6):.4f})\n")

for n in [2, 3, 4, 6, 10, 20, 29, 30, 50, 100]:
    print(f"n = {n:3d}: {chance_two_in_a_row(n):.4f}")

# Mean wait: sum of the chances that it has not happened yet after 0, 1, 2, ... rolls
mean_wait = sum(1 - chance_two_in_a_row(n) for n in range(2001))
print(f"\nMean wait: {mean_wait:.2f} rolls")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 rolls: 5531 of 46656 = 0.1185 (recurrence: 0.1185)

n =   2: 0.0278
n =   3: 0.0509
n =   4: 0.0741
n =   6: 0.1185
n =  10: 0.2012
n =  20: 0.3755
n =  29: 0.4996
n =  30: 0.5118
n =  50: 0.7016
n = 100: 0.9129

Mean wait: 42.00 rolls</pre>
</div>
  </div>
</div>

## 14) Which die is in your hand? Bayes' theorem

**The question in reverse.** Up to section 13, almost every calculation assumed a fair die and found the chance of the results. Now it is the other way around: the results are already in, and the question is the chance that the **die** is fair.

**Data** (numbers made up to keep the arithmetic simple). Among the 100 dice, 99 are fair and 1 is loaded: on it, a 6 comes up with chance $\frac{1}{2}$. You pick a die at random, without knowing which one it is, roll it 3 times and get three 6s. What is the chance that it is the loaded one?

Let $L$ be the event "the die is the loaded one", $F$ "the die is fair" and $D$ what was observed, "three 6s in three rolls":

- before rolling (the **prior** probability): $P(L) = \dfrac{1}{100}$ and $P(F) = \dfrac{99}{100}$
- chance of three 6s with the loaded die: $P(D \mid L) = \left(\dfrac{1}{2}\right)^3 = \dfrac{1}{8}$
- chance of three 6s with a fair die: $P(D \mid F) = \left(\dfrac{1}{6}\right)^3 = \dfrac{1}{216}$

The bar reads "given that". The powers are valid because, once the die is chosen, the rolls are independent.

**Formula.** Bayes' theorem compares one path (being the loaded die **and** giving three 6s) with all the paths that lead to three 6s.

Let $c_L$ and $c_F$ be the chances of the two paths, through the loaded die and through a fair one:

$$
\begin{aligned}
c_L &= P(D \mid L)\, P(L) \\
c_F &= P(D \mid F)\, P(F)
\end{aligned}
$$

With them, the formula becomes:

$$
P(L \mid D) = \frac{c_L}{c_L + c_F}.
$$

**Calculation:**

$$
\begin{aligned}
c_L &= \frac{1}{8} \cdot \frac{1}{100} \\
&= \frac{1}{800} = \frac{3}{2{,}400} \\[6pt]
c_F &= \frac{1}{216} \cdot \frac{99}{100} \\
&= \frac{99}{21{,}600} = \frac{11}{2{,}400} \\[6pt]
c_L + c_F &= \frac{3}{2{,}400} + \frac{11}{2{,}400} \\
&= \frac{14}{2{,}400} \\[6pt]
P(L \mid D) &= \frac{3}{2{,}400} \div \frac{14}{2{,}400} \\
&= \frac{3}{14} = 0.2143
\end{aligned}
$$

**Result:** 21.43% (the **posterior** probability, after seeing the rolls).

**Interpretation.** Three 6s in a row seem to give the die away, but it is still probably fair: $\frac{11}{14} = 78.57\%$. The loaded die gives three 6s far more easily, but there are 99 fair dice for each loaded one. Forgetting that starting proportion is a common mistake in this kind of calculation, and confusing $P(D \mid F)$, which is $0.46\%$, with $P(F \mid D)$, which is 78.57%, is another form of the same mistake.

**What about more rolls?** Each 6 multiplies by 3 the ratio between the chance of being loaded and the chance of being fair, because $\frac{1}{2} \div \frac{1}{6} = 3$. That ratio starts at 1 to 99; after $k$ rolls, all 6s, it is $3^k$ to 99, and

$$
P(L \mid k \text{ sixes}) = \frac{3^k}{3^k + 99}.
$$

| 6s in a row $k$ | $3^k$ | Chance of being the loaded die |
|---:|---:|---:|
| 0 | 1 | 1.00% |
| 1 | 3 | 2.94% |
| 2 | 9 | 8.33% |
| 3 | 27 | 21.43% |
| 4 | 81 | 45.00% |
| 5 | 243 | 71.05% |

Only with five 6s in a row does it become more likely that the die is the loaded one. The calculation also goes backward: if, after the three 6s, the fourth roll is **not** a 6, the chance drops from 21.43% to 14.06%, because not rolling a 6 is more common with the fair die ($\frac{5}{6}$) than with the loaded one ($\frac{1}{2}$).

**Limits.** The result depends on what was assumed beforehand: how many loaded dice there are and how they are loaded. With other numbers, the answer changes. That is the difference from section 11: the chi-square test says whether the frequencies are compatible with a fair die, but it does not give the probability that the die is fair; Bayes does, as long as you supply the starting chance.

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

# Bayes' theorem: chance that the die is the loaded one after k rolls, all 6s
function chance_loaded(k)
    loaded = (1 // 2)^k * (1 // 100)     # k 6s in a row AND the die is loaded
    fair = (1 // 6)^k * (99 // 100)      # k 6s in a row AND the die is fair
    return loaded / (loaded + fair)
end

for k in 0:5
    @printf("6s in a row: %d -&gt; %.4f\n", k, chance_loaded(k))
end

# The same, one roll at a time: the chance after one roll is the chance before the next
function update(p, got_six)
    on_loaded = 1 // 2                   # on the loaded die, a 6 and no 6 are equally likely
    on_fair = got_six ? 1 // 6 : 5 // 6
    return on_loaded * p / (on_loaded * p + on_fair * (1 - p))
end

p = 1 // 100
println()
for got_six in [true, true, true, false]
    global p = update(p, got_six)
    @printf("%s -&gt; %.4f\n", got_six ? "rolled a 6" : "no 6      ", p)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6s in a row: 0 -&gt; 0.0100
6s in a row: 1 -&gt; 0.0294
6s in a row: 2 -&gt; 0.0833
6s in a row: 3 -&gt; 0.2143
6s in a row: 4 -&gt; 0.4500
6s in a row: 5 -&gt; 0.7105

rolled a 6 -&gt; 0.0294
rolled a 6 -&gt; 0.0833
rolled a 6 -&gt; 0.2143
no 6       -&gt; 0.1406</pre>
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
    <pre><code># Bayes' theorem: chance that the die is the loaded one after k rolls, all 6s
for (k in 0:5) {
  loaded &lt;- (1 / 2)^k * (1 / 100)     # k 6s in a row AND the die is loaded
  fair &lt;- (1 / 6)^k * (99 / 100)      # k 6s in a row AND the die is fair
  cat(sprintf("6s in a row: %d -&gt; %.4f\n", k, loaded / (loaded + fair)))
}

# The same, one roll at a time: the chance after one roll is the chance before the next
update &lt;- function(p, got_six) {
  on_loaded &lt;- 1 / 2                  # on the loaded die, a 6 and no 6 are equally likely
  on_fair &lt;- if (got_six) 1 / 6 else 5 / 6
  on_loaded * p / (on_loaded * p + on_fair * (1 - p))
}

p &lt;- 1 / 100
cat("\n")
for (got_six in c(TRUE, TRUE, TRUE, FALSE)) {
  p &lt;- update(p, got_six)
  cat(sprintf("%s -&gt; %.4f\n", if (got_six) "rolled a 6" else "no 6      ", p))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6s in a row: 0 -&gt; 0.0100
6s in a row: 1 -&gt; 0.0294
6s in a row: 2 -&gt; 0.0833
6s in a row: 3 -&gt; 0.2143
6s in a row: 4 -&gt; 0.4500
6s in a row: 5 -&gt; 0.7105

rolled a 6 -&gt; 0.0294
rolled a 6 -&gt; 0.0833
rolled a 6 -&gt; 0.2143
no 6       -&gt; 0.1406</pre>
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
    <pre><code>from fractions import Fraction

# Bayes' theorem: chance that the die is the loaded one after k rolls, all 6s
for k in range(6):
    loaded = Fraction(1, 2) ** k * Fraction(1, 100)     # k 6s in a row AND the die is loaded
    fair = Fraction(1, 6) ** k * Fraction(99, 100)      # k 6s in a row AND the die is fair
    print(f"6s in a row: {k} -&gt; {float(loaded / (loaded + fair)):.4f}")

# The same, one roll at a time: the chance after one roll is the chance before the next
def update(p, got_six):
    on_loaded = Fraction(1, 2)        # on the loaded die, a 6 and no 6 are equally likely
    on_fair = Fraction(1, 6) if got_six else Fraction(5, 6)
    return on_loaded * p / (on_loaded * p + on_fair * (1 - p))

p = Fraction(1, 100)
print()
for got_six in [True, True, True, False]:
    p = update(p, got_six)
    print(f"{'rolled a 6' if got_six else 'no 6      '} -&gt; {float(p):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6s in a row: 0 -&gt; 0.0100
6s in a row: 1 -&gt; 0.0294
6s in a row: 2 -&gt; 0.0833
6s in a row: 3 -&gt; 0.2143
6s in a row: 4 -&gt; 0.4500
6s in a row: 5 -&gt; 0.7105

rolled a 6 -&gt; 0.0294
rolled a 6 -&gt; 0.0833
rolled a 6 -&gt; 0.2143
no 6       -&gt; 0.1406</pre>
</div>
  </div>
</div>

---

## What these calculations do not say

- **Real dice may not be fair.** The calculations in sections 1 to 13 assume faces with chance $\dfrac{1}{6}$. Cheap dice may have some faces slightly more likely than others; the test in section 11 helps investigate, but it needs many rolls to see small biases.
- **A mean is not a prediction.** "On average 6 rolls until the first 6" does not guarantee a 6 on the sixth roll, and "16.67 sixes in 100 dice" is not a possible result.
- **The die has no memory.** After five rolls without a 6, the chance of a 6 on the next roll is still $\dfrac{1}{6}$: the rolls are independent, and an "overdue" 6 does not become more likely (the gambler's fallacy).
- **Approximations have limits.** The normal worked well for the sum of 100 dice, but it was checked against the exact calculation; with few dice, or for values far from the mean, it can be further off.

## Summary

| Section | Question | Result |
|---:|---|---:|
| 1 | Mean and standard deviation of one die | 3.5 and 1.7078 |
| 2 | Chance of a sum of 7 with two dice | $\dfrac{1}{6}$ = 16.67% |
| 3 | At least one 6 in 4 rolls | 51.77% |
| 4 | At least one double 6 in 24 throws | 49.14% |
| 5 | Six dice with six different faces | 1.54% |
| 6 | Exactly 18 sixes in 100 dice | 9.71% |
| 7 | Mean number of rolls until the first 6 | 6 |
| 8 | Mean number of rolls to see all six faces | 14.7 |
| 9 | Sum of 100 dice of 380 or more | 4.20% |
| 10 | 95% interval for the mean (simulated roll) | [3.3253, 3.9947] |
| 11 | Chi-square of the simulated roll | 2.72 (p-value 0.7431) |
| 12 | Half-life removing the 6s | 3.80 rounds |
| 13 | Two 6s in a row in 100 rolls | 91.29% |
| 14 | Chance of holding the loaded die (1 in 100) after three 6s | 21.43% |

## Formal proofs

The statements in this post that always hold are proved in Lean 4 with Mathlib, in the site's repository:

- in `provas/Provas/Dados.lean`: the counts for the sum of two dice, the mean 7 and the variance $\dfrac{35}{6}$ of the sum, the calculations in sections 3 to 5 (including that $1 - \left(\dfrac{35}{36}\right)^{24}$ is below $\dfrac{1}{2}$ and $1 - \left(\dfrac{5}{6}\right)^4$ above it), the tail $\left(\dfrac{5}{6}\right)^k$ and the means of the geometric distribution ($6$ and, in general, $\dfrac{1}{p}$), the 14.7 rolls to see all six faces, the variance of a sum of independent variables, the sum-of-squares and chi-square shortcuts, the half-life $\dfrac{\ln 2}{\ln\left(\dfrac{6}{5}\right)}$ and, in section 13, the recurrence, the direct formula, the crossing of 50% at the 30th roll and the mean wait of 42; in section 14, the formula $\dfrac{3^k}{3^k + 99}$ and the crossing of 50% at the fifth 6;
- in `provas/Provas/Condicional.lean`: Bayes' theorem;
- in `provas/Provas/VariaveisAleatorias.lean`: the mean 3.5 and the variance $\dfrac{35}{12}$ of one die;
- in `provas/Provas/Distribuicoes.lean`: the mean $np$ and the variance $np(1-p)$ of the binomial;
- in `provas/Provas/Aniversario.lean`: the pigeonhole principle.

## References

The calculations in this post were done and checked here, without relying on an outside source. To go deeper on each topic on this site:

- [Binomial Distribution](/en/formulas/binomial-distribution.html) and [Geometric Distribution](/en/formulas/geometric-distribution.html) (calculators with step-by-step solutions);
- [Coupon Collector's Problem](/en/formulas/coupon-collector-problem.html) (section 8);
- [Central Limit Theorem](/en/probability/central-limit-theorem) (section 9);
- [Chi-Square Test](/en/formulas/chi-square-test.html) (section 11);
- [Exponential Growth](/en/elementary-math/exponential-growth.html) (section 12);
- [Bayes' Theorem](/en/formulas/bayes-theorem.html) (section 14).
