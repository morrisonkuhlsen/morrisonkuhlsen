---
layout: post
image: /assets/images/capa-100-dados.avif
title: "100 dice, 31 calculations: probability by hand, from the first 6 to the Central Limit Theorem"
categories: [PROBABILITY, STATISTICS, JULIA]
tags: [Probability, Simulation, Julia, R, Python]
lang: en
ref: contas-com-100-dados
author: dante-bertuzzi
description: "Thirty-one calculations by hand with dice: mean, variance, binomial, Poisson, chi-square, Bayes' theorem, a Markov chain, gambler's ruin and optimal stopping."
mathjax: true
slug: math-with-100-dice
---

I bought 100 six-sided dice. Dice are the cheapest material there is for learning probability: every calculation in this post can be checked by rolling the dice on a table. There are 31 calculations, from the simplest (the mean of one die) to the ones that only work with many dice (the sum of 100 dice, a fairness test and a "half-life"), including a problem Pepys sent to Newton in 1693.

Every calculation follows the same script: the data of the problem, the formula, the numbers in place of the letters, the arithmetic one operation at a time, the result and what it means. The code, in Julia, R and Python, checks the arithmetic.

**Assumptions used throughout the post:** each die is fair (all six faces have the same chance, $\frac{1}{6}$) and the rolls are independent (the result of one die changes nothing about the others). Section 11 shows how to test the first assumption with your own dice, and sections 14 and 30 are the exceptions: in 14, one of the 100 dice is loaded, and in 30 the chance of a 6 is unknown.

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

## 15) One piece of information changes the chance: conditional probability

**Question.** Two dice are rolled. What is the chance that the sum is 10 or more? And what if someone tells you that the 1st die is a 6?

**Data:** the 36 combinations from section 2. A sum of 10 or more happens in $3 + 2 + 1 = 6$ of them.

**Formula.** The chance of $A$ **given that** $B$ happened is the part of $B$ in which $A$ also happens (valid when $P(B) > 0$):

$$
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}.
$$

**Calculation.** Here $A$ is "sum of 10 or more".

- With no information: $P(A) = \dfrac{6}{36} = \dfrac{1}{6} = 0.1667$.
- Given that the 1st is a 6: 6 combinations remain, and (6, 4), (6, 5) and (6, 6) qualify:

$$
P(A \mid \text{1st is 6}) = \frac{\frac{3}{36}}{\frac{6}{36}} = \frac{3}{6} = 0.5
$$

- Given only that **at least one 6 came up**: 11 combinations remain (6 with a 6 on the 1st, plus 6 with a 6 on the 2nd, minus (6, 6), counted twice), and 5 of them qualify, (4, 6), (5, 6), (6, 6), (6, 5) and (6, 4):

$$
P(A \mid \text{at least one 6}) = \frac{\frac{5}{36}}{\frac{11}{36}} = \frac{5}{11} = 0.4545
$$

**Interpretation.** The chance goes from 16.67% to 50% or to 45.45%, depending on the information. "The 1st is a 6" and "at least one 6 came up" sound like the same news, but they leave different sets of possible cases. The dice did not change; what is known about them did.

## 16) The largest of three dice

**Question.** Rolling three dice, what is the chance that the largest result is a 6? And what is the largest worth on average?

**Idea.** The largest is at most $m$ when **all three** are at most $m$. By independence, with $M$ the largest:

$$
P(M \le m) = \left(\frac{m}{6}\right)^3 = \frac{m^3}{216}.
$$

For the largest to be **exactly** $m$, subtract the chance that it is at most $m - 1$:

$$
P(M = m) = \frac{m^3 - (m-1)^3}{216}.
$$

**Calculation:**

| $m$ | Cases: $m^3 - (m-1)^3$ | $P(M = m)$ | $m$ times cases |
|---:|---:|---:|---:|
| 1 | 1 − 0 = 1 | 0.0046 | 1 |
| 2 | 8 − 1 = 7 | 0.0324 | 14 |
| 3 | 27 − 8 = 19 | 0.0880 | 57 |
| 4 | 64 − 27 = 37 | 0.1713 | 148 |
| 5 | 125 − 64 = 61 | 0.2824 | 305 |
| 6 | 216 − 125 = 91 | 0.4213 | 546 |
| **Sum** | **216** | **1** | **1,071** |

- $P(M = 6) = \dfrac{91}{216} = 0.4213$
- $E[M] = \dfrac{1{,}071}{216} = 4.9583$

**Interpretation.** The largest of three dice is a 6 in 42.13% of throws and is worth 4.96 on average, against 3.5 for a single die. Picking the best of several results pulls the mean up, even with fair dice: it is a selection bias in miniature.

## 17) How long until the third 6

**Question.** How many rolls does it take, on average, to get the 3rd 6? And what is the chance that it has already come up by that number of rolls?

**Data:** one die rolled in sequence; $T_3$ is the number of the roll on which the 3rd 6 comes up.

**Mean.** It is three geometric waits in a row (section 7), each with mean 6. The mean of the sum is the sum of the means: $6 + 6 + 6 = 18$.

**Distribution.** The 3rd 6 comes up on roll $n$ when there are exactly two 6s in the first $n - 1$ and another 6 on the $n$-th. For $n \ge 3$:

$$
P(T_3 = n) = \binom{n-1}{2}\left(\frac{1}{6}\right)^3\left(\frac{5}{6}\right)^{n-3}.
$$

This is the **negative binomial distribution**, in the version that counts all the rolls. Software usually takes another version, which counts only the failures before the 3rd success: 18 rolls become 15 failures.

**Calculating $P(T_3 \le 18)$.** The 3rd 6 comes up by the 18th roll when there are three or more 6s in 18 rolls. By the complement, with the binomial from section 6:

- no 6: $\left(\dfrac{5}{6}\right)^{18} = 0.037561$
- one 6: $18 \cdot \dfrac{1}{6} \cdot \left(\dfrac{5}{6}\right)^{17} = 0.135220$
- two 6s: $153 \cdot \dfrac{1}{36} \cdot \left(\dfrac{5}{6}\right)^{16} = 0.229874$
- sum, with all the decimal places: $0.402654$
- $P(T_3 \le 18) = 1 - 0.402654 = 0.597346$

**Interpretation.** The mean wait is 18 rolls, and in 59.73% of cases the 3rd 6 has come up by then. In the other 40.27% it takes longer, sometimes much longer. As in section 7, the mean is not a deadline.

## 18) Loaded dice in the bag: drawing without replacement

**Question.** Suppose (made-up numbers) that 10 of the 100 dice are loaded. You draw 5 from the bag, **without putting them back**. What is the chance of getting at least one loaded die?

**Why it is not binomial.** Each die drawn changes what is left in the bag, so the draws are not independent. The number of loaded dice among the 5 follows the **hypergeometric distribution**:

$$
P(X = k) = \frac{\binom{10}{k}\binom{90}{5-k}}{\binom{100}{5}},
$$

which counts the groups with $k$ of the 10 loaded dice and $5 - k$ of the 90 fair ones, among all groups of 5.

**Calculation, by the complement:**

$$
\begin{aligned}
P(X = 0) &= \frac{\binom{90}{5}}{\binom{100}{5}} \\
&= \frac{43{,}949{,}268}{75{,}287{,}520} = 0.583752 \\[6pt]
P(X \ge 1) &= 1 - 0.583752 \\
&= 0.416248
\end{aligned}
$$

Drawing one die at a time, all fair, gives the same value: $\frac{90}{100} \cdot \frac{89}{99} \cdot \frac{88}{98} \cdot \frac{87}{97} \cdot \frac{86}{96} = 0.583752$.

**Interpretation.** In 41.62% of draws at least one loaded die turns up, even though the mean number of loaded dice among the 5 is only $5 \cdot \frac{10}{100} = 0.5$. If each die went back into the bag, the calculation would be $1 - 0.9^5 = 0.40951$, or 40.95%: similar, because 5 is small next to 100. With samples that are larger relative to the total, the difference grows.

## 19) Twelve dice, each face twice

**Question.** Rolling 12 dice, the expected count of each face is $\frac{12}{6} = 2$. What is the chance of getting **exactly** that, each face 2 times?

**Formula.** It is the binomial with more than two possible results, the **multinomial distribution**. With 12 dice and face counts $n_1, \dots, n_6$:

$$
P = \frac{12!}{n_1!\, n_2! \cdots n_6!}\left(\frac{1}{6}\right)^{12}.
$$

The fraction counts in how many orders those faces can appear; each order has chance $\left(\frac{1}{6}\right)^{12}$.

**Calculation:**

- $12! = 479{,}001{,}600$
- $(2!)^6 = 2^6 = 64$
- number of orders: $\dfrac{479{,}001{,}600}{64} = 7{,}484{,}400$
- total number of throws: $6^{12} = 2{,}176{,}782{,}336$
- $P = \dfrac{7{,}484{,}400}{2{,}176{,}782{,}336} = 0.003438$

**Result:** 0.34%, about 1 throw in 291.

**Interpretation.** The "perfect" result is rare. Uneven frequencies are normal, even with fair dice, and that is why the test in section 11 asks whether the unevenness is **too large**, not whether it exists.

The code checks the calculations in sections 15 to 19:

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

# Section 15: conditional probability, counting the 36 combinations of two dice
pairs = vec(collect(Iterators.product(1:6, 1:6)))
high_sum(j) = sum(j) &gt;= 10
function conditional(condition)
    possible = filter(condition, pairs)          # only the cases where the condition holds
    favorable = count(high_sum, possible)
    return "$favorable of $(length(possible)) = " * @sprintf("%.4f", favorable / length(possible))
end
println("Sum &gt;= 10: ", conditional(j -&gt; true))
println("Given that the 1st is a 6: ", conditional(j -&gt; j[1] == 6))
println("Given at least one 6: ", conditional(j -&gt; 6 in j))

# Section 16: the largest of three dice, counting the 216 throws
largest = [maximum(j) for j in Iterators.product(1:6, 1:6, 1:6)]
for m in 1:6
    @printf("largest = %d: %2d of 216 = %.4f\n", m, count(==(m), largest), count(==(m), largest) / 216)
end
@printf("Mean of the largest: %.4f\n", sum(largest) / 216)

# Section 17: NegativeBinomial counts the failures before the 3rd success; 18 rolls = 15 failures
@printf("3rd six by the 18th roll: %.4f\n", cdf(NegativeBinomial(3, 1 / 6), 15))

# Section 18: 5 dice drawn from 100, of which 10 are loaded (loaded, fair, drawn)
@printf("At least one loaded in 5: %.4f\n", 1 - pdf(Hypergeometric(10, 90, 5), 0))

# Section 19: 12 dice, each face exactly 2 times
@printf("Each face 2 times in 12:  %.6f\n", pdf(Multinomial(12, fill(1 / 6, 6)), fill(2, 6)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Sum &gt;= 10: 6 of 36 = 0.1667
Given that the 1st is a 6: 3 of 6 = 0.5000
Given at least one 6: 5 of 11 = 0.4545
largest = 1:  1 of 216 = 0.0046
largest = 2:  7 of 216 = 0.0324
largest = 3: 19 of 216 = 0.0880
largest = 4: 37 of 216 = 0.1713
largest = 5: 61 of 216 = 0.2824
largest = 6: 91 of 216 = 0.4213
Mean of the largest: 4.9583
3rd six by the 18th roll: 0.5973
At least one loaded in 5: 0.4162
Each face 2 times in 12:  0.003438</pre>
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
    <pre><code># Section 15: conditional probability, counting the 36 combinations of two dice
pairs &lt;- expand.grid(a = 1:6, b = 1:6)
high_sum &lt;- pairs$a + pairs$b &gt;= 10
conditional &lt;- function(condition) {
  favorable &lt;- sum(high_sum &amp; condition)        # only the cases where the condition holds
  sprintf("%d of %d = %.4f", favorable, sum(condition), favorable / sum(condition))
}
cat("Sum &gt;= 10: ", conditional(rep(TRUE, 36)), "\n", sep = "")
cat("Given that the 1st is a 6: ", conditional(pairs$a == 6), "\n", sep = "")
cat("Given at least one 6: ", conditional(pairs$a == 6 | pairs$b == 6), "\n", sep = "")

# Section 16: the largest of three dice, counting the 216 throws
largest &lt;- apply(expand.grid(1:6, 1:6, 1:6), 1, max)
for (m in 1:6) {
  cat(sprintf("largest = %d: %2d of 216 = %.4f\n", m, sum(largest == m), mean(largest == m)))
}
cat(sprintf("Mean of the largest: %.4f\n", mean(largest)))

# Section 17: pnbinom counts the failures before the 3rd success; 18 rolls = 15 failures
cat(sprintf("3rd six by the 18th roll: %.4f\n", pnbinom(15, size = 3, prob = 1 / 6)))

# Section 18: 5 dice drawn from 100, of which 10 are loaded (loaded, fair, drawn)
cat(sprintf("At least one loaded in 5: %.4f\n", 1 - dhyper(0, 10, 90, 5)))

# Section 19: 12 dice, each face exactly 2 times
cat(sprintf("Each face 2 times in 12:  %.6f\n", dmultinom(rep(2, 6), prob = rep(1 / 6, 6))))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Sum &gt;= 10: 6 of 36 = 0.1667
Given that the 1st is a 6: 3 of 6 = 0.5000
Given at least one 6: 5 of 11 = 0.4545
largest = 1:  1 of 216 = 0.0046
largest = 2:  7 of 216 = 0.0324
largest = 3: 19 of 216 = 0.0880
largest = 4: 37 of 216 = 0.1713
largest = 5: 61 of 216 = 0.2824
largest = 6: 91 of 216 = 0.4213
Mean of the largest: 4.9583
3rd six by the 18th roll: 0.5973
At least one loaded in 5: 0.4162
Each face 2 times in 12:  0.003438</pre>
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
    <pre><code>from itertools import product
from scipy.stats import hypergeom, multinomial, nbinom

# Section 15: conditional probability, counting the 36 combinations of two dice
pairs = list(product(range(1, 7), repeat=2))
def conditional(condition):
    possible = [j for j in pairs if condition(j)]   # only the cases where the condition holds
    favorable = sum(sum(j) &gt;= 10 for j in possible)
    return f"{favorable} of {len(possible)} = {favorable / len(possible):.4f}"

print("Sum &gt;= 10: ", conditional(lambda j: True), sep="")
print("Given that the 1st is a 6: ", conditional(lambda j: j[0] == 6), sep="")
print("Given at least one 6: ", conditional(lambda j: 6 in j), sep="")

# Section 16: the largest of three dice, counting the 216 throws
largest = [max(j) for j in product(range(1, 7), repeat=3)]
for m in range(1, 7):
    print(f"largest = {m}: {largest.count(m):2d} of 216 = {largest.count(m) / 216:.4f}")
print(f"Mean of the largest: {sum(largest) / 216:.4f}")

# Section 17: nbinom counts the failures before the 3rd success; 18 rolls = 15 failures
print(f"3rd six by the 18th roll: {nbinom.cdf(15, 3, 1 / 6):.4f}")

# Section 18: 5 dice drawn from 100, of which 10 are loaded (total, loaded, drawn)
print(f"At least one loaded in 5: {1 - hypergeom.pmf(0, 100, 10, 5):.4f}")

# Section 19: 12 dice, each face exactly 2 times
print(f"Each face 2 times in 12:  {multinomial.pmf([2] * 6, 12, [1 / 6] * 6):.6f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Sum &gt;= 10: 6 of 36 = 0.1667
Given that the 1st is a 6: 3 of 6 = 0.5000
Given at least one 6: 5 of 11 = 0.4545
largest = 1:  1 of 216 = 0.0046
largest = 2:  7 of 216 = 0.0324
largest = 3: 19 of 216 = 0.0880
largest = 4: 37 of 216 = 0.1713
largest = 5: 61 of 216 = 0.2824
largest = 6: 91 of 216 = 0.4213
Mean of the largest: 4.9583
3rd six by the 18th roll: 0.5973
At least one loaded in 5: 0.4162
Each face 2 times in 12:  0.003438</pre>
</div>
  </div>
</div>

## 20) Rare events: the Poisson distribution

**Question.** Rolling three dice, the chance of a triple 6 is $\left(\frac{1}{6}\right)^3 = \frac{1}{216}$. In 216 throws, what is the chance of getting none? And one, two, three?

**Model.** The exact calculation is a binomial with $n = 216$ and $p = \frac{1}{216}$. When $n$ is large and $p$ is small, it is close to the **Poisson distribution**, which needs only the mean $\lambda = n p$:

$$
P(X = k) \approx \frac{e^{-\lambda}\, \lambda^k}{k!},
$$

where $e = 2.71828\dots$ is the base of the natural logarithm.

**Calculation:**

- $\lambda = 216 \cdot \dfrac{1}{216} = 1$
- no triple 6: $\dfrac{e^{-1} \cdot 1^0}{0!} = e^{-1} = 0.3679$
- one triple 6: $\dfrac{e^{-1} \cdot 1^1}{1!} = 0.3679$
- two triple 6s: $\dfrac{e^{-1} \cdot 1^2}{2!} = \dfrac{0.3679}{2} = 0.1839$

| Triple 6s | Exact (binomial) | Poisson |
|---:|---:|---:|
| 0 | 0.3670 | 0.3679 |
| 1 | 0.3687 | 0.3679 |
| 2 | 0.1844 | 0.1839 |
| 3 | 0.0612 | 0.0613 |
| 4 | 0.0152 | 0.0153 |

**Interpretation.** A "1 in 216" event is not guaranteed to show up in 216 tries: in 36.70% of cases it does not appear at all. The approximation was off by less than 0.001 in every row.

**When not to use it.** The Poisson needs a small $p$. For the number of 6s in 100 dice (section 6), with $p = \frac{1}{6}$ and $\lambda = 16.67$, it is well off: it gives 3.36% for 25 or more sixes, against 2.17% from the exact calculation. The reason is that the variance of the Poisson equals its mean (16.67), while that of the binomial here is 13.89.

## 21) The mean approaches 3.5: the law of large numbers

**Question.** How many dice do you need to roll for the mean to get close to 3.5?

**The law.** With independent rolls of the same fair die, the mean of the first $n$ results tends to 3.5 as $n$ grows, with probability 1. This is the **law of large numbers**.

**Calculation.** The standard error of the mean (section 10) shows the speed: $\frac{1.7078}{\sqrt{n}}$. The chance that the mean falls between 3.4 and 3.6 was calculated exactly, with the same technique as in section 9:

| Dice $n$ | Standard error of the mean | Chance that the mean falls between 3.4 and 3.6 | Standard deviation of the sum |
|---:|---:|---:|---:|
| 10 | 0.5401 | 21.58% | 5.40 |
| 100 | 0.1708 | 46.08% | 17.08 |
| 1,000 | 0.0540 | 93.73% | 54.01 |

**Interpretation.** For the error of the mean to shrink 10 times, you need 100 times more dice. Look at the last column, which is $1.7078 \cdot \sqrt{n}$: the **sum** strays further and further from the expected value, in points, while the **mean** gets closer. Future rolls do not make up for past ones; they only dilute the deviation. Expecting compensation ("few 6s so far, so more are coming") is the gambler's fallacy.

## 22) Three 6s in a row: a Markov chain

**Question.** Section 13 solved two 6s in a row. What about three? A **Markov chain** solves both cases with the same recipe: describe the situation by a **state**, and the chance of the next state depends only on the current state.

**States**, for two 6s in a row: 0 (the last roll was not a 6), 1 (the last was a 6) and 2 (two in a row have come up; the game is over).

| From \ to | 0 | 1 | 2 |
|---|---:|---:|---:|
| **0** | $\dfrac{5}{6}$ | $\dfrac{1}{6}$ | 0 |
| **1** | $\dfrac{5}{6}$ | 0 | $\dfrac{1}{6}$ |
| **2** | 0 | 0 | 1 |

**Calculation, roll by roll.** You start in state 0 with certainty. On each roll, $\frac{5}{6}$ of the chance in states 0 and 1 goes to state 0; $\frac{1}{6}$ of the chance in 0 goes to 1; and $\frac{1}{6}$ of the chance in 1 joins state 2:

| Rolls | State 0 | State 1 | State 2 |
|---:|---:|---:|---:|
| 0 | 1 | 0 | 0 |
| 1 | $\dfrac{5}{6}$ | $\dfrac{1}{6}$ | 0 |
| 2 | $\dfrac{30}{36}$ | $\dfrac{5}{36}$ | $\dfrac{1}{36}$ |
| 3 | $\dfrac{175}{216}$ | $\dfrac{30}{216}$ | $\dfrac{11}{216}$ |
| 4 | $\dfrac{1{,}025}{1{,}296}$ | $\dfrac{175}{1{,}296}$ | $\dfrac{96}{1{,}296}$ |

The last value, $\frac{96}{1{,}296} = 7.41\%$, is the same as in section 13, by another route.

**Three 6s in a row.** One more state is enough. The computer does the 100 rounds: the chance of three 6s in a row in 100 rolls is **31.89%**, against 91.29% for two.

**Mean wait.** Let $E_k$ be the mean number of rolls until $k$ 6s in a row. First you wait for $k - 1$ in a row; then comes one more roll, and if it is not a 6 (chance $\frac{5}{6}$), you start from scratch:

$$
\begin{aligned}
E_k &= E_{k-1} + 1 + \frac{5}{6} E_k \\
\frac{1}{6} E_k &= E_{k-1} + 1 \\
E_k &= 6\,(E_{k-1} + 1)
\end{aligned}
$$

- $E_1 = 6 \cdot (0 + 1) = 6$ (section 7)
- $E_2 = 6 \cdot (6 + 1) = 42$ (section 13)
- $E_3 = 6 \cdot (42 + 1) = 258$

**Interpretation.** Each extra 6 in the run multiplies the wait by a little more than 6. A long run of the same result is rare in a few rolls and common in many.

## 23) Gambler's ruin

**Question.** In section 4, the chance of a double 6 in 24 throws is 49.14%, almost fifty-fifty. A player with 10 tokens bets 1 token per round on that event: they win 1 if the double 6 comes up and lose 1 if it does not. They stop only when they double up (20 tokens) or hit zero. What is the chance of doubling?

**Data:**

- chance of winning the round: $p = 0.491404$
- chance of losing: $1 - p = 0.508596$
- expected value per round: $0.491404 - 0.508596 = -0.0172$ token, less than 2 hundredths

**Formula.** Let $s_i$ be the chance of reaching the target $N$ when holding $i$ tokens. After one round, you have $i + 1$ or $i - 1$ tokens:

$$
s_i = p\, s_{i+1} + (1 - p)\, s_{i-1},
$$

with $s_0 = 0$ (hit zero) and $s_N = 1$ (reached the target). For $p \ne \frac{1}{2}$, the solution is

$$
s_i = \frac{1 - r^i}{1 - r^N}, \quad r = \frac{1 - p}{p}.
$$

If the target is double the tokens, $N = 2i$, the denominator is $1 - r^{2i} = (1 - r^i)(1 + r^i)$, and the formula gets shorter:

$$
s_i = \frac{1}{1 + r^i}.
$$

In the fair game, $p = \frac{1}{2}$, the solution is $s_i = \frac{i}{N}$: doubling has a 50% chance, with any number of tokens.

**Calculation, with 10 tokens:**

- $r = \dfrac{0.508596}{0.491404} = 1.034986$
- $r^{10} = 1.410408$
- $s_{10} = \dfrac{1}{1 + 1.410408} = \dfrac{1}{2.410408} = 0.4149$

| Starting tokens | Target | Chance of doubling before hitting zero |
|---:|---:|---:|
| 1 | 2 | 49.14% |
| 10 | 20 | 41.49% |
| 50 | 100 | 15.19% |
| 100 | 200 | 3.11% |

**Interpretation.** A disadvantage that is barely noticeable in one round dominates the result when the game is repeated many times: with 100 tokens, the chance of doubling drops to 3.11%. This is the mechanism behind games in which the house has a small edge. No way of betting turns a negative expected value positive; the calculation explains why players lose, not how to win.

The code checks the calculations in sections 20 to 23:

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

# Section 20: triple 6s in 216 throws of three dice, exact calculation (binomial) and Poisson
println("triple 6s   exact    Poisson")
for k in 0:4
    @printf("%9d   %.4f   %.4f\n", k, pdf(Binomial(216, 1 / 216), k), pdf(Poisson(1), k))
end

# Section 21: exact chance that the mean of n dice falls between 3.4 and 3.6
println("\n   n   mean within 0.1 of 3.5")
for n in [10, 100, 1000]
    dist = [1.0]                                  # dist[s + 1] = P(sum = s)
    for _ in 1:n
        dist = sum([zeros(face); dist; zeros(6 - face)] for face in 1:6) / 6
    end
    @printf("%4d   %.4f\n", n, sum(dist[34n÷10+1:36n÷10+1]))
end

# Section 22: Markov chain; the state is the number of 6s in a row so far (0, 1, ..., target)
function chance_in_a_row(target, n)
    P = zeros(target + 1, target + 1)
    for i in 1:target
        P[i, 1] = 5 / 6                           # no 6: back to zero
        P[i, i+1] = 1 / 6                         # a 6: move up one state
    end
    P[end, end] = 1                               # target reached: stay there
    return (P^n)[1, end]
end
@printf("\nTwo 6s in a row in 4 rolls:   %.4f\n", chance_in_a_row(2, 4))
@printf("Two 6s in a row in 100 rolls: %.4f\n", chance_in_a_row(2, 100))
@printf("Three 6s in a row in 100 rolls: %.4f\n", chance_in_a_row(3, 100))

# Section 23: gambler's ruin, betting 1 token at a time on a double 6 in 24 throws
p = 1 - (35 / 36)^24
r = (1 - p) / p
println("\ntokens   chance of doubling before hitting zero")
for a in [1, 10, 50, 100]
    @printf("%6d   %.4f\n", a, (1 - r^a) / (1 - r^(2a)))
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">triple 6s   exact    Poisson
        0   0.3670   0.3679
        1   0.3687   0.3679
        2   0.1844   0.1839
        3   0.0612   0.0613
        4   0.0152   0.0153

   n   mean within 0.1 of 3.5
  10   0.2158
 100   0.4608
1000   0.9373

Two 6s in a row in 4 rolls:   0.0741
Two 6s in a row in 100 rolls: 0.9129
Three 6s in a row in 100 rolls: 0.3189

tokens   chance of doubling before hitting zero
     1   0.4914
    10   0.4149
    50   0.1519
   100   0.0311</pre>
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
    <pre><code># Section 20: triple 6s in 216 throws of three dice, exact calculation (binomial) and Poisson
cat("triple 6s   exact    Poisson\n")
for (k in 0:4) {
  cat(sprintf("%9d   %.4f   %.4f\n", k, dbinom(k, 216, 1 / 216), dpois(k, 1)))
}

# Section 21: exact chance that the mean of n dice falls between 3.4 and 3.6
cat("\n   n   mean within 0.1 of 3.5\n")
for (n in c(10, 100, 1000)) {
  dist &lt;- 1                                       # dist[s + 1] = P(sum = s)
  for (die in 1:n) {
    dist &lt;- Reduce(`+`, lapply(1:6, function(face) c(numeric(face), dist, numeric(6 - face)))) / 6
  }
  sums &lt;- (34 * n / 10):(36 * n / 10)
  cat(sprintf("%4d   %.4f\n", n, sum(dist[sums + 1])))
}

# Section 22: Markov chain; the state is the number of 6s in a row so far (0, 1, ..., target)
chance_in_a_row &lt;- function(target, n) {
  P &lt;- matrix(0, target + 1, target + 1)
  for (i in 1:target) {
    P[i, 1] &lt;- 5 / 6                              # no 6: back to zero
    P[i, i + 1] &lt;- 1 / 6                          # a 6: move up one state
  }
  P[target + 1, target + 1] &lt;- 1                      # target reached: stay there
  probs &lt;- c(1, numeric(target))                  # start in state 0
  for (roll in 1:n) probs &lt;- probs %*% P
  probs[target + 1]
}
cat(sprintf("\nTwo 6s in a row in 4 rolls:   %.4f\n", chance_in_a_row(2, 4)))
cat(sprintf("Two 6s in a row in 100 rolls: %.4f\n", chance_in_a_row(2, 100)))
cat(sprintf("Three 6s in a row in 100 rolls: %.4f\n", chance_in_a_row(3, 100)))

# Section 23: gambler's ruin, betting 1 token at a time on a double 6 in 24 throws
p &lt;- 1 - (35 / 36)^24
r &lt;- (1 - p) / p
cat("\ntokens   chance of doubling before hitting zero\n")
for (a in c(1, 10, 50, 100)) {
  cat(sprintf("%6d   %.4f\n", a, (1 - r^a) / (1 - r^(2 * a))))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">triple 6s   exact    Poisson
        0   0.3670   0.3679
        1   0.3687   0.3679
        2   0.1844   0.1839
        3   0.0612   0.0613
        4   0.0152   0.0153

   n   mean within 0.1 of 3.5
  10   0.2158
 100   0.4608
1000   0.9373

Two 6s in a row in 4 rolls:   0.0741
Two 6s in a row in 100 rolls: 0.9129
Three 6s in a row in 100 rolls: 0.3189

tokens   chance of doubling before hitting zero
     1   0.4914
    10   0.4149
    50   0.1519
   100   0.0311</pre>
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
from scipy.stats import binom, poisson

# Section 20: triple 6s in 216 throws of three dice, exact calculation (binomial) and Poisson
print("triple 6s   exact    Poisson")
for k in range(5):
    print(f"{k:9d}   {binom.pmf(k, 216, 1 / 216):.4f}   {poisson.pmf(k, 1):.4f}")

# Section 21: exact chance that the mean of n dice falls between 3.4 and 3.6
print("\n   n   mean within 0.1 of 3.5")
one_die = np.array([0] + [1 / 6] * 6)             # one_die[k] = P(face = k)
for n in [10, 100, 1000]:
    dist = np.array([1.0])                        # dist[s] = P(sum = s)
    for _ in range(n):
        dist = np.convolve(dist, one_die)
    print(f"{n:4d}   {dist[34 * n // 10 : 36 * n // 10 + 1].sum():.4f}")

# Section 22: Markov chain; the state is the number of 6s in a row so far (0, 1, ..., target)
def chance_in_a_row(target, n):
    P = np.zeros((target + 1, target + 1))
    for i in range(target):
        P[i, 0] = 5 / 6                           # no 6: back to zero
        P[i, i + 1] = 1 / 6                       # a 6: move up one state
    P[target, target] = 1                             # target reached: stay there
    return np.linalg.matrix_power(P, n)[0, target]

print(f"\nTwo 6s in a row in 4 rolls:   {chance_in_a_row(2, 4):.4f}")
print(f"Two 6s in a row in 100 rolls: {chance_in_a_row(2, 100):.4f}")
print(f"Three 6s in a row in 100 rolls: {chance_in_a_row(3, 100):.4f}")

# Section 23: gambler's ruin, betting 1 token at a time on a double 6 in 24 throws
p = 1 - (35 / 36) ** 24
r = (1 - p) / p
print("\ntokens   chance of doubling before hitting zero")
for a in [1, 10, 50, 100]:
    print(f"{a:6d}   {(1 - r**a) / (1 - r ** (2 * a)):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">triple 6s   exact    Poisson
        0   0.3670   0.3679
        1   0.3687   0.3679
        2   0.1844   0.1839
        3   0.0612   0.0613
        4   0.0152   0.0153

   n   mean within 0.1 of 3.5
  10   0.2158
 100   0.4608
1000   0.9373

Two 6s in a row in 4 rolls:   0.0741
Two 6s in a row in 100 rolls: 0.9129
Three 6s in a row in 100 rolls: 0.3189

tokens   chance of doubling before hitting zero
     1   0.4914
    10   0.4149
    50   0.1519
   100   0.0311</pre>
</div>
  </div>
</div>

## 24) Two dice showing the same face

**Question.** Two dice are rolled together. What is the chance that both show the same face, whichever face it is?

**Data:** two fair, independent dice (the assumptions of the post). As in section 2, there are $6 \times 6 = 36$ pairs of outcomes, all with the same chance, $\dfrac{1}{6} \cdot \dfrac{1}{6} = \dfrac{1}{36}$.

**Formula.** When all cases have the same chance, the chance of an event is the fraction of cases in which it happens:

$$
P(A) = \frac{\text{favorable cases}}{\text{possible cases}}.
$$

**Favorable cases.** The faces are equal in the pairs (1, 1), (2, 2), (3, 3), (4, 4), (5, 5) and (6, 6): 6 of them, the diagonal of the table of 36.

**Calculation:**

$$
\begin{aligned}
P(\text{same face}) &= \frac{6}{36} \\
&= \frac{1}{6} \\
&= 0.1667
\end{aligned}
$$

**Second route: the complement.** The faces are different when the 1st die shows any of the 6 faces and the 2nd shows one of the other 5: that is $6 \times 5 = 30$ cases.

$$
\begin{aligned}
P(\text{different faces}) &= \frac{30}{36} \\
&= \frac{5}{6}
\end{aligned}
$$

$$
\begin{aligned}
P(\text{same face}) &= 1 - \frac{5}{6} \\
&= \frac{1}{6}
\end{aligned}
$$

**Intuition.** The 1st die can land on any face, because it does not have to hit anything. Only the 2nd has to match it, and that has chance $\frac{1}{6}$. With two dice of $n$ faces, the same reasoning gives $n$ matching pairs out of $n^2$, that is, $\frac{n}{n^2} = \frac{1}{n}$.

**Interpretation.** The faces match in 16.67% of rolls of two dice: 1 roll in 6, as a long-run average. That does not guarantee a match every 6 rolls.

## 25) Two 6s: a face chosen in advance

**Question.** What if the face is chosen before the roll? What is the chance of a 6 on both dice?

**Data:** the same as in section 24. Now only one of the 36 pairs works: (6, 6).

**Calculation, by counting:**

$$
P(\text{two 6s}) = \frac{1}{36} = 0.0278
$$

**Second route: independence.** Since the dice are independent, the chance that both show a 6 is the product of the chances that each one shows a 6:

$$
\begin{aligned}
P(\text{two 6s}) &= P(\text{1st shows 6}) \cdot P(\text{2nd shows 6}) \\
&= \frac{1}{6} \cdot \frac{1}{6} \\
&= \frac{1}{36}
\end{aligned}
$$

**Third route: the complement.** The opposite of "two 6s" is "at least one of the dice does not show a 6". Each die fails to show a 6 with chance $\frac{5}{6}$, and both fail together with chance $\frac{5}{6} \cdot \frac{5}{6} = \frac{25}{36}$. By the addition rule, which removes the case counted twice:

$$
\begin{aligned}
P(\text{some die is not a 6}) &= \frac{5}{6} + \frac{5}{6} - \frac{25}{36} \\
&= \frac{30}{36} + \frac{30}{36} - \frac{25}{36} \\
&= \frac{35}{36}
\end{aligned}
$$

$$
\begin{aligned}
P(\text{two 6s}) &= 1 - \frac{35}{36} \\
&= \frac{1}{36}
\end{aligned}
$$

**Link to section 24.** "Same face" brings together six cases that cannot happen at the same time: two 1s, two 2s, and so on up to two 6s. Each has chance $\frac{1}{36}$, and the sum gives the chance in section 24:

$$
\begin{aligned}
P(\text{same face}) &= 6 \cdot \frac{1}{36} \\
&= \frac{6}{36} \\
&= \frac{1}{6}
\end{aligned}
$$

**Interpretation.** Two 6s come up in 2.78% of rolls, 1 in 36. "Did they match?" and "did two 6s come up?" sound like the same question, but the first accepts six outcomes and the second only one: choosing the face in advance makes the event 6 times less likely. The same holds for any coincidence: it is much more likely that *some* coincidence happens than one named beforehand.

## 26) Exactly two 6s on four dice

**Question.** Four dice are rolled together. What is the chance that exactly two of them show a 6?

**Data:**

- number of dice: $n = 4$ (from the question);
- chance of a 6 on one die: $p = \frac{1}{6}$; chance of another face: $1 - p = \frac{5}{6}$;
- $S$ is the number of dice showing a 6.

**Step 1: which two dice show the 6.** Call the dice A, B, C and D. The two that show a 6 can be:

- A and B, A and C, A and D;
- B and C, B and D;
- C and D.

That is 6 ways. To count without listing: the 1st die chosen has 4 options and the 2nd has the 3 left, which gives $4 \times 3 = 12$. But each pair was counted twice ("A, then B" is the same pair as "B, then A"), so divide by 2:

$$
\frac{4 \times 3}{2} = \frac{12}{2} = 6.
$$

This count is the **combination** of 4 items taken 2 at a time, written $\binom{4}{2}$ (read "4 choose 2"). With factorials ($4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24$ and $2! = 2 \cdot 1 = 2$):

$$
\begin{aligned}
\binom{4}{2} &= \frac{4!}{2! \cdot 2!} \\
&= \frac{24}{2 \cdot 2} \\
&= \frac{24}{4} \\
&= 6.
\end{aligned}
$$

In the denominator, one $2!$ removes the order of the 2 dice chosen, and the other the order of the 2 left out. The 6 here counts **ways**; it is a coincidence that it equals the number of faces.

**Step 2: the chance of each way.** Fix one of them, for example A and B with a 6, C and D without. Since the dice are independent, multiply the four chances:

$$
\begin{aligned}
\frac{1}{6} \cdot \frac{1}{6} \cdot \frac{5}{6} \cdot \frac{5}{6} &= \frac{1 \cdot 1 \cdot 5 \cdot 5}{6 \cdot 6 \cdot 6 \cdot 6} \\
&= \frac{25}{1{,}296}
\end{aligned}
$$

The other five ways have the same chance: only the order of the factors changes.

**Step 3: add the ways.** The 6 ways cannot happen at the same time (with exactly two 6s, a single pair of dice shows the 6s), so the chances add up:

$$
\begin{aligned}
P(S &= 2) \\
&= 6 \times \frac{25}{1{,}296} \\
&= \frac{150}{1{,}296}
\end{aligned}
$$

Dividing the numerator and the denominator by 6:

$$
P(S = 2) = \frac{25}{216} = 0.1157
$$

**The general formula** is that of the binomial distribution (section 6), with $n = 4$:

$$
\begin{aligned}
P(S &= s) \\
&= \binom{4}{s}\left(\frac{1}{6}\right)^{s}\left(\frac{5}{6}\right)^{4-s}.
\end{aligned}
$$

**Check by counting everything.** The four dice have $6^4 = 1{,}296$ equally likely outcomes (section 3). For each number $s$ of 6s, there are $\binom{4}{s}$ choices of which dice show a 6, and each of the other $4 - s$ dice has 5 possible faces:

| How many 6s ($s$) | Cases: $\binom{4}{s} \cdot 5^{4-s}$ | $P(S = s)$ |
|---:|---:|---:|
| 0 | 1 · 625 = 625 | 0.4823 |
| 1 | 4 · 125 = 500 | 0.3858 |
| 2 | 6 · 25 = 150 | 0.1157 |
| 3 | 4 · 5 = 20 | 0.0154 |
| 4 | 1 · 1 = 1 | 0.0008 |
| **Sum** | **1,296** | **1** |

**If the question is "at least two 6s":** three or four 6s also count.

$$
\begin{aligned}
P(S \ge 2) &= \frac{150 + 20 + 1}{1{,}296} \\
&= \frac{171}{1{,}296}
\end{aligned}
$$

Dividing the numerator and the denominator by 9:

$$
P(S \ge 2) = \frac{19}{144} = 0.1319
$$

**Interpretation.** Exactly two 6s come up in 11.57% of rolls of the four dice, about 1 in 9; also accepting three or four 6s, the chance rises to 13.19%. Rolling the four at once or one at a time makes no difference, because the dice are independent.

## 27) How many rounds until exactly two 6s come up

**Question.** Rolling the four dice over and over, how many rounds does it take until exactly two 6s come up?

**Data:**

- chance of success in one round: $p = \frac{25}{216}$ (section 26);
- chance of failure: $1 - p = \frac{216 - 25}{216} = \frac{191}{216}$;
- $T$ is the number of the round in which the first success comes, counting that round ($T = 1, 2, 3, \dots$).

**Formula.** The rounds are independent and have the same chance $p$, so $T$ follows the geometric distribution of section 7, with a different $p$:

$$
\begin{aligned}
P(T &= t) \\
&= \left(\frac{191}{216}\right)^{t-1} \cdot \frac{25}{216}.
\end{aligned}
$$

**Mean.** By section 7, the mean of the geometric is $\frac{1}{p}$. One way to see why: the first round is always spent; with chance $p$ it settles the matter, and with chance $1 - p$ everything starts over, with the same mean wait as before. So $E[T] = 1 + (1 - p)\,E[T]$, which gives $p\,E[T] = 1$. Substituting:

$$
\begin{aligned}
E[T] &= \frac{1}{p} \\
&= \frac{1}{\frac{25}{216}} \\
&= \frac{216}{25} \\
&= 8.64 \text{ rounds}
\end{aligned}
$$

**How many rounds for a given chance.** Taking more than $t$ rounds means failing in the first $t$, which has chance $\left(\frac{191}{216}\right)^t$. So:

$$
P(T \le t) = 1 - \left(\frac{191}{216}\right)^t.
$$

For this chance to reach a level $c$, we need $\left(\frac{191}{216}\right)^t \le 1 - c$. Taking the natural logarithm of both sides and dividing by $\ln\left(\frac{191}{216}\right) = -0.1230$, which is negative and therefore flips the inequality:

$$
t \ge \frac{\ln(1 - c)}{\ln\left(\frac{191}{216}\right)} = \frac{\ln(1 - c)}{-0.1230}.
$$

Since $t$ is a whole number of rounds, round up. The divisions use the logarithm with all its digits:

| Chance $c$ | $\ln(1 - c)$ | $\dfrac{\ln(1 - c)}{-0.1230}$ | Rounds |
|---:|---:|---:|---:|
| 50% | −0.6931 | 5.64 | 6 |
| 90% | −2.3026 | 18.72 | 19 |
| 95% | −2.9957 | 24.35 | 25 |
| 99% | −4.6052 | 37.44 | 38 |

Checking the first row: $P(T \le 5) = 1 - 0.5406 = 0.4594$, below 50%, and $P(T \le 6) = 1 - 0.4781 = 0.5219$, above it.

**Interpretation.** On average it takes 8.64 rounds, about 9. But the wait varies a lot: half the time the success comes by the 6th round, and 10.93% of the time ($\left(\frac{191}{216}\right)^{18} = 0.1093$) it still has not come after 18 rounds. The median (6) is below the mean (8.64) because a few long waits pull the mean up. And the process has no memory: after 10 rounds without success, the mean wait from then on is still 8.64 rounds. If "at least two 6s" counts ($p = \frac{19}{144}$), the mean drops to $\frac{144}{19} = 7.58$ rounds.

The code checks the calculations in sections 24 to 27:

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

# Section 24: two dice showing the same face, counting the 36 pairs
pairs = [(a, b) for a in 1:6 for b in 1:6]
same = count(((a, b),) -&gt; a == b, pairs)
@printf("Same face: %d of %d = %.4f\n", same, length(pairs), same / length(pairs))

# Section 25: both dice showing a 6
double_six = count(((a, b),) -&gt; a == 6 &amp;&amp; b == 6, pairs)
@printf("Two 6s: %d of %d = %.4f\n", double_six, length(pairs), double_six / length(pairs))

# Section 26: how many 6s come up on four dice, counting the 1,296 outcomes and with the binomial
println("\nhow many 6s   cases   count    binomial")
outcomes = Iterators.product(1:6, 1:6, 1:6, 1:6)
for s in 0:4
    cases = count(r -&gt; count(==(6), r) == s, outcomes)
    @printf("%11d   %5d   %.4f   %.4f\n", s, cases, cases / 6^4, pdf(Binomial(4, 1 / 6), s))
end
@printf("At least two 6s: %.4f\n", 1 - cdf(Binomial(4, 1 / 6), 1))

# Section 27: rounds of the four dice until exactly two 6s come up
p = pdf(Binomial(4, 1 / 6), 2)
@printf("\nMean number of rounds: %.2f\n", 1 / p)
# Julia's Geometric(p) counts the failures before the 1st success; add 1 to count rounds
wait = Geometric(p)
for c in [0.50, 0.90, 0.95, 0.99]
    @printf("%2.0f%% chance: %2d rounds\n", 100c, quantile(wait, c) + 1)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Same face: 6 of 36 = 0.1667
Two 6s: 1 of 36 = 0.0278

how many 6s   cases   count    binomial
          0     625   0.4823   0.4823
          1     500   0.3858   0.3858
          2     150   0.1157   0.1157
          3      20   0.0154   0.0154
          4       1   0.0008   0.0008
At least two 6s: 0.1319

Mean number of rounds: 8.64
50% chance:  6 rounds
90% chance: 19 rounds
95% chance: 25 rounds
99% chance: 38 rounds</pre>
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
    <pre><code># Section 24: two dice showing the same face, counting the 36 pairs
pairs &lt;- expand.grid(a = 1:6, b = 1:6)
same &lt;- sum(pairs$a == pairs$b)
cat(sprintf("Same face: %d of %d = %.4f\n", same, nrow(pairs), same / nrow(pairs)))

# Section 25: both dice showing a 6
double_six &lt;- sum(pairs$a == 6 &amp; pairs$b == 6)
cat(sprintf("Two 6s: %d of %d = %.4f\n", double_six, nrow(pairs), double_six / nrow(pairs)))

# Section 26: how many 6s come up on four dice, counting the 1,296 outcomes and with the binomial
cat("\nhow many 6s   cases   count    binomial\n")
outcomes &lt;- expand.grid(rep(list(1:6), 4))
sixes &lt;- rowSums(outcomes == 6)
for (s in 0:4) {
  cases &lt;- sum(sixes == s)
  cat(sprintf("%11d   %5d   %.4f   %.4f\n", s, cases, cases / 6^4, dbinom(s, 4, 1 / 6)))
}
cat(sprintf("At least two 6s: %.4f\n", 1 - pbinom(1, 4, 1 / 6)))

# Section 27: rounds of the four dice until exactly two 6s come up
p &lt;- dbinom(2, 4, 1 / 6)
cat(sprintf("\nMean number of rounds: %.2f\n", 1 / p))
# R's qgeom counts the failures before the 1st success; add 1 to count rounds
for (c in c(0.50, 0.90, 0.95, 0.99)) {
  cat(sprintf("%2.0f%% chance: %2d rounds\n", 100 * c, qgeom(c, p) + 1))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Same face: 6 of 36 = 0.1667
Two 6s: 1 of 36 = 0.0278

how many 6s   cases   count    binomial
          0     625   0.4823   0.4823
          1     500   0.3858   0.3858
          2     150   0.1157   0.1157
          3      20   0.0154   0.0154
          4       1   0.0008   0.0008
At least two 6s: 0.1319

Mean number of rounds: 8.64
50% chance:  6 rounds
90% chance: 19 rounds
95% chance: 25 rounds
99% chance: 38 rounds</pre>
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
    <pre><code>from itertools import product
from scipy.stats import binom, geom

# Section 24: two dice showing the same face, counting the 36 pairs
pairs = list(product(range(1, 7), repeat=2))
same = sum(a == b for a, b in pairs)
print(f"Same face: {same} of {len(pairs)} = {same / len(pairs):.4f}")

# Section 25: both dice showing a 6
double_six = sum(a == 6 and b == 6 for a, b in pairs)
print(f"Two 6s: {double_six} of {len(pairs)} = {double_six / len(pairs):.4f}")

# Section 26: how many 6s come up on four dice, counting the 1,296 outcomes and with the binomial
print("\nhow many 6s   cases   count    binomial")
outcomes = list(product(range(1, 7), repeat=4))
for s in range(5):
    cases = sum(r.count(6) == s for r in outcomes)
    print(f"{s:11d}   {cases:5d}   {cases / 6**4:.4f}   {binom.pmf(s, 4, 1 / 6):.4f}")
print(f"At least two 6s: {1 - binom.cdf(1, 4, 1 / 6):.4f}")

# Section 27: rounds of the four dice until exactly two 6s come up
p = binom.pmf(2, 4, 1 / 6)
print(f"\nMean number of rounds: {1 / p:.2f}")
# SciPy's geom already counts the trials up to the 1st success (k ≥ 1): no need to add 1
for c in [0.50, 0.90, 0.95, 0.99]:
    print(f"{100 * c:2.0f}% chance: {geom.ppf(c, p):2.0f} rounds")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Same face: 6 of 36 = 0.1667
Two 6s: 1 of 36 = 0.0278

how many 6s   cases   count    binomial
          0     625   0.4823   0.4823
          1     500   0.3858   0.3858
          2     150   0.1157   0.1157
          3      20   0.0154   0.0154
          4       1   0.0008   0.0008
At least two 6s: 0.1319

Mean number of rounds: 8.64
50% chance:  6 rounds
90% chance: 19 rounds
95% chance: 25 rounds
99% chance: 38 rounds</pre>
</div>
  </div>
</div>

## 28) Newton and Pepys: one 6 on 6 dice, two on 12 or three on 18?

**A bit of history.** In November 1693, Samuel Pepys wrote to Isaac Newton with a question about a bet on dice, and Newton replied in three letters. Pepys thought the third option below was the most likely; Newton showed it was the first. According to Stigler (2006), who analyzed the letters, Newton's answer was right and his exact enumeration was correct, but the logical argument he gave to justify it contained an error. The question, in the form in which Stigler sums it up:

**Question.** With fair dice, which is more likely?

- A: at least one 6, rolling 6 dice;
- B: at least two 6s, rolling 12 dice;
- C: at least three 6s, rolling 18 dice.

At first sight the three look equal, because all of them ask for the same proportion: one 6 for every 6 dice.

**Data:** chance of a 6 on one die, $p = \frac{1}{6}$. The number of 6s on $n$ dice follows the binomial (section 6). In each case we use the complement: "at least $k$" is 1 minus the chance of "fewer than $k$".

**A, with 6 dice:**

- no 6: $\left(\dfrac{5}{6}\right)^6 = 0.334898$
- $P_A = 1 - 0.334898 = 0.665102$

**B, with 12 dice:**

- no 6: $\left(\dfrac{5}{6}\right)^{12} = 0.112157$
- one 6: $\dbinom{12}{1} \cdot \dfrac{1}{6} \cdot \left(\dfrac{5}{6}\right)^{11} = 12 \cdot \dfrac{1}{6} \cdot \left(\dfrac{5}{6}\right)^{11} = 0.269176$
- sum: $0.112157 + 0.269176 = 0.381333$
- $P_B = 1 - 0.381333 = 0.618667$

**C, with 18 dice:** this is the calculation in section 17, because three or more 6s on 18 dice is the same as the 3rd 6 coming by the 18th roll.

- no 6, one 6 and two 6s: $0.037561 + 0.135220 + 0.229874 = 0.402654$ (with all digits)
- $P_C = 1 - 0.402654 = 0.597346$

| Bet | Asks for | Chance | Chance of hitting the mean exactly |
|---|---|---:|---:|
| A | at least 1 six on 6 dice | 66.51% | 40.19% |
| B | at least 2 sixes on 12 dice | 61.87% | 29.61% |
| C | at least 3 sixes on 18 dice | 59.73% | 24.52% |

**Why the chance drops.** In all three cases the bet asks for "at least the mean". Stigler (2006) explains that, in these cases, the chance of landing at the mean or above exceeds 50% by a fraction of the chance of landing **exactly** on the mean. That chance of hitting the mean exactly shrinks as the number of dice grows, because the results spread over more values (last column of the table). So the edge over 50% shrinks from A to C.

**Interpretation.** Bet A is the best: 66.51%, against 61.87% and 59.73%. Asking for the same proportion with more dice does not give the same chance. The result depends on the dice being fair: Stigler (2006) cites an example in which, with chance $\frac{1}{4}$ per roll instead of $\frac{1}{6}$, B becomes more likely than A (84.16% against 82.20%).

## 29) 6-6 or 6-5: which sequence takes longer?

**Question.** A die is rolled over and over. On average, how many rolls does it take until a 6 followed by another 6 (6-6) appears? And until a 6 followed by a 5 (6-5)?

At first sight the waits should be equal: in each pair of consecutive rolls, the two sequences have the same chance, $\frac{1}{36}$.

**Data:** chance of each face, $\frac{1}{6}$. The calculation uses two states, as in section 13:

- state 0: the last roll was not a 6 (or nothing has been rolled yet);
- state 1: the last roll was a 6;
- $E_0$ and $E_1$ are the mean waits, in rolls still to go, from each state.

**Equations for 6-6.** From state 0, one roll is spent; with chance $\frac{1}{6}$ a 6 comes up and we move to state 1, and with chance $\frac{5}{6}$ we stay in state 0. From state 1, one roll is spent; with chance $\frac{1}{6}$ a 6 comes up and the wait is over, and with chance $\frac{5}{6}$ we go back to state 0:

$$
\begin{gathered}
E_0 = 1 + \frac{1}{6}E_1 + \frac{5}{6}E_0 \\
E_1 = 1 + \frac{5}{6}E_0.
\end{gathered}
$$

In the first equation, subtracting $\frac{5}{6}E_0$ from both sides leaves $\frac{1}{6}E_0 = 1 + \frac{1}{6}E_1$; multiplying by 6, $E_0 = 6 + E_1$. Substituting into the second:

$$
\begin{aligned}
E_1 &= 1 + \frac{5}{6}(6 + E_1) \\
&= 1 + 5 + \frac{5}{6}E_1 \\
&= 6 + \frac{5}{6}E_1
\end{aligned}
$$

Subtracting $\frac{5}{6}E_1$ from both sides, $\frac{1}{6}E_1 = 6$, so $E_1 = 36$ and $E_0 = 6 + 36 = 42$.

**Equations for 6-5.** The equation for state 0 is the same, and $E_0 = 6 + E_1$ still holds. The one for state 1 changes: with chance $\frac{1}{6}$ a 5 comes up and the wait is over; with chance $\frac{1}{6}$ another 6 comes up, which already serves as a start, and we stay in state 1; with chance $\frac{4}{6}$ a 1 to 4 comes up and we go back to state 0:

$$
E_1 = 1 + \frac{1}{6}E_1 + \frac{4}{6}E_0
$$

Substituting $E_0 = 6 + E_1$:

$$
\begin{aligned}
E_1 &= 1 + \frac{1}{6}E_1 + \frac{4}{6}(6 + E_1) \\
&= 1 + 4 + \frac{1}{6}E_1 + \frac{4}{6}E_1 \\
&= 5 + \frac{5}{6}E_1
\end{aligned}
$$

Subtracting $\frac{5}{6}E_1$ from both sides, $\frac{1}{6}E_1 = 5$, so $E_1 = 30$ and $E_0 = 6 + 30 = 36$.

**Where the difference comes from.** When 6-6 fails after a 6, the roll that failed is never a 6, and everything starts from scratch. When 6-5 fails because another 6 came up, that 6 already serves as a start. Another way to see it: in the long run both sequences appear with the same frequency, but 6-6s come in clusters (6-6-6 contains two overlapping 6-6s), so the gaps between them are more irregular and the first appearance takes longer.

**A race between the two.** If both sequences are awaited on the same die, which comes first? Let $x$ be the chance that 6-5 comes first, starting from state 0, and $y$, starting from state 1. From state 1, a 5 gives the win to 6-5, a 6 gives the win to 6-6, and a 1 to 4 sends us back to state 0:

$$
\begin{gathered}
x = \frac{1}{6}y + \frac{5}{6}x \\
y = \frac{1}{6} \cdot 1 + \frac{1}{6} \cdot 0 + \frac{4}{6}x.
\end{gathered}
$$

The first gives $\frac{1}{6}x = \frac{1}{6}y$, that is, $x = y$. In the second, $y = \frac{1}{6} + \frac{4}{6}y$, so $\frac{2}{6}y = \frac{1}{6}$ and $y = \frac{1}{2}$. Hence $x = \frac{1}{2}$.

**Interpretation.** The mean wait for 6-6 is 42 rolls (the same as in section 13), and for 6-5 it is 36. Even so, in a race, each sequence comes first 50% of the time: after a 6, the next roll decides, and 5 and 6 have the same chance. Waiting longer on average does not mean losing more often: mean waiting time and chance of coming first answer different questions.

## 30) Bayes with infinitely many hypotheses: what is this die's chance of a 6?

**Question.** Suppose a die was rolled 100 times and gave 18 sixes (an illustrative result; a fair die gives exactly that 9.71% of the time, section 6). Without assuming that the die is fair, what can be said about the chance $p$ that this die shows a 6?

**Idea.** In section 14 there were only two hypotheses: the fair die or the loaded one. Here $p$ can be any number between 0 and 1. Bayes' theorem still holds: what we believe about $p$ after the data (the **posterior distribution**) is proportional to what we believed before (the **prior distribution**) times the chance of the data for each value of $p$.

**Data:**

- $n = 100$ rolls and $k = 18$ sixes (from the question);
- uniform prior: before the rolls, all values of $p$ between 0 and 1 are treated as equally plausible (density 1 on $[0, 1]$). This is a choice, and the result depends on it.

**Formula.** For each $p$, the chance of 18 sixes in 100 is the binomial one, $\binom{100}{18}p^{18}(1-p)^{82}$. Multiplying by the prior, which equals 1, and setting aside the constant $\binom{100}{18}$, which does not depend on $p$, for $p$ between 0 and 1:

$$
f(p \mid \text{data}) \propto p^{18}(1-p)^{82}.
$$

The symbol $\propto$ means "proportional to": all that is missing is the constant that makes the area under the curve equal to 1. A density of the form $p^{a-1}(1-p)^{b-1}$ is that of the **beta distribution**, Beta($a$, $b$). Here $a - 1 = 18$ and $b - 1 = 82$: the posterior is Beta(19, 83). In general, with a uniform prior and $k$ successes in $n$ trials, the posterior is Beta($k + 1$, $n - k + 1$).

**Posterior mean.** It is the mean of $p$ weighted by the density:

$$
\begin{aligned}
E[p \mid \text{data}] &= \frac{\int_0^1 p \cdot p^{18}(1-p)^{82}\,dp}{\int_0^1 p^{18}(1-p)^{82}\,dp} \\
&= \frac{\int_0^1 p^{19}(1-p)^{82}\,dp}{\int_0^1 p^{18}(1-p)^{82}\,dp}.
\end{aligned}
$$

To do this division without computing the integrals, we use a relation between them. For whole numbers $a, b \ge 0$, let $I(a, b) = \int_0^1 p^{a}(1-p)^{b}\,dp$. Integrating $I(a + 1, b)$ by parts, with $u = p^{a+1}$ and $dv = (1-p)^b\,dp$ (so $du = (a+1)p^a\,dp$ and $v = -\frac{(1-p)^{b+1}}{b+1}$), the boundary term $u \cdot v$ is zero at $p = 0$ and at $p = 1$, and what remains is:

$$
I(a + 1, b) = \frac{a + 1}{b + 1}\, I(a, b + 1).
$$

Since $(1-p)^{b+1} = (1-p)^b - p(1-p)^b$, we have $I(a, b + 1) = I(a, b) - I(a + 1, b)$. Substituting and multiplying by $b + 1$:

$$
\begin{aligned}
(b + 1)\, I(a + 1, b) &= (a + 1)\, I(a, b) \\
&\quad - (a + 1)\, I(a + 1, b)
\end{aligned}
$$

$$
(a + b + 2)\, I(a + 1, b) = (a + 1)\, I(a, b)
$$

$$
\frac{I(a + 1, b)}{I(a, b)} = \frac{a + 1}{a + b + 2}
$$

With $a = 18$ and $b = 82$:

$$
\begin{aligned}
E[p \mid \text{data}] &= \frac{18 + 1}{18 + 82 + 2} \\
&= \frac{19}{102} \\
&= 0.1863
\end{aligned}
$$

In general, the posterior mean is $\frac{k + 1}{n + 2}$: it is as if one success and one failure were added to the data.

**Credible interval.** The values that leave 2.5% of the area of Beta(19, 83) on each side have no simple formula; they come from software (`quantile(Beta(19, 83), 0.025)` in Julia, `qbeta(0.025, 19, 83)` in R, `beta.ppf(0.025, 19, 83)` in SciPy, and the same with 0.975):

- 95% credible interval: $[0.1172, 0.2670]$;
- $P(p > \tfrac{1}{6} \mid \text{data}) = 0.6803$.

**Interpretation.** With 18 sixes in 100, the mean estimate of the chance of a 6 is 18.63%, a little above the observed proportion, 18%, because the uniform prior pulls the estimate toward 50%. Within this model, there is a 95% probability that $p$ lies between 11.72% and 26.70%. That sentence is valid for a credible interval, but **not** for a confidence interval like the one in section 10, where the parameter is a fixed number and the 95% describes the method. The price is depending on the prior: a different prior gives a different interval. The interval contains $\frac{1}{6} = 16.67\%$, and the posterior chance that $p$ exceeds $\frac{1}{6}$ is 68.03%: 100 rolls are not enough to say whether this die shows more 6s than a fair one.

## 31) Stop or roll again: optimal stopping

**Question.** You roll a die and win, in points, the value of the face. After seeing the face you can stop or roll again, but if you roll again you lose the previous value and keep the new one. With up to 2 rolls, when is it worth rolling again, and what is the game worth on average? And with up to 3?

**Idea.** Work backwards. On the last roll there is no choice: you keep the face, and the mean is 3.5 (section 1). On an earlier roll, compare the face with what you expect to win by continuing: if the face is larger, stop; if it is smaller, roll again.

**Data:** $V_k$ is the mean value of the game with up to $k$ rolls, playing in the best way. $V_1 = 3.5$.

**Formula.** For each face, keep the larger of the face and the value of continuing, $V_k$:

$$
V_{k+1} = \frac{1}{6}\sum_{\text{face} = 1}^{6} \max(\text{face},\ V_k).
$$

**With up to 2 rolls.** Continuing is worth $V_1 = 3.5$. So you stop on 4, 5 or 6 and roll again on 1, 2 or 3 (and in those three cases the mean value is 3.5):

$$
\begin{aligned}
V_2 &= \frac{3.5 + 3.5 + 3.5 + 4 + 5 + 6}{6} \\
&= \frac{10.5 + 15}{6} \\
&= \frac{25.5}{6} \\
&= 4.25
\end{aligned}
$$

**With up to 3 rolls.** On the 1st roll, continuing is worth $V_2 = 4.25$. So you stop on 5 or 6 and roll again on 1, 2, 3 or 4:

$$
\begin{aligned}
V_3 &= \frac{4 \times 4.25 + 5 + 6}{6} \\
&= \frac{17 + 11}{6} \\
&= \frac{28}{6} \\
&= \frac{14}{3} \\
&= 4.6667
\end{aligned}
$$

**More rolls.** The same calculation, repeated:

| Up to $k$ rolls | Stop on the 1st roll with | $V_k$ |
|---:|---|---:|
| 1 | any face | 3.5000 |
| 2 | 4, 5 or 6 | 4.2500 |
| 3 | 5 or 6 | 4.6667 |
| 4 | 5 or 6 | 4.9444 |
| 5 | 5 or 6 | 5.1296 |

**Interpretation.** The rule "stop when what you have is worth more than what you expect to win by continuing" takes the mean value from 3.5 to 4.25 with one extra chance and to 4.67 with two. With up to 3 rolls, a 4 on the first roll should be rolled again, even though it is above the mean of one die: the comparison is with the value of continuing (4.25), not with 3.5. Each extra roll helps less than the previous one (+0.75, +0.42, +0.28, +0.19), and the value never exceeds 6. A limit of the calculation: it only looks at the mean. Someone who cannot take the risk of ending with a 1 may prefer to stop earlier, even at a small cost to the mean.

The code checks the calculations in sections 28 to 31:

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

# Section 28: Newton and Pepys, at least k sixes on 6k dice
for k in 1:3
    @printf("At least %d of %2d dice show a 6: %.4f\n", k, 6k, 1 - cdf(Binomial(6k, 1 / 6), k - 1))
end

# Section 29: mean wait for 6-6 and for 6-5; E₀ and E₁ are the waits from the states
# "the last roll was not a 6" and "the last roll was a 6"; each row is an equation of the section
six_six = [1/6 -1/6; -5/6 1] \ [1, 1]
six_five = [1/6 -1/6; -4/6 5/6] \ [1, 1]
@printf("\nMean wait for 6-6: %.2f rolls\n", six_six[1])
@printf("Mean wait for 6-5: %.2f rolls\n", six_five[1])
# race: x and y are the chances that 6-5 comes before 6-6, starting from each state
race = [1/6 -1/6; -4/6 1] \ [0, 1/6]
@printf("Chance that 6-5 comes before 6-6: %.4f\n", race[1])

# Section 30: a uniform prior and 18 sixes in 100 rolls give the posterior Beta(19, 83)
posterior = Beta(19, 83)
@printf("\nPosterior mean: %.4f\n", mean(posterior))
@printf("95%% credible interval: [%.4f, %.4f]\n",
        quantile(posterior, 0.025), quantile(posterior, 0.975))
@printf("P(p &gt; 1/6 | data): %.4f\n", 1 - cdf(posterior, 1 / 6))

# Section 31: value of the game with up to k rolls; roll again when the face is below
# the value of continuing
println("\nrolls   value of the game")
value = 3.5                                       # a single roll: the mean of one die
@printf("%5d   %.4f\n", 1, value)
for k in 2:5
    global value = sum(max.(1:6, value)) / 6
    @printf("%5d   %.4f\n", k, value)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">At least 1 of  6 dice show a 6: 0.6651
At least 2 of 12 dice show a 6: 0.6187
At least 3 of 18 dice show a 6: 0.5973

Mean wait for 6-6: 42.00 rolls
Mean wait for 6-5: 36.00 rolls
Chance that 6-5 comes before 6-6: 0.5000

Posterior mean: 0.1863
95% credible interval: [0.1172, 0.2670]
P(p &gt; 1/6 | data): 0.6803

rolls   value of the game
    1   3.5000
    2   4.2500
    3   4.6667
    4   4.9444
    5   5.1296</pre>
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
    <pre><code># Section 28: Newton and Pepys, at least k sixes on 6k dice
for (k in 1:3) {
  cat(sprintf("At least %d of %2d dice show a 6: %.4f\n", k, 6 * k, 1 - pbinom(k - 1, 6 * k, 1 / 6)))
}

# Section 29: mean wait for 6-6 and for 6-5; E₀ and E₁ are the waits from the states
# "the last roll was not a 6" and "the last roll was a 6"; each row is an equation of the section
six_six &lt;- solve(matrix(c(1/6, -1/6, -5/6, 1), 2, byrow = TRUE), c(1, 1))
six_five &lt;- solve(matrix(c(1/6, -1/6, -4/6, 5/6), 2, byrow = TRUE), c(1, 1))
cat(sprintf("\nMean wait for 6-6: %.2f rolls\n", six_six[1]))
cat(sprintf("Mean wait for 6-5: %.2f rolls\n", six_five[1]))
# race: x and y are the chances that 6-5 comes before 6-6, starting from each state
race &lt;- solve(matrix(c(1/6, -1/6, -4/6, 1), 2, byrow = TRUE), c(0, 1/6))
cat(sprintf("Chance that 6-5 comes before 6-6: %.4f\n", race[1]))

# Section 30: a uniform prior and 18 sixes in 100 rolls give the posterior Beta(19, 83)
cat(sprintf("\nPosterior mean: %.4f\n", 19 / (19 + 83)))
cat(sprintf("95%% credible interval: [%.4f, %.4f]\n",
            qbeta(0.025, 19, 83), qbeta(0.975, 19, 83)))
cat(sprintf("P(p &gt; 1/6 | data): %.4f\n", 1 - pbeta(1 / 6, 19, 83)))

# Section 31: value of the game with up to k rolls; roll again when the face is below
# the value of continuing
cat("\nrolls   value of the game\n")
value &lt;- 3.5                                      # a single roll: the mean of one die
cat(sprintf("%5d   %.4f\n", 1, value))
for (k in 2:5) {
  value &lt;- mean(pmax(1:6, value))
  cat(sprintf("%5d   %.4f\n", k, value))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">At least 1 of  6 dice show a 6: 0.6651
At least 2 of 12 dice show a 6: 0.6187
At least 3 of 18 dice show a 6: 0.5973

Mean wait for 6-6: 42.00 rolls
Mean wait for 6-5: 36.00 rolls
Chance that 6-5 comes before 6-6: 0.5000

Posterior mean: 0.1863
95% credible interval: [0.1172, 0.2670]
P(p &gt; 1/6 | data): 0.6803

rolls   value of the game
    1   3.5000
    2   4.2500
    3   4.6667
    4   4.9444
    5   5.1296</pre>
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
from scipy.stats import beta, binom

# Section 28: Newton and Pepys, at least k sixes on 6k dice
for k in range(1, 4):
    print(f"At least {k} of {6 * k:2d} dice show a 6: {1 - binom.cdf(k - 1, 6 * k, 1 / 6):.4f}")

# Section 29: mean wait for 6-6 and for 6-5; E₀ and E₁ are the waits from the states
# "the last roll was not a 6" and "the last roll was a 6"; each row is an equation of the section
six_six = np.linalg.solve([[1 / 6, -1 / 6], [-5 / 6, 1]], [1, 1])
six_five = np.linalg.solve([[1 / 6, -1 / 6], [-4 / 6, 5 / 6]], [1, 1])
print(f"\nMean wait for 6-6: {six_six[0]:.2f} rolls")
print(f"Mean wait for 6-5: {six_five[0]:.2f} rolls")
# race: x and y are the chances that 6-5 comes before 6-6, starting from each state
race = np.linalg.solve([[1 / 6, -1 / 6], [-4 / 6, 1]], [0, 1 / 6])
print(f"Chance that 6-5 comes before 6-6: {race[0]:.4f}")

# Section 30: a uniform prior and 18 sixes in 100 rolls give the posterior Beta(19, 83)
posterior = beta(19, 83)
print(f"\nPosterior mean: {posterior.mean():.4f}")
print(f"95% credible interval: [{posterior.ppf(0.025):.4f}, {posterior.ppf(0.975):.4f}]")
print(f"P(p &gt; 1/6 | data): {posterior.sf(1 / 6):.4f}")

# Section 31: value of the game with up to k rolls; roll again when the face is below
# the value of continuing
print("\nrolls   value of the game")
value = 3.5                                       # a single roll: the mean of one die
print(f"{1:5d}   {value:.4f}")
for k in range(2, 6):
    value = np.maximum(np.arange(1, 7), value).mean()
    print(f"{k:5d}   {value:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">At least 1 of  6 dice show a 6: 0.6651
At least 2 of 12 dice show a 6: 0.6187
At least 3 of 18 dice show a 6: 0.5973

Mean wait for 6-6: 42.00 rolls
Mean wait for 6-5: 36.00 rolls
Chance that 6-5 comes before 6-6: 0.5000

Posterior mean: 0.1863
95% credible interval: [0.1172, 0.2670]
P(p &gt; 1/6 | data): 0.6803

rolls   value of the game
    1   3.5000
    2   4.2500
    3   4.6667
    4   4.9444
    5   5.1296</pre>
</div>
  </div>
</div>

---

## What these calculations do not say

- **Real dice may not be fair.** Every calculation except those in sections 14 and 30 assumes faces with chance $\dfrac{1}{6}$. Cheap dice may have some faces slightly more likely than others; the test in section 11 helps investigate, but it needs many rolls to see small biases.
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
| 15 | Sum of 10 or more with two dice, given that the 1st is a 6 | 50% |
| 16 | The largest of three dice is a 6 | 42.13% |
| 17 | Mean number of rolls until the 3rd 6 | 18 |
| 18 | At least one loaded die in 5 drawn from 100 (10 loaded) | 41.62% |
| 19 | Twelve dice with each face exactly 2 times | 0.34% |
| 20 | No triple 6 in 216 throws of three dice | 36.70% (Poisson: 36.79%) |
| 21 | Mean of 1,000 dice between 3.4 and 3.6 | 93.73% |
| 22 | Three 6s in a row in 100 rolls | 31.89% |
| 23 | Doubling 10 tokens before hitting zero, with $p$ = 49.14% | 41.49% |
| 24 | Two dice showing the same face | $\dfrac{1}{6}$ = 16.67% |
| 25 | Two 6s on two dice | $\dfrac{1}{36}$ = 2.78% |
| 26 | Exactly two 6s on four dice | $\dfrac{25}{216}$ = 11.57% |
| 27 | Mean number of rounds of four dice until exactly two 6s | 8.64 |
| 28 | At least one 6 on 6 dice, two on 12, three on 18 | 66.51%, 61.87% and 59.73% |
| 29 | Mean wait for 6-6 and for 6-5 | 42 and 36 rolls |
| 30 | Posterior mean of the chance of a 6, after 18 sixes in 100 (uniform prior) | 0.1863 |
| 31 | Value of the stop-or-roll-again game, with up to 3 rolls | 4.67 |

## Formal proofs

The statements in this post that always hold are proved in Lean 4 with Mathlib, in the site's repository:

- in `provas/Provas/Dados.lean`: the counts for the sum of two dice, the mean 7 and the variance $\dfrac{35}{6}$ of the sum, the calculations in sections 3 to 5 (including that $1 - \left(\dfrac{35}{36}\right)^{24}$ is below $\dfrac{1}{2}$ and $1 - \left(\dfrac{5}{6}\right)^4$ above it), the tail $\left(\dfrac{5}{6}\right)^k$ and the means of the geometric distribution ($6$ and, in general, $\dfrac{1}{p}$), the 14.7 rolls to see all six faces, the variance of a sum of independent variables, the sum-of-squares and chi-square shortcuts, the half-life $\dfrac{\ln 2}{\ln\left(\dfrac{6}{5}\right)}$ and, in section 13, the recurrence, the direct formula, the crossing of 50% at the 30th roll and the mean wait of 42; in section 14, the formula $\dfrac{3^k}{3^k + 99}$ and the crossing of 50% at the fifth 6; in sections 15 to 23, the counts and exact calculations, the Poisson approximation to the binomial, the law of large numbers, the four steps of the Markov chain, the waits 6, 42 and 258, and the gambler's ruin formula; in sections 24 to 31, the chance $\dfrac{1}{n}$ of matching faces with dice of $n$ faces, the calculations for two 6s, the count of the 1,296 outcomes of four dice, the waits $\dfrac{216}{25}$ and $\dfrac{144}{19}$ and the number of rounds for 50%, 90%, 95% and 99%, the exact values of Newton and Pepys, the waits 42 and 36 and the tied race between 6-6 and 6-5, the posterior mean $\dfrac{k + 1}{n + 2}$ (via integration by parts) and the values 4.25 and 4.67 of the stop-or-roll-again game;
- in `provas/Provas/Condicional.lean`: Bayes' theorem;
- in `provas/Provas/VariaveisAleatorias.lean`: the mean 3.5 and the variance $\dfrac{35}{12}$ of one die;
- in `provas/Provas/Distribuicoes.lean`: the mean $np$ and the variance $np(1-p)$ of the binomial;
- in `provas/Provas/Aniversario.lean`: the pigeonhole principle.

## References

The calculations in this post were done and checked here, without relying on an outside source. The exception is the history in section 28, checked in:

- Stigler, S. M. (2006). Isaac Newton as a Probabilist. *Statistical Science*, 21(3), 400–403. [DOI: 10.1214/088342306000000312](https://doi.org/10.1214/088342306000000312).

To go deeper on each topic on this site:

- [Binomial Distribution](/en/formulas/binomial-distribution.html) and [Geometric Distribution](/en/formulas/geometric-distribution.html) (calculators with step-by-step solutions);
- [Coupon Collector's Problem](/en/formulas/coupon-collector-problem.html) (section 8);
- [Central Limit Theorem](/en/probability/central-limit-theorem) (section 9);
- [Chi-Square Test](/en/formulas/chi-square-test.html) (section 11);
- [Exponential Growth](/en/elementary-math/exponential-growth.html) (section 12);
- [Bayes' Theorem](/en/formulas/bayes-theorem.html) (section 14);
- [Conditional Probability](/en/formulas/conditional-probability.html) (section 15);
- [Negative Binomial Distribution](/en/formulas/negative-binomial-distribution.html) (section 17) and [Hypergeometric Distribution](/en/formulas/hypergeometric-distribution.html) (section 18);
- [Poisson Distribution](/en/formulas/poisson-distribution.html) (section 20) and [Law of Large Numbers](/en/formulas/law-of-large-numbers.html) (section 21);
- [Gambler's Ruin](/en/formulas/gamblers-ruin.html) (section 23);
- [Binomial Coefficient](/en/formulas/binomial-coefficient.html) (section 26) and [Beta Distribution](/en/formulas/beta-distribution.html) (section 30).
