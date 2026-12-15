---
layout: post
image: /assets/images/capa-paradoxo-aniversario.avif
title: "The birthday paradox: why 23 people are enough to pass 50%"
categories: [PROBABILITY, JULIA]
tags: [Probability, Simulation, Julia, R, Python]
lang: en
ref: paradoxo-do-aniversario
author: dante-bertuzzi
description: "Why, in a group of 23 people, the chance that two share a birthday passes 50%: the exact calculation, a mental shortcut, a simulation and hash collisions."
mathjax: true
slug: birthday-paradox
---

In a room with 23 people, would you bet that two of them share a birthday? A year has 365 days and 23 is far fewer than that, so intuition says the chance is small. The math says otherwise: the chance is **50.73%**, a little more than the chance of heads on a coin toss.

This result is known as the **birthday paradox**. It is not a paradox in the logical sense (there is no contradiction at all), just a calculation that surprises people. In this post you will see where the 50.73% comes from, one step at a time; an approximation you can do in your head; a simulation that checks the result; what changes when the question is about **your** birthday; and why the same calculation decides how many bits a file checksum needs.

The [Birthday Problem](/en/formulas/birthday-problem.html) page has a calculator where you change the group size and see the steps.

---

## 1) What the question asks

The question is: what is the chance that **at least two** people in the group, whoever they are, share a birthday? It could be Ann and Bruno, or Bruno and Carla, or three people on the same day: any repeat counts.

It does **not** ask whether someone shares a birthday with **you**. That is a different question, with a different answer (section 7), and it is the one intuition tends to answer instead.

To do the math, we use a simple model with three assumptions:

1. the year has 365 days (February 29 is left out);
2. each person is equally likely to have been born on any of the 365 days;
3. birthdays are independent: knowing one person's day tells you nothing about another's.

Section 8 discusses what happens when these assumptions fail.

## 2) Why intuition fails: the math is about pairs

With 23 people, each one has 22 others they could match. But what matters is the number of **pairs** of people, because each pair is a chance for a match. The number of pairs in a group of $n$ people is

$$
\binom{n}{2}=\frac{n\,(n-1)}{2}.
$$

The numerator $n(n-1)$ counts the choices of a first person ($n$ options) and a second one ($n-1$ options); dividing by 2 removes the double count, because the pair (Ann, Bruno) is the same as the pair (Bruno, Ann). For $n=23$:

$$
\frac{23\times 22}{2}=\frac{506}{2}=253 \text{ pairs}.
$$

Each single pair matches with a chance of only $\frac{1}{365}$, but there are 253 pairs. It is the number of pairs, not the number of people, that grows fast: doubling the group multiplies the pairs by about 4 (46 people form 1,035 pairs, 4.1 times the 253 of 23 people).

This does not mean the chance is $\frac{253}{365}$: the pairs are not separate events (the pair Ann–Bruno and the pair Ann–Carla share Ann), and adding up their chances would count some situations twice. The right calculation comes next.

## 3) The exact calculation, step by step

**Data** (from the question and the assumptions in section 1):

- $n = 23$: number of people in the group;
- $d = 365$: number of possible days for a birthday.

**Idea: compute the opposite.** Counting every way a repeat can happen is tedious: one repeated pair, two pairs, a triple, a pair and a triple... It is much simpler to compute the chance of the complement, **all birthdays different**, and subtract it from 1. By the complement rule:

$$
P(\text{at least one match}) = 1 - P(\text{all different}).
$$

**Formula.** Picture the people arriving one at a time.

- The 1st person can have any birthday: the chance of not matching anyone is $\dfrac{365}{365} = 1$.
- The 2nd must land on one of the 364 days left: chance $\dfrac{364}{365}$.
- The 3rd, on one of the 363 free days: chance $\dfrac{363}{365}$.
- And so on, up to the 23rd, who must land on one of the $365 - 22 = 343$ free days: chance $\dfrac{343}{365}$.

Since birthdays are independent (assumption 3), the chance that every step works out is the product of the chances:

$$
P(\text{all different}) = \frac{d}{d}\cdot\frac{d-1}{d}\cdot\frac{d-2}{d}\cdots\frac{d-n+1}{d}
= \frac{d\,(d-1)\cdots(d-n+1)}{d^{\,n}}.
$$

The numerator, $d(d-1)\cdots(d-n+1)$, counts the lists of $n$ birthdays that are all different; the denominator, $d^{\,n}$, counts all possible lists of $n$ birthdays. With factorials, the numerator is $\frac{d!}{(d-n)!}$.

**Substitution** ($d = 365$, $n = 23$):

$$
P(\text{all different}) = \frac{365}{365}\cdot\frac{364}{365}\cdot\frac{363}{365}\cdots\frac{343}{365}.
$$

**Calculation.** The table shows each factor and the running product up to it. Values are rounded to 6 decimal places to fit the table, but each product used the full factors (the calculation was redone with exact fractions, using Julia's `Rational`, and gave the same result).

| Person | Factor | Factor (decimal) | Running product |
|---:|---:|---:|---:|
| 1 | $\dfrac{365}{365}$ | 1.000000 | 1.000000 |
| 2 | $\dfrac{364}{365}$ | 0.997260 | 0.997260 |
| 3 | $\dfrac{363}{365}$ | 0.994521 | 0.991796 |
| 4 | $\dfrac{362}{365}$ | 0.991781 | 0.983644 |
| 5 | $\dfrac{361}{365}$ | 0.989041 | 0.972864 |
| 6 | $\dfrac{360}{365}$ | 0.986301 | 0.959538 |
| 7 | $\dfrac{359}{365}$ | 0.983562 | 0.943764 |
| 8 | $\dfrac{358}{365}$ | 0.980822 | 0.925665 |
| 9 | $\dfrac{357}{365}$ | 0.978082 | 0.905376 |
| 10 | $\dfrac{356}{365}$ | 0.975342 | 0.883052 |
| 11 | $\dfrac{355}{365}$ | 0.972603 | 0.858859 |
| 12 | $\dfrac{354}{365}$ | 0.969863 | 0.832975 |
| 13 | $\dfrac{353}{365}$ | 0.967123 | 0.805590 |
| 14 | $\dfrac{352}{365}$ | 0.964384 | 0.776897 |
| 15 | $\dfrac{351}{365}$ | 0.961644 | 0.747099 |
| 16 | $\dfrac{350}{365}$ | 0.958904 | 0.716396 |
| 17 | $\dfrac{349}{365}$ | 0.956164 | 0.684992 |
| 18 | $\dfrac{348}{365}$ | 0.953425 | 0.653089 |
| 19 | $\dfrac{347}{365}$ | 0.950685 | 0.620881 |
| 20 | $\dfrac{346}{365}$ | 0.947945 | 0.588562 |
| 21 | $\dfrac{345}{365}$ | 0.945205 | 0.556312 |
| 22 | $\dfrac{344}{365}$ | 0.942466 | 0.524305 |
| 23 | $\dfrac{343}{365}$ | 0.939726 | 0.492703 |

So

$$
P(\text{all different}) = 0.492703
$$

and, by the complement rule,

$$
P(\text{at least one match}) = 1 - 0.492703 = 0.507297.
$$

**Result:** rounded to two decimal places as a percentage, the chance is **50.73%**.

**Interpretation.** If you gathered many groups of 23 randomly chosen people, about half of them (a little more) would have at least two birthdays on the same day. The table shows the turning point: with 22 people, the chance of all different is still 0.524305 (a match in 47.57% of groups); the 23rd person pushes it below one half.

The result does **not** say that a match will happen in a group of 23: in almost half of the groups it does not. And it says nothing about who the two people are or which day it is.

**A case with no math at all.** With 366 people, a match is certain: there are more people than days, so at least two birthdays must fall on the same day. This argument has a name, the **pigeonhole principle**: if there are more pigeons than holes, some hole gets two. The formula agrees: the factor for the 366th person would be $\frac{0}{365} = 0$, and the whole product becomes zero.

## 4) Other group sizes

The code below does the same calculation for several group sizes and finds the smallest group in which the chance passes 50%. The "approximation" column comes from section 5. Probabilities are shown as decimals with 4 places (0.5073 is the same as 50.73%).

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

# Chance that at least two birthdays match in a group of n people,
# assuming 365 equally likely days and independent birthdays
function prob_match(n; days = 365)
    n &gt; days &amp;&amp; return 1.0    # more people than days: a match is certain
    all_different = prod(((days - k) / days for k in 0:n-1); init = 1.0)
    return 1 - all_different    # complement rule
end

# Approximation 1 - exp(-pairs/days), with pairs = n(n - 1)/2
approximation(n; days = 365) = 1 - exp(-n * (n - 1) / (2 * days))

println(" n   pairs   exact    approximation")
for n in (10, 20, 22, 23, 30, 40, 50, 57, 70)
    @printf("%2d  %5d   %.4f   %.4f\n", n, binomial(n, 2), prob_match(n), approximation(n))
end

# Smallest group in which the chance exceeds 50%
n50 = findfirst(n -&gt; prob_match(n) &gt; 0.5, 1:366)
@printf("\nSmallest group with a chance above 50%%: %d people (%.4f)\n", n50, prob_match(n50))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> n   pairs   exact    approximation
10     45   0.1169   0.1160
20    190   0.4114   0.4058
22    231   0.4757   0.4689
23    253   0.5073   0.5000
30    435   0.7063   0.6963
40    780   0.8912   0.8820
50   1225   0.9704   0.9651
57   1596   0.9901   0.9874
70   2415   0.9992   0.9987

Smallest group with a chance above 50%: 23 people (0.5073)</pre>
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
    <pre><code># Chance that at least two birthdays match in a group of n people,
# assuming 365 equally likely days and independent birthdays
prob_match &lt;- function(n, days = 365) {
  if (n &gt; days) return(1)    # more people than days: a match is certain
  all_different &lt;- prod((days - 0:(n - 1)) / days)
  1 - all_different       # complement rule
}

# Approximation 1 - exp(-pairs/days), with pairs = n(n - 1)/2
approximation &lt;- function(n, days = 365) 1 - exp(-n * (n - 1) / (2 * days))

sizes &lt;- c(10, 20, 22, 23, 30, 40, 50, 57, 70)
results &lt;- data.frame(
  n           = sizes,
  pairs       = choose(sizes, 2),
  exact       = sprintf("%.4f", sapply(sizes, prob_match)),
  approximation = sprintf("%.4f", approximation(sizes))
)
print(results, row.names = FALSE)

# Smallest group in which the chance exceeds 50%
n50 &lt;- which(sapply(1:366, prob_match) &gt; 0.5)[1]
cat(sprintf("\nSmallest group with a chance above 50%%: %d people (%.4f)\n",
            n50, prob_match(n50)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">  n pairs  exact approximation
 10    45 0.1169        0.1160
 20   190 0.4114        0.4058
 22   231 0.4757        0.4689
 23   253 0.5073        0.5000
 30   435 0.7063        0.6963
 40   780 0.8912        0.8820
 50  1225 0.9704        0.9651
 57  1596 0.9901        0.9874
 70  2415 0.9992        0.9987

Smallest group with a chance above 50%: 23 people (0.5073)</pre>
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
import numpy as np

# Chance that at least two birthdays match in a group of n people,
# assuming 365 equally likely days and independent birthdays
def prob_match(n, days=365):
    if n &gt; days:
        return 1.0    # more people than days: a match is certain
    all_different = np.prod((days - np.arange(n)) / days)
    return 1 - all_different    # complement rule

# Approximation 1 - exp(-pairs/days), with pairs = n(n - 1)/2
def approximation(n, days=365):
    return 1 - math.exp(-n * (n - 1) / (2 * days))

print(" n   pairs   exact    approximation")
for n in (10, 20, 22, 23, 30, 40, 50, 57, 70):
    print(f"{n:2d}  {math.comb(n, 2):5d}   {prob_match(n):.4f}   {approximation(n):.4f}")

# Smallest group in which the chance exceeds 50%
n50 = next(n for n in range(1, 367) if prob_match(n) &gt; 0.5)
print(f"\nSmallest group with a chance above 50%: {n50} people ({prob_match(n50):.4f})")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> n   pairs   exact    approximation
10     45   0.1169   0.1160
20    190   0.4114   0.4058
22    231   0.4757   0.4689
23    253   0.5073   0.5000
30    435   0.7063   0.6963
40    780   0.8912   0.8820
50   1225   0.9704   0.9651
57   1596   0.9901   0.9874
70   2415   0.9992   0.9987

Smallest group with a chance above 50%: 23 people (0.5073)</pre>
</div>
  </div>
</div>

A few readings of the table:

- with 10 people, the chance is already 11.69%;
- with 23, it passes 50% for the first time;
- with 57, it reaches 99.01%: 99 out of every 100 groups of 57 people have a match;
- with 70, it is 99.92%.

<figure>
  <img src="/assets/images/grafico-aniversario-en.avif" alt="Chart of the chance that at least two birthdays match as a function of the number of people, from 1 to 80. The blue curve of the exact calculation rises in an S shape, crosses the dotted 50% line at n = 23, marked by a vertical line, and stays near 100% from 60 people on. The dashed orange curve of the approximation sits just below the blue one across the whole chart." width="1500" height="930" loading="lazy">
  <figcaption>Figure 1: the chance that at least two birthdays match, for groups of 1 to 80 people. The curve crosses 50% between 22 and 23 people; the approximation from section 5 (dashed) is always a little below the exact calculation.</figcaption>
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
    <pre><code>using Plots

prob_match(n; days = 365) =
    n &gt; days ? 1.0 : 1 - prod(((days - k) / days for k in 0:n-1); init = 1.0)
approximation(n; days = 365) = 1 - exp(-n * (n - 1) / (2 * days))

sizes = 1:80
plot(sizes, prob_match.(sizes), label = "Exact calculation", lw = 2.5, color = "#2540d8",
     xlabel = "People in the group (n)", ylabel = "Chance that at least two birthdays match",
     title = "Birthday problem (365 days)", legend = :bottomright,
     size = (1000, 620), dpi = 150, ylims = (0, 1), xlims = (0, 80),
     yticks = (0:0.2:1, ["$(round(Int, 100p))%" for p in 0:0.2:1]),
     left_margin = 6Plots.mm, bottom_margin = 4Plots.mm)
plot!(sizes, approximation.(sizes), label = "Approximation 1 − exp(−n(n − 1)/730)",
      ls = :dash, lw = 2, color = "#d9631e")
hline!([0.5], color = "#8b91a0", ls = :dot, label = "50%")
vline!([23], color = :black, ls = :dashdot, label = "n = 23")
savefig("birthday.png")</code></pre>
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

prob_match &lt;- function(n, days = 365) {
  if (n &gt; days) return(1)
  1 - prod((days - 0:(n - 1)) / days)
}
approximation &lt;- function(n, days = 365) 1 - exp(-n * (n - 1) / (2 * days))

sizes &lt;- 1:80
curves &lt;- rbind(
  data.frame(n = sizes, chance = sapply(sizes, prob_match),
             curve = "Exact calculation"),
  data.frame(n = sizes, chance = approximation(sizes),
             curve = "Approximation 1 − exp(−n(n − 1)/730)")
)
# Fixed order: exact calculation as a solid line, approximation dashed
curves$curve &lt;- factor(curves$curve, levels = unique(curves$curve))
plot_ &lt;- ggplot(curves, aes(n, chance, linetype = curve, colour = curve)) +
  geom_line(linewidth = 1.1) +
  geom_hline(yintercept = 0.5, colour = "#8b91a0", linetype = "dotted") +
  geom_vline(xintercept = 23, colour = "black", linetype = "dotdash") +
  labs(x = "People in the group (n)", y = "Chance that at least two birthdays match",
       title = "Birthday problem (365 days)", colour = NULL, linetype = NULL) +
  scale_colour_manual(values = c("#2540d8", "#d9631e")) +
  scale_y_continuous(labels = function(y) paste0(100 * y, "%"), limits = c(0, 1)) +
  theme_minimal() + theme(legend.position = "bottom")
ggsave("birthday.png", plot_, width = 8, height = 5, dpi = 150)</code></pre>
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

def prob_match(n, days=365):
    if n &gt; days:
        return 1.0
    return 1 - np.prod((days - np.arange(n)) / days)

def approximation(n, days=365):
    return 1 - np.exp(-n * (n - 1) / (2 * days))

sizes = np.arange(1, 81)
fig, ax = plt.subplots(figsize=(8, 5))
ax.plot(sizes, [prob_match(n) for n in sizes], lw=2.5, color="#2540d8", label="Exact calculation")
ax.plot(sizes, approximation(sizes), "--", lw=2, color="#d9631e",
        label="Approximation 1 − exp(−n(n − 1)/730)")
ax.axhline(0.5, color="#8b91a0", ls=":", label="50%")
ax.axvline(23, color="black", ls="-.", label="n = 23")
ax.set(xlabel="People in the group (n)", ylabel="Chance that at least two birthdays match",
       title="Birthday problem (365 days)", xlim=(0, 80), ylim=(0, 1))
ax.yaxis.set_major_formatter(lambda y, _: f"{100 * y:.0f}%")
ax.legend(loc="lower right")
fig.savefig("birthday.png", dpi=150, bbox_inches="tight")</code></pre>
  </div>
</div>
  </div>
</div>

## 5) A mental shortcut

The product in section 3 has 23 factors, and you cannot do it in your head. But there is an approximation you can.

Each factor has the form $1 - \frac{k}{d}$, with $k = 0, 1, \dots, n-1$. When a number $x$ is small, $1 - x$ is very close to $e^{-x}$ (the number $e \approx 2.71828$ is the base of the natural logarithm). For example, for $x = 0.01$: $1 - x = 0.99$ and $e^{-0.01} = 0.990050$. Replacing each factor:

$$
P(\text{all different}) \approx e^{-\frac{0}{d}}\cdot e^{-\frac{1}{d}}\cdots e^{-\frac{n-1}{d}}
= e^{-\frac{0+1+\cdots+(n-1)}{d}}
= e^{-\frac{n(n-1)}{2d}}.
$$

The second step uses the rule for powers with the same base (multiplying means adding the exponents), and the third uses the sum $0+1+\cdots+(n-1) = \frac{n(n-1)}{2}$, which is exactly the number of pairs from section 2. The approximation becomes:

$$
P(\text{at least one match}) \approx 1 - e^{-\frac{\text{pairs}}{d}}.
$$

**For $n = 23$:**

- pairs: $23 \times \dfrac{22}{2} = 253$;
- exponent: $\dfrac{253}{365} = 0.693151$;
- $e^{-0.693151} = 0.499998$;
- approximation: $1 - 0.499998 = 0.500002$, that is, 50.00%.

The exact calculation gave 50.73%; the approximation is off by 0.73 percentage point.

**Why 50% lands near 23.** The chance passes 50% when $e^{-\frac{\text{pairs}}{d}}$ drops below $\frac{1}{2}$, that is, when $\frac{\text{pairs}}{d}$ passes $\ln 2 = 0.693147$. That requires

$$
\text{pairs} > 365 \times 0.693147 = 252.9987,
$$

that is, 253 pairs, which is what 23 people form. Solving $\frac{n(n-1)}{2} = 252.9987$ with the quadratic formula gives $n = 22.9999$.

**The approximation always stays below the exact calculation.** For every real number $x$, $1 - x \le e^{-x}$. Since all factors are positive or zero (as long as $n \le d$), the product of the $1 - \frac{k}{d}$ never exceeds the product of the $e^{-\frac{k}{d}}$. So the chance of all different never exceeds $e^{-\frac{n(n-1)}{2d}}$, and the chance of a match is **always at least** $1 - e^{-\frac{n(n-1)}{2d}}$. In Figure 1, the dashed curve never goes above the blue one. This inequality is proved in Lean (see "Formal proofs" at the end).

## 6) Checking by simulation

A second way to reach the same number is the Monte Carlo method: draw many groups of 23 birthdays on the computer and count how many have a match. The code below draws 100,000 groups.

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
n_people = 23
n_groups = 100_000

# Each group: 23 birthdays drawn from days 1 to 365.
# allunique returns true when nothing repeats.
with_match = count(1:n_groups) do _
    birthdays = rand(1:365, n_people)
    !allunique(birthdays)
end

estimate = with_match / n_groups
exact = 1 - prod((365 - k) / 365 for k in 0:n_people-1)
@printf("Groups with a shared birthday: %d of %d\n", with_match, n_groups)
@printf("Simulation estimate:   %.4f\n", estimate)
@printf("Exact value:           %.4f\n", exact)
@printf("Standard error of the estimate: %.4f\n", sqrt(estimate * (1 - estimate) / n_groups))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Groups with a shared birthday: 50661 of 100000
Simulation estimate:   0.5066
Exact value:           0.5073
Standard error of the estimate: 0.0016</pre>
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
n_people &lt;- 23
n_groups &lt;- 100000

# One row per group: 23 birthdays drawn from days 1 to 365.
# anyDuplicated returns 0 when nothing repeats.
birthdays &lt;- matrix(sample.int(365, n_people * n_groups, replace = TRUE),
                       nrow = n_groups)
with_match &lt;- sum(apply(birthdays, 1, anyDuplicated) &gt; 0)

estimate &lt;- with_match / n_groups
exact &lt;- 1 - prod((365 - 0:(n_people - 1)) / 365)
cat(sprintf("Groups with a shared birthday: %d of %d\n", with_match, n_groups))
cat(sprintf("Simulation estimate:   %.4f\n", estimate))
cat(sprintf("Exact value:           %.4f\n", exact))
cat(sprintf("Standard error of the estimate: %.4f\n", sqrt(estimate * (1 - estimate) / n_groups)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Groups with a shared birthday: 50852 of 100000
Simulation estimate:   0.5085
Exact value:           0.5073
Standard error of the estimate: 0.0016</pre>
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
n_people = 23
n_groups = 100_000

# One row per group: 23 birthdays drawn from days 1 to 365.
# After sorting each row, equal days end up next to each other.
birthdays = np.sort(rng.integers(1, 366, size=(n_groups, n_people)), axis=1)
with_match = int(np.any(np.diff(birthdays, axis=1) == 0, axis=1).sum())

estimate = with_match / n_groups
exact = 1 - np.prod((365 - np.arange(n_people)) / 365)
print(f"Groups with a shared birthday: {with_match} of {n_groups}")
print(f"Simulation estimate:   {estimate:.4f}")
print(f"Exact value:           {exact:.4f}")
print(f"Standard error of the estimate: {np.sqrt(estimate * (1 - estimate) / n_groups):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Groups with a shared birthday: 50631 of 100000
Simulation estimate:   0.5063
Exact value:           0.5073
Standard error of the estimate: 0.0016</pre>
</div>
  </div>
</div>

All three languages use seed 123, but each has its own random number generator, so the groups drawn are different: the estimates were 0.5066 (Julia), 0.5085 (R) and 0.5063 (Python). The exact value, 0.5073, is less than one standard error (0.0016) away from each of them. The simulation proves nothing on its own, but it checks that the calculation in section 3 has no gross error: if it had one, the difference would be much larger than the standard error.

## 7) What about my birthday?

Now the question intuition tends to answer: in a group with you and 22 other people, what is the chance that **someone shares your birthday**?

**Data:** 22 other people; each has a chance of $\frac{364}{365}$ of **not** having a birthday on your day.

**Formula** (complement rule and independence):

$$
P(\text{someone on your day}) = 1 - \left(\frac{364}{365}\right)^{22}.
$$

**Calculation:**

- $\dfrac{364}{365} = 0.997260$;
- $\left(\dfrac{364}{365}\right)^{22} = 0.941429$;
- $1 - 0.941429 = 0.058571$.

**Result:** 5.86%. Now only 22 pairs matter (you with each of the others), not 253.

For this chance to pass 50%, $\left(\frac{364}{365}\right)^m$ has to drop below $\frac{1}{2}$, where $m$ is the number of other people:

- with $m = 252$: $\left(\dfrac{364}{365}\right)^{252} = 0.500895$, and the chance is 49.91%;
- with $m = 253$: $\left(\dfrac{364}{365}\right)^{253} = 0.499523$, and the chance is 50.05%.

It takes **253 other people**. The number is the same as in section 2 because, in both cases, the chance passes 50% when there are about 253 opportunities for a match: the 253 pairs in the group of 23 and, here, the 253 pairs formed by you and each of the others.

## 8) When the model does not hold

The assumptions in section 1 are a simplification. Here is what happens to the result when each one fails:

- **February 29.** People born on that day do not fit the 365-day model. In a model that includes February 29 with a quarter of the chance of each other day, the chance of a match for 23 people drops from 50.73% to 50.69%: a small change.
- **Twins and non-random groups.** A class with twins, or a party of people born in the same month, breaks independence or random selection. The calculation in section 3 does not apply to those groups.
- **Days with different chances.** When some days are more likely than others, birthdays cluster on those days. For two people, this never lowers the chance of a match: if day $i$ has probability $p_i$, the chance that both are born on the same day is $p_1^2 + p_2^2 + \cdots + p_{365}^2$, and this sum is never smaller than $\dfrac{1}{365}$, the value with equally likely days (proved in Lean; see "Formal proofs"). An example with made-up numbers to show the effect: if 182 days of the year had weight 1.1 and the other 183 had weight 0.9, the chance of a match in a group of 23 would rise from 50.73% to 51.07% (computed by adding up every way of getting 23 different days with those weights, and checked by simulation).

In short, 50.73% is the answer for the model with 365 equally likely days and independent people. Real groups can drift from that number; the cases above show in which direction, for the situations that were computed.

## 9) From the classroom to the computer: hash collisions

The same calculation shows up somewhere that seems to have nothing to do with birthdays.

A **hash function** turns a text (or a whole file) into a fixed-size code. SHA-256, for example, always produces a 256-bit code, usually written as 64 hexadecimal characters (NIST, 2015, Figure 1). These codes are used, for example, to check that a downloaded file arrived intact and to find duplicate files. When two different texts produce the same code, that is a **collision**.

The parallel with birthdays is direct:

- the texts play the role of the people;
- the possible codes play the role of the days: a $b$-bit code has $d = 2^b$ possible values;
- a collision is a "shared birthday".

If the codes behave like uniform, independent draws (which is what a good hash function is expected to do), the same calculation from section 3 applies, and so does the approximation from section 5. The key conclusion is that the chance of a collision reaches 50% with about $\sqrt{2\ln 2 \cdot d}$ texts, that is, roughly the **square root** of the number of possible codes, not anywhere near the number of codes itself.

**An experiment.** A 256-bit code is far too large to see a collision. So the code below uses only the first 24 bits of SHA-256 (6 hexadecimal characters), which gives $d = 2^{24} = 16{,}777{,}216$ possible codes. It computes the code of the texts "id-1", "id-2", "id-3"... until it finds two texts with the same short code. Then it repeats the experiment 500 times with other texts ("r1-id-1", "r1-id-2"... in the first round, "r2-id-1"... in the second) to see how many texts it takes on average.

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
    <pre><code>using SHA, Statistics, Printf

# The first bits/4 hexadecimal characters of SHA-256: a 24-bit "hash"
# with 2^24 = 16,777,216 possible values
short_hash(text; bits = 24) = bytes2hex(sha256(text))[1:bits÷4]

# Generates the texts prefix1, prefix2, ... until the short hash repeats
function first_collision(prefix; bits = 24)
    seen = Dict{String,Int}()
    i = 0
    while true
        i += 1
        h = short_hash(string(prefix, i); bits)
        haskey(seen, h) &amp;&amp; return (i, seen[h], h)
        seen[h] = i
    end
end

i, j, h = first_collision("id-")
println("\"id-$i\" and \"id-$j\" have the same short hash: $h")

# The experiment repeated with 500 different prefixes
rounds = [first_collision("r$(r)-id-")[1] for r in 1:500]
@printf("Mean number of texts until the first collision (500 rounds): %.1f\n", mean(rounds))
@printf("Smallest: %d   Largest: %d\n", minimum(rounds), maximum(rounds))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">"id-1561" and "id-1363" have the same short hash: 9a8dab
Mean number of texts until the first collision (500 rounds): 5242.0
Smallest: 341   Largest: 14221</pre>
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
    <pre><code># The first bits/4 hexadecimal characters of SHA-256: a 24-bit "hash"
# with 2^24 = 16,777,216 possible values (tools::sha256sum exists since R 4.5)
short_hash &lt;- function(text, bits = 24) {
  substr(tools::sha256sum(bytes = charToRaw(text)), 1, bits / 4)
}

# Generates the texts prefix1, prefix2, ... until the short hash repeats
first_collision &lt;- function(prefix, bits = 24) {
  seen &lt;- new.env(hash = TRUE)
  i &lt;- 0
  repeat {
    i &lt;- i + 1
    h &lt;- short_hash(paste0(prefix, i), bits)
    if (exists(h, envir = seen, inherits = FALSE)) {
      return(list(i = i, j = get(h, envir = seen), h = h))
    }
    assign(h, i, envir = seen)
  }
}

r1 &lt;- first_collision("id-")
cat(sprintf("\"id-%d\" and \"id-%d\" have the same short hash: %s\n", r1$i, r1$j, r1$h))

# The experiment repeated with 500 different prefixes
rounds &lt;- sapply(1:500, function(r) first_collision(paste0("r", r, "-id-"))$i)
cat(sprintf("Mean number of texts until the first collision (500 rounds): %.1f\n", mean(rounds)))
cat(sprintf("Smallest: %d   Largest: %d\n", min(rounds), max(rounds)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">"id-1561" and "id-1363" have the same short hash: 9a8dab
Mean number of texts until the first collision (500 rounds): 5242.0
Smallest: 341   Largest: 14221</pre>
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
    <pre><code>import hashlib
import statistics

# The first bits/4 hexadecimal characters of SHA-256: a 24-bit "hash"
# with 2^24 = 16,777,216 possible values
def short_hash(text, bits=24):
    return hashlib.sha256(text.encode()).hexdigest()[: bits // 4]

# Generates the texts prefix1, prefix2, ... until the short hash repeats
def first_collision(prefix, bits=24):
    seen = {}
    i = 0
    while True:
        i += 1
        h = short_hash(f"{prefix}{i}", bits)
        if h in seen:
            return i, seen[h], h
        seen[h] = i

i, j, h = first_collision("id-")
print(f'"id-{i}" and "id-{j}" have the same short hash: {h}')

# The experiment repeated with 500 different prefixes
rounds = [first_collision(f"r{r}-id-")[0] for r in range(1, 501)]
print(f"Mean number of texts until the first collision (500 rounds): {statistics.mean(rounds):.1f}")
print(f"Smallest: {min(rounds)}   Largest: {max(rounds)}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">"id-1561" and "id-1363" have the same short hash: 9a8dab
Mean number of texts until the first collision (500 rounds): 5242.0
Smallest: 341   Largest: 14221</pre>
</div>
  </div>
</div>

There is no randomness here: SHA-256 gives the same code for the same text in any language, so the three outputs are identical.

How to read the result:

- **The first collision** showed up at the text "id-1561", which has the same short code (9a8dab) as "id-1363". That was early: by the exact calculation, the chance that the first collision comes within 1,561 texts is 7%.
- **The average over 500 rounds** was 5,242.0 texts. The exact expected value, computed from the "all different" chances of section 3 with $d = 2^{24}$, is 5,134.2 texts. With a standard deviation of 2,683.1 texts per round, the average of 500 rounds has a standard error of $\dfrac{2{,}683.1}{\sqrt{500}} = 120.0$, and the observed difference (107.8) is smaller than one standard error.
- **The spread is large:** the shortest round collided at 341 texts, and the longest at 14,221.
- **The square-root scale:** with $d = 16{,}777{,}216$ codes, the chance of a collision passes 50% with 4,823 texts, which is less than 0.03% of the number of codes.

**What this means for real codes.** The table shows how many texts it takes for the chance of a collision to reach 50%, by the approximation from section 5, for a few code sizes:

| Code bits | Possible codes | Texts for a 50% chance of collision |
|---:|---:|---:|
| 24 | 16,777,216 | 4,823 |
| 32 | 4.29 × 10⁹ | 77,163 |
| 64 | 1.84 × 10¹⁹ | 5.06 × 10⁹ |
| 128 | 3.40 × 10³⁸ | 2.17 × 10¹⁹ |
| 256 | 1.16 × 10⁷⁷ | 4.01 × 10³⁸ |

A 32-bit code has more than 4 billion values, but 77 thousand texts are already enough for a 50% chance of a collision. That is why a $b$-bit code protects against collisions roughly like $\frac{b}{2}$ bits: for the code to be free of accidental collisions, the square root of the number of codes, not just the number of codes, has to be much larger than the number of texts.

This calculation assumes codes that behave like uniform draws. It says nothing about specific weaknesses of a hash function, which are a matter for cryptography.

## 10) What the result does not say

- **50.73% is not a guarantee.** In almost half of the groups of 23 people there is no match. The chance is a statement about many groups, not about one specific group.
- **The chance is not about one specific pair.** For two people chosen in advance, the chance of a match is still $\dfrac{1}{365}$, or 0.27%. What grows is the number of pairs.
- **It is not about your birthday.** For someone to match you, it takes 253 other people (section 7).
- **The number holds for the model.** With twins, groups chosen by date of birth or other dependencies, the calculation changes (section 8).

---

## Summary

- In a group of 23 people, with 365 equally likely days and independent birthdays, the chance that at least two birthdays match is 50.73%.
- The simplest calculation goes through the complement: $1 - \dfrac{365}{365}\cdot\dfrac{364}{365}\cdots\dfrac{343}{365}$.
- What grows fast is the number of pairs, $\dfrac{n(n-1)}{2}$: 23 people form 253 pairs.
- The approximation $1 - e^{-\frac{n(n-1)}{2d}}$ gives 50.00% for 23 people and always stays a little below the exact calculation.
- For someone to match **you** with a chance above 50%, it takes 253 other people.
- With 366 people, a match is certain (pigeonhole principle).
- In hash functions, the chance of a collision reaches 50% at about the square root of the number of possible codes: with 24 bits, the first collision comes after 5,134 texts on average.

## Formal proofs

The statements in this post that always hold are proved in Lean 4 with Mathlib, in the file `provas/Provas/Aniversario.lean` of the site's repository: the number of pairs, the count of lists (all of them and those without repeats), the complement rule applied to the count, the pigeonhole principle, writing the fraction as a product, the bound $1 - e^{-\frac{n(n-1)}{2d}}$ and the case of two people with unequal days. The post [Lean: the language in which the computer checks your proof](/lean-language-computer-checks-your-proof/) explains what that means.

## References

- Julia (n.d.). SHA. *Julia standard library documentation*. <https://docs.julialang.org/en/v1/stdlib/SHA/>
- National Institute of Standards and Technology (2015). *Secure Hash Standard (SHS)*. FIPS PUB 180-4. NIST. DOI: [10.6028/NIST.FIPS.180-4](https://doi.org/10.6028/NIST.FIPS.180-4). (Code size of each algorithm: Figure 1, p. 3.)
- Python Software Foundation (n.d.). hashlib: Secure hashes and message digests. *Python 3 documentation*. <https://docs.python.org/3/library/hashlib.html>
- R Core Team (n.d.). R News, section "Changes in R 4.5.0" (function `tools::sha256sum()` and the `bytes` argument of `md5sum()`). <https://cran.r-project.org/doc/manuals/r-release/NEWS.html>
