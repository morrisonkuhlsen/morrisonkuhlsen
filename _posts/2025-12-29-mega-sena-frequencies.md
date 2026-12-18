---
layout: post
image: /assets/images/sorteio.avif
title: "Mega-Sena: what frequencies can (and can't) tell you"
categories: [PROBABILITY, STATISTICS]
lang: en
tags: [Probability]
ref: mega-sena-frequencias
author: dante-bertuzzi
description: "Why some Mega-Sena numbers come up more often than others, what the real record of 2,955 draws shows, whether hot numbers give an edge, and what 20-number bets and a 57-bet pool are worth."
mathjax: true
---

<img src="/assets/images/mega-sena.jpg" alt="Illustration of a hand marking numbers on a Mega-Sena betting slip, on a desk with an old telephone, at sunset." style="max-width: 500px; width: 100%; height: auto; display: block; margin: 1em auto; border-radius: 8px;">

The Mega-Sena is Brazil's largest lottery: each draw picks 6 distinct numbers from 1 to 60, and a bet wins the top prize (the *sena*) by matching all six. Five matches (the *quina*) and four (the *quadra*) pay smaller prizes. Every list of "the most drawn Mega-Sena numbers" shows numbers that came up dozens of times more than others. This post answers, with calculations and with the official record, the questions such a list raises: why the frequencies are not equal, whether the real record fits a fair draw, whether it pays to pick the "hot" numbers, what changes when you mark 20 numbers, whether one bet with more numbers beats several single bets, and what happens in a pool of 57 bets.

The data are the 2,955 Mega-Sena draws from draw 1 (March 11, 1996) to the 2025 New Year's Eve draw (draw 2955), downloaded from the API of CAIXA's lottery portal (CAIXA is the state-owned bank that runs Brazil's federal lotteries). Every code block comes in Julia and in Python.

---

## 1. Why do some numbers come up more than others?

Because a fair draw produces fluctuations. Even when every number is equally likely, the counts over a finite number of draws do not come out equal; they only get closer to one another, in relative terms, as draws accumulate (the law of large numbers). And anyone looking at 60 numbers at once will always find some well above and some well below the average.

### The model

Each draw picks 6 distinct numbers out of 60. Fix a number $$k\in\{1,\dots,60\}$$ and define the indicator variable

$$
I_{n,k}=
\begin{cases}
1, & \text{if number }k\text{ came up in draw }n\\
0, & \text{otherwise.}
\end{cases}
$$

The number of appearances of $$k$$ in $$N$$ draws is

$$
X_k=\sum_{n=1}^{N} I_{n,k}.
$$

In one draw, the chance that $$k$$ is among the 6 is

$$
P(I_{n,k}=1)=\frac{6}{60}=\frac{1}{10}=0.1.
$$

With independent draws, each count follows a binomial distribution:

$$
X_k \sim \text{Binomial}(N,\ p),\qquad p=0.1.
$$

The 60 counts, however, are not independent of one another: they always add up to $$6N$$, and a number that comes up takes one of the 6 slots in the draw. This dependence is weak and barely affects the calculations in this section, but it will matter for the chi-square test in section 4.

### Expected value and standard deviation

The expected value of each count is

$$
\mathbb{E}[X_k]=Np=\frac{N}{10},
$$

and the variance and standard deviation are

$$
\mathrm{Var}(X_k)=Np(1-p),\qquad \sigma=\sqrt{Np(1-p)}=\sqrt{0.09N}.
$$

Two consequences:
- the typical **absolute** deviation grows like $$\sqrt{N}$$: the more draws, the larger the differences in number of appearances;
- the **relative** deviation shrinks like $$1/\sqrt{N}$$: the frequencies, as percentages, get closer and closer.

### An example with 2,500 draws

With $$N=2500$$:

$$
E=\frac{2500}{10}=250,\qquad \sigma=\sqrt{2500\cdot0.1\cdot0.9}=\sqrt{225}=15.
$$

Deviations of 15 appearances ($$1\sigma$$) up or down are common, and deviations of 30 ($$2\sigma$$) are still plausible. A number with 220 or 280 appearances is nothing strange.

### Is a number with 290 appearances suspicious?

With the normal approximation and a continuity correction,

$$
z=\frac{289.5-250}{15}=\frac{39.5}{15}\approx 2.633,\qquad P(Z\ge 2.633)\approx 0.0042.
$$

The Z table, in steps of one hundredth, gives $$P(Z\ge 2.63)=0.0043$$; with $$z=2.633$$, software gives $$0.0042$$. The exact binomial calculation adds up the probabilities of 290, 291, …, 2,500 appearances, more than 2,200 terms, so it is left to the computer: it gives $$P(X_k\ge 290)\approx 0.0049$$, a little more. The difference is in the tail: the binomial with $$p=0.1$$ is slightly skewed to the right, and the normal underestimates the upper tail. For **a number chosen in advance**, 290 appearances would be rare, about 1 chance in 200.

### But there are 60 numbers

Nobody chooses the number in advance: the list shows the most frequent of all. By the complement rule, the chance that **at least one** of the 60 reaches 290 is 1 minus the chance that none does. Each number stays below 290 with chance $$1-0.0049=0.9951$$. Treating the 60 numbers as independent (an approximation, checked by simulation just below), the chance that all stay below is the product of the 60 chances, and

$$
P\Big(\max_k X_k\ge 290\Big)\approx 1-(1-0.0049)^{60}=1-0.9951^{60}.
$$

To compute $$0.9951^{60}$$ with a scientific calculator, go through the natural logarithm:

$$
\begin{aligned}
\ln 0.9951&=-0.004912\\
60\times(-0.004912)&=-0.2947\\
0.9951^{60}=e^{-0.2947}&=0.7447\\
1-0.7447&=0.2553\approx 0.25.
\end{aligned}
$$

With the unrounded value, $$0.00488$$, the result is $$0.254$$, as in the code output below.

One in four fair histories of 2,500 draws would have some number with 290 appearances or more. That is why there is always a "top 10 most drawn numbers".

At the other end, $$P(X_k\le 220)\approx 0.023$$ by the binomial. By the normal, with the continuity correction,

$$
z=\frac{220.5-250}{15}=\frac{-29.5}{15}\approx -1.967,\qquad P(Z\le -1.967)\approx 0.0246,
$$

or $$0.025$$ (the Z table gives $$0.0244$$ for $$-1.97$$). The chance that at least one of the 60 stays at 220 or below comes out the same way:

$$
\begin{aligned}
1-(1-0.023)^{60}&=1-0.977^{60}\\
\ln 0.977&=-0.023269\\
60\times(-0.023269)&=-1.3961\\
0.977^{60}=e^{-1.3961}&=0.2476\\
1-0.2476&=0.7524\approx 0.75.
\end{aligned}
$$

Three in four fair histories would have a "cold" number like that.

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

# One fixed number over N draws: X ~ Binomial(N, 6/60)
N, p = 2500, 6 / 60
X = Binomial(N, p)
μ, σ = mean(X), std(X)
@printf("Expected: %.0f appearances   standard deviation: %.0f\n\n", μ, σ)

above = ccdf(X, 289)                      # P(X ≥ 290)
below = cdf(X, 220)                       # P(X ≤ 220)
println("              Exact binomial   Normal with correction")
@printf("P(X ≥ 290)   %15.5f   %22.5f\n", above, ccdf(Normal(μ, σ), 289.5))
@printf("P(X ≤ 220)   %15.5f   %22.5f\n", below, cdf(Normal(μ, σ), 220.5))

# At least one of the 60 numbers crosses the line (treating the 60 as independent)
@printf("\nSome of the 60 at 290 or more: %.3f\n", 1 - (1 - above)^60)
@printf("Some of the 60 at 220 or less: %.3f\n", 1 - (1 - below)^60)

# Two consecutive draws with no number in common
p_none = binomial(54, 6) / binomial(60, 6)
@printf("\nP(no repeat) = %.4f   P(at least one repeat) = %.4f\n", p_none, 1 - p_none)
@printf("Expected consecutive pairs with a repeat, out of %d: %.0f\n", N - 1, (N - 1) * (1 - p_none))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Expected: 250 appearances   standard deviation: 15
              Exact binomial   Normal with correction
P(X ≥ 290)           0.00488                  0.00423
P(X ≤ 220)           0.02309                  0.02461
Some of the 60 at 290 or more: 0.254
Some of the 60 at 220 or less: 0.754
P(no repeat) = 0.5159   P(at least one repeat) = 0.4841
Expected consecutive pairs with a repeat, out of 2499: 1210</pre>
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
    <pre><code>from math import comb
from scipy.stats import binom, norm

# One fixed number over N draws: X ~ Binomial(N, 6/60)
N, p = 2500, 6 / 60
mu, sigma = binom.mean(N, p), binom.std(N, p)
print(f"Expected: {mu:.0f} appearances   standard deviation: {sigma:.0f}\n")

above = binom.sf(289, N, p)               # P(X ≥ 290)
below = binom.cdf(220, N, p)              # P(X ≤ 220)
print("              Exact binomial   Normal with correction")
print(f"P(X ≥ 290)   {above:15.5f}   {norm.sf(289.5, mu, sigma):22.5f}")
print(f"P(X ≤ 220)   {below:15.5f}   {norm.cdf(220.5, mu, sigma):22.5f}")

# At least one of the 60 numbers crosses the line (treating the 60 as independent)
print(f"\nSome of the 60 at 290 or more: {1 - (1 - above)**60:.3f}")
print(f"Some of the 60 at 220 or less: {1 - (1 - below)**60:.3f}")

# Two consecutive draws with no number in common
p_none = comb(54, 6) / comb(60, 6)
print(f"\nP(no repeat) = {p_none:.4f}   P(at least one repeat) = {1 - p_none:.4f}")
print(f"Expected consecutive pairs with a repeat, out of {N - 1}: {(N - 1) * (1 - p_none):.0f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Expected: 250 appearances   standard deviation: 15
              Exact binomial   Normal with correction
P(X ≥ 290)           0.00488                  0.00423
P(X ≤ 220)           0.02309                  0.02461
Some of the 60 at 290 or more: 0.254
Some of the 60 at 220 or less: 0.754
P(no repeat) = 0.5159   P(at least one repeat) = 0.4841
Expected consecutive pairs with a repeat, out of 2499: 1210</pre>
</div>
  </div>
</div>

The "60 independent numbers" approximation ignores the dependence between the counts. A Monte Carlo simulation of 2,000 histories of 2,500 draws, each draw with 6 distinct numbers, confirms that it works well here. The simulation uses random numbers, so the result changes a little between Julia and Python:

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
    <pre><code>using Random

# R histories of N draws, each draw with 6 distinct numbers out of 60
function extremes(rng, N, R)
    highest, lowest = zeros(Int, R), zeros(Int, R)
    freq = zeros(Int, 60)
    for r in 1:R
        fill!(freq, 0)
        for _ in 1:N, k in randperm(rng, 60)[1:6]
            freq[k] += 1
        end
        highest[r], lowest[r] = maximum(freq), minimum(freq)
    end
    highest, lowest
end

highest, lowest = extremes(Xoshiro(2025), N, 2000)
@printf("Simulation, some of the 60 at 290 or more: %.3f\n", mean(highest .&gt;= 290))
@printf("Simulation, some of the 60 at 220 or less: %.3f\n", mean(lowest .&lt;= 220))
@printf("Median of the most frequent: %.0f   of the least frequent: %.0f\n", median(highest), median(lowest))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Simulation, some of the 60 at 290 or more: 0.268
Simulation, some of the 60 at 220 or less: 0.765
Median of the most frequent: 285   of the least frequent: 217</pre>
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

# R histories of N draws, each draw with 6 distinct numbers out of 60
def extremes(rng, N, R):
    highest, lowest = np.empty(R, int), np.empty(R, int)
    for r in range(R):
        # the positions of the 6 smallest of 60 random keys make up one draw
        draws = rng.random((N, 60)).argpartition(6, axis=1)[:, :6]
        freq = np.bincount(draws.ravel(), minlength=60)
        highest[r], lowest[r] = freq.max(), freq.min()
    return highest, lowest

highest, lowest = extremes(np.random.default_rng(2025), N, 2000)
print(f"Simulation, some of the 60 at 290 or more: {np.mean(highest &gt;= 290):.3f}")
print(f"Simulation, some of the 60 at 220 or less: {np.mean(lowest &lt;= 220):.3f}")
print(f"Median of the most frequent: {np.median(highest):.0f}   of the least frequent: {np.median(lowest):.0f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Simulation, some of the 60 at 290 or more: 0.248
Simulation, some of the 60 at 220 or less: 0.777
Median of the most frequent: 285   of the least frequent: 216</pre>
</div>
  </div>
</div>

### Numbers repeated between consecutive draws

Many people find it odd when a number from the previous draw comes up again. But it happens almost half the time. Given one draw, the next one repeats no number only if its 6 numbers all come from the 54 left out:

$$
P(\text{no repeat})=\frac{\binom{54}{6}}{\binom{60}{6}}.
$$

The denominator, $$\binom{60}{6}=50{,}063{,}860$$, is worked out step by step in section 5, which also explains why counting combinations gives a probability. The numerator comes out the same way, cancelling each factor below with one above:

$$
\begin{aligned}
\binom{54}{6}
&=\frac{54\cdot53\cdot52\cdot51\cdot50\cdot49}{6\cdot5\cdot4\cdot3\cdot2\cdot1} \\
&=\frac{54}{6}\cdot53\cdot\frac{52}{4}\cdot\frac{51}{3}\cdot\frac{50}{5\cdot2}\cdot49 \\
&=9\cdot53\cdot13\cdot17\cdot5\cdot49=25{,}827{,}165.
\end{aligned}
$$

So

$$
P(\text{no repeat})=\frac{25{,}827{,}165}{50{,}063{,}860}\approx 0.516.
$$

The same probability comes out another way, drawing the 6 new numbers one at a time. By the multiplication rule, the first has to come from the 54 numbers left out, out of 60; the second, from the 53 that remain, out of 59; and so on:

| Ball | Chance it comes from outside | Running product |
|---|---|---|
| 1st | $$\dfrac{54}{60}=0.900000$$ | 0.900000 |
| 2nd | $$\dfrac{53}{59}=0.898305$$ | 0.808475 |
| 3rd | $$\dfrac{52}{58}=0.896552$$ | 0.724839 |
| 4th | $$\dfrac{51}{57}=0.894737$$ | 0.648540 |
| 5th | $$\dfrac{50}{56}=0.892857$$ | 0.579054 |
| 6th | $$\dfrac{49}{55}=0.890909$$ | 0.515884 |

Both ways give 0.516. So

$$
P(\text{at least one repeat})\approx 1-0.516=0.484.
$$

In 2,500 draws there are 2,499 pairs of consecutive draws, and the expected number of pairs with a repeat is $$2499\times 0.48412\approx 1209.8$$, or about 1,210.

---

## 2. What the real record shows

CAIXA publishes the result of every draw in a public API, one draw per address. The block below reads draw 2955, the 2025 New Year's Eve draw:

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
    <pre><code>using Downloads, JSON3

# One draw read straight from the API of CAIXA's lottery portal
url = "https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/2955"
c = JSON3.read(String(take!(Downloads.download(url, IOBuffer()))))
println("Draw ", c.numero, " (", c.dataApuracao, "): ", join(c.listaDezenas, " "))
for f in c.listaRateioPremio
    @printf("%d hits %10d winners   R\$ %15.2f each\n", 7 - f.faixa, f.numeroDeGanhadores, f.valorPremio)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Draw 2955 (01/01/2026): 09 13 21 32 33 59
6 hits          6 winners   R$    181892881.09 each
5 hits       3921 winners   R$        11931.42 each
4 hits     308315 winners   R$          216.76 each</pre>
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
    <pre><code>import json, urllib.request

# One draw read straight from the API of CAIXA's lottery portal
url = "https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/2955"
c = json.load(urllib.request.urlopen(url))
print(f"Draw {c['numero']} ({c['dataApuracao']}): {' '.join(c['listaDezenas'])}")
for f in c["listaRateioPremio"]:
    print(f"{7 - f['faixa']} hits {f['numeroDeGanhadores']:10d} winners   R$ {f['valorPremio']:15.2f} each")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Draw 2955 (01/01/2026): 09 13 21 32 33 59
6 hits          6 winners   R$    181892881.09 each
5 hits       3921 winners   R$        11931.42 each
4 hits     308315 winners   R$          216.76 each</pre>
</div>
  </div>
</div>

To avoid 2,955 requests, I put draws 1 to 2955 together in a CSV file, [`mega-sena.csv`](/assets/data/mega-sena.csv), with one row per draw: the draw number (`concurso`), the date (`data`) and the 6 numbers in increasing order (`d1` to `d6`). While building it, each draw was checked: 6 distinct numbers, all between 1 and 60, and the same numbers in the sorted list and in the list in drawing order.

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
    <pre><code>using DelimitedFiles

# Draws 1 (1996-03-11) to 2955 (the 2025 New Year's Eve draw), one per row
path = Downloads.download("https://morrisonkuhlsen.com/assets/data/mega-sena.csv")
data, header = readdlm(path, ',', header = true)
numbers = Int.(data[:, 3:8])
N = size(numbers, 1)
freq = [count(==(k), numbers) for k in 1:60]
E, σ = N * p, sqrt(N * p * (1 - p))
z = (freq .- E) ./ σ
@printf("%d draws: %.1f appearances expected per number, standard deviation %.2f\n\n", N, E, σ)

ranking = sortperm(freq, rev = true)
fmt(ks) = join([@sprintf("%02d: %d (z = %+.2f)", k, freq[k], z[k]) for k in ks], "   ")
println("Most frequent:  ", fmt(ranking[1:5]))
println("Least frequent: ", fmt(reverse(ranking)[1:5]))
@printf("Numbers with |z| &gt; 2: %d (expected among 60 numbers: %.1f)\n", count(abs.(z) .&gt; 2), 60 * 2 * ccdf(Normal(), 2))

# How rare would extremes like these be among 60 numbers, if the draws are fair?
X = Binomial(N, p)
@printf("\nP(some number at %d or more) ≈ %.3f\n", maximum(freq), 1 - (1 - ccdf(X, maximum(freq) - 1))^60)
@printf("P(some number at %d or less) ≈ %.3f\n", minimum(freq), 1 - (1 - cdf(X, minimum(freq)))^60)

# Repeats between consecutive draws: with independent draws, Binomial(N - 1, 1 - p_none)
repeats = sum(!isempty(intersect(numbers[i, :], numbers[i + 1, :])) for i in 1:N-1)
Rpt = Binomial(N - 1, 1 - p_none)
@printf("\nConsecutive pairs with a repeat: %d of %d (expected %.0f, standard deviation %.1f)\n",
        repeats, N - 1, mean(Rpt), std(Rpt))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">2955 draws: 295.5 appearances expected per number, standard deviation 16.31
Most frequent:  10: 345 (z = +3.04)   53: 336 (z = +2.48)   05: 322 (z = +1.62)   37: 321 (z = +1.56)   34: 320 (z = +1.50)
Least frequent: 26: 243 (z = -3.22)   21: 247 (z = -2.97)   55: 255 (z = -2.48)   22: 263 (z = -1.99)   15: 264 (z = -1.93)
Numbers with |z| &gt; 2: 5 (expected among 60 numbers: 2.7)
P(some number at 345 or more) ≈ 0.093
P(some number at 243 or less) ≈ 0.032
Consecutive pairs with a repeat: 1414 of 2954 (expected 1430, standard deviation 27.2)</pre>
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
    <pre><code>import csv, io

# Draws 1 (1996-03-11) to 2955 (the 2025 New Year's Eve draw), one per row
url = "https://morrisonkuhlsen.com/assets/data/mega-sena.csv"
rows = list(csv.reader(io.TextIOWrapper(urllib.request.urlopen(url), encoding="utf-8")))[1:]
numbers = np.array([[int(x) for x in row[2:8]] for row in rows])
N = len(numbers)
freq = np.bincount(numbers.ravel(), minlength=61)[1:]
E, sigma = N * p, np.sqrt(N * p * (1 - p))
z = (freq - E) / sigma
print(f"{N} draws: {E:.1f} appearances expected per number, standard deviation {sigma:.2f}\n")

ranking = np.argsort(-freq, kind="stable") + 1
fmt = lambda ks: "   ".join(f"{k:02d}: {freq[k - 1]} (z = {z[k - 1]:+.2f})" for k in ks)
print("Most frequent: ", fmt(ranking[:5]))
print("Least frequent:", fmt(ranking[::-1][:5]))
print(f"Numbers with |z| &gt; 2: {np.sum(np.abs(z) &gt; 2)} (expected among 60 numbers: {60 * 2 * norm.sf(2):.1f})")

# How rare would extremes like these be among 60 numbers, if the draws are fair?
print(f"\nP(some number at {freq.max()} or more) ≈ {1 - (1 - binom.sf(freq.max() - 1, N, p))**60:.3f}")
print(f"P(some number at {freq.min()} or less) ≈ {1 - (1 - binom.cdf(freq.min(), N, p))**60:.3f}")

# Repeats between consecutive draws: with independent draws, Binomial(N - 1, 1 - p_none)
repeats = sum(len(set(a) &amp; set(b)) &gt; 0 for a, b in zip(numbers[:-1], numbers[1:]))
print(f"\nConsecutive pairs with a repeat: {repeats} of {N - 1} "
      f"(expected {binom.mean(N - 1, 1 - p_none):.0f}, standard deviation {binom.std(N - 1, 1 - p_none):.1f})")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">2955 draws: 295.5 appearances expected per number, standard deviation 16.31
Most frequent:  10: 345 (z = +3.04)   53: 336 (z = +2.48)   05: 322 (z = +1.62)   37: 321 (z = +1.56)   34: 320 (z = +1.50)
Least frequent: 26: 243 (z = -3.22)   21: 247 (z = -2.97)   55: 255 (z = -2.48)   22: 263 (z = -1.99)   15: 264 (z = -1.93)
Numbers with |z| &gt; 2: 5 (expected among 60 numbers: 2.7)
P(some number at 345 or more) ≈ 0.093
P(some number at 243 or less) ≈ 0.032
Consecutive pairs with a repeat: 1414 of 2954 (expected 1430, standard deviation 27.2)</pre>
</div>
  </div>
</div>

With $$N=2955$$, the expected count is $$295.5$$ appearances per number, with a standard deviation of $$16.31$$. What the data show:

- **The extremes.** Number 10 came up 345 times ($$z=+3.04$$) and number 26 came up 243 times ($$z=-3.22$$). By the same calculation as in the previous section, the chance that some of the 60 reaches 345 is about 9%, and the chance that some stays at 243 or below is about 3%. For a number chosen in advance, deviations like these would be rare. But the list looks at all 60 numbers and at both ends at once, and the chance of at least one of these two extremes reaches about $$9\%+3\%=12\%$$ (the sum is an upper bound). Taking that into account, neither is alarming.
- **The numbers outside the band.** Five numbers ended up more than 2 standard deviations from the expected count (10, 53, 55, 21 and 26). With 60 numbers, about 2.7 would be expected by the normal approximation (2.6 by the exact binomial). That is a little more than expected, and the joint test in section 4 says whether the excess is too large.
- **The repeats.** There were 1,414 pairs of consecutive draws with at least one repeated number, against 1,430 expected, with a standard deviation of 27. The difference is 0.6 standard deviations: nothing suggests memory from one draw to the next.

The count of pairs with a repeat really does follow a binomial: given the middle draw, a repeat relative to the previous draw and a repeat relative to the next one are independent, and each has a chance of 0.484 whatever the middle draw is.

### The numbers in the list, step by step

**Expected count and standard deviation.** With $$N=2955$$ and $$p=0.1$$:

$$
\begin{aligned}
E&=2955\times 0.1=295.5,\\
\sigma^2&=2955\times 0.1\times 0.9=265.95,\\
\sigma&=\sqrt{265.95}\approx 16.308.
\end{aligned}
$$

**The Z-scores at the two ends.**

$$
z_{10}=\frac{345-295.5}{16.308}=\frac{49.5}{16.308}\approx +3.04,\qquad
z_{26}=\frac{243-295.5}{16.308}=\frac{-52.5}{16.308}\approx -3.22.
$$

**The chance that some number reaches 345.** By the normal, with the continuity correction,

$$
z=\frac{344.5-295.5}{16.308}=\frac{49}{16.308}\approx 3.005,\qquad P(Z\ge 3.005)\approx 0.001329
$$

for one number. For all 60, with the same calculation as in section 1:

$$
\begin{aligned}
60\times\ln(1-0.001329)&=60\times(-0.0013303)=-0.0798\\
e^{-0.0798}&=0.9233\\
1-0.9233&=0.0767.
\end{aligned}
$$

The exact binomial, computed by software, gives $$0.001622$$ per number, and the same calculation gives

$$
\begin{aligned}
60\times\ln(1-0.001622)&=60\times(-0.0016233)=-0.0974\\
e^{-0.0974}&=0.9072\\
1-0.9072&=0.0928,
\end{aligned}
$$

the 9% in the list. The gap between 7.7% and 9.3% comes from the right tail of the binomial, heavier than the normal's, as in section 1.

**How many numbers outside the 2-standard-deviation band.** From the Z table, $$P(Z>2)=0.02275$$; adding both ends, $$2\times 0.02275=0.0455$$. Among 60 numbers, the expected count is $$60\times 0.0455=2.73$$.

**The repeats.** There are 2,954 pairs of consecutive draws, each with chance $$q=0.48412$$ of a repeat:

$$
\begin{aligned}
\text{expected}&=2954\times 0.48412=1430.1,\\
\text{variance}&=2954\times 0.48412\times 0.51588=737.8,\\
\text{standard deviation}&=\sqrt{737.8}=27.16,\\
z&=\frac{1414-1430.1}{27.16}=\frac{-16.1}{27.16}\approx -0.59.
\end{aligned}
$$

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
    <pre><code>using Plots

dotcolor = [abs(zk) &gt; 2 ? :firebrick : :steelblue for zk in z]
plot(xlabel = "Number", ylabel = "Appearances", xticks = 0:5:60, ylims = (230, 360), xlims = (0, 61),
     title = "Mega-Sena, draws 1 to $N: appearances of each number", titlefontsize = 11,
     size = (900, 450), legend = :topright, left_margin = 4Plots.mm, bottom_margin = 4Plots.mm)
hspan!([E - 2σ, E + 2σ], color = :gray, alpha = 0.15, lw = 0, label = "Expected ± 2 standard deviations")
hline!([E], color = :black, lw = 1.5, label = "Expected: $(round(E, digits = 1))")
scatter!(1:60, freq, color = dotcolor, markersize = 5, markerstrokewidth = 0, label = "")
savefig("mega-sena-frequencies.png")</code></pre>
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
    <pre><code>import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(9, 4.5))
ax.axhspan(E - 2 * sigma, E + 2 * sigma, color="gray", alpha=0.15, lw=0, label="Expected ± 2 standard deviations")
ax.axhline(E, color="black", lw=1.5, label=f"Expected: {E:.1f}")
ax.scatter(range(1, 61), freq, s=25, color=np.where(np.abs(z) &gt; 2, "firebrick", "steelblue"))
ax.set(xlabel="Number", ylabel="Appearances", xticks=range(0, 61, 5), xlim=(0, 61), ylim=(230, 360),
       title=f"Mega-Sena, draws 1 to {N}: appearances of each number")
ax.legend(loc="upper right")
fig.tight_layout()
fig.savefig("mega-sena-frequencies-py.png", dpi=120)</code></pre>
  </div>
</div>
  </div>
</div>

<img src="/assets/images/mega-sena-frequencies.png" alt="Dot plot of the number of appearances of each of the 60 numbers in draws 1 to 2955. A horizontal line marks the expected count, 295.5, and a gray band runs from about 263 to 328, two standard deviations either side. Almost all the dots lie inside the band. Five lie outside, in red: above, number 10 with 345 and number 53 with 336; below, number 55 with 255, number 21 with 247 and number 26 with 243." style="max-width: 100%;">
<div class="image-caption" style="text-align: center;">Figure 1 – Appearances of each number in draws 1 to 2955. In red, the five numbers more than 2 standard deviations from the expected count (Julia code above).</div>

### Why patterns mislead

Intuition expects randomness to look "evenly spread". So we tend to read extremes and short streaks as signals ("that number is rigged", "that one is overdue") and to forget that, among 60 numbers, one of them is always at the top. The calculations above are the correction: before calling something strange, ask how likely it is that **some** case as extreme as this one shows up, not how likely that particular case is.

---

## 3. Does picking the most drawn numbers give you an edge?

No, if the draws are independent. The chance that a number comes up in the next draw does not depend on the record.

For a fixed number $$k$$, let $$A_n$$ be the event "$$k$$ comes up in draw $$n$$". Independence means

$$
P(A_{n+1}\mid A_1,\dots,A_n)=P(A_{n+1})=\frac{6}{60}=\frac{1}{10}.
$$

With the real data: number 10 came up 345 times and number 26 came up 243 times, but

$$
P(10\ \text{in the next draw})=P(26\ \text{in the next draw})=\frac{1}{10}.
$$

The data also allow a direct test. If the most frequent numbers in one part of the record had some real advantage, they would stay more frequent in the other part. The block below splits the 2,955 draws into two halves and compares the frequencies:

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
    <pre><code>using Statistics

# Do the "hot" numbers of one half of the history stay hot in the other half?
half = N ÷ 2
f1 = [count(==(k), numbers[1:half, :]) for k in 1:60]
f2 = [count(==(k), numbers[half+1:end, :]) for k in 1:60]
r = cor(f1, f2)
t = r * sqrt(58 / (1 - r^2))
@printf("Draws 1 to %d against %d to %d\n", half, half + 1, N)
@printf("Correlation between the frequencies: r = %.3f (p = %.2f)\n", r, 2 * ccdf(TDist(58), abs(t)))

hot = sortperm(f1, rev = true)[1:10]
@printf("The 10 most frequent numbers of the 1st half came up %.1f times on average in the 2nd (mean of all: %.1f)\n",
        mean(f2[hot]), mean(f2))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Draws 1 to 1477 against 1478 to 2955
Correlation between the frequencies: r = 0.072 (p = 0.58)
The 10 most frequent numbers of the 1st half came up 146.5 times on average in the 2nd (mean of all: 147.8)</pre>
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
    <pre><code>from scipy.stats import pearsonr

# Do the "hot" numbers of one half of the history stay hot in the other half?
half = N // 2
f1 = np.bincount(numbers[:half].ravel(), minlength=61)[1:]
f2 = np.bincount(numbers[half:].ravel(), minlength=61)[1:]
r, pval = pearsonr(f1, f2)
print(f"Draws 1 to {half} against {half + 1} to {N}")
print(f"Correlation between the frequencies: r = {r:.3f} (p = {pval:.2f})")

hot = np.argsort(-f1, kind="stable")[:10]
print(f"The 10 most frequent numbers of the 1st half came up {f2[hot].mean():.1f} times on average in the 2nd "
      f"(mean of all: {f2.mean():.1f})")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Draws 1 to 1477 against 1478 to 2955
Correlation between the frequencies: r = 0.072 (p = 0.58)
The 10 most frequent numbers of the 1st half came up 146.5 times on average in the 2nd (mean of all: 147.8)</pre>
</div>
  </div>
</div>

The correlation between the frequencies in the two halves is 0.07 (p = 0.58), consistent with zero. The 10 most frequent numbers in draws 1 to 1477 came up 146.5 times on average in draws 1478 to 2955, below the mean of all numbers, 147.8. (There is a tie for 10th place in the first half: numbers 13, 29 and 50 came up 159 times each. The code keeps the lowest number, 13; with 29 or 50, the mean would be 145.4 or 145.0, and the conclusion does not change.) Being "hot" in one half brought no advantage in the other.

The numbers, step by step. The 10 most frequent numbers of the first half and how often each came up in the second:

| Number | Draws 1 to 1477 | Draws 1478 to 2955 |
|---|---|---|
| 05 | 178 | 144 |
| 33 | 167 | 150 |
| 04 | 165 | 149 |
| 51 | 165 | 136 |
| 54 | 165 | 145 |
| 53 | 162 | 174 |
| 43 | 161 | 147 |
| 24 | 160 | 136 |
| 52 | 160 | 138 |
| 13 | 159 | 146 |
| **Sum** | | **1,465** |

The mean of the 10 is $$1465/10=146.5$$. The mean of all 60 numbers in the second half is the total of numbers drawn divided by 60: $$1478\times 6=8868$$, and $$8868/60=147.8$$.

For the p-value of the correlation, we use the t statistic with $$60-2=58$$ degrees of freedom, with $$r=0.07246$$:

$$
\begin{aligned}
r^2&=0.07246^2=0.00525,\\
1-r^2&=0.99475,\\
\frac{58}{1-r^2}&=\frac{58}{0.99475}=58.306,\\
\sqrt{58.306}&=7.636,\\
t=r\sqrt{\frac{58}{1-r^2}}&=0.07246\times 7.636=0.553.
\end{aligned}
$$

In the t table with 58 degrees of freedom, the value that leaves 25% in each tail is 0.679. Since $$0.553<0.679$$, the two-sided p-value is above 0.50; software gives 0.58.

### The gambler's fallacy

"This number is overdue" and "this number is hot" are two versions of the same mistake, the gambler's fallacy: assuming that the drum remembers what has already come up. If the draws are independent, the past does not change the chance of the next one.

### What can change: sharing the prize

The chance of winning is the same for every combination, but the **amount** a winner receives depends on how many other people marked the same combination, because the prize of each tier is split among the winners.

Let $$p$$ be the chance of winning, $$J$$ the prize of the tier and $$W$$ the number of winners, counting you. If you win, you get $$J/W$$, and the expected return is

$$
\mathbb{E}[\text{return}]=p\cdot J\cdot\mathbb{E}\!\left[\frac{1}{W}\right].
$$

Careful: $$\mathbb{E}[1/W]$$ is not the same as $$1/\mathbb{E}[W]$$. For example, if the number of other winners $$O$$ follows a Poisson distribution with mean $$\lambda>0$$ and $$W=1+O$$, then

$$
\begin{aligned}
\mathbb{E}\!\left[\frac{1}{1+O}\right]
&=\sum_{j=0}^{\infty}\frac{1}{j+1}\cdot\frac{e^{-\lambda}\lambda^j}{j!}
=\sum_{j=0}^{\infty}\frac{e^{-\lambda}\lambda^j}{(j+1)!}\\
&=\frac{e^{-\lambda}}{\lambda}\sum_{j=0}^{\infty}\frac{\lambda^{j+1}}{(j+1)!}
=\frac{e^{-\lambda}}{\lambda}\left(e^{\lambda}-1\right)
=\frac{1-e^{-\lambda}}{\lambda}.
\end{aligned}
$$

In the first step, $$(j+1)\cdot j!=(j+1)!$$. In the second, we multiply and divide by $$\lambda$$. In the third, the sum is the series $$e^{\lambda}=\sum_{m=0}^{\infty}\lambda^m/m!$$ without its first term ($$m=0$$, which equals 1).

This value is always greater than $$1/(1+\lambda)$$ when $$\lambda>0$$. Since $$\lambda>0$$ and $$1+\lambda>0$$, we can multiply both sides by $$\lambda(1+\lambda)$$ without flipping the inequality, and in the last step multiply by $$e^{\lambda}>0$$:

$$
\begin{aligned}
\frac{1-e^{-\lambda}}{\lambda}>\frac{1}{1+\lambda}
&\iff (1+\lambda)(1-e^{-\lambda})>\lambda\\
&\iff 1+\lambda-(1+\lambda)e^{-\lambda}>\lambda\\
&\iff 1>(1+\lambda)e^{-\lambda}\\
&\iff e^{\lambda}>1+\lambda.
\end{aligned}
$$

The last inequality holds for every $$\lambda>0$$, because $$e^{\lambda}=1+\lambda+\lambda^2/2!+\lambda^3/3!+\dots$$ and the terms from $$\lambda^2/2!$$ on are positive. The code compares the two values for a few $$\lambda$$:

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
    <pre><code># The other winners O follow a Poisson with mean λ; your share of the prize is 1/(1 + O)
# E[1/(1 + O)] = (1 - e^(-λ))/λ, which is not the same as 1/E[1 + O] = 1/(1 + λ)
println("λ (other winners)   E[1/W]   1/E[W]")
for λ in (0.5, 1, 2, 4, 5)
    @printf("%17.1f   %6.3f   %6.3f\n", λ, (1 - exp(-λ)) / λ, 1 / (1 + λ))
end
share(λ) = (1 - exp(-λ)) / λ
@printf("\nE[W] = 2 against E[W] = 5: the ratio of the expected shares is %.2f (not 2.5)\n", share(1) / share(4))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">λ (other winners)   E[1/W]   1/E[W]
              0.5    0.787    0.667
              1.0    0.632    0.500
              2.0    0.432    0.333
              4.0    0.245    0.200
              5.0    0.199    0.167
E[W] = 2 against E[W] = 5: the ratio of the expected shares is 2.58 (not 2.5)</pre>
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

# The other winners O follow a Poisson with mean λ; your share of the prize is 1/(1 + O)
# E[1/(1 + O)] = (1 - e^(-λ))/λ, which is not the same as 1/E[1 + O] = 1/(1 + λ)
print("λ (other winners)   E[1/W]   1/E[W]")
for lam in (0.5, 1, 2, 4, 5):
    print(f"{lam:17.1f}   {(1 - math.exp(-lam)) / lam:6.3f}   {1 / (1 + lam):6.3f}")
share = lambda lam: (1 - math.exp(-lam)) / lam
print(f"\nE[W] = 2 against E[W] = 5: the ratio of the expected shares is {share(1) / share(4):.2f} (not 2.5)")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">λ (other winners)   E[1/W]   1/E[W]
              0.5    0.787    0.667
              1.0    0.632    0.500
              2.0    0.432    0.333
              4.0    0.245    0.200
              5.0    0.199    0.167
E[W] = 2 against E[W] = 5: the ratio of the expected shares is 2.58 (not 2.5)</pre>
</div>
  </div>
</div>

If popular combinations tend to have $$\mathbb{E}[W]=5$$ and rarely chosen ones $$\mathbb{E}[W]=2$$ (illustrative numbers), the expected share of someone who hits a rarely chosen combination is about 2.6 times larger, not exactly 2.5. With $$\mathbb{E}[W]=2$$, $$\lambda=1$$, and with $$\mathbb{E}[W]=5$$, $$\lambda=4$$:

$$
\begin{aligned}
\frac{1-e^{-1}}{1}&=1-0.3679=0.6321,\\
\frac{1-e^{-4}}{4}&=\frac{1-0.0183}{4}=\frac{0.9817}{4}=0.2454,\\
\frac{0.6321}{0.2454}&\approx 2.58.
\end{aligned}
$$

The probability of winning stays the same. Only the amount you take home when you win changes.

In the 2025 New Year's Eve draw (draw 2955), the top prize was split among 6 bets, with R\\$ 181,892,881.09 each, R\\$ 1,091,357,286.54 in total ($$6\times 181{,}892{,}881.09=1{,}091{,}357{,}286.54$$). The numbers drawn were 09, 13, 21, 32, 33 and 59.

That is where the usual advice for reducing the chance of sharing comes from: avoid combinations that many people mark, such as birthdays (numbers up to 31) and shapes on the slip (sequences, columns, diagonals). The data used here contain the results, not the bets placed, so they cannot measure which combinations are popular; this advice holds only to the extent that these betting habits are real.

---

## 4. Can frequencies alone detect bias or tampering?

They can test whether the data are **consistent** with a fair draw and detect large deviations. They cannot prove that the draw is fair, nor, when the data disagree, say why.

The null hypothesis is

$$
H_0:\ \text{independent draws, with all 60 numbers equally likely.}
$$

If the data strongly contradict $$H_0$$, there is evidence against that model. If they do not, they are consistent with it, which is not a proof that it holds.

### How large must a bias be to show up?

With $$N=2500$$, each count has $$\mu=250$$ and $$\sigma=15$$ under $$H_0$$. Suppose one number has a chance of $$0.11$$ per draw instead of $$0.10$$. Its mean would become

$$
\mu_1=2500\cdot 0.11=275,
$$

that is, $$\Delta=275-250=25$$ appearances more, which in standard deviations is

$$
z=\frac{25}{15}\approx 1.67.
$$

That does not stand out, especially with 60 numbers examined at once.

How many draws would it take for this 1-percentage-point bias to become a 3-standard-deviation difference? We need

$$
N(0.11-0.10)=3\sqrt{0.09N}
\ \Rightarrow\ 0.01N=0.9\sqrt{N}
\ \Rightarrow\ \sqrt{N}=90
\ \Rightarrow\ N=8100.
$$

More than twice the entire Mega-Sena record. And 8,100 draws would still not guarantee detection. Under $$H_0$$, with $$N=8100$$,

$$
\mu_0=8100\times 0.1=810,\qquad \sigma=\sqrt{8100\times 0.1\times 0.9}=\sqrt{729}=27,
$$

and the 3-standard-deviation line sits at $$810+3\times 27=891$$. With the bias, the mean becomes $$\mu_1=8100\times 0.11=891$$, exactly the line: the **expected** deviation is 3 standard deviations, and the count of the biased number lands above or below the line with almost the same chance. The binomial, computed by software, gives $$P(X_k\ge 891)\approx 0.505$$ with $$p=0.11$$: the bias would show up in only about half of the histories. Looking at all 60 numbers at once, the line would have to be higher (because of multiple comparisons), and the number of draws larger still.

### The chi-square test, and a necessary adjustment

The chi-square goodness-of-fit test compares observed counts $$O_i$$ with expected counts $$E_i$$:

$$
X^2=\sum_i\frac{(O_i-E_i)^2}{E_i}.
$$

As a teaching example, group the numbers into 6 classes of 10 (1–10, 11–20, …, 51–60). In $$N=2500$$ draws, $$6N=15{,}000$$ numbers come up, and the expected count per class is $$15{,}000/6=2500$$. With the hypothetical counts 2600, 2450, 2520, 2400, 2520 and 2510:

$$
X^2=\frac{100^2}{2500}+\frac{50^2}{2500}+\frac{20^2}{2500}+\frac{100^2}{2500}+\frac{20^2}{2500}+\frac{10^2}{2500}
=4+1+0.16+4+0.16+0.04=9.36.
$$

Here comes a detail that is easy to miss. The usual chi-square table, with $$k-1$$ degrees of freedom, assumes that each number drawn is independent of the others, as if the balls went back into the drum. In the Mega-Sena, the 6 numbers of a draw are distinct, and that makes the counts slightly less variable: when one number comes up, the others lose a slot. The calculation, step by step:

**1. The covariance between two numbers in one draw.** Let $$j$$ and $$k$$ be two different numbers. By the multiplication rule, the chance that both come up in the same draw is the chance that $$j$$ comes up, $$6/60$$, times the chance that $$k$$ is among the other 5 numbers drawn, chosen from the 59 that remain, $$5/59$$:

$$
P(j\text{ and }k)=\frac{6}{60}\cdot\frac{5}{59}=\frac{30}{3{,}540}=\frac{1}{118}.
$$

The covariance of the indicator variables is

$$
\begin{aligned}
\mathrm{Cov}(I_{n,j},I_{n,k})&=P(j\text{ and }k)-P(j)\,P(k)=\frac{1}{118}-\frac{1}{100}\\
&=\frac{100-118}{11{,}800}=\frac{-18}{11{,}800}=-\frac{9}{5{,}900}\approx-0.001525,
\end{aligned}
$$

which is the same as $$-p(1-p)/59=-0.09/59$$. Over $$N$$ independent draws the covariances add up, and two different counts have covariance $$-Np(1-p)/59$$.

**2. The mean of $$X^2$$.** Each term of $$X^2$$ has expected value

$$
\mathbb{E}\!\left[\frac{(X_k-Np)^2}{Np}\right]=\frac{\mathrm{Var}(X_k)}{Np}=\frac{Np(1-p)}{Np}=1-p=0.9.
$$

By linearity of expectation, the 60 terms add up to $$\mathbb{E}[X^2]=60\times 0.9=54$$. The $$\chi^2_{59}$$ distribution in the table has mean 59.

**3. The factor 54/59.** If the balls went back into the drum, the $$6N$$ numbers would be drawn one at a time, independently, and the counts would follow a multinomial distribution. Per draw, the variance of one count and the covariance between two would be

$$
6\cdot\frac{1}{60}\cdot\frac{59}{60}=\frac{59}{600}
\qquad\text{and}\qquad
-6\cdot\frac{1}{60}\cdot\frac{1}{60}=-\frac{1}{600}.
$$

Without replacement, as in the Mega-Sena, they are $$0.09=\tfrac{54}{600}$$ and $$-\tfrac{9}{5{,}900}$$. The two ratios are equal:

$$
\frac{54}{600}\div\frac{59}{600}=\frac{54}{59},\qquad
\frac{9}{5{,}900}\div\frac{1}{600}=\frac{9\cdot 600}{5{,}900}=\frac{5{,}400}{5{,}900}=\frac{54}{59}.
$$

The whole covariance matrix is the multinomial one multiplied by $$54/59$$. That is why $$X^2$$ behaves like $$\tfrac{54}{59}\chi^2_{59}$$, whose mean is $$\tfrac{54}{59}\times 59=54$$, in agreement with step 2. The factor is the finite population correction for a sample of 6 balls taken from 60, $$(60-6)/(60-1)=54/59$$, and so it also applies to the 6 classes: with replacement, the count of one class in a draw would have variance $$6\cdot\tfrac{1}{6}\cdot\tfrac{5}{6}=\tfrac{5}{6}$$; without replacement, it has $$\tfrac{5}{6}\cdot\tfrac{54}{59}$$.

The correct test divides $$X^2$$ by $$54/59$$, that is, multiplies it by $$59/54$$, before looking it up in the table. In the example,

$$
9.36\times\frac{59}{54}=\frac{552.24}{54}\approx 10.23.
$$

In the chi-square table with 5 degrees of freedom, the critical values are 9.236 (p = 0.10) and 11.070 (p = 0.05). Since 10.23 lies between them, the p-value is between 0.05 and 0.10; software gives p ≈ 0.069. Without the adjustment, 9.36 also lies between the two critical values, and software gives p ≈ 0.096. Neither case is strong evidence against $$H_0$$, but the adjustment matters.

### The test with the real data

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
    <pre><code># Chi-square goodness-of-fit test with the 60 numbers
function chi2stat(d)
    n = size(d, 1)
    f = [count(==(k), d) for k in 1:60]
    sum((f .- n * p) .^ 2 ./ (n * p))
end

# The 6 numbers of a draw are distinct: the usual chi-square comes out multiplied by 54/59
factor = 54 / 59
parts = [("Draws 1 to $N", numbers), ("1 to $half", numbers[1:half, :]),
         ("$(half + 1) to $N", numbers[half+1:end, :]), ("1 to 1000", numbers[1:1000, :]),
         ("1001 to 2000", numbers[1001:2000, :]), ("2001 to $N", numbers[2001:end, :])]
println("Period                X²    X²/factor     p   p without correction")
for (name, d) in parts
    x = chi2stat(d)
    @printf("%-17s %6.2f %11.2f %7.4f %9.4f\n", name, x, x / factor, ccdf(Chisq(59), x / factor), ccdf(Chisq(59), x))
end

# Check by simulation: 2000 fair histories of N draws
function simulate_draws(rng, N)
    d = zeros(Int, N, 6)
    for i in 1:N
        d[i, :] = randperm(rng, 60)[1:6]
    end
    d
end
rng = Xoshiro(59)
sim = [chi2stat(simulate_draws(rng, N)) for _ in 1:2000]
@printf("\nSimulation: mean X² = %.1f (theory: 54)   share with X² ≥ %.2f: %.4f\n",
        mean(sim), chi2stat(numbers), mean(sim .&gt;= chi2stat(numbers)))

# The teaching example with 6 classes of 10 numbers
O = [2600, 2450, 2520, 2400, 2520, 2510]
x = sum((O .- 2500) .^ 2 ./ 2500)
@printf("\nExample with 6 classes: X² = %.2f   corrected = %.2f   p = %.3f\n", x, x / factor, ccdf(Chisq(5), x / factor))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Period                X²    X²/factor     p   p without correction
Draws 1 to 2955    79.06       86.38  0.0116    0.0417
1 to 1477          55.66       60.81  0.4105    0.5995
1478 to 2955       92.08      100.61  0.0006    0.0038
1 to 1000          64.20       70.14  0.1519    0.2993
1001 to 2000       58.48       63.89  0.3086    0.4946
2001 to 2955       87.70       95.82  0.0017    0.0090
Simulation: mean X² = 54.1 (theory: 54)   share with X² ≥ 79.06: 0.0135
Example with 6 classes: X² = 9.36   corrected = 10.23   p = 0.069</pre>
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
    <pre><code>from scipy.stats import chi2

# Chi-square goodness-of-fit test with the 60 numbers
def chi2stat(d):
    n = len(d)
    f = np.bincount(np.ravel(d), minlength=61)[1:]
    return np.sum((f - n * p) ** 2 / (n * p))

# The 6 numbers of a draw are distinct: the usual chi-square comes out multiplied by 54/59
factor = 54 / 59
parts = [(f"Draws 1 to {N}", numbers), (f"1 to {half}", numbers[:half]),
         (f"{half + 1} to {N}", numbers[half:]), ("1 to 1000", numbers[:1000]),
         ("1001 to 2000", numbers[1000:2000]), (f"2001 to {N}", numbers[2000:])]
print("Period                X²    X²/factor     p   p without correction")
for name, d in parts:
    x = chi2stat(d)
    print(f"{name:&lt;17s} {x:6.2f} {x / factor:11.2f} {chi2.sf(x / factor, 59):7.4f} {chi2.sf(x, 59):9.4f}")

# Check by simulation: 2000 fair histories of N draws
rng = np.random.default_rng(59)
sim = np.array([chi2stat(rng.random((N, 60)).argpartition(6, axis=1)[:, :6] + 1) for _ in range(2000)])
print(f"\nSimulation: mean X² = {sim.mean():.1f} (theory: 54)   "
      f"share with X² ≥ {chi2stat(numbers):.2f}: {np.mean(sim &gt;= chi2stat(numbers)):.4f}")

# The teaching example with 6 classes of 10 numbers
O = np.array([2600, 2450, 2520, 2400, 2520, 2510])
x = np.sum((O - 2500) ** 2 / 2500)
print(f"\nExample with 6 classes: X² = {x:.2f}   corrected = {x / factor:.2f}   p = {chi2.sf(x / factor, 5):.3f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Period                X²    X²/factor     p   p without correction
Draws 1 to 2955    79.06       86.38  0.0116    0.0417
1 to 1477          55.66       60.81  0.4105    0.5995
1478 to 2955       92.08      100.61  0.0006    0.0038
1 to 1000          64.20       70.14  0.1519    0.2993
1001 to 2000       58.48       63.89  0.3086    0.4946
2001 to 2955       87.70       95.82  0.0017    0.0090
Simulation: mean X² = 54.0 (theory: 54)   share with X² ≥ 79.06: 0.0095
Example with 6 classes: X² = 9.36   corrected = 10.23   p = 0.069</pre>
</div>
  </div>
</div>

With the 60 numbers and the 2,955 draws, the sum of the 60 squares $$(X_k-295.5)^2$$ is 23,363, and

$$
X^2=\frac{23{,}363}{295.5}=79.06,\qquad 79.06\times\frac{59}{54}=\frac{4{,}664.5}{54}=86.38.
$$

With 59 degrees of freedom, the critical values are 77.93 (p = 0.05) and 87.17 (p = 0.01). Since 86.38 lies between them, the p-value is between 0.01 and 0.05; software gives **p ≈ 0.012**. The simulation of 2,000 fair histories, which does not depend on the adjustment, agrees: only about 1% of them reach an $$X^2$$ that high.

This is the natural test for the question in this post, and it says the record is **hard to reconcile** with 60 exactly equally likely numbers and independent draws. A p of 0.012 happens by chance in about 1 in 86 fair histories ($$1/0.0116\approx 86$$). That is rare, but not impossible.

Splitting the record, the deviation is concentrated in the most recent draws: the first half (draws 1 to 1477, from 1996 to March 2013) has p ≈ 0.41, and the second (1478 to 2955, from March 2013 to 2026) has p ≈ 0.0006. In blocks of 1,000 draws the picture is the same: p ≈ 0.15 and 0.31 in the first two and p ≈ 0.002 in draws 2001 to 2955 (from 2018 on).

Three cautions when reading these numbers:

- **The splits came after looking at the data.** Testing several pieces of the record is a form of multiple comparisons: among many possible splits, some will always look odder. The p-value of the full record is the one that counts as a test; the splits describe where the deviation is.
- **The test does not give the cause.** Tiny physical differences between the balls, changes of equipment or procedure over 30 years, and plain chance are all consistent with the same $$X^2$$. Nothing in the data points to tampering, and telling these explanations apart requires information that frequencies do not have, such as audits and records of the procedure.
- **The right way to confirm is with new data.** A hypothesis drawn from these data (for example, "the most frequent numbers since 2013 will stay more frequent") has to be tested on draws after 2955, not on the same draws that suggested it.

And even if there is a real bias, it is too small to exploit. If number 10 really had an 11.7% chance per draw (its observed frequency, $$345/2955$$), a bet containing it would hit the jackpot something like 17% more often than others ($$0.1168/0.1\approx 1.17$$). Only 43.79% of Mega-Sena ticket sales go to prizes. Even applying that 17% gain to every prize tier, not just the jackpot, the expected return would rise to about $$43.79\%\times 1.17\approx 51\%$$ of the amount bet: still far below what is wagered.

### Limitations

Even when the tests flag nothing:
- there may be a bias too small for the size of the record, like the 1-percentage-point one above;
- a deviation that changes over time is hard to catch with total frequencies alone;
- whoever runs many tests will find "significant" results by chance, unless they correct for multiple comparisons (with Bonferroni or by controlling the [false discovery rate](/bh-fdr-contraexemplo/), in Portuguese, for example).

Truly strong signals would be large deviations that recur in different periods, tiny p-values that survive those corrections, and patterns that hold up in new data.

---

## 5. What is a 20-number bet worth?

The Mega-Sena accepts bets of 6 to 20 numbers. Before the calculations, it is worth seeing why they are **counting** calculations, and where probability comes in.

### Counting outcomes: where probability comes in

A Mega-Sena draw has a finite number of possible outcomes. If they are all equally likely, the probability of an event is the fraction of outcomes in which it happens:

$$
P(\text{event})=\frac{\text{number of favorable outcomes}}{\text{number of possible outcomes}}.
$$

This is the classical definition of probability, and it splits the work in two. The **counting** is combinatorics: how many outcomes there are and how many are favorable. **Probability** comes in through the assumption that all outcomes have the same chance. That assumption does not come from mathematics but from the draw itself: identical balls, a well-mixed drum, an honest procedure. It is exactly what the chi-square test in section 4 puts to the test with the data. If it failed, the counts in this section would still be right, but they would no longer be probabilities.

**Why combinations, not sequences.** The balls come out one at a time. Counting the order, the first can be any of the 60, the second any of the 59 left, and so on:

$$
\begin{aligned}
60\cdot 59&=3{,}540\\
3{,}540\cdot 58&=205{,}320\\
205{,}320\cdot 57&=11{,}703{,}240\\
11{,}703{,}240\cdot 56&=655{,}381{,}440\\
655{,}381{,}440\cdot 55&=36{,}045{,}979{,}200.
\end{aligned}
$$

That is 36,045,979,200 sequences. But the prize depends only on **which** numbers came up, not on their order. Each set of 6 numbers shows up in $$6!=6\cdot5\cdot4\cdot3\cdot2\cdot1=720$$ sequences: 6 choices for the number that comes out first, 5 for the second, and so on. So the number of outcomes that matter is

$$
\frac{36{,}045{,}979{,}200}{720}=50{,}063{,}860=\binom{60}{6},
$$

the number of combinations of 6 numbers out of 60. If all sequences have the same chance, so do all combinations, because each one corresponds to the same number of sequences, 720. The chance of each combination is $$1/50{,}063{,}860$$.

### The jackpot with 20 numbers

A 20-number bet covers all $$\binom{20}{6}$$ combinations of 6 inside it. Its chance of hitting the jackpot is

$$
p_{20}=\frac{\binom{20}{6}}{\binom{60}{6}}.
$$

**The numerator:**

$$
\begin{aligned}
\binom{20}{6}
&=\frac{20\cdot19\cdot18\cdot17\cdot16\cdot15}{6\cdot5\cdot4\cdot3\cdot2\cdot1} \\
&=\frac{20}{5}\cdot19\cdot\frac{18}{6}\cdot17\cdot\frac{16}{4}\cdot\frac{15}{3}\cdot\frac{1}{2\cdot1} \\
&=\frac{4\cdot19\cdot3\cdot17\cdot4\cdot5}{2}=\frac{77{,}520}{2}=38{,}760.
\end{aligned}
$$

**The denominator:**

$$
\begin{aligned}
\binom{60}{6}
&=\frac{60\cdot59\cdot58\cdot57\cdot56\cdot55}{6\cdot5\cdot4\cdot3\cdot2\cdot1} \\
&=\frac{60}{6}\cdot59\cdot\frac{58}{2}\cdot\frac{57}{3}\cdot\frac{56}{4}\cdot\frac{55}{5}
=10\cdot59\cdot29\cdot19\cdot14\cdot11=50{,}063{,}860.
\end{aligned}
$$

**The probability:**

$$
p_{20}=\frac{38{,}760}{50{,}063{,}860}=\frac{102}{131{,}747}\approx 0.000774\ (0.0774\%),
\qquad \frac{1}{p_{20}}=\frac{131{,}747}{102}\approx 1291.6.
$$

That is **1 chance in about 1,292**. The price follows the number of combinations: the basic 6-number bet costs R\\$ 6.00, and the 20-number bet costs $$38{,}760\times 6=$$ R\\$ 232,560.00.

**Another way: the multiplication rule.** To hit the jackpot with 20 numbers, all 6 balls drawn must fall among the 20 marked. The first falls among them with chance $$20/60$$. Given that, the second has to fall among the 19 marked numbers left, out of 59 balls, with chance $$19/59$$, and so on. By the multiplication rule,

$$
p_{20}=\frac{20}{60}\cdot\frac{19}{59}\cdot\frac{18}{58}\cdot\frac{17}{57}\cdot\frac{16}{56}\cdot\frac{15}{55}
=\frac{20\cdot19\cdot18\cdot17\cdot16\cdot15}{60\cdot59\cdot58\cdot57\cdot56\cdot55}.
$$

The denominator is the number of sequences, 36,045,979,200, and the numerator comes out the same way:

$$
\begin{aligned}
20\cdot 19&=380\\
380\cdot 18&=6{,}840\\
6{,}840\cdot 17&=116{,}280\\
116{,}280\cdot 16&=1{,}860{,}480\\
1{,}860{,}480\cdot 15&=27{,}907{,}200.
\end{aligned}
$$

Dividing top and bottom by $$6!=720$$,

$$
p_{20}=\frac{27{,}907{,}200}{36{,}045{,}979{,}200}=\frac{38{,}760}{50{,}063{,}860},
$$

the same fraction as the count: the numerator counts the favorable sequences, and the denominator all of them. For a basic 6-number bet, the same reasoning gives

$$
p_6=\frac{6}{60}\cdot\frac{5}{59}\cdot\frac{4}{58}\cdot\frac{3}{57}\cdot\frac{2}{56}\cdot\frac{1}{55}=\frac{720}{36{,}045{,}979{,}200}=\frac{1}{50{,}063{,}860}.
$$

### Five and four hits

For five and four matches, the calculation uses the hypergeometric distribution. Let $$X$$ be the number of drawn numbers that fall among the $$n$$ marked. Then

$$
X\sim\text{Hypergeometric}(60,\ 6,\ n),\qquad
P(X=j)=\frac{\binom{6}{j}\binom{54}{n-j}}{\binom{60}{n}}.
$$

The formula is, again, one count divided by another. Seen from the bet's side: among the $$\binom{60}{n}$$ ways to mark $$n$$ numbers, those with exactly $$j$$ of the 6 drawn choose those $$j$$ among the 6, in $$\binom{6}{j}$$ ways, and the other $$n-j$$ among the 54 not drawn, in $$\binom{54}{n-j}$$ ways; each choice on one side goes with each choice on the other, which is why the two numbers multiply. Seen from the draw's side, with the bet fixed: among the $$\binom{60}{6}$$ outcomes, those that hit $$j$$ have $$j$$ numbers among the $$n$$ marked and $$6-j$$ among the $$60-n$$ unmarked:

$$
P(X=j)=\frac{\binom{n}{j}\binom{60-n}{6-j}}{\binom{60}{6}}.
$$

Both forms always give the same number, for every number of hits $$j$$ from 0 up to the smaller of 6 and $$n$$, and the second keeps the hand calculations smaller.

The block below computes, for each bet size, the price and the chances of 6 hits ($$X=6$$), 5 hits ($$X=5$$) and 4 hits ($$X=4$$). The table matches the one CAIXA publishes on its Mega-Sena page.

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
    <pre><code># X = how many of the 6 drawn numbers fall among the n numbers marked: Hypergeometric(6, 54, n)
println("Numbers   Price (R\$)   6 hits: 1 in   5 hits: 1 in   4 hits: 1 in")
for n in 6:20
    H = Hypergeometric(6, 54, n)
    @printf("%7d %12d %14.0f %14.0f %14.0f\n", n, 6 * binomial(n, 6), 1 / pdf(H, 6), 1 / pdf(H, 5), 1 / pdf(H, 4))
end

# Exact probabilities for a 20-number bet
P(k) = binomial(6, k) * binomial(54, 20 - k) // binomial(60, 20)
println("\nk   P(X = k) with 20 numbers")
for k in 0:6
    @printf("%d   %-14s = %.8f\n", k, string(numerator(P(k)), "/", denominator(P(k))), float(P(k)))
end

# How many winning 6-number combinations the bet contains, for each X
println("\nX   6 hits   5 hits   4 hits")
for j in 4:6
    @printf("%d %8d %8d %8d\n", j, binomial(j, 6) * binomial(20 - j, 0),
            binomial(j, 5) * binomial(20 - j, 1), binomial(j, 4) * binomial(20 - j, 2))
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Numbers   Price (R$)   6 hits: 1 in   5 hits: 1 in   4 hits: 1 in
      6            6       50063860         154518           2332
      7           42        7151980          44981           1038
      8          168        1787995          17192            539
      9          504         595998           7791            312
     10         1260         238399           3973            195
     11         2772         108363           2211            129
     12         5544          54182           1317             90
     13        10296          29175            828             65
     14        18018          16671            544             48
     15        30030          10003            370             37
     16        48048           6252            260             29
     17        74256           4045            188             23
     18       111384           2697            139             19
     19       162792           1845            105             16
     20       232560           1292             81             13
k   P(X = k) with 20 numbers
0   1443/18821     = 0.07666968
1   34632/131747   = 0.26286747
2   45695/131747   = 0.34683902
3   29640/131747   = 0.22497666
4   9945/131747    = 0.07548559
5   1632/131747    = 0.01238738
6   102/131747     = 0.00077421
X   6 hits   5 hits   4 hits
4        0        0      120
5        0       15      525
6        1       84     1365</pre>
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
from scipy.stats import hypergeom

# X = how many of the 6 drawn numbers fall among the n numbers marked: Hypergeometric(60, 6, n)
print("Numbers   Price (R$)   6 hits: 1 in   5 hits: 1 in   4 hits: 1 in")
for n in range(6, 21):
    H = hypergeom(60, 6, n)
    print(f"{n:7d} {6 * comb(n, 6):12d} {1 / H.pmf(6):14.0f} {1 / H.pmf(5):14.0f} {1 / H.pmf(4):14.0f}")

# Exact probabilities for a 20-number bet
P = lambda k: Fraction(comb(6, k) * comb(54, 20 - k), comb(60, 20))
print("\nk   P(X = k) with 20 numbers")
for k in range(7):
    print(f"{k}   {str(P(k)):&lt;14s} = {float(P(k)):.8f}")

# How many winning 6-number combinations the bet contains, for each X
print("\nX   6 hits   5 hits   4 hits")
for j in range(4, 7):
    print(f"{j} {comb(j, 6) * comb(20 - j, 0):8d} {comb(j, 5) * comb(20 - j, 1):8d} {comb(j, 4) * comb(20 - j, 2):8d}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Numbers   Price (R$)   6 hits: 1 in   5 hits: 1 in   4 hits: 1 in
      6            6       50063860         154518           2332
      7           42        7151980          44981           1038
      8          168        1787995          17192            539
      9          504         595998           7791            312
     10         1260         238399           3973            195
     11         2772         108363           2211            129
     12         5544          54182           1317             90
     13        10296          29175            828             65
     14        18018          16671            544             48
     15        30030          10003            370             37
     16        48048           6252            260             29
     17        74256           4045            188             23
     18       111384           2697            139             19
     19       162792           1845            105             16
     20       232560           1292             81             13
k   P(X = k) with 20 numbers
0   1443/18821     = 0.07666968
1   34632/131747   = 0.26286747
2   45695/131747   = 0.34683902
3   29640/131747   = 0.22497666
4   9945/131747    = 0.07548559
5   1632/131747    = 0.01238738
6   102/131747     = 0.00077421
X   6 hits   5 hits   4 hits
4        0        0      120
5        0       15      525
6        1       84     1365</pre>
</div>
  </div>
</div>

The calculations by hand, with the draw's-side form. For a basic 6-number bet, using $$\binom{54}{2}=\frac{54\cdot53}{2}=1431$$ and $$\binom{6}{4}=\binom{6}{2}=\frac{6\cdot5}{2}=15$$:

$$
\begin{aligned}
P(\text{five hits})&=\frac{\binom{6}{5}\binom{54}{1}}{\binom{60}{6}}=\frac{6\cdot 54}{50{,}063{,}860}=\frac{324}{50{,}063{,}860}\approx\frac{1}{154{,}518},\\
P(\text{four hits})&=\frac{\binom{6}{4}\binom{54}{2}}{\binom{60}{6}}=\frac{15\cdot 1431}{50{,}063{,}860}=\frac{21{,}465}{50{,}063{,}860}\approx\frac{1}{2332}.
\end{aligned}
$$

With 20 numbers, the 40 unmarked numbers play the role of the 54:

$$
\begin{aligned}
\binom{20}{5}&=\frac{20\cdot19\cdot18\cdot17\cdot16}{5\cdot4\cdot3\cdot2\cdot1}=\frac{1{,}860{,}480}{120}=15{,}504,\\
\binom{20}{4}&=\frac{20\cdot19\cdot18\cdot17}{4\cdot3\cdot2\cdot1}=\frac{116{,}280}{24}=4845,\\
\binom{40}{2}&=\frac{40\cdot39}{2}=780,
\end{aligned}
$$

and so

$$
\begin{aligned}
P(X=5)&=\frac{15{,}504\cdot 40}{50{,}063{,}860}=\frac{620{,}160}{50{,}063{,}860}=\frac{1632}{131{,}747}\approx 0.0124\ (1.24\%),\\
P(X=4)&=\frac{4845\cdot 780}{50{,}063{,}860}=\frac{3{,}779{,}100}{50{,}063{,}860}=\frac{9945}{131{,}747}\approx 0.0755\ (7.55\%).
\end{aligned}
$$

The fractions were reduced by dividing top and bottom by 380, and they are the same as in the code output, which used the bet's-side form. They give 1 in $$131{,}747/1632\approx 80.7$$ for five hits and 1 in $$131{,}747/9945\approx 13.2$$ for four hits; the table rounds to 81 and 13. For the jackpot, $$P(X=6)=102/131{,}747\approx 0.077\%$$.

How many prizes a 20-number bet contains is also a count. If it hits 5 numbers, a combination of 6 inside it is a five-hit when it has the 5 drawn numbers plus one of the 15 marked numbers that did not come up, and a four-hit when it has 4 of the 5 drawn and 2 of the 15:

$$
\text{five-hits}=\binom{5}{5}\binom{15}{1}=1\cdot 15=15,\qquad
\text{four-hits}=\binom{5}{4}\binom{15}{2}=5\cdot 105=525.
$$

If it hits all 6, the marked numbers that did not come up are 14:

$$
\text{jackpot}=\binom{6}{6}=1,\qquad
\text{five-hits}=\binom{6}{5}\binom{14}{1}=6\cdot 14=84,\qquad
\text{four-hits}=\binom{6}{4}\binom{14}{2}=15\cdot 91=1365.
$$

If it hits 4, there are $$\binom{4}{4}\binom{16}{2}=1\cdot 120=120$$ four-hits.

### Several single bets or one bet with more numbers?

A common question: with the same money, do you get a better chance from several single bets of 6 numbers each, or from one bet with more numbers? For example, R\\$ 42.00 buys 7 single bets ($$7\times 6=42$$) or one 7-number bet, which costs $$6\times\binom{7}{6}=6\times 7=$$ R\\$ 42.00 according to the table above.

**The jackpot.** A bet of $$n$$ numbers is equivalent to the $$\binom{n}{6}$$ single bets that can be formed from its numbers. It hits the jackpot when the 6 drawn numbers are among the $$n$$ marked ones, that is, when the outcome is one of those combinations. That is why its chance is $$\binom{n}{6}/\binom{60}{6}$$ and its price is $$\binom{n}{6}\times$$ R\\$ 6.00.

Now take $$x$$ **different** single bets in the same draw. The events "bet $$i$$ hits the jackpot" are mutually exclusive: the draw has a single outcome, and it matches at most one of the bets. So the chances add up, with nothing to subtract:

$$
P(\text{jackpot with } x \text{ different single bets})=\underbrace{\frac{1}{\binom{60}{6}}+\cdots+\frac{1}{\binom{60}{6}}}_{x\ \text{terms}}=\frac{x}{\binom{60}{6}}.
$$

In both cases, the jackpot chance is the number of different 6-number combinations you paid for, divided by 50,063,860, and each combination costs R\\$ 6.00. With the same money, the chance is **the same**. In the R\\$ 42.00 example, the 7 single bets and the 7-number bet both give

$$
\frac{7}{50{,}063{,}860}=\frac{1}{7{,}151{,}980},
$$

the same value as in the table. The question "do $$x$$ bets of 6 numbers give a better chance than one bet of $$n$$ numbers?" comes down to comparing $$x$$ with $$\binom{n}{6}$$. Whoever buys more combinations has a better chance, and pays more in the same proportion. An 8-number bet, for example, contains $$\binom{8}{6}=\frac{8\cdot 7}{2}=28$$ combinations and costs $$28\times 6=$$ R\\$ 168.00, the same as 28 different single bets, with the same jackpot chance. The only way to lose chance is to repeat a single bet: two identical bets count as one combination (section 6).

**Five and four hits: same mean, different distribution.** In the lower prize tiers, the way you bet makes a difference. To see which, compare the two ways of spending R\\$ 42.00, with the 7 single bets chosen so that no two share a number (they take up 42 of the 60 numbers).

*One 7-number bet.* With the draw's-side form, with $$n=7$$ marked numbers and $$60-7=53$$ unmarked ones, and using $$\binom{7}{5}=\binom{7}{2}=\frac{7\cdot 6}{2}=21$$, $$\binom{7}{4}=\binom{7}{3}=\frac{7\cdot 6\cdot 5}{3\cdot 2\cdot 1}=35$$ and $$\binom{53}{2}=\frac{53\cdot 52}{2}=1378$$:

$$
\begin{aligned}
P(X=6)&=\frac{\binom{7}{6}\binom{53}{0}}{\binom{60}{6}}=\frac{7\cdot 1}{50{,}063{,}860}=\frac{7}{50{,}063{,}860},\\
P(X=5)&=\frac{\binom{7}{5}\binom{53}{1}}{\binom{60}{6}}=\frac{21\cdot 53}{50{,}063{,}860}=\frac{1113}{50{,}063{,}860},\\
P(X=4)&=\frac{\binom{7}{4}\binom{53}{2}}{\binom{60}{6}}=\frac{35\cdot 1378}{50{,}063{,}860}=\frac{48{,}230}{50{,}063{,}860}.
\end{aligned}
$$

The prizes inside the bet are counted as for the 20-number bet. With 6 hits, 1 marked number did not come up: that gives 1 jackpot, $$\binom{6}{5}\binom{1}{1}=6$$ five-hits and no four-hit, since a four-hit would need 2 numbers that were not drawn. With 5 hits, 2 are left: $$\binom{5}{5}\binom{2}{1}=2$$ five-hits and $$\binom{5}{4}\binom{2}{2}=5$$ four-hits. With 4 hits, 3 are left: $$\binom{4}{4}\binom{3}{2}=3$$ four-hits. So

$$
\begin{aligned}
P(\text{at least one five-hit})&=P(X=5)+P(X=6)=\frac{1113+7}{50{,}063{,}860}=\frac{1120}{50{,}063{,}860},\\
P(\text{at least one four-hit})&=P(X=4)+P(X=5)=\frac{48{,}230+1113}{50{,}063{,}860}=\frac{49{,}343}{50{,}063{,}860},\\
\mathbb{E}[\text{five-hits}]&=2\cdot\frac{1113}{50{,}063{,}860}+6\cdot\frac{7}{50{,}063{,}860}=\frac{2226+42}{50{,}063{,}860}=\frac{2268}{50{,}063{,}860},\\
\mathbb{E}[\text{four-hits}]&=3\cdot\frac{48{,}230}{50{,}063{,}860}+5\cdot\frac{1113}{50{,}063{,}860}=\frac{144{,}690+5565}{50{,}063{,}860}=\frac{150{,}255}{50{,}063{,}860}.
\end{aligned}
$$

*Seven single bets with no numbers in common.* Two of these bets cannot both get five hits in the same draw: each would need 5 drawn numbers of its own, 10 in all, and the draw has 6. For the same reason, they cannot both get four hits ($$4+4=8$$), nor can one get five hits while another hits the jackpot. The events "bet $$i$$ gets five hits" are mutually exclusive, and the chances add up, as for the jackpot. With $$P(\text{five hits})=324/50{,}063{,}860$$ and $$P(\text{four hits})=21{,}465/50{,}063{,}860$$ for each single bet:

$$
\begin{aligned}
P(\text{at least one five-hit})&=7\cdot\frac{324}{50{,}063{,}860}=\frac{2268}{50{,}063{,}860},\\
P(\text{at least one four-hit})&=7\cdot\frac{21{,}465}{50{,}063{,}860}=\frac{150{,}255}{50{,}063{,}860}.
\end{aligned}
$$

Since at most one bet gets five hits in each draw, the number of five-hits is 0 or 1, and its mean equals its chance: $$2268/50{,}063{,}860$$. The same holds for four-hits.

| R\\$ 42.00 spent on… | 7 single bets with no numbers in common | 1 bet of 7 numbers |
|---|---|---|
| Jackpot chance | 1 in 7,151,980 | 1 in 7,151,980 |
| Chance of at least one five-hit | 2,268 in 50,063,860 (1 in 22,074) | 1,120 in 50,063,860 (1 in 44,700) |
| Mean five-hits per draw | 2,268/50,063,860 | 2,268/50,063,860 |
| Chance of at least one four-hit | 150,255 in 50,063,860 (1 in 333) | 49,343 in 50,063,860 (1 in 1,015) |
| Mean four-hits per draw | 150,255/50,063,860 | 150,255/50,063,860 |

The means agree by linearity of expectation: each of the 7 combinations paid for is a five-hit with chance $$324/50{,}063{,}860$$, whether they are spread out or packed into one bet, and $$7\times 324=2268$$. What changes is how the prizes arrive. The 7-number bet only gets five-hits when it hits 5 or 6 numbers, and then it takes 2 or 6 of them at once. The spread-out bets get a five-hit about twice as often ($$2268/1120\approx 2.03$$) and a four-hit about three times as often ($$150{,}255/49{,}343\approx 3.05$$), but one prize at a time. It is the same effect as in the lottery pool of section 7: clustering the numbers does not change the average number of prizes; it only bunches them into fewer draws. For five-hits, the single bets do not even need to be disjoint: if each pair shares at most 3 numbers, two of them still cannot get five hits together, because the 5 drawn numbers of one and the 5 of the other would have to overlap in at least $$5+5-6=4$$. The $$n$$-number bet sits at the opposite extreme: its combinations overlap as much as possible.

That is why neither way changes the expected value of the bet. The average prize per real wagered is the same for both, and it stays below the amount wagered, because only 43.79% of ticket sales go to prizes (section 4). The choice only changes the shape of the risk: smaller prizes more often, or rarer ones that come in groups.

### Do the chances of several single bets add up?

They do, and the overall chance goes up. But the sum is exact in only one of the two possible cases.

**In the same draw**, the sum is exact, as long as the bets are different. As in the previous subsection, the draw produces a single combination, and two different bets never hit the jackpot together. So

$$
P(\text{jackpot with } x \text{ different single bets})=\frac{x}{50{,}063{,}860}.
$$

The chance grows in the same proportion as the spending. Each row of the table divides 50,063,860 by the number of bets: $$50{,}063{,}860/10=5{,}006{,}386$$, $$50{,}063{,}860/100=500{,}638.6$$, $$50{,}063{,}860/1000=50{,}063.86$$ and $$50{,}063{,}860/10{,}000=5006.386$$.

| Different single bets | Cost | Jackpot chance | As a percentage (approx.) |
|---|---|---|---|
| 1 | R\\$ 6.00 | 1 in 50,063,860 | 0.000002% |
| 10 | R\\$ 60.00 | 1 in 5,006,386 | 0.00002% |
| 100 | R\\$ 600.00 | 1 in 500,639 | 0.0002% |
| 1,000 | R\\$ 6,000.00 | 1 in 50,064 | 0.002% |
| 10,000 | R\\$ 60,000.00 | 1 in 5,006 | 0.02% |

An even chance would take $$50{,}063{,}860/2=25{,}031{,}930$$ different bets, at a cost of $$25{,}031{,}930\times 6=$$ R\\$ 150,191,580.00. Certainty would take all 50,063,860 combinations, at a cost of $$50{,}063{,}860\times 6=$$ R\\$ 300,383,160.00. The 20-number bet is a case of this same calculation: it is worth 38,760 single bets, and $$50{,}063{,}860/38{,}760\approx 1292$$.

**In different draws**, the sum is not exact. Two bets in different draws can both win, and the sum counts that case twice. The right way is the complement rule, as in section 6. With $$p=1/50{,}063{,}860$$ and one single bet in each of $$x$$ draws,

$$
P(\text{at least one jackpot})=1-(1-p)^{x}.
$$

For $$x=1000$$ draws, the calculation goes through the natural logarithm:

$$
\begin{aligned}
p&=\frac{1}{50{,}063{,}860}=0.00000001997449,\\
\ln(1-p)&=\ln(0.99999998002551)=-0.00000001997449,\\
1000\times(-0.00000001997449)&=-0.00001997449,\\
(1-p)^{1000}=e^{-0.00001997449}&=0.99998002571,\\
1-0.99998002571&=0.00001997429.
\end{aligned}
$$

The sum would give $$1000\times p=0.00001997449$$. The difference, about 0.0000000002, is practically the chance of hitting the jackpot twice, a case the sum counted double. Both ways give 1 in about 50,064. When $$p$$ is this small, the sum is an excellent approximation, but it is still an approximation.

**The chance goes up, the edge does not.** Each new bet adds the same chance and the same cost, so the average prize per real wagered is the same with 1 bet or with 1,000. Since only 43.79% of ticket sales go to prizes (section 4), that average prize is below one real: betting more raises the chance and the average loss in the same proportion. A thousand single bets in the same draw cost R\\$ 6,000.00 and hit the jackpot once every 50,064 draws, on average.

### "1 in 1,292" is not a guarantee

"1 in 1,292" means that, on average, such a bet hits the jackpot once every 1,292 draws. It does not mean that 1,292 tries guarantee the prize. With one 20-number bet in each of $$x$$ different draws, the chance of winning at least once is

$$
1-(1-p_{20})^{x}.
$$

Take $$x=1292$$ draws: that is $$1/p_{20}=131{,}747/102\approx 1291.6$$ (section 5), rounded. A power with a large exponent is computed through the natural logarithm, because $$a^{x}=e^{x\ln a}$$:

$$
(1-p_{20})^{1292}=e^{1292\,\ln(1-p_{20})}.
$$

The calculation has three steps.

**Step 1: the logarithm.** For $$0\le p<1$$, the natural logarithm of $$1-p$$ is the sum of the series

$$
\ln(1-p)=-p-\frac{p^{2}}{2}-\frac{p^{3}}{3}-\cdots
$$

With $$p_{20}=102/131{,}747\approx 0.000774211$$ (section 5), each term is thousands of times smaller than the one before, and two are enough:

$$
\begin{aligned}
p_{20}^{2}&=0.000774211^{2}=0.0000005994\\
\frac{p_{20}^{2}}{2}&=\frac{0.0000005994}{2}=0.0000002997\\
\ln(1-p_{20})&=-(0.000774211+0.0000002997)\\
&=-0.0007745107\approx -0.000774511.
\end{aligned}
$$

The next term, $$p_{20}^{3}/3\approx 0.00000000015$$, does not change the 9th decimal place.

**Step 2: multiply by 1292.** Splitting $$1292=1000+292$$:

$$
\begin{aligned}
1000\times 0.000774511&=0.774511\\
292\times 0.000774511&=0.226157212\\
1292\times 0.000774511&=0.774511+0.226157212=1.000668212\\
1292\times\ln(1-p_{20})&\approx -1.000668.
\end{aligned}
$$

**Step 3: the exponential.** Since $$e^{a+b}=e^{a}\cdot e^{b}$$, the exponent splits into $$-1$$ and $$-0.000668$$:

$$
(1-p_{20})^{1292}=e^{-1.000668}=e^{-1}\cdot e^{-0.000668}.
$$

Both factors come from the exponential series, which holds for every $$y$$:

$$
e^{y}=1+y+\frac{y^{2}}{2!}+\frac{y^{3}}{3!}+\frac{y^{4}}{4!}+\cdots
$$

With $$y=-1$$, the terms alternate in sign; the first two cancel ($$1-1=0$$), and adding up to $$1/11!$$, with 8 decimal places:

$$
\begin{aligned}
e^{-1}&=\frac{1}{2!}-\frac{1}{3!}+\frac{1}{4!}-\frac{1}{5!}+\frac{1}{6!}-\frac{1}{7!}+\frac{1}{8!}-\frac{1}{9!}+\frac{1}{10!}-\frac{1}{11!}+\cdots\\
&=\frac{1}{2}-\frac{1}{6}+\frac{1}{24}-\frac{1}{120}+\frac{1}{720}\\
&\quad-\frac{1}{5040}+\frac{1}{40{,}320}-\frac{1}{362{,}880}+\frac{1}{3{,}628{,}800}-\frac{1}{39{,}916{,}800}+\cdots\\
&=0.5-0.16666667+0.04166667-0.00833333+0.00138889\\
&\quad-0.00019841+0.00002480-0.00000276+0.00000028-0.00000003\\
&=0.36787944\approx 0.3678794.
\end{aligned}
$$

With $$y=-0.000668$$, the term $$y^{2}/2$$ is already tiny, and the next one, $$y^{3}/6$$, does not even reach the 9th decimal place:

$$
\begin{aligned}
0.000668^{2}&=0.000000446\\
\frac{0.000000446}{2}&=0.000000223\\
e^{-0.000668}&=1-0.000668+0.000000223=0.999332223.
\end{aligned}
$$

Multiplying by $$0.999332223=1-0.000667777$$ is the same as subtracting $$0.000667777$$ times the number:

$$
\begin{aligned}
(1-p_{20})^{1292}&=0.3678794\times 0.999332223\\
&=0.3678794-0.3678794\times 0.000667777\\
&=0.3678794-0.0002457\\
&=0.3676337\\
1-(1-p_{20})^{1292}&=1-0.3676337=0.6323663\approx 0.6324.
\end{aligned}
$$

About **63%**, not 100%. The result lands close to $$1-e^{-1}\approx 0.632$$ for a general reason: for small $$p$$, $$\ln(1-p)\approx -p$$, so $$(1-p)^{1/p}=e^{\ln(1-p)/p}\approx e^{-1}\approx 0.368$$.

### An example: do 10,003 draws with 15 numbers guarantee the jackpot?

The table says a 15-number bet hits the jackpot with a chance of 1 in 10,003. If I place that bet in 10,003 draws, does the chance reach 100%? And how long would it take me to win?

**The data.** A 15-number bet contains

$$
\binom{15}{6}=\frac{15\cdot 14\cdot 13\cdot 12\cdot 11\cdot 10}{6\cdot 5\cdot 4\cdot 3\cdot 2\cdot 1}=\frac{3{,}603{,}600}{720}=5005
$$

combinations of 6 numbers and costs $$5005\times 6=$$ R\\$ 30,030.00. The chance of hitting the jackpot in one draw is

$$
p=\frac{5005}{50{,}063{,}860}=\frac{13}{130{,}036}\approx 0.00009997232,
$$

after dividing top and bottom by 385. That is 1 in $$130{,}036/13\approx 10{,}002.8$$, which the table rounds to 10,003.

**10,003 draws do not give 100%.** The draws are independent, and the chance of missing in one of them is $$1-p$$. By the multiplication rule, the chance of missing in all 10,003 draws is $$(1-p)^{10{,}003}$$. By the complement rule, the chance of winning at least once is $$1-(1-p)^{10{,}003}$$:

$$
1-(1-p)^{10{,}003}=1-e^{10{,}003\,\ln(1-p)}.
$$

The calculation follows the same three steps as the 20-number example. Since $$p$$ is very small, the values carry 13 decimal places.

**Step 1: the logarithm**, from the series $$\ln(1-p)=-p-p^{2}/2-p^{3}/3-\cdots$$, with $$p\approx 0.0000999723154$$:

$$
\begin{aligned}
p^{2}&=0.0000999723154^{2}=0.0000000099945\\
\frac{p^{2}}{2}&=\frac{0.0000000099945}{2}=0.0000000049972\\
\frac{p^{3}}{3}&=0.0000000000003\\
\ln(1-p)=\ln(0.99990002768)&=-(0.0000999723154+0.0000000049972+0.0000000000003)\\
&=-0.0000999773129\approx -0.00009997731.
\end{aligned}
$$

**Step 2: multiply by 10,003**, splitting $$10{,}003=10{,}000+3$$:

$$
\begin{aligned}
10{,}000\times 0.0000999773129&=0.999773129\\
3\times 0.0000999773129&=0.0002999319387\\
10{,}003\times 0.0000999773129&=0.999773129+0.0002999319387=1.0000730609387\\
10{,}003\times\ln(1-p)&\approx -1.000073061.
\end{aligned}
$$

**Step 3: the exponential.** The exponent splits into $$-1$$ and $$-0.000073061$$. The factor $$e^{-1}=0.3678794$$ is the one from the previous example, and the other comes from the series $$e^{y}=1+y+y^{2}/2!+\cdots$$:

$$
\begin{aligned}
0.000073061^{2}&=0.0000000053379\\
\frac{0.0000000053379}{2}&=0.0000000026690\\
e^{-0.000073061}&=1-0.000073061+0.0000000027=0.9999269417\\
(1-p)^{10{,}003}=e^{-1}\cdot e^{-0.000073061}&=0.3678794\times 0.9999269417\\
&=0.3678794-0.3678794\times 0.0000730583\\
&=0.3678794-0.0000268766\\
&=0.3678525\approx 0.36785\\
1-(1-p)^{10{,}003}&=1-0.36785=0.63215.
\end{aligned}
$$

That is about **63%**, not 100%. In about 37% of cases, someone who played 10,003 draws in a row would still not have hit the jackpot. Adding up $$10{,}003\times p\approx 1$$ does not work, because the sum counts more than once the cases in which the jackpot comes up two or more times (section 6). "1 in 10,003" is a long-run average, not a countdown: the draw does not know how many times you have already played (the gambler's fallacy, section 3).

Placing all 10,003 bets in the same draw does not work either. They would cost R\\$ 300 million and, since $$10{,}003\times 5005=50{,}065{,}015$$ is more than the 50,063,860 combinations, they would have to repeat combinations among themselves.

**How long?** Let $$T$$ be the number of draws until the first jackpot, counting the draw in which it comes up ($$T=1, 2, 3, \dots$$). $$T$$ follows a geometric distribution, and the chance of having already won after $$x$$ draws is the same calculation as above:

$$
P(T\le x)=1-(1-p)^{x},\qquad \mathbb{E}[T]=\frac{1}{p}=\frac{130{,}036}{13}\approx 10{,}002.8\ \text{draws}.
$$

To find how many draws give a chance $$q$$, solve $$1-(1-p)^x\ge q$$, that is, $$(1-p)^x\le 1-q$$. Taking logarithms of both sides, $$x\cdot\ln(1-p)\le\ln(1-q)$$. Since $$\ln(1-p)$$ is negative, dividing by it flips the inequality:

$$
x\ \ge\ \frac{\ln(1-q)}{\ln(1-p)}.
$$

With $$\ln(1-p)=-0.00009997731$$:

$$
\begin{aligned}
q=50\%:&\quad \frac{\ln 0.5}{\ln(1-p)}=\frac{-0.693147}{-0.00009997731}=6{,}933.04\ \Rightarrow\ 6{,}934\ \text{draws},\\
q=90\%:&\quad \frac{\ln 0.1}{\ln(1-p)}=\frac{-2.302585}{-0.00009997731}=23{,}031.08\ \Rightarrow\ 23{,}032\ \text{draws},\\
q=99\%:&\quad \frac{\ln 0.01}{\ln(1-p)}=\frac{-4.605170}{-0.00009997731}=46{,}062.15\ \Rightarrow\ 46{,}063\ \text{draws}.
\end{aligned}
$$

To turn draws into years, you need the number of draws per year. In 2026, the Mega-Sena held draws on Tuesdays, Thursdays and Saturdays, and there were 145 draws from January 1 (draw 2955) to December 15 (draw 3099), according to the API of CAIXA's lottery portal (accessed on December 18, 2026). With 145 draws a year and one 15-number bet, at R\\$ 30,030.00, in each draw:

| Chance of having hit the jackpot | Draws | Years (145 a year) | Total spent |
|---|---|---|---|
| 50% | 6,934 | 47.8 | R\\$ 208,228,020.00 |
| 63% | 10,003 | 69.0 | R\\$ 300,390,090.00 |
| 90% | 23,032 | 158.8 | R\\$ 691,650,960.00 |
| 99% | 46,063 | 317.7 | R\\$ 1,383,271,890.00 |

The years come from dividing the draws by 145 ($$6{,}934/145=47.82$$; $$10{,}003/145=68.99$$; $$23{,}032/145=158.84$$; $$46{,}063/145=317.68$$), and the spending from multiplying them by 30,030 ($$6{,}934\times 30{,}030=208{,}228{,}020$$, and so on). The mean wait, $$\mathbb{E}[T]\approx 10{,}002.8$$ draws, also comes to about 69 years.

So the answer is: with one 15-number bet per draw, half the people would still be waiting for the jackpot after almost 48 years, and one in ten would still be waiting after more than a century and a half. The 10,003 draws would cost R\\$ 300,390,090.00, practically the price of buying all 50,063,860 combinations in a single draw (R\\$ 300,383,160.00). Playing longer raises the chance, but more slowly than the spending. Going from 10,003 to 20,006 draws doubles the spending, to R\\$ 600,780,180.00, and takes the chance only from 63% to $$1-e^{-2.00015}=1-0.13532\approx 86\%$$, because each extra draw only matters when none of the earlier ones paid off. Nor does it change the average prize per real wagered, which stays below one real (section 4).

### Where counting alone is not enough

Counting solves one draw at a time, when all outcomes have the same chance. The rest of this post needs other probability tools:

- **Several draws.** The binomial in sections 1 to 3 assumes the draws are independent of each other. That is a separate assumption, which does not follow from counting the outcomes of one draw.
- **Two bets in the same draw** (section 6). The chance that either wins comes from the inclusion–exclusion principle: the chance of one, plus that of the other, minus that of both together. Counting enters only in that last term.
- **Expected five-hit prizes in the lottery pool** (section 7). The mean of 14.3 five-hit prizes comes from linearity of expectation, which adds the bets' means without needing to know how they overlap.
- **At least one five-hit prize among 57 overlapping bets** (section 7). Inclusion–exclusion would need one term for each group of bets, $$2^{57}-1\approx 1.4\times 10^{17}$$ terms. That is why the post uses a Monte Carlo simulation.

---

## 6. Two 20-number bets: do you just add?

It depends on whether the bets are in the **same draw** or in **different draws**.

**In the same draw**, there is a single drawing, and the two bets $$A$$ and $$B$$ both win only if the 6 numbers drawn are in the intersection $$A\cap B$$. So, by the inclusion–exclusion principle,

$$
P(\text{either wins})=2p_{20}-P(\text{both win})=2p_{20}-\frac{\binom{\lvert A\cap B\rvert }{6}}{\binom{60}{6}}.
$$

If the two bets share at most 5 numbers, $$\binom{\lvert A\cap B\rvert }{6}=0$$ and the sum is **exact**:

$$
2p_{20}=2\cdot\frac{102}{131{,}747}=\frac{204}{131{,}747}\approx 0.0015484,\qquad \frac{131{,}747}{204}\approx 645.8,
$$

or 1 in 645.8. If the two bets are identical, the chance is that of a single bet, $$p_{20}$$. Repeating a bet does not raise the chance of winning. If it comes up, you get two shares of the prize, like anyone who placed two identical bets: you take more when there are other winners, and the five- and four-hit prizes come in double. But all of that happens on the same outcome, whose chance is still $$p_{20}$$.

**In different draws**, the draws are independent, and the right tool is the complement:

$$
\begin{aligned}
1-(1-p_{20})^2&=1-(1-2p_{20}+p_{20}^2)=2p_{20}-p_{20}^2,\\
p_{20}^2&=0.00077421^2\approx 0.0000005994,\\
2p_{20}-p_{20}^2&=0.0015484-0.0000006=0.0015478,
\end{aligned}
$$

or 1 in $$1/0.0015478\approx 646.1$$. Since $$p_{20}^2$$ is tiny, adding gives almost the same result, but here the sum is only an approximation.

---

## 7. The pool of 57 bets of 20 numbers

On December 29, 2025, the Brazilian newspaper Correio reported that a group from Cachoeira Dourada, in the state of Goiás, had registered 57 bets of 20 numbers for the New Year's Eve draw, for a total of about R\\$ 13 million. By CAIXA's price table, 57 bets of 20 numbers cost $$57\times 232{,}560=$$ R\\$ 13,255,920.00, which matches the amount reported.

The 57 bets were in the **same** draw. So the reasoning of the previous section applies: they are not 57 independent tries.

**The jackpot.** By the same reasoning as in section 6, the chance that some bet hits the jackpot is at most the sum of the 57 chances:

$$
P(\text{jackpot})\le 57\,p_{20}=57\cdot\frac{102}{131{,}747}=\frac{5814}{131{,}747}\approx 0.0441\ (4.41\%).
$$

Equality would hold only if no pair of bets shared 6 numbers, and that is impossible with 57 bets of 20 numbers. To see why, count the numbers in common over all pairs of bets. If each pair shared at most 5, the total would be at most $$5\binom{57}{2}=5\cdot\frac{57\cdot 56}{2}=5\cdot 1596=7980$$. But the same total can be counted number by number: a number marked in $$r$$ bets appears in $$\binom{r}{2}$$ pairs. The 57 bets add up to $$57\cdot 20=1140$$ marks, an average of 19 per number, and the total is smallest when every number is in 19 bets: $$60\binom{19}{2}=60\cdot\frac{19\cdot 18}{2}=60\cdot 171=10{,}260$$, more than 7980.

Why is that the minimum? If one number is in $$r$$ bets and another in $$s$$, with $$s\le r-2$$, moving one mark from the first to the second changes the total by

$$
\binom{r-1}{2}+\binom{s+1}{2}-\binom{r}{2}-\binom{s}{2}=-(r-1)+s<0,
$$

because $$\binom{r}{2}-\binom{r-1}{2}=r-1$$ and $$\binom{s+1}{2}-\binom{s}{2}=s$$. As long as two numbers differ by 2 bets or more, the total can be lowered. It stops falling only when all differ by at most 1, and since the average is exactly 19, that means all in 19.

The calculation $$1-(1-p_{20})^{57}\approx 4.32\%$$ is something else: the chance for someone who plays one 20-number bet in each of 57 **different** draws. It comes out as in section 5, with $$(1-p_{20})^{57}=e^{57\,\ln(1-p_{20})}$$ and $$\ln(1-p_{20})\approx -0.000774511$$ (step 1 there). First the exponent, splitting $$57=50+7$$:

$$
\begin{aligned}
50\times 0.000774511&=0.03872555\\
7\times 0.000774511&=0.005421577\\
57\times 0.000774511&=0.03872555+0.005421577=0.044147127\\
57\times\ln(1-p_{20})&\approx -0.044147127.
\end{aligned}
$$

Now the exponential. With $$y=-0.044147127$$, I add four terms of the series $$e^{y}=1+y+y^{2}/2!+y^{3}/3!+y^{4}/4!+\cdots$$ after the 1, with 10 decimal places:

$$
\begin{aligned}
0.044147127^{2}&=0.0019489688\\
\frac{0.0019489688}{2}&=0.0009744844\\
0.044147127^{3}&=0.0000860414\\
\frac{0.0000860414}{6}&=0.0000143402\\
0.044147127^{4}&=0.0000037985\\
\frac{0.0000037985}{24}&=0.0000001583\\
(1-p_{20})^{57}=e^{-0.044147127}&=1-0.044147127+0.0009744844-0.0000143402+0.0000001583\\
&=0.9568131755\approx 0.9568\\
1-(1-p_{20})^{57}&=1-0.9568=0.0432\ (4.32\%).
\end{aligned}
$$

The signs alternate because $$y$$ is negative: odd powers of $$y$$ are negative and even powers are positive. The next term, $$y^{5}/5!\approx 0.0000000014$$, only touches the 9th decimal place.

**Five hits.** The expected number of five-hit prizes does not depend on how the bets were chosen. The 57 bets cover $$57\times 38{,}760$$ combinations of 6 numbers, and each combination hits exactly 5 with chance $$6\cdot 54/\binom{60}{6}$$, because there are 6 ways to choose the 5 drawn numbers and 54 for the sixth, undrawn number. So

$$
\begin{aligned}
\mathbb{E}[\text{five-hit prizes}]&=57\cdot 38{,}760\cdot\frac{6\cdot 54}{50{,}063{,}860}\\
&=2{,}209{,}320\cdot\frac{324}{50{,}063{,}860}\\
&=\frac{715{,}819{,}680}{50{,}063{,}860}\approx 14.30.
\end{aligned}
$$

Another way, bet by bet: a 20-number bet contains 15 five-hit combinations when it hits 5 and 84 when it hits 6. With the probabilities from section 5,

$$
\begin{aligned}
\mathbb{E}[\text{five-hit prizes of one bet}]&=15\cdot\frac{1632}{131{,}747}+84\cdot\frac{102}{131{,}747}\\
&=\frac{24{,}480+8568}{131{,}747}=\frac{33{,}048}{131{,}747}\approx 0.2508,
\end{aligned}
$$

and, by linearity of expectation, the 57 bets add up to $$57\times 33{,}048/131{,}747\approx 14.30$$ five-hit prizes, however they overlap.

The chance of getting **at least one**, though, depends a lot on the choice. Bets that share many numbers win together or lose together. The block below runs a Monte Carlo simulation of 200,000 draws against two sets of 57 bets: one chosen at random and one with 14 numbers shared by every bet:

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
    <pre><code>p20 = binomial(20, 6) / binomial(60, 6)
@printf("One 20-number bet: p = %.6f (1 in %.0f)\n\n", p20, 1 / p20)
println("Jackpot with 57 bets of 20 numbers")
@printf("  in the same draw, ceiling given by the sum of the 57 chances: %.5f\n", 57 * p20)
@printf("  in 57 different draws, one bet in each:                       %.5f\n", 1 - (1 - p20)^57)

# Expected five-hit prizes: 57 × 38,760 combinations, each with chance 6 × 54 / C(60, 6) of hitting 5
@printf("\nExpected five-hit prizes in the 57 bets, however they are chosen: %.2f\n",
        57 * binomial(20, 6) * 6 * 54 / binomial(60, 6))

# Monte Carlo: two ways of choosing the 57 bets, against the same 200,000 draws
rng = Xoshiro(57)
draws = [randperm(rng, 60)[1:6] for _ in 1:200_000]
random_bets = [randperm(rng, 60)[1:20] for _ in 1:57]
core = randperm(rng, 60)[1:14]                       # 14 numbers shared by every bet
others = setdiff(1:60, core)
clustered = [vcat(core, shuffle(rng, others)[1:6]) for _ in 1:57]
println("\nHow the bets are chosen   P(jackpot)   P(at least one 5-hit)   5-hit prizes per draw")
for (name, bets) in [("at random", random_bets), ("14 numbers in common", clustered)]
    marks = [falses(60) for _ in bets]
    for (m, b) in zip(marks, bets); m[b] .= true; end
    six = five = 0; prizes = 0
    for s in draws
        hits = [count(m[s]) for m in marks]
        six += any(==(6), hits)
        five += any(&gt;=(5), hits)
        prizes += sum(binomial(h, 5) * (20 - h) for h in hits if h &gt;= 5; init = 0)
    end
    S = length(draws)
    @printf("%-24s %11.4f %23.4f %23.2f\n", name, six / S, five / S, prizes / S)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">One 20-number bet: p = 0.000774 (1 in 1292)
Jackpot with 57 bets of 20 numbers
  in the same draw, ceiling given by the sum of the 57 chances: 0.04413
  in 57 different draws, one bet in each:                       0.04319
Expected five-hit prizes in the 57 bets, however they are chosen: 14.30
How the bets are chosen   P(jackpot)   P(at least one 5-hit)   5-hit prizes per draw
at random                     0.0433                  0.5341                   14.29
14 numbers in common          0.0239                  0.2078                   14.57</pre>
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
    <pre><code>p20 = comb(20, 6) / comb(60, 6)
print(f"One 20-number bet: p = {p20:.6f} (1 in {1 / p20:.0f})\n")
print("Jackpot with 57 bets of 20 numbers")
print(f"  in the same draw, ceiling given by the sum of the 57 chances: {57 * p20:.5f}")
print(f"  in 57 different draws, one bet in each:                       {1 - (1 - p20)**57:.5f}")

# Expected five-hit prizes: 57 × 38,760 combinations, each with chance 6 × 54 / C(60, 6) of hitting 5
print(f"\nExpected five-hit prizes in the 57 bets, however they are chosen: "
      f"{57 * comb(20, 6) * 6 * 54 / comb(60, 6):.2f}")

# Monte Carlo: two ways of choosing the 57 bets, against the same 200,000 draws
rng = np.random.default_rng(57)
S = 200_000
draws = rng.random((S, 60)).argpartition(6, axis=1)[:, :6]
random_bets = [rng.permutation(60)[:20] for _ in range(57)]
core = rng.permutation(60)[:14]                      # 14 numbers shared by every bet
others = np.setdiff1d(np.arange(60), core)
clustered = [np.concatenate([core, rng.permutation(others)[:6]]) for _ in range(57)]
print("\nHow the bets are chosen   P(jackpot)   P(at least one 5-hit)   5-hit prizes per draw")
for name, bets in [("at random", random_bets), ("14 numbers in common", clustered)]:
    marks = np.zeros((57, 60), dtype=np.int8)
    for m, b in zip(marks, bets):
        m[b] = 1
    hits = marks[:, draws].sum(axis=2)               # hits of each bet in each draw
    prizes = np.array([comb(h, 5) * (20 - h) for h in range(7)])[hits].sum(axis=0)
    print(f"{name:&lt;24s} {np.mean((hits == 6).any(axis=0)):11.4f} {np.mean((hits &gt;= 5).any(axis=0)):23.4f} "
          f"{prizes.mean():23.2f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">One 20-number bet: p = 0.000774 (1 in 1292)
Jackpot with 57 bets of 20 numbers
  in the same draw, ceiling given by the sum of the 57 chances: 0.04413
  in 57 different draws, one bet in each:                       0.04319
Expected five-hit prizes in the 57 bets, however they are chosen: 14.30
How the bets are chosen   P(jackpot)   P(at least one 5-hit)   5-hit prizes per draw
at random                     0.0434                  0.5314                   14.30
14 numbers in common          0.0229                  0.2059                   14.22</pre>
</div>
  </div>
</div>

With bets chosen at random, the jackpot chance is about 4.3%, a little below the ceiling, and the chance of at least one five-hit prize is about 53%, close to what the calculation with 57 independent tries would give, 53.0%. In that calculation, the chance that one bet hits 5 or 6 numbers is $$(1632+102)/131{,}747=1734/131{,}747\approx 0.013162$$, and

$$
\begin{aligned}
57\times\ln(1-0.013162)&=57\times(-0.013249)=-0.7552\\
e^{-0.7552}&=0.4699\\
1-0.4699&=0.5301\approx 53.0\%.
\end{aligned}
$$

With 14 numbers in common, the chance of at least one five-hit prize drops to about 21%, and the jackpot chance to just over 2%. In both cases the mean stays at about 14.3 five-hit prizes per draw. Clustering the numbers does not change the average number of prizes; it only bunches them into fewer draws.

### What happened

The draw took place on the morning of January 1, 2026, with the numbers 09, 13, 21, 32, 33 and 59. According to Correio, in a report of January 2, 2026, the group did not hit the jackpot, "counted 45 quinas" and should receive "about R\\$ 433 thousand for the quadras and a little over R\\$ 536 thousand for the quinas" (our translation). In draw 2955, each five-hit prize paid R\\$ 11,931.42, and $$45\times 11{,}931.42=536{,}913.90$$: the amounts add up with 45 five-hit prizes.

The same report says that, of the 57 bets of 20 numbers, "45 matched five of the six numbers" (our translation). That does not add up with the calculations in section 5: a 20-number bet with 5 hits contains 15 five-hit combinations, and 45 such bets would give $$45\times 15=675$$ five-hit prizes, more than R\\$ 8 million in that tier alone. The "45 games" in the headline are 6-number combinations, not bets. If every bet had 20 numbers, 45 five-hit prizes correspond to 3 bets with 5 hits each.

The four-hit amount does not add up as exactly. The 3 bets with 5 hits contain $$3\times 525=1575$$ four-hit combinations, and each bet with 4 hits adds 120 more. The total must be 1,575 plus a multiple of 120: 1,935 four-hit prizes would give R\\$ 419,430.60, and 2,055 would give R\\$ 445,441.80. The report's R\\$ 433 thousand corresponds to about 2,000 four-hit prizes of R\\$ 216.76 ($$2000\times 216.76=433{,}520$$), which suggests a figure rounded by the newspaper.

That is 45 five-hit prizes against 14.3 expected, above the average. But since each bet that hits 5 numbers brings 15 five-hit prizes at once, the number of prizes varies a lot from one draw to another. Even with this above-average result, the group received about R\\$ 970 thousand in prizes (using the newspaper's four-hit figure), against about R\\$ 13.26 million bet.

---

## Summary

- Counting combinations gives the probability only because all outcomes of a draw are equally likely; that is the assumption the chi-square test puts to the test.
- Chance that a specific number comes up in a draw: $$6/60=1/10$$.
- Appearances of a number in $$N$$ draws: $$X_k\sim\text{Binomial}(N,\ 0.1)$$, with mean $$N/10$$ and standard deviation $$\sqrt{0.09N}$$.
- Among 60 numbers, extremes of 2 to 3 standard deviations are expected; the right question is the chance of **some** case that extreme.
- Chance of at least one repeated number between two consecutive draws: $$1-\binom{54}{6}/\binom{60}{6}\approx 0.484$$. In the record, there were 1,414 pairs with a repeat, against 1,430 expected.
- In the chi-square test with the numbers of a draw, divide $$X^2$$ by $$54/59$$. With draws 1 to 2955, the result is p ≈ 0.012, with the deviation concentrated in the most recent draws; frequencies cannot tell the cause.
- "Hot" numbers in one half of the record were not more frequent in the other (correlation of 0.07).
- Jackpot with a 20-number bet: $$\binom{20}{6}/\binom{60}{6}=102/131{,}747$$, 1 in about 1,292, for R\\$ 232,560.00.
- With the same money, several different single bets and one bet with more numbers give the same jackpot chance and the same mean number of prizes. Single bets with no numbers in common win five-hit and four-hit prizes more often; the bet with more numbers wins less often, but several prizes at once.
- The chances of $$x$$ different single bets in the same draw add up exactly ($$x/50{,}063{,}860$$); in different draws, the right formula is $$1-(1-p)^x$$, almost equal to the sum. The chance rises with the spending, and the average prize per real wagered does not change.
- "1 in N" is an average, not a guarantee: a 15-number bet (1 in 10,003) played in 10,003 draws hits the jackpot with a 63% chance. With 145 draws a year (2026), half the people would still be waiting after 6,934 draws, almost 48 years.
- Bets in the same draw are not independent tries: the sum of the chances is a ceiling for the jackpot, and the chance of at least one five-hit prize depends on how many numbers the bets share.

## References

1. CAIXA. **Mega-Sena** (rules, prices and probabilities, in Portuguese). Available at: <https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx>. Accessed on: Nov. 25, 2026.
2. CAIXA. **Lottery portal API**, results of Mega-Sena draws 1 to 2955. Example address: <https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/2955>. Accessed on: Nov. 25, 2026.
3. LOBO, Monique. Bolão milionário: grupo aposta R\\$ 13 milhões para tentar levar a Mega da Virada. **Correio**, Dec. 29, 2025 (in Portuguese). Available at: <https://www.correio24horas.com.br/brasil/bolao-milionario-grupo-aposta-r-13-milhoes-para-tentar-levar-a-mega-da-virada-1225>.
4. Grupo que apostou R\\$ 13 milhões na Mega da Virada ficou a uma dezena de levar o prêmio em 45 jogos. **Correio**, Jan. 2, 2026 (in Portuguese). Available at: <https://www.correio24horas.com.br/brasil/grupo-que-apostou-r-13-milhoes-na-mega-da-virada-ficou-a-uma-dezena-de-levar-o-premio-em-45-jogos-0126>.
