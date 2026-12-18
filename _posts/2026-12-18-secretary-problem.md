---
layout: post
image: /assets/images/capa-secretaria.avif
title: "The secretary problem: when to stop searching and the 37% rule"
categories: [PROBABILITY, JULIA]
tags: [Probability, Simulation, Julia, R, Python]
lang: en
ref: problema-da-secretaria
author: dante-bertuzzi
description: "Candidates arrive one at a time and every decision is on the spot: how many to watch before choosing? The exact calculation, a simulation and the 37% rule."
mathjax: true
slug: secretary-problem
---

Imagine you are hiring for one position and there are 10 candidates. They arrive one at a time, in random order. After each interview you must decide on the spot: hire and end the search, or turn the candidate away and call the next one. Whoever you turn away does not come back. You win only if you hire **the best of the 10**. What should you do?

If you hire the first one, your chance of success is 1 in 10. Waiting until the end does not help either: the last candidate is the best only 1 time in 10. There is a much better middle ground: **watch the first 3 without hiring anyone, then take the first one who is better than all of them**. This rule succeeds **39.87%** of the time, almost 4 times as often as picking at random.

This is the **secretary problem**, the best-known example of **optimal stopping** (deciding when to stop). In this post you will see the rules of the problem, the 3-candidate case counted by hand, the formula for the chance of success, the full calculation for 10 candidates, a simulation in three languages and where the famous **37% rule** comes from. At the end comes the most important part: why almost no real decision follows these rules.

---

## 1) The rules of the game

The classical problem, as described by Thomas Ferguson in his notes *Optimal Stopping and Applications* (ch. 2, §2.1), has these conditions:

1. There is **one** position.
2. The number of candidates, $n$, is **known** from the start.
3. The candidates can be ranked from best to worst, **with no ties**.
4. They arrive in **random order**: all $n!$ possible orders are equally likely.
5. After each interview you must **accept or reject on the spot**.
6. The decision can use only **relative rank**: whether the current candidate is better or worse than each earlier one. There is no absolute score.
7. A rejected candidate **cannot be called back**.
8. Only **the very best** counts: you win 1 if you pick them and 0 otherwise (the second best is worth as much as the worst).

Keep condition 6 in mind: you know whether the current candidate is the best **so far**, but not whether they are good in absolute terms. That is why you cannot set a standard such as "I will hire anyone who scores above 8".

## 2) Three candidates, counted by hand

With 3 candidates we can look at every order. Let us name the candidates by quality: **1** is the worst, **3** is the best. There are $3! = 3 \times 2 \times 1 = 6$ possible orders, all equally likely (condition 4).

Compare three strategies:

- **Watch 0**: hire the first to arrive.
- **Watch 1**: reject the first and hire the first one better than them.
- **Watch 2**: reject the first two and hire the third, if they beat both.

| Arrival order | Watch 0 | Watch 1 | Watch 2 |
|:---:|:---:|:---:|:---:|
| 1, 2, 3 | picks 1 ✗ | picks 2 ✗ | picks 3 ✓ |
| 1, 3, 2 | picks 1 ✗ | picks 3 ✓ | nobody ✗ |
| 2, 1, 3 | picks 2 ✗ | picks 3 ✓ | picks 3 ✓ |
| 2, 3, 1 | picks 2 ✗ | picks 3 ✓ | nobody ✗ |
| 3, 1, 2 | picks 3 ✓ | nobody ✗ | nobody ✗ |
| 3, 2, 1 | picks 3 ✓ | nobody ✗ | nobody ✗ |
| **Successes** | **2 of 6** | **3 of 6** | **2 of 6** |

Row by row, in the "watch 1" column: in the order 1, 2, 3, the first (1) is the benchmark; 2 beats 1, so 2 is hired, and 2 was not the best. In the order 3, 1, 2, the benchmark is already 3; nobody after that beats it, so nobody is hired.

**Result:** watching 1 succeeds in $\frac{3}{6} = \frac{1}{2}$ of the orders; the other two strategies succeed in $\frac{2}{6} = \frac{1}{3}$.

**Interpretation.** With 3 candidates, rejecting the first one just to "calibrate" raises the chance of success from 1 in 3 to 1 in 2. The cost shows in the last two rows: when the best arrives first, they are rejected and nobody is hired.

## 3) The rule: watch, then leap

The strategy from the 3-candidate case generalizes like this, with some number $r$ of candidates watched:

> **Rule with $r$ watched:** reject the first $r$, hiring none of them, then hire the first candidate who is better than **all** earlier ones. If none appears, nobody is hired.

Ferguson shows that, under the conditions of section 1, the best possible strategy is a rule of this kind, for some $r$ (notes cited, §2.1). The only question left is: **how many to watch?** Note a difference in notation: Ferguson numbers the rule by its **threshold** (the first candidate who may be hired), which is $r + 1$ in this post's notation.

## 4) The formula for the chance of success

**Conditions:** random order, with all $n!$ orders equally likely (condition 4), and $1 \le r \le n - 1$. (With $r = 0$, the rule hires the first candidate, and the chance is $\frac{1}{n}$.)

The argument splits the cases by the position $i$ where the overall best arrives.

1. **The best arrives at position $i$.** Since the order is random, every position is equally likely: $\frac{1}{n}$.
2. **If $i \le r$**, the best is among those watched and is rejected. Nobody after them is better, so nobody is hired. These cases do not count.
3. **If $i > r$**, the best is hired if and only if nobody in positions $r + 1$ to $i - 1$ is hired first. That happens exactly when **the best of the first $i - 1$ is among the $r$ watched**: then nobody before position $i$ beats the benchmark. Since the best of the first $i - 1$ is equally likely to be in any of those $i - 1$ positions, this probability is $\frac{r}{i-1}$.
4. **Adding up the cases** (they are mutually exclusive: the best is in only one position):

$$
\begin{aligned}
P(r) &= \sum_{i=r+1}^{n} \frac{1}{n} \cdot \frac{r}{i-1} \\
&= \frac{r}{n} \sum_{i=r+1}^{n} \frac{1}{i-1}
\end{aligned}
$$

where $P(r)$ is the chance of hiring the best when watching $r$ candidates, $n$ is the number of candidates and $i$ runs over the positions after those watched.

Step 2 also gives a bonus result: **nobody is hired** exactly when the best is among the first $r$, which happens with probability $\frac{r}{n}$.

**Checking against the case of 3.** With $n = 3$ and $r = 1$: $P(1) = \frac{1}{3} \left( \frac{1}{1} + \frac{1}{2} \right) = \frac{1}{3} \cdot \frac{3}{2} = \frac{1}{2}$, as in the table. The chance that nobody is hired is $\frac{1}{3}$: the last 2 rows of the 6.

## 5) With 10 candidates: the full calculation

**Data** (from the problem): $n = 10$ candidates; we will compute the chance for $r = 3$ watched.

**Formula:**

$$P(r) = \frac{r}{n} \sum_{i=r+1}^{n} \frac{1}{i-1}$$

**Substitution:** with $r = 3$ and $n = 10$, the index $i$ runs from 4 to 10, and $i - 1$ runs from 3 to 9:

$$
\begin{aligned}
P(3) = \frac{3}{10} \Big( &\frac{1}{3} + \frac{1}{4} + \frac{1}{5} + \frac{1}{6} \\
&+ \frac{1}{7} + \frac{1}{8} + \frac{1}{9} \Big)
\end{aligned}
$$

**Calculation.** Each term of the sum, over the same denominator 2,520 (the least common multiple of 3, 4, …, 9):

| Term | Fraction over 2,520 | Decimal |
|:---:|:---:|:---:|
| $\frac{1}{3}$ | $\frac{840}{2{,}520}$ | 0.333333 |
| $\frac{1}{4}$ | $\frac{630}{2{,}520}$ | 0.250000 |
| $\frac{1}{5}$ | $\frac{504}{2{,}520}$ | 0.200000 |
| $\frac{1}{6}$ | $\frac{420}{2{,}520}$ | 0.166667 |
| $\frac{1}{7}$ | $\frac{360}{2{,}520}$ | 0.142857 |
| $\frac{1}{8}$ | $\frac{315}{2{,}520}$ | 0.125000 |
| $\frac{1}{9}$ | $\frac{280}{2{,}520}$ | 0.111111 |
| **Sum** | $\frac{3{,}349}{2{,}520}$ | 1.328968 |

The numerators add up to: $840 + 630 + 504 + 420 + 360 + 315 + 280 = 3{,}349$.

Multiplying by the fraction in front:

$$
\begin{aligned}
P(3) &= \frac{3}{10} \cdot \frac{3{,}349}{2{,}520} \\
&= \frac{3 \cdot 3{,}349}{10 \cdot 2{,}520} \\
&= \frac{10{,}047}{25{,}200} \\
&= \frac{3{,}349}{8{,}400}
\end{aligned}
$$

(the last step divides numerator and denominator by 3).

$$P(3) = \frac{3{,}349}{8{,}400} = 0.398690\ldots$$

**Result:** rounded to two decimal places as a percentage, the chance of hiring the best is **39.87%**.

**The whole table.** The same calculation for each $r$ from 0 to 9 (values to 4 decimal places; the exact fractions are in the Lean proofs cited at the end):

| $r$ (watched) | 0 | 1 | 2 | **3** | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| $P(r)$ | 0.1000 | 0.2829 | 0.3658 | **0.3987** | 0.3983 | 0.3728 | 0.3274 | 0.2653 | 0.1889 | 0.1000 |

**Interpretation.** With 10 candidates, watching 3 and then hiring the first one who beats them all gives the best chance of ending up with the best: a little under 2 in every 5 hiring rounds. Watching 4 gives almost the same (39.83%). Watching too few is risky because the benchmark is weak and you hire too early; watching too many is risky because the best tends to be among those rejected.

The result does **not** say you will succeed: in 60% of hiring rounds the rule fails. And in **30%** of them ($\frac{r}{n} = \frac{3}{10}$) nobody is hired, because the best was among the first 3. If the position must be filled no matter what, the natural move is to take the last candidate in those cases; that does not change the chance of getting the best, because the best has already been turned away.

## 6) Checking by simulation

The code below computes the table from section 5 with the formula and then simulates 100,000 hiring rounds with 10 candidates and $r = 3$. In each round, the candidates get scores from 1 to 10 (10 is the best) in a random order.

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

# Exact chance of picking the best: watch the first r without choosing,
# then take the first one who beats everyone seen so far.
function exact_chance(n, r)
    r == 0 &amp;&amp; return 1 / n                     # no watching: take the 1st
    return r / n * sum(1 / (i - 1) for i in r+1:n)
end

# One round: candidates arrive in random order (n = the best).
function play_round(n, r, rng)
    order = randperm(rng, n)
    benchmark = r == 0 ? 0 : maximum(order[1:r])   # best of those watched
    for i in r+1:n
        order[i] &gt; benchmark &amp;&amp; return order[i] == n ? :best : :other
    end
    return :nobody                               # the best was among the r
end

n = 10
println(" r   exact")
for r in 0:n-1
    @printf("%2d   %.4f\n", r, exact_chance(n, r))
end

Random.seed!(123)
rng = Random.default_rng()
repetitions = 100_000
results = [play_round(n, 3, rng) for _ in 1:repetitions]
@printf("\nSimulation with n = %d, r = 3, %d rounds:\n", n, repetitions)
@printf("picked the best: %.4f\n", count(==(:best), results) / repetitions)
@printf("nobody picked:   %.4f\n", count(==(:nobody), results) / repetitions)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> r   exact
 0   0.1000
 1   0.2829
 2   0.3658
 3   0.3987
 4   0.3983
 5   0.3728
 6   0.3274
 7   0.2653
 8   0.1889
 9   0.1000

Simulation with n = 10, r = 3, 100000 rounds:
picked the best: 0.3994
nobody picked:   0.3015</pre>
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
    <pre><code># Exact chance of picking the best: watch the first r without choosing,
# then take the first one who beats everyone seen so far.
exact_chance &lt;- function(n, r) {
  if (r == 0) return(1 / n)                  # no watching: take the 1st
  r / n * sum(1 / ((r + 1):n - 1))
}

# One round: candidates arrive in random order (n = the best).
play_round &lt;- function(n, r) {
  order &lt;- sample(n)
  benchmark &lt;- if (r == 0) 0 else max(order[1:r])   # best of those watched
  for (i in (r + 1):n) {
    if (order[i] &gt; benchmark) return(if (order[i] == n) "best" else "other")
  }
  "nobody"                                   # the best was among the r
}

n &lt;- 10
table &lt;- data.frame(r = 0:(n - 1), exact = sapply(0:(n - 1), function(r) exact_chance(n, r)))
print(format(table, nsmall = 4, digits = 4), row.names = FALSE)

set.seed(123)
repetitions &lt;- 100000
results &lt;- replicate(repetitions, play_round(n, 3))
cat(sprintf("\nSimulation with n = %d, r = 3, %d rounds:\n", n, repetitions))
cat(sprintf("picked the best: %.4f\n", mean(results == "best")))
cat(sprintf("nobody picked:   %.4f\n", mean(results == "nobody")))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> r  exact
 0 0.1000
 1 0.2829
 2 0.3658
 3 0.3987
 4 0.3983
 5 0.3728
 6 0.3274
 7 0.2653
 8 0.1889
 9 0.1000

Simulation with n = 10, r = 3, 100000 rounds:
picked the best: 0.3994
nobody picked:   0.3010</pre>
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

# Exact chance of picking the best: watch the first r without choosing,
# then take the first one who beats everyone seen so far.
def exact_chance(n, r):
    if r == 0:
        return 1 / n                           # no watching: take the 1st
    i = np.arange(r + 1, n + 1)
    return r / n * np.sum(1 / (i - 1))

# One round: candidates arrive in random order (n = the best).
def play_round(n, r, rng):
    order = rng.permutation(n) + 1
    benchmark = order[:r].max() if r &gt; 0 else 0   # best of those watched
    for value in order[r:]:
        if value &gt; benchmark:
            return "best" if value == n else "other"
    return "nobody"                            # the best was among the r

n = 10
print(" r   exact")
for r in range(n):
    print(f"{r:2d}   {exact_chance(n, r):.4f}")

rng = np.random.default_rng(123)
repetitions = 100_000
results = np.array([play_round(n, 3, rng) for _ in range(repetitions)])
print(f"\nSimulation with n = {n}, r = 3, {repetitions} rounds:")
print(f"picked the best: {np.mean(results == 'best'):.4f}")
print(f"nobody picked:   {np.mean(results == 'nobody'):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> r   exact
 0   0.1000
 1   0.2829
 2   0.3658
 3   0.3987
 4   0.3983
 5   0.3728
 6   0.3274
 7   0.2653
 8   0.1889
 9   0.1000

Simulation with n = 10, r = 3, 100000 rounds:
picked the best: 0.3977
nobody picked:   0.3012</pre>
</div>
  </div>
</div>

All three languages give the same exact table. In the simulation, the share of successes is close to 0.3987 and the share of "nobody hired" is close to 0.30, as the formula predicts. The random draws differ between Julia, R and Python (each has its own generator), so the simulated shares vary in the third decimal place: 0.3994, 0.3994 and 0.3977.

## 7) Many candidates: the 37% rule

As $n$ grows, the best share of candidates to watch settles near a fixed number. The table was computed with the exact formula from section 4, searching for the $r$ with the highest chance for each $n$:

| Candidates ($n$) | Best $r$ | Share $r/n$ | Chance of success |
|---:|---:|---:|---:|
| 5 | 2 | 0.400 | 0.4333 |
| 10 | 3 | 0.300 | 0.3987 |
| 20 | 7 | 0.350 | 0.3842 |
| 50 | 18 | 0.360 | 0.3743 |
| 100 | 37 | 0.370 | 0.3710 |
| 1,000 | 368 | 0.368 | 0.3682 |

Both the share and the chance approach $\frac{1}{e} = 0.367879\ldots$, about **37%**. Where does $e$ come from?

For large $n$, the sum $\sum_{i=r+1}^{n} \frac{1}{i-1}$ is close to $\ln \frac{n}{r}$ (the natural logarithm). Writing $x = \frac{r}{n}$ for the share watched, the chance is close to

$$P \approx x \ln \frac{1}{x} = -x \ln x$$

This curve is zero at $x = 0$ and at $x = 1$, and its highest value lies in between. Taking the derivative, $\frac{d}{dx}(-x \ln x) = -\ln x - 1$, which is zero when $\ln x = -1$, that is, $x = \frac{1}{e}$. At that point the chance is $-\frac{1}{e} \ln \frac{1}{e} = \frac{1}{e}$. Ferguson reaches the same limit: for large $n$, watching about 36.8% of the candidates and hiring the next one who beats them all gives a chance of success close to $\frac{1}{e}$ (notes cited, §2.1).

**Interpretation.** This is where the **37% rule** comes from: let about 37% of the candidates go by, just to learn the level, and then take the first one who is better than all of them. With many candidates, the chance of getting the best stays near 37% **no matter how many there are**: with a thousand or a million candidates, the chance is still about 1 in 3. Picking at random would give 1 in a thousand or 1 in a million.

For small $n$, use the exact table, not the 37%: with 10 candidates, 37% would be 3.7, and the best is to watch 3; with 5 candidates, the best is to watch 2 (40%).

## 8) What goes wrong and when not to use it

The rules in section 1 are much stricter than they look, and the answer changes when any of them is dropped:

- **You see each candidate's value.** If each one comes with a score on a known scale (for example, a value drawn from a distribution you know), you can do much better than 37%. Ferguson reports that, in this case, the limiting chance of choosing the best rises to about 58%, a result of Gilbert and Mosteller (1966) (notes cited, §2.3).
- **You can go back.** If a rejected candidate can be called again, just see everyone and pick the best.
- **The number of candidates is unknown.** The formula uses $n$; without it, the rule has to be different.
- **The second best is also fine.** Condition 8 is extreme: the second best is worth as much as the worst. If the goal changes (getting one of the two best, or the best average rank), the optimal rule and the chance change too; Ferguson covers these variants in §2.2.
- **The order is not random.** If the best candidates tend to arrive early (or late), the calculation in section 4 does not hold.

So the secretary problem is a **model**, not life advice. It is often quoted for decisions such as choosing an apartment or a partner, but in those situations there are almost always observable values, a chance to go back, or satisfaction with a "good enough" option. What is useful is the idea: **set aside part of the search to learn the landscape before deciding**.

**A bit of history.** According to Ferguson, the first published description of the problem appeared in Martin Gardner's *Scientific American* column of February 1960, in a game version called "Googol": numbers written on slips of paper drawn from a hat one at a time, and the player wins by stopping at the largest (notes cited, §2.3).

## Summary

- In the secretary problem, $n$ candidates arrive in random order, each decision is on the spot and final, and only the very best counts.
- The best rule is to watch $r$ candidates and then hire the first one who beats them all.
- The chance of success is $P(r) = \frac{r}{n} \sum_{i=r+1}^{n} \frac{1}{i-1}$; nobody is hired with probability $\frac{r}{n}$.
- With 10 candidates, the best is to watch 3: the chance of success is $\frac{3{,}349}{8{,}400} \approx 39.87\%$.
- With many candidates, watch about 37% ($\frac{1}{e}$) and the chance of success is close to 37%.
- The answer depends on every condition; if you see values, can go back or accept the second best, the rule changes.

## Formal proofs

The claims in this post that always hold were checked in Lean 4 with Mathlib, in the file `provas/Provas/Secretaria.lean` of the site's repository. The formula from section 4 was compared with a count of **all** arrival orders for 3, 4 and 5 candidates, and so was the chance that nobody is hired ($\frac{r}{n}$). The exact fractions in the 10-candidate table were computed, along with the fact that $r = 3$ is the best value. The inequality $-x \ln x \le \frac{1}{e}$, with equality at $x = \frac{1}{e}$, was proved for every $x > 0$. The general formula, for every $n$, was tested by brute force up to 8 candidates, but has not been formalized. The [Verified proofs](/en/verified-proofs) page lists every proof on the site, and the post [Lean: the language in which the computer checks your proof](/lean-language-computer-checks-your-proof/) explains what this means.

## References

- Ferguson, T. S. (n.d.). *Optimal Stopping and Applications*. Online course notes, Department of Mathematics, UCLA. Ch. 2, "Finite Horizon Problems", §2.1 (the classical problem, the optimal rule and the $\frac{1}{e}$ limit) and §2.3 (the version with known values and Gardner's column). <https://www.math.ucla.edu/~tom/Stopping/Contents.html>. Accessed Dec 18, 2026.
