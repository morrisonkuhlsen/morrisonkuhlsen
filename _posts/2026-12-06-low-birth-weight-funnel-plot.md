---
layout: post
image: /assets/images/capa-baixo-peso-funil-en.avif
title: "Low birth weight and the funnel plot: why small municipalities dominate the rankings"
categories: [DATA VISUALIZATION, STATISTICS, PUBLIC HEALTH]
tags: [Data analysis, Julia, R, Python]
lang: en
ref: baixo-peso-grafico-de-funil
author: dante-bertuzzi
description: "Using Brazil's SINASC 2023 data: why small municipalities dominate both ends of the low birth weight ranking, and how a funnel plot separates chance from signal."
mathjax: true
---

In 2023, the Brazilian municipality with the highest share of babies born with low birth weight was Entre Rios do Sul, in Rio Grande do Sul: **33.3%**, more than three times the national figure. It looks like an alarm. But when I took a closer look, the count was 7 babies out of 21 births.

I spent a long time thinking that ranking municipalities was a fair way to compare places. It isn't, and this post shows why with real data from Brazil's public health system (SUS). You will see where the problem comes from, work the numbers by hand for two municipalities (the top of the ranking and the country's largest city), meet the **funnel plot**, which is the right tool for this comparison, and finish with what the funnel does *not* tell you.

The dashboard below sums it all up. Its numbers are computed in your browser from the counts in the microdata. It also responds: look up your municipality, hover over the dots of the funnel, click a state or a region to highlight it, and switch the funnel limits between 99.8% and 95% to see what that choice does (section 8 explains why I used 99.8%).

{% include dashboard-baixo-peso.html lang="en" %}

## 1) What low birth weight is, and where the data come from

The World Health Organization defines **low birth weight** as a weight at birth under 2,500 g. The same WHO page notes that it has two possible origins, which can occur together: the baby was born too early (prematurity) or grew less than it should have in the womb (intrauterine growth restriction) [4]. In other words, the indicator mixes different causes, and that will matter at the end.

The data come from **SINASC**, the Brazilian Ministry of Health's Live Birth Information System. Every live birth produces a Live Birth Declaration, and DATASUS publishes these records, without identification, in one file per state [1]. I used the 2023 files by **mother's place of residence** (the DNRES files), which count the baby in the municipality where the mother lives, not where the hospital is.

Of the **2,537,576** records for 2023, **268** have no birth weight and are left out. That leaves **2,537,308** live births with a recorded weight, of which **240,434** weighed less than 2,500 g. The **national rate** of low birth weight is

$$
p = \frac{240{,}434}{2{,}537{,}308} = 0.094759 \approx 9.48\%.
$$

In plain words: in 2023, roughly 1 in every 10.6 babies born alive in Brazil weighed less than 2.5 kg.

Before using these numbers, I checked the counts another way: TabNet, DATASUS's own tabulation tool [2], with "Birth weight" in the columns. The totals by region, by state and by month matched the ones I computed from the microdata exactly.

## 2) The wrong question: who is at the top of the ranking?

There are 5,569 municipalities with at least one live birth in 2023 (Borá, in São Paulo state, recorded none; municipality names come from the IBGE API [3]). The most common way to compare them is to sort by rate and look at the ends. I did that: I took the 5% with the highest rates (278 municipalities) and the 5% with the lowest (another 278).

The typical municipality had **134** live births in 2023 (that is the median: half had fewer, half had more). Of the 556 municipalities at the two ends, **529 are below the median**. That is 95% of them. The ranking is not showing the places with the healthiest and the least healthy babies. It is showing, almost exclusively, the places with **few** babies. That is the "Who sits at the extremes" panel in the dashboard.

This happens at both ends at once, and that is the clue. If small municipalities were simply worse, they would pile up only at the top. They pile up at the top **and** the bottom because their rate **varies more**.

## 3) The idea: with few births, the rate jumps around

In Entre Rios do Sul, with 21 births, each baby is worth $1/21 = 0.0476$, or 4.76 percentage points. One more low-weight baby moves the rate from 28.6% to 33.3%. In São Paulo, with 128,717 births, one more baby moves the rate in the sixth decimal place.

Statistics gives this wobble a name and a size. Imagine every municipality had the same chance $p$ of each baby being born with low weight, and that births were independent of one another. In that world, where only chance is at work, the rate of a municipality with $n$ births fluctuates around $p$ with a **standard error** ([explained here, in Portuguese](/desvio-padrao-x-erro-padrao-qual-a-diferenca/)) of

$$
\text{SE} = \sqrt{\frac{p\,(1-p)}{n}},
$$

where $p$ is the national rate and $n$ is the municipality's number of live births. The $n$ sits in the denominator, under the square root: the fewer the births, the larger the fluctuation.

- With $n = 21$: $\text{SE} = \sqrt{0.085780 / 21} = 0.0639$, that is, **6.39 percentage points**.
- With $n = 128{,}717$: $\text{SE} = \sqrt{0.085780 / 128{,}717} = 0.000816$, that is, **0.08 percentage point**.

The number $0.085780$ is $p(1-p) = 0.094759 \times 0.905241$. The fluctuation in Entre Rios do Sul is $\sqrt{128{,}717/21} \approx 78$ times larger than in São Paulo, purely because of size.

## 4) By hand: Entre Rios do Sul, 7 out of 21

**Question.** If the chance of low birth weight in Entre Rios do Sul were the same as the national one, what would be the probability of seeing 7 or more low-weight babies in 21 births?

**Data.**

- $n = 21$: live births with a recorded weight, mothers living in Entre Rios do Sul, 2023 (SINASC).
- $k = 7$: of those, under 2,500 g (SINASC).
- $p = 0.094759$: national rate (computed in section 1).

**Model and conditions.** $X$ = number of low-weight babies among the 21. If every birth has the same chance $p$ and none affects another, $X$ follows a **[binomial distribution](/en/formulas/binomial-distribution.html)** with $n = 21$ and $p = 0.094759$. This is the "chance alone" hypothesis: it is what we are testing, not a truth about the municipality. (Independence fails a little with twins, who produce two records from the same delivery; more on that in section 8.)

**Formula.** The probability of exactly $x$ low-weight babies is

$$
P(X = x) = \binom{n}{x}\, p^{x}\, (1-p)^{\,n-x},
$$

where $\binom{n}{x}$ is the number of ways of choosing which $x$ of the $n$ babies have low weight.

**Shortcut through the complement.** Adding up from $x = 7$ to $x = 21$ takes 15 terms. By the complement rule, it is shorter to add the 7 terms from $x = 0$ to $x = 6$ and subtract from 1:

$$
P(X \ge 7) = 1 - P(X \le 6) = 1 - \sum_{x=0}^{6} P(X = x).
$$

**Substitution and arithmetic.** Each row of the table is $\binom{21}{x} \times p^{x} \times (1-p)^{21-x}$, with $p = 0.094759$ and $1 - p = 0.905241$:

| $x$ | $\binom{21}{x}$ | $p^{x}$ | $(1-p)^{21-x}$ | $P(X = x)$ | running total |
|---:|---:|---:|---:|---:|---:|
| 0 | 1 | 1 | 0.123607 | 0.123607 | 0.123607 |
| 1 | 21 | $9.4759 \times 10^{-2}$ | 0.136546 | 0.271720 | 0.395327 |
| 2 | 210 | $8.9794 \times 10^{-3}$ | 0.150840 | 0.284433 | 0.679760 |
| 3 | 1,330 | $8.5088 \times 10^{-4}$ | 0.166629 | 0.188569 | 0.868330 |
| 4 | 5,985 | $8.0629 \times 10^{-5}$ | 0.184072 | 0.088827 | 0.957156 |
| 5 | 20,349 | $7.6404 \times 10^{-6}$ | 0.203340 | 0.031614 | 0.988770 |
| 6 | 54,264 | $7.2400 \times 10^{-7}$ | 0.224626 | 0.008825 | 0.997595 |

The values in the table are rounded; the arithmetic was done with every digit, which is why the running total can differ by 1 in the last place from the sum of the rounded values (in row 3, for example). Checking one row by hand, the one for $x = 2$: $210 \times 0.0089794 = 1.885674$, and $1.885674 \times 0.150840 = 0.284435$, which matches 0.284433 up to the rounding of the factors.

$$
P(X \ge 7) = 1 - 0.997595 = 0.002405 \approx 0.24\%.
$$

**Interpretation.** If Entre Rios do Sul had exactly the national chance, it would still see 7 or more low-weight babies in 21 births in about **24 out of every 10,000** repetitions of a year like 2023. That is rare for *one* municipality. But Brazil has thousands of small municipalities, and what is rare for one happens to a few every year. We come back to this in section 6.

The expected value, for comparison, is $n \cdot p = 21 \times 0.094759 = 1.99$: about 2 babies. Entre Rios do Sul had 7.

## 5) By hand: São Paulo, 10.35% of 128,717

**Data.** $n = 128{,}717$ live births with a recorded weight, mothers living in the city of São Paulo, 2023; $k = 13{,}318$ with low weight (SINASC); $p = 0.094759$.

**Observed rate.** $\hat p = 13{,}318 / 128{,}717 = 0.103467$, or 10.35%. The difference from the national rate is $0.103467 - 0.094759 = 0.008708$: less than 1 percentage point.

**Condition for the normal approximation.** With such a large $n$, the binomial looks very much like a normal distribution. The rule of thumb asks for $n p \ge 5$ and $n(1-p) \ge 5$. Here, $n p = 128{,}717 \times 0.094759 \approx 12{,}197$ and $n(1-p) = 128{,}717 \times 0.905241 \approx 116{,}520$. Both pass easily.

**Formula.** The Z-score measures the distance in standard errors:

$$
z = \frac{\hat p - p}{\sqrt{p(1-p)/n}}.
$$

**Substitution and arithmetic.**

$$
\sqrt{\frac{0.085780}{128{,}717}} = \sqrt{6.6642 \times 10^{-7}} = 0.00081635
$$

$$
z = \frac{0.008708}{0.00081635} = 10.67.
$$

**Interpretation.** São Paulo's rate is **10.67 standard errors** above the national one. Using the exact binomial, the chance of reaching 13,318 or more by chance alone is of the order of $3 \times 10^{-26}$. The difference is small in size (less than 1 percentage point), but it is **not chance**. That does not make it serious, and it says nothing about the cause. It only says that chance, by itself, does not explain it. Nor does it mean São Paulo is unusual among large cities; more on that in section 8.

The two calculations side by side: the municipality with the highest rate in the country may be chance, and the largest city, with a rate only slightly above average, almost certainly is not.

## 6) The funnel plot

The **funnel plot** organizes this comparison for every municipality at once [5]. The horizontal axis shows the number of live births (on a logarithmic scale, because it runs from 3 to 128,717); the vertical axis shows the low birth weight rate. Each dot is a municipality.

Around the national rate we draw the **control limits**: for each size $n$, the band in which a municipality's rate falls at least 99.8% of the time if only chance is at work. I used the exact binomial quantiles, 0.1% and 99.9%:

- **lower limit**: the smallest number of cases $a$ with $P(X \le a) \ge 0.001$;
- **upper limit**: the smallest number of cases $b$ with $P(X \le b) \ge 0.999$.

For Entre Rios do Sul ($n = 21$), the table in section 4 shows that $P(X \le 6) = 0.997595$, still below 0.999, and that $P(X \le 7) = 0.997595 + 0.001980 = 0.999575$, which passes 0.999. The upper limit is **7 cases**. The municipality had exactly 7: it sits **on the edge of the funnel, but inside**. The top of the ranking is consistent with chance.

Because the limits widen as $n$ shrinks, the figure looks like a funnel on its side: wide on the left, where the small municipalities are, and narrow on the right.

The result for 2023:

- **126 municipalities** fall outside the 99.8% limits.
- If only chance were at work, we would expect about **6** outside (6.27, adding up each municipality's chance of falling outside its own limits). That is not 0.2% of 5,569, which would give 11: since the number of cases is a whole number, each municipality's band covers a little more than 99.8%, and the chance of falling outside is below 0.2%.

These two numbers say different things, and both matter. First, **most of the variation among small municipalities is chance**: the ranking misleads. Second, there is **more variation than chance explains**: 126 against 6. There are real differences between municipalities (or in how births are recorded), and the funnel points to where to look first. This excess of variation beyond the binomial has a name, **overdispersion**, and Spiegelhalter discusses how to deal with it [5].

Among the 20 municipalities with 10,000 or more live births, 8 are outside the funnel, São Paulo among them. With that many births, even small differences stand out from chance.

## 7) In code

The blocks below start from a table with one row per municipality (IBGE code, name, state, live births and low-weight births), published along with this post. The column names are in Portuguese: `nascidos` is live births and `baixo_peso` is low-weight births. The table is built from the SINASC microdata by the script [`scripts/dados/baixo-peso-sinasc-2023.jl`](https://github.com/morrisonkuhlsen/morrisonkuhlsen/blob/master/scripts/dados/baixo-peso-sinasc-2023.jl), which downloads the 27 DATASUS files with the [MicroSUS.jl](https://github.com/dantebertuzzi/MicroSUS.jl) package [6] and also produces the dashboard data.

The first block computes the funnel limits, counts who falls outside, how many would fall outside by chance alone and how many of the municipalities at the extremes are small. The three versions use the same binomial quantile definition, the same national rate and the same sorting, and they give the same numbers.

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
    <pre><code>using CSV, DataFrames, Distributions, Downloads, Statistics

url = "https://morrisonkuhlsen.com/assets/data/baixo-peso-sinasc-2023-municipios.csv"
mun = CSV.read(Downloads.download(url), DataFrame; types = Dict(:codigo =&gt; String))
# columns: codigo (IBGE code), municipio, uf (state), nascidos (live births), baixo_peso (low weight)

# National rate: all births with a recorded weight in 2023
# (includes 64 records with no municipality of residence, which are not in the table)
p = 240_434 / 2_537_308

mun.rate = mun.baixo_peso ./ mun.nascidos
# 99.8% limits: the 0.1% and 99.9% quantiles of Binomial(births, p)
mun.lower = quantile.(Binomial.(mun.nascidos, p), 0.001)
mun.upper = quantile.(Binomial.(mun.nascidos, p), 0.999)
mun.outside = (mun.baixo_peso .&lt; mun.lower) .| (mun.baixo_peso .&gt; mun.upper)

# How many would fall outside if only chance were at work: sum of P(X &lt; lower) + P(X &gt; upper)
prob_outside(n, a, b) = cdf(Binomial(n, p), a - 1) + ccdf(Binomial(n, p), b)
expected = sum(prob_outside.(mun.nascidos, mun.lower, mun.upper))

println("municipalities: ", nrow(mun))
println("outside the funnel: ", sum(mun.outside))
println("expected outside by chance alone: ", round(expected; digits = 2))

# The 5% with the lowest rates and the 5% with the highest: how many are small?
sorted = sort(mun, :rate)
k = round(Int, 0.05 * nrow(mun))
extremes = vcat(first(sorted, k), last(sorted, k))
med = median(mun.nascidos)
println("median births: ", med)
println("municipalities at the extremes: ", nrow(extremes),
        "; with fewer births than the median: ", count(&lt;(med), extremes.nascidos))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">municipalities: 5569
outside the funnel: 126
expected outside by chance alone: 6.27
median births: 134.0
municipalities at the extremes: 556; with fewer births than the median: 529</pre>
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
    <pre><code>url &lt;- "https://morrisonkuhlsen.com/assets/data/baixo-peso-sinasc-2023-municipios.csv"
mun &lt;- read.csv(url, colClasses = c(codigo = "character"), encoding = "UTF-8")
# columns: codigo (IBGE code), municipio, uf (state), nascidos (live births), baixo_peso (low weight)

# National rate: all births with a recorded weight in 2023
# (includes 64 records with no municipality of residence, which are not in the table)
p &lt;- 240434 / 2537308

mun$rate &lt;- mun$baixo_peso / mun$nascidos
# 99.8% limits: the 0.1% and 99.9% quantiles of Binomial(births, p)
mun$lower &lt;- qbinom(0.001, mun$nascidos, p)
mun$upper &lt;- qbinom(0.999, mun$nascidos, p)
mun$outside &lt;- mun$baixo_peso &lt; mun$lower | mun$baixo_peso &gt; mun$upper

# How many would fall outside if only chance were at work: sum of P(X &lt; lower) + P(X &gt; upper)
expected &lt;- sum(pbinom(mun$lower - 1, mun$nascidos, p) +
                pbinom(mun$upper, mun$nascidos, p, lower.tail = FALSE))

cat("municipalities:", nrow(mun), "\n")
cat("outside the funnel:", sum(mun$outside), "\n")
cat("expected outside by chance alone:", round(expected, 2), "\n")

# The 5% with the lowest rates and the 5% with the highest: how many are small?
sorted &lt;- mun[order(mun$rate), ]
k &lt;- round(0.05 * nrow(mun))
extremes &lt;- rbind(head(sorted, k), tail(sorted, k))
med &lt;- median(mun$nascidos)
cat("median births:", med, "\n")
cat("municipalities at the extremes:", nrow(extremes),
    "; with fewer births than the median:", sum(extremes$nascidos &lt; med), "\n")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">municipalities: 5569 
outside the funnel: 126 
expected outside by chance alone: 6.27 
median births: 134 
municipalities at the extremes: 556 ; with fewer births than the median: 529 </pre>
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
    <pre><code>import pandas as pd
from scipy.stats import binom

url = "https://morrisonkuhlsen.com/assets/data/baixo-peso-sinasc-2023-municipios.csv"
mun = pd.read_csv(url, dtype={"codigo": str})
# columns: codigo (IBGE code), municipio, uf (state), nascidos (live births), baixo_peso (low weight)

# National rate: all births with a recorded weight in 2023
# (includes 64 records with no municipality of residence, which are not in the table)
p = 240_434 / 2_537_308

mun["rate"] = mun["baixo_peso"] / mun["nascidos"]
# 99.8% limits: the 0.1% and 99.9% quantiles of Binomial(births, p)
mun["lower"] = binom.ppf(0.001, mun["nascidos"], p)
mun["upper"] = binom.ppf(0.999, mun["nascidos"], p)
mun["outside"] = (mun["baixo_peso"] &lt; mun["lower"]) | (mun["baixo_peso"] &gt; mun["upper"])

# How many would fall outside if only chance were at work: sum of P(X &lt; lower) + P(X &gt; upper)
expected = (binom.cdf(mun["lower"] - 1, mun["nascidos"], p)
            + binom.sf(mun["upper"], mun["nascidos"], p)).sum()

print("municipalities:", len(mun))
print("outside the funnel:", int(mun["outside"].sum()))
print("expected outside by chance alone:", round(expected, 2))

# The 5% with the lowest rates and the 5% with the highest: how many are small?
sorted_mun = mun.sort_values("rate", kind="stable")
k = round(0.05 * len(mun))
extremes = pd.concat([sorted_mun.head(k), sorted_mun.tail(k)])
med = mun["nascidos"].median()
print("median births:", med)
print("municipalities at the extremes:", len(extremes),
      "; with fewer births than the median:", int((extremes["nascidos"] &lt; med).sum()))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">municipalities: 5569
outside the funnel: 126
expected outside by chance alone: 6.27
median births: 134.0
municipalities at the extremes: 556 ; with fewer births than the median: 529</pre>
</div>
  </div>
</div>

The second block redoes the calculations from sections 4 and 5.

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

p = 240_434 / 2_537_308                  # national low birth weight rate

# Entre Rios do Sul (RS): 7 low-weight births out of 21
n, k = 21, 7
X = Binomial(n, p)
@printf("expected: %.4f\n", n * p)
@printf("P(X ≤ 6) = %.4f\n", cdf(X, k - 1))
@printf("P(X ≥ 7) = %.4f\n", ccdf(X, k - 1))
println("upper 99.8% limit: ", quantile(X, 0.999), " of ", n)

# São Paulo (SP): 13,318 out of 128,717, normal approximation
n, k = 128_717, 13_318
rate = k / n
se = sqrt(p * (1 - p) / n)               # standard error of the proportion under the national rate
z = (rate - p) / se
@printf("rate = %.4f; SE = %.6f; z = %.2f\n", rate, se, z)
@printf("P(X ≥ k), exact binomial = %.1e\n", ccdf(Binomial(n, p), k - 1))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">expected: 1.9899
P(X ≤ 6) = 0.9976
P(X ≥ 7) = 0.0024
upper 99.8% limit: 7 of 21
rate = 0.1035; SE = 0.000816; z = 10.67
P(X ≥ k), exact binomial = 3.4e-26</pre>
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
    <pre><code>p &lt;- 240434 / 2537308                    # national low birth weight rate

# Entre Rios do Sul (RS): 7 low-weight births out of 21
n &lt;- 21; k &lt;- 7
cat(sprintf("expected: %.4f\n", n * p))
cat(sprintf("P(X ≤ 6) = %.4f\n", pbinom(k - 1, n, p)))
cat(sprintf("P(X ≥ 7) = %.4f\n", pbinom(k - 1, n, p, lower.tail = FALSE)))
cat("upper 99.8% limit:", qbinom(0.999, n, p), "of", n, "\n")

# São Paulo (SP): 13,318 out of 128,717, normal approximation
n &lt;- 128717; k &lt;- 13318
rate &lt;- k / n
se &lt;- sqrt(p * (1 - p) / n)              # standard error of the proportion under the national rate
z &lt;- (rate - p) / se
cat(sprintf("rate = %.4f; SE = %.6f; z = %.2f\n", rate, se, z))
cat(sprintf("P(X ≥ k), exact binomial = %.1e\n", pbinom(k - 1, n, p, lower.tail = FALSE)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">expected: 1.9899
P(X ≤ 6) = 0.9976
P(X ≥ 7) = 0.0024
upper 99.8% limit: 7 of 21 
rate = 0.1035; SE = 0.000816; z = 10.67
P(X ≥ k), exact binomial = 3.4e-26</pre>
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
    <pre><code>from math import sqrt
from scipy.stats import binom

p = 240_434 / 2_537_308                  # national low birth weight rate

# Entre Rios do Sul (RS): 7 low-weight births out of 21
n, k = 21, 7
print(f"expected: {n * p:.4f}")
print(f"P(X ≤ 6) = {binom.cdf(k - 1, n, p):.4f}")
print(f"P(X ≥ 7) = {binom.sf(k - 1, n, p):.4f}")
print("upper 99.8% limit:", int(binom.ppf(0.999, n, p)), "of", n)

# São Paulo (SP): 13,318 out of 128,717, normal approximation
n, k = 128_717, 13_318
rate = k / n
se = sqrt(p * (1 - p) / n)               # standard error of the proportion under the national rate
z = (rate - p) / se
print(f"rate = {rate:.4f}; SE = {se:.6f}; z = {z:.2f}")
print(f"P(X ≥ k), exact binomial = {binom.sf(k - 1, n, p):.1e}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">expected: 1.9899
P(X ≤ 6) = 0.9976
P(X ≥ 7) = 0.0024
upper 99.8% limit: 7 of 21
rate = 0.1035; SE = 0.000816; z = 10.67
P(X ≥ k), exact binomial = 3.4e-26</pre>
</div>
  </div>
</div>

The numbers match the hand calculations: $P(X \ge 7) = 0.0024$, an upper limit of 7 cases out of 21, and $z = 10.67$ for São Paulo.

## 8) What the funnel does not tell you

- **Outside the funnel does not mean worse care.** The funnel says the rate is unlikely to be chance. The cause may lie in the population (mothers' age, twin pregnancies, living conditions), in access to prenatal care, in the quality of the records or in something else. Telling these explanations apart takes other data.
- **Inside the funnel does not mean all is well.** With 21 births, the funnel is so wide that only a huge difference would get out. A small municipality can have a real problem and still sit inside. The funnel detects little where there is little data.
- **Many municipalities, many tests.** Looking at 5,569 municipalities means running 5,569 tests. With 99.8% limits, about 6 fall outside by sheer bad luck. That is why I did not use 95% limits: with them, 564 municipalities would be outside, against about 187 expected by chance alone: a third of the total. With 99.8%, 126 are outside against 6 expected, under 5%. This is the problem of multiple comparisons ([an example, in Portuguese](/bh-fdr-contraexemplo/)).
- **The binomial is a simplification.** It assumes independent births and the same chance for everyone. Twins produce two records from the same delivery, which are not independent. And the real chance varies between mothers and between municipalities; that is what the overdispersion picks up. Because of it, the binomial limits are too narrow for large municipalities: being outside the funnel means "different from the national rate beyond what chance explains", not "unusual among municipalities of the same size". Dealing with overdispersion, as Spiegelhalter discusses [5], widens the limits, and large municipalities that are outside now may move inside.
- **Low birth weight mixes prematurity and restricted growth** [4]. Two equal rates can hide different mixes. Gestational age, which is also in SINASC, would help separate them.
- **Record quality.** 268 records have no weight. Five show 7,000 g or more, almost certainly a typing error. They count as "not low weight". Removing them would change the national rate only in the seventh decimal place; even if all five were actually low birth weight babies, it would go from 0.094759 to 0.094761. The effect is negligible, but it is a reminder that administrative data have errors.
- **A single year.** For a small municipality, pooling several years raises $n$ and narrows the funnel. With one year, almost all the small ones stay inside for lack of information.
- **Regions.** In the dashboard, the Southeast (10.14%) comes out above the North (8.70%). This dashboard does not explain the difference, and it may reflect health as much as record-keeping and access to services. Do not draw a causal conclusion from it.

This post uses aggregated public data to discuss a statistical method. It is not meant to assess anyone's pregnancy; questions about a baby's weight are for a health professional.

## Summary

- In 2023, 9.48% of the 2,537,308 live births with a recorded weight in Brazil were under 2,500 g (SINASC).
- Ranking municipalities by rate misleads: 529 of the 556 municipalities at the extremes (top 5% and bottom 5%) have fewer than 134 births, the median.
- The reason is the standard error $\sqrt{p(1-p)/n}$: with a small $n$, the rate swings a lot by chance alone.
- The top of the ranking, Entre Rios do Sul (7 out of 21, 33.3%), sits inside the funnel: $P(X \ge 7) = 0.24\%$ under the national rate. São Paulo (10.35%) falls outside, with $z = 10.67$.
- The funnel plot compares each municipality with what chance allows for its size. 126 municipalities fall outside, against about 6 expected: there is real variation, but the funnel does not tell you the cause.

## References

1. DATASUS. *SINASC: Live Birth Information System. Data files by place of residence (DNRES), 2023* (in Portuguese). Available at: <ftp://ftp.datasus.gov.br/dissemin/publicos/SINASC/1996_/Dados/DNRES/>. Accessed 6 Dec 2026.
2. DATASUS. *Nascidos vivos: Brasil* (TabNet, in Portuguese). Available at: <https://tabnet.datasus.gov.br/cgi/deftohtm.exe?sinasc/cnv/nvuf.def>. Accessed 6 Dec 2026.
3. IBGE. *Localities API* (v1), list of municipalities. Available at: <https://servicodados.ibge.gov.br/api/v1/localidades/municipios>. Accessed 6 Dec 2026.
4. World Health Organization. *Low birth weight* (Nutrition Landscape Information System). Available at: <https://www.who.int/data/nutrition/nlis/info/low-birth-weight>. Accessed 6 Dec 2026.
5. Spiegelhalter, D. J. (2005). Funnel plots for comparing institutional performance. *Statistics in Medicine*, 24(8), 1185–1202. <https://doi.org/10.1002/sim.1970>
6. Bertuzzi, D. *MicroSUS.jl*. Julia package to download and read DATASUS microdata. Available at: <https://github.com/dantebertuzzi/MicroSUS.jl>. Accessed 6 Dec 2026.
