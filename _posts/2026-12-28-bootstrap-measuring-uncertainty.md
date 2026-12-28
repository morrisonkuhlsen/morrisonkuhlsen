---
layout: post
image: /assets/images/capa-bootstrap.avif
title: "Bootstrap: how to measure uncertainty when there is no formula"
categories: [STATISTICS, INFERENCE, JULIA]
tags: [Statistics, Inference, Simulation, Julia, R, Python, Lean]
lang: en
ref: bootstrap-incerteza
author: dante-bertuzzi
description: "No formula for the standard error of a median or ratio? The bootstrap resamples your own data. Exact 256-resample math, the 1/e rule, and when it fails."
mathjax: true
slug: bootstrap-measuring-uncertainty
---

If you want to measure the uncertainty of a sample **mean**, every statistics course hands you a ready-made formula: the standard error is $\frac{s}{\sqrt{n}}$ (see [Polling margin of error](/polling-margin-of-error-sampling/) and [Desvio padrão x Erro padrão](/desvio-padrao-x-erro-padrao-qual-a-diferenca/) (in Portuguese)). What if you need the standard error of the **median** of heavily skewed delivery times? Or the standard error of a car's overall fuel economy, computed as the **ratio** of total kilometers to total liters? Then the simple formula disappears.

In 1979, Bradley Efron published an idea that looks like cheating at first glance: if the sample is the best picture we have of the population, **treat the sample as if it were the population** and draw new samples from it, **with replacement**, of the same size $n$. He named the method the **bootstrap** — a nod to the English idiom *pull oneself up by one's bootstraps*, because the sample uses itself to estimate its own uncertainty (Efron, 1979).

In this post you will see how the bootstrap works in four steps, the **exact hand calculation** over all $4^4 = 256$ resamples of a 4-number sample (with no randomness at all), an unexpected link to [the secretary problem](/secretary-problem/) — why about $\frac{1}{e} \approx 36.8\%$ of the data are left out of every resample —, two practical examples (median and ratio) in Julia, R and Python, and the most important part: **when the bootstrap fails**.

---

## 1) The idea in four steps

You have a sample $x_1, x_2, \dots, x_n$ of size $n$, drawn from an unknown population, and you compute a statistic of interest $\hat{\theta}$ (it can be the mean, the median, a percentile, a ratio, a correlation).

If we could go back to the population and collect thousands of fresh samples of size $n$, we would see how much $\hat{\theta}$ varies from sample to sample. Since we usually have only **one** sample, the bootstrap mimics that process by replacing the unknown population with the **empirical distribution** $\hat{F}$ — the distribution that assigns probability $\frac{1}{n}$ to each of the $n$ observed values:

1. **Draw with replacement** $n$ values from your own sample. Because we draw with replacement, some values appear two or three times and others do not appear at all. The result is a **resample** $x^*_1, x^*_2, \dots, x^*_n$.
2. **Compute the same statistic** on that resample: call the number you get $\hat{\theta}^*_1$.
3. **Repeat $B$ times** (in practice, $B = 10{,}000$ is usually plenty), obtaining $\hat{\theta}^*_1, \hat{\theta}^*_2, \dots, \hat{\theta}^*_B$.
4. **Measure the spread:** the standard deviation of those $B$ numbers is the **bootstrap standard error**; and the range from their 2.5th percentile to their 97.5th percentile is the 95% **percentile confidence interval** (Efron & Tibshirani, 1993).

Two things the bootstrap does **not** do: it does not create new data, and it does not fix a small or biased sample. It only extracts from the existing sample a measure of the variation that comes from sampling.

## 2) The exact bootstrap, by hand: 4 numbers and all 256 resamples

The bootstrap is almost always introduced as a random simulation. Yet for a small sample, **there is no randomness at all**: we can list every possible resample and compute the exact answer.

Take an **illustrative** sample of $n = 4$ service times, in minutes:

$$x = (2,\; 4,\; 6,\; 20)$$

It was chosen with one high value (20) so that the mean and the median tell very different stories:

- **Mean:** $\bar{x} = \frac{2 + 4 + 6 + 20}{4} = \frac{32}{4} = 8\text{ min}$.
- **Median:** average of the two middle values, $M = \frac{4 + 6}{2} = 5\text{ min}$.

How many ordered resamples of size 4 exist when drawing with replacement? Each of the 4 slots can hold any of the 4 numbers in the sample:

$$4 \times 4 \times 4 \times 4 = 4^4 = 256\text{ resamples}$$

Because the draws are independent and each value has probability $\frac{1}{4}$, all 256 resamples are equally likely: each has probability $\frac{1}{256}$.

### 2.1) First, a sanity check: the mean

For the mean, we already know how to compute the sample's variance in two ways. The deviations of $x = (2,\; 4,\; 6,\; 20)$ from $\bar{x} = 8$ are $-6,\; -4,\; -2$ and $+12$. The squares of those deviations are:

$$(-6)^2 + (-4)^2 + (-2)^2 + 12^2 = 36 + 16 + 4 + 144 = 200\text{ min}^2$$

- **Sample variance** (divisor $n - 1 = 3$): $s^2 = \frac{200}{3} \approx 66.6667\text{ min}^2$. By the classical formula, the estimated standard error of the mean is:

$$SE_{\text{classical}}(\bar{X}) = \sqrt{\frac{s^2}{n}} = \sqrt{\frac{200}{3 \cdot 4}} = \sqrt{\frac{50}{3}} \approx 4.0825\text{ min}$$

- **Variance of the empirical distribution** $\hat{F}$ (divisor $n = 4$): $\hat{\sigma}^2 = \frac{200}{4} = 50\text{ min}^2$.

What happens when we compute the mean of **each of the 256 resamples**? Because each draw is independent from $\hat{F}$, the average of the 256 bootstrap means is exactly $E[\bar{X}^*] = \bar{x} = 8\text{ min}$, and the exact variance across all 256 resamples is exactly $\frac{\hat{\sigma}^2}{n}$:

$$\text{Var}^*(\bar{X}^*) = \frac{\hat{\sigma}^2}{n} = \frac{50}{4} = \frac{25}{2} = 12.5\text{ min}^2$$

$$SE_{\text{boot}}(\bar{X}) = \sqrt{12.5} \approx 3.5355\text{ min}$$

Notice the detail revealed by the exact calculation: $3.5355\text{ min}$ is slightly smaller than the classical $4.0825\text{ min}$. That is not an arithmetic mistake. For any sample of size $n \ge 2$ with sum of squared deviations $S$, the bootstrap resamples from $\hat{F}$ (which divides by $n$), whereas the classical estimator uses $s^2$ (which divides by $n - 1$):

$$\frac{S}{n^2} = \frac{n - 1}{n} \cdot \frac{S}{n(n - 1)}$$

With $n = 4$, the factor is $\sqrt{\frac{3}{4}} \approx 0.8660$, a 13.4% reduction. With $n = 100$, $\sqrt{\frac{99}{100}} \approx 0.9950$: the difference practically vanishes.

### 2.2) Now, where no simple formula exists: the median

In a resample of 4 numbers drawn from $\{2,\; 4,\; 6,\; 20\}$, the median is the average of the two middle values after sorting. Since all four numbers in the sample are even, every possible median is an integer — and there are only **9 possible values** ($2, 3, 4, 5, 6, 11, 12, 13$ and $20$).

For instance, the median equals **2** precisely when 2 appears at least 3 times: there is 1 resample with four 2s (`2, 2, 2, 2`) and $4 \times 3 = 12$ resamples with three 2s and one of the other three values (4 positions for the odd one out $\times$ 3 choices for it), giving $1 + 12 = 13$ resamples in total. By the same symmetry, the median equals **20** in 13 resamples.

Enumerating all 256 resamples (checked by the code in section 4 and by the Lean proof) gives the exact distribution of the bootstrap median:

| Median $m$ (min) | Count $c$ (out of 256) | Probability $c / 256$ | $c \cdot m$ | $m^2$ | $c \cdot m^2$ |
|---:|---:|---:|---:|---:|---:|
| 2 | 13 | 0.0508 | 26 | 4 | 52 |
| 3 | 30 | 0.1172 | 90 | 9 | 270 |
| 4 | 55 | 0.2148 | 220 | 16 | 880 |
| 5 | 54 | 0.2109 | 270 | 25 | 1,350 |
| 6 | 37 | 0.1445 | 222 | 36 | 1,332 |
| 11 | 6 | 0.0234 | 66 | 121 | 726 |
| 12 | 18 | 0.0703 | 216 | 144 | 2,592 |
| 13 | 30 | 0.1172 | 390 | 169 | 5,070 |
| 20 | 13 | 0.0508 | 260 | 400 | 5,200 |
| **Total** | **256** | **1.0000** | **1,760** | — | **17,472** |

Now we compute the exact mean and standard error of the bootstrap median, one operation per line.

**1. Expected value of the bootstrap median ($E[M^*]$):**

$$E[M^*] = \frac{\sum c \cdot m}{256} = \frac{1{,}760}{256} = \frac{55}{8} = 6.875\text{ min}$$

(dividing numerator and denominator by 32).

**2. Second moment ($E[(M^*)^2]$):**

$$E[(M^*)^2] = \frac{\sum c \cdot m^2}{256} = \frac{17{,}472}{256} = \frac{273}{4} = 68.25\text{ min}^2$$

(dividing numerator and denominator by 64).

**3. Exact variance ($\text{Var}^*(M^*) = E[(M^*)^2] - (E[M^*])^2$):**

$$
\begin{aligned}
\text{Var}^*(M^*) &= \frac{273}{4} - \left(\frac{55}{8}\right)^2 \\
&= \frac{273}{4} - \frac{3{,}025}{64} \\
&= \frac{4{,}368}{64} - \frac{3{,}025}{64} \\
&= \frac{1{,}343}{64} = 20.984375\text{ min}^2
\end{aligned}
$$

**4. Exact bootstrap standard error of the median:**

$$SE_{\text{boot}}(M) = \sqrt{\frac{1{,}343}{64}} = \frac{\sqrt{1{,}343}}{8} \approx 4.5809\text{ min}$$

**Interpretation.** Two facts stand out from this calculation. First, the bootstrap standard error of the median ($4.58\text{ min}$) is **larger** than that of the mean ($3.54\text{ min}$) — not because the median is worse in general, but because with $n = 4$ and a huge jump from 6 to 20, whenever 20 is drawn two or more times (which happens in $6 + 18 + 30 + 13 = 67$ of the 256 resamples, or 26.2% of the time), the median leaps from 6 straight to 11, 12, 13 or 20. Second, the mean of the bootstrap medians ($6.875\text{ min}$) sits well above the original median ($5\text{ min}$), reflecting that extreme skewness in a tiny sample.

## 3) The link to the secretary problem: why 36.8% are left out

In a resample of size $n$, you make $n$ independent draws **with replacement** from the $n$ original observations. What is the chance that one specific observation — say, the first observation $x_1$ — is **never drawn**?

**Conditions:** $n \ge 1$ observations; each of the $n$ draws picks every observation with probability $\frac{1}{n}$, independently.

1. In a **single** draw, the chance of **not** picking $x_1$ is $1 - \frac{1}{n}$ (by the complement rule).
2. Because the $n$ draws are independent, the chance of not picking $x_1$ in **any** of the $n$ draws is the product of those chances (by the multiplication rule):

$$P(x_1 \text{ is left out}) = \left(1 - \frac{1}{n}\right)^n$$

**Checking with $n = 4$:**

$$P(x_1 \text{ is left out}) = \left(1 - \frac{1}{4}\right)^4 = \left(\frac{3}{4}\right)^4 = \frac{3^4}{4^4} = \frac{81}{256} = 0.31640625$$

Exactly **81 of the 256 resamples** (31.64%) omit the value 2. By linearity of expectation, the average number of omitted observations in a resample of size 4 is $4 \cdot \frac{81}{256} = \frac{81}{64} = 1.265625$.

What happens as $n$ grows? The table below is computed directly from the formula:

| Sample size ($n$) | Chance of being left out: $(1 - 1/n)^n$ | Chance of appearing at least once |
|---:|---:|---:|
| 4 | 0.3164 | 0.6836 |
| 10 | 0.3487 | 0.6513 |
| 20 | 0.3585 | 0.6415 |
| 50 | 0.3642 | 0.6358 |
| 100 | 0.3660 | 0.6340 |
| 1,000 | 0.3677 | 0.6323 |
| **Limit ($n \to \infty$)** | **$1/e \approx 0.3679$** | **$1 - 1/e \approx 0.6321$** |

As $n$ gets large, $\left(1 - \frac{1}{n}\right)^n$ converges to $\frac{1}{e} = 0.367879\ldots$, and for every $n \ge 1$ it is always less than or equal to $\frac{1}{e}$ (both proved in Lean at the end of this post).

**The link to the secretary problem.** This is the exact same $\frac{1}{e} \approx 36.8\%$ that appeared in [the secretary problem](/secretary-problem/)! There, it was the optimal fraction of candidates to watch before choosing; here, it is the fraction of observations left **out** of every large bootstrap resample (known as *out-of-bag* observations in methods like bagging and random forests). Consequently, every large resample contains about $1 - \frac{1}{e} \approx 63.2\%$ of the distinct original data points, with the remaining slots filled by repeats.

Keep that **63.2%** in mind: it returns in section 5 to explain one of the most famous failures of the bootstrap.

## 4) Checking the exact calculation and applying it to two practical cases

Once $n$ passes 10, listing all $n^n$ resamples becomes impossible ($20^{20}$ exceeds $10^{26}$). That is where drawing $B$ random resamples (for example, $B = 10{,}000$) comes in. First, let us check in code that drawing $B = 10{,}000$ resamples agrees with our exact 256-resample calculation for $n = 4$.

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
    <pre><code>using Statistics, Random, Printf

# Exact bootstrap (all 4^4 = 256 resamples) vs. simulated (B = 10_000)
sample_data = [2.0, 4.0, 6.0, 20.0]
n = length(sample_data)

exact_means = Float64[]
exact_medians = Float64[]
for a in sample_data, b in sample_data, c in sample_data, d in sample_data
    resample = [a, b, c, d]
    push!(exact_means, mean(resample))
    push!(exact_medians, median(resample))
end

# Standard deviation over the full exact distribution (divisor N = 256, corrected = false)
se_mean_exact = std(exact_means; corrected = false)
se_median_exact = std(exact_medians; corrected = false)

Random.seed!(123)
B = 10_000
sim_means = Vector{Float64}(undef, B)
sim_medians = Vector{Float64}(undef, B)
for b in 1:B
    resample = rand(sample_data, n)
    sim_means[b] = mean(resample)
    sim_medians[b] = median(resample)
end

@printf("Mean   — exact (256): SE = %.4f | simulated (%d): SE = %.4f\n",
        se_mean_exact, B, std(sim_means))
@printf("Median — exact (256): SE = %.4f | simulated (%d): SE = %.4f\n",
        se_median_exact, B, std(sim_medians))
@printf("Classical s/sqrt(n) formula for the mean: %.4f\n", std(sample_data) / sqrt(n))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Mean   — exact (256): SE = 3.5355 | simulated (10000): SE = 3.5717
Median — exact (256): SE = 4.5809 | simulated (10000): SE = 4.6311
Classical s/sqrt(n) formula for the mean: 4.0825</pre>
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
    <pre><code># Exact bootstrap (all 4^4 = 256 resamples) vs. simulated (B = 10000)
sample_data &lt;- c(2, 4, 6, 20)
n &lt;- length(sample_data)

grid &lt;- expand.grid(sample_data, sample_data, sample_data, sample_data)
exact_means &lt;- rowMeans(grid)
exact_medians &lt;- apply(grid, 1, median)

# Standard deviation over the full exact distribution (divisor N = 256)
sd_pop &lt;- function(v) sqrt(mean((v - mean(v))^2))
se_mean_exact &lt;- sd_pop(exact_means)
se_median_exact &lt;- sd_pop(exact_medians)

set.seed(123)
B &lt;- 10000
sim_means &lt;- numeric(B)
sim_medians &lt;- numeric(B)
for (b in seq_len(B)) {
  resample &lt;- sample(sample_data, n, replace = TRUE)
  sim_means[b] &lt;- mean(resample)
  sim_medians[b] &lt;- median(resample)
}

cat(sprintf("Mean   — exact (256): SE = %.4f | simulated (%d): SE = %.4f\n",
            se_mean_exact, B, sd(sim_means)))
cat(sprintf("Median — exact (256): SE = %.4f | simulated (%d): SE = %.4f\n",
            se_median_exact, B, sd(sim_medians)))
cat(sprintf("Classical s/sqrt(n) formula for the mean: %.4f\n", sd(sample_data) / sqrt(n)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Mean   — exact (256): SE = 3.5355 | simulated (10000): SE = 3.5604
Median — exact (256): SE = 4.5809 | simulated (10000): SE = 4.5980
Classical s/sqrt(n) formula for the mean: 4.0825</pre>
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
    <pre><code>import itertools
import numpy as np

# Exact bootstrap (all 4^4 = 256 resamples) vs. simulated (B = 10_000)
sample_data = np.array([2.0, 4.0, 6.0, 20.0])
n = len(sample_data)

all_resamples = np.array(list(itertools.product(sample_data, repeat=n)))
exact_means = all_resamples.mean(axis=1)
exact_medians = np.median(all_resamples, axis=1)

# Standard deviation over the full exact distribution (divisor N = 256, ddof = 0)
se_mean_exact = np.std(exact_means, ddof=0)
se_median_exact = np.std(exact_medians, ddof=0)

rng = np.random.default_rng(123)
B = 10_000
resamples = rng.choice(sample_data, size=(B, n), replace=True)
sim_means = resamples.mean(axis=1)
sim_medians = np.median(resamples, axis=1)

print(f"Mean   — exact (256): SE = {se_mean_exact:.4f} | simulated ({B}): SE = {np.std(sim_means, ddof=1):.4f}")
print(f"Median — exact (256): SE = {se_median_exact:.4f} | simulated ({B}): SE = {np.std(sim_medians, ddof=1):.4f}")
print(f"Classical s/sqrt(n) formula for the mean: {np.std(sample_data, ddof=1) / np.sqrt(n):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Mean   — exact (256): SE = 3.5355 | simulated (10000): SE = 3.5233
Median — exact (256): SE = 4.5809 | simulated (10000): SE = 4.5335
Classical s/sqrt(n) formula for the mean: 4.0825</pre>
</div>
  </div>
</div>

In all three languages, the exact values match the hand calculation (`3.5355`, `4.5809` and `4.0825`). The simulated values differ slightly in the second decimal place (because Julia, R and Python use different random number generators) and sit close to the exact value.

Now let us turn to **two cases where the bootstrap shines**, using **illustrative** samples of $n = 20$ observations:

1. **Median of delivery times (in minutes):** the sample is right-skewed, with a few long delays (62 and 96 min). The mean is 28.50 min, while the median is 21.50 min. What are the standard error and 95% percentile confidence interval of that median?
2. **Ratio of means (overall fuel economy in km/L):** we have 20 illustrative refuelings with liters bought ($x_i$) and kilometers driven ($y_i$). Overall fuel economy for the period is the ratio $\hat{R} = \frac{\sum y_i}{\sum x_i} = \frac{8{,}818}{744} \approx 11.852\text{ km/L}$. One crucial rule here: **we resample the pairs $(x_i, y_i)$ together** (using the same sampled index), keeping each refueling's liters and kilometers paired.

The quantiles below use the Type 7 linear interpolation method, which is the default in Julia, R and NumPy.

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
    <pre><code>using Statistics, Random, Printf

# 1) Median of 20 illustrative delivery times (in minutes)
times = [11, 14, 15, 16, 17, 18, 18, 19, 20, 21,
         22, 24, 25, 27, 29, 33, 38, 45, 62, 96]

# 2) Ratio of means: overall fuel economy (km/L) across 20 illustrative refuelings
liters = [32.0, 41.5, 28.0, 45.0, 38.5, 30.0, 44.0, 36.0, 40.0, 25.5,
          47.0, 35.0, 39.0, 42.5, 31.0, 46.0, 33.5, 37.0, 43.0, 29.5]
km     = [384.0, 481.0, 350.0, 513.0, 458.0, 369.0, 502.0, 428.0, 468.0, 321.0,
          536.0, 424.0, 460.0, 497.0, 381.0, 524.0, 409.0, 440.0, 507.0, 366.0]

Random.seed!(123)
B = 10_000
n_t = length(times)
n_a = length(liters)

med_boot = [median(rand(times, n_t)) for _ in 1:B]
# Resample the (liters, km) pairs together using the same index vector
ratio_boot = Float64[]
for _ in 1:B
    idx = rand(1:n_a, n_a)
    push!(ratio_boot, sum(km[idx]) / sum(liters[idx]))
end

ci_med = quantile(med_boot, [0.025, 0.975])
ci_ratio = quantile(ratio_boot, [0.025, 0.975])

@printf("Times (n = %d): mean = %.2f min, median = %.2f min\n",
        n_t, mean(times), median(times))
@printf("  Median — bootstrap SE = %.2f min | 95%% percentile CI = [%.2f, %.2f] min\n",
        std(med_boot), ci_med[1], ci_med[2])

obs_ratio = sum(km) / sum(liters)
@printf("Fuel economy (n = %d): observed ratio = %.3f km/L\n", n_a, obs_ratio)
@printf("  Ratio  — bootstrap SE = %.3f km/L | 95%% percentile CI = [%.3f, %.3f] km/L\n",
        std(ratio_boot), ci_ratio[1], ci_ratio[2])</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Times (n = 20): mean = 28.50 min, median = 21.50 min
  Median — bootstrap SE = 2.76 min | 95% percentile CI = [18.00, 28.00] min
Fuel economy (n = 20): observed ratio = 11.852 km/L
  Ratio  — bootstrap SE = 0.080 km/L | 95% percentile CI = [11.707, 12.018] km/L</pre>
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
    <pre><code># 1) Median of 20 illustrative delivery times (in minutes)
times &lt;- c(11, 14, 15, 16, 17, 18, 18, 19, 20, 21,
           22, 24, 25, 27, 29, 33, 38, 45, 62, 96)

# 2) Ratio of means: overall fuel economy (km/L) across 20 illustrative refuelings
liters &lt;- c(32.0, 41.5, 28.0, 45.0, 38.5, 30.0, 44.0, 36.0, 40.0, 25.5,
            47.0, 35.0, 39.0, 42.5, 31.0, 46.0, 33.5, 37.0, 43.0, 29.5)
km     &lt;- c(384.0, 481.0, 350.0, 513.0, 458.0, 369.0, 502.0, 428.0, 468.0, 321.0,
            536.0, 424.0, 460.0, 497.0, 381.0, 524.0, 409.0, 440.0, 507.0, 366.0)

set.seed(123)
B &lt;- 10000
n_t &lt;- length(times)
n_a &lt;- length(liters)

med_boot &lt;- replicate(B, median(sample(times, n_t, replace = TRUE)))
# Resample the (liters, km) pairs together using the same index vector
ratio_boot &lt;- replicate(B, {
  idx &lt;- sample.int(n_a, n_a, replace = TRUE)
  sum(km[idx]) / sum(liters[idx])
})

ci_med &lt;- quantile(med_boot, c(0.025, 0.975))
ci_ratio &lt;- quantile(ratio_boot, c(0.025, 0.975))

cat(sprintf("Times (n = %d): mean = %.2f min, median = %.2f min\n",
            n_t, mean(times), median(times)))
cat(sprintf("  Median — bootstrap SE = %.2f min | 95%% percentile CI = [%.2f, %.2f] min\n",
            sd(med_boot), ci_med[1], ci_med[2]))

obs_ratio &lt;- sum(km) / sum(liters)
cat(sprintf("Fuel economy (n = %d): observed ratio = %.3f km/L\n", n_a, obs_ratio))
cat(sprintf("  Ratio  — bootstrap SE = %.3f km/L | 95%% percentile CI = [%.3f, %.3f] km/L\n",
            sd(ratio_boot), ci_ratio[1], ci_ratio[2]))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Times (n = 20): mean = 28.50 min, median = 21.50 min
  Median — bootstrap SE = 2.76 min | 95% percentile CI = [18.00, 28.00] min
Fuel economy (n = 20): observed ratio = 11.852 km/L
  Ratio  — bootstrap SE = 0.079 km/L | 95% percentile CI = [11.708, 12.016] km/L</pre>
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

# 1) Median of 20 illustrative delivery times (in minutes)
times = np.array([11, 14, 15, 16, 17, 18, 18, 19, 20, 21,
                  22, 24, 25, 27, 29, 33, 38, 45, 62, 96], dtype=float)

# 2) Ratio of means: overall fuel economy (km/L) across 20 illustrative refuelings
liters = np.array([32.0, 41.5, 28.0, 45.0, 38.5, 30.0, 44.0, 36.0, 40.0, 25.5,
                   47.0, 35.0, 39.0, 42.5, 31.0, 46.0, 33.5, 37.0, 43.0, 29.5])
km     = np.array([384.0, 481.0, 350.0, 513.0, 458.0, 369.0, 502.0, 428.0, 468.0, 321.0,
                   536.0, 424.0, 460.0, 497.0, 381.0, 524.0, 409.0, 440.0, 507.0, 366.0])

rng = np.random.default_rng(123)
B = 10_000
n_t = len(times)
n_a = len(liters)

med_boot = np.median(rng.choice(times, size=(B, n_t), replace=True), axis=1)
# Resample the (liters, km) pairs together using the same index vector
idx = rng.integers(0, n_a, size=(B, n_a))
ratio_boot = km[idx].sum(axis=1) / liters[idx].sum(axis=1)

ci_med = np.quantile(med_boot, [0.025, 0.975])
ci_ratio = np.quantile(ratio_boot, [0.025, 0.975])

print(f"Times (n = {n_t}): mean = {times.mean():.2f} min, median = {np.median(times):.2f} min")
print(f"  Median — bootstrap SE = {np.std(med_boot, ddof=1):.2f} min | 95% percentile CI = [{ci_med[0]:.2f}, {ci_med[1]:.2f}] min")

obs_ratio = km.sum() / liters.sum()
print(f"Fuel economy (n = {n_a}): observed ratio = {obs_ratio:.3f} km/L")
print(f"  Ratio  — bootstrap SE = {np.std(ratio_boot, ddof=1):.3f} km/L | 95% percentile CI = [{ci_ratio[0]:.3f}, {ci_ratio[1]:.3f}] km/L")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Times (n = 20): mean = 28.50 min, median = 21.50 min
  Median — bootstrap SE = 2.73 min | 95% percentile CI = [18.00, 28.00] min
Fuel economy (n = 20): observed ratio = 11.852 km/L
  Ratio  — bootstrap SE = 0.080 km/L | 95% percentile CI = [11.704, 12.019] km/L</pre>
</div>
  </div>
</div>

<figure>
  <img src="/assets/images/bootstrap-mediana-en.png" alt="Two side-by-side bar charts: on the left, the exact bootstrap distribution of the median for n = 4 (256 resamples) showing bars at the 9 possible values with vertical lines at the original median 5 and bootstrap mean 6.88; on the right, the bootstrap distribution of the median of 20 delivery times over 10,000 resamples, highlighting in blue the values inside the 95% percentile confidence interval from 18 to 28 minutes.">
  <figcaption>Figure 1: On the left, the exact distribution of the median across all 256 resamples of (2, 4, 6, 20), where the gap up to 20 pulls the bootstrap mean (6.88 min) well above the original median (5 min). On the right, the bootstrap distribution of the median for the 20 illustrative delivery times (B = 10,000): notice the asymmetry of the 95% percentile confidence interval, [18, 28] min (3.5 min below 21.5, but 6.5 min above).</figcaption>
</figure>

**Interpretation.** For the 20 delivery times, the estimated median is 21.50 min, with a bootstrap standard error of about 2.76 min and a 95% percentile confidence interval of `[18.00, 28.00]` min — notice that it is **asymmetric**, capturing the long tail of late deliveries in a way a symmetric $\hat{\theta} \pm 1.96 \cdot SE$ interval would not. For fuel economy, the overall ratio is 11.852 km/L, with a standard error of 0.080 km/L and a 95% interval of `[11.71, 12.02]` km/L.

**What the interval does not say.** Even when built by resampling, a 95% confidence interval is still a statement about the **method**, not a 95% probability that the true parameter lies inside this particular interval. The right reading is: if we repeated the data collection and the interval calculation many times, roughly 95% of those intervals would cover the true population value (approximately — in small or heavily skewed samples, the plain percentile method can cover less than 95%; refinements such as BCa intervals reduce that issue, see Efron & Tibshirani, 1993). To try the method on your own numbers without installing anything, use the site's [interactive Bootstrap calculator](/en/formulas/bootstrap.html) right in the browser.

## 5) When the bootstrap fails

The bootstrap is versatile, but it is not magic. There are well-known situations where it breaks down — and in some of them, even raising $n$ to ten thousand will not save it.

### 5.1) The maximum (and minimum) of a bounded distribution

Suppose you draw $n = 50$ numbers from a $\text{Uniform}(0, 1)$ distribution and want to estimate the uncertainty of the sample **maximum** (for example, to estimate an unknown upper bound $\theta$ of $\text{Uniform}(0, \theta)$). This is the classic counterexample analyzed by Bickel and Freedman (1981).

The reason it fails is the **exact same $1 - 1/e$ from section 3**. When all $n$ observations are distinct, the largest observed value $x_{(n)}$ appears at least once in a resample with exact probability:

$$P(\max^* = x_{(n)}) = 1 - \left(1 - \frac{1}{n}\right)^n$$

For $n = 50$, that is $1 - (49/50)^{50} \approx 63.58\%$; as $n \to \infty$, it converges to $1 - \frac{1}{e} \approx 63.21\%$. Moreover, no resample can ever produce a value **above** $x_{(n)}$, because every draw comes from the sample itself. The result is a bootstrap distribution that piles ~63% of its mass onto a single point and assigns **zero** probability to anything above $x_{(n)}$, whereas the true maximum is continuous and frequently exceeds the observed maximum.

<figure>
  <img src="/assets/images/bootstrap-falha-maximo-en.png" alt="Two side-by-side plots comparing the maximum of 50 observations from Uniform(0, 1): on the left, the continuous true density 50x^49 with 35.1% of its area above the observed maximum 0.9914; on the right, the discrete bootstrap distribution with 64.1% of resamples stuck right at 0.9914 and zero above it.">
  <figcaption>Figure 2: Where the bootstrap fails. For n = 50 draws from Uniform(0, 1), the observed maximum in the simulated sample (seed 123 in Julia) was 0.9914. In the true distribution (left), 35.1% of fresh samples would have a maximum above 0.9914. In the bootstrap distribution (right, B = 10,000), 64.1% of resamples are stuck right at 0.9914 and none go past it.</figcaption>
</figure>

### 5.2) Very small samples

With $n = 4$ or $n = 5$, the bootstrap can only recombine those few numbers. If the population has extreme values that never showed up in your tiny sample, no resample will invent them. Even when an extreme value does appear (like 20 in section 2), the bootstrap distribution comes in coarse jumps and percentile intervals tend to be too narrow.

### 5.3) Heavy tails (the mean of the Cauchy distribution)

Bootstrapping the mean requires the population variance to be finite. For the Cauchy distribution — whose tails are so heavy that neither its mean nor its variance exists — the sample mean does not settle down as $n$ grows. Across 5 independent samples of size $n = 50$ from $\text{Cauchy}(0, 1)$ in Julia (`Random.seed!(123)`, $B = 10{,}000$), the bootstrap standard error of the mean jumped between 0.55 and 2.01 from sample to sample, never converging to any fixed number. (For the **median** of a Cauchy distribution, the bootstrap works fine; the culprit here is the mean.)

### 5.4) Dependent data (time series and clusters)

Drawing individual observations with replacement assumes the data are independent. In a time series (daily temperatures, monthly sales), shuffling individual days destroys the dependence from one day to the next, and the bootstrap standard error is typically too small. The same applies to clustered data (students in the same classroom, patients in the same hospital). In those settings you must adapt the resampling unit — for example, resampling **blocks** of time (block bootstrap) or whole **clusters** (Davison & Hinkley, 1997).

## Summary

- The **bootstrap** estimates a statistic's uncertainty by resampling your own data **with replacement**, $B$ times, at the same sample size $n$.
- For small $n$, there is no randomness: for $n = 4$ on $(2,\; 4,\; 6,\; 20)$, all $4^4 = 256$ resamples give $SE_{\text{boot}}(\bar{X}) = \sqrt{12.5} \approx 3.5355\text{ min}$ (smaller than the classical $s/\sqrt{n} \approx 4.0825\text{ min}$ by the factor $\sqrt{(n-1)/n}$) and $SE_{\text{boot}}(M) = \sqrt{1{,}343/64} \approx 4.5809\text{ min}$.
- In each resample, the chance that a given observation is left out is $(1 - 1/n)^n \to 1/e \approx 36.8\%$ — the same $1/e$ as in the secretary problem — and about $63.2\%$ of the data appear at least once.
- For paired statistics (such as a ratio $\sum y_i / \sum x_i$), resample the **pairs** together.
- The bootstrap **fails** on boundary statistics (like the maximum, stuck at ~63.2% on the largest observed value), on tiny samples, on means of distributions without finite variance (Cauchy), and when resampling individual points of dependent data.

## Formal proofs

The claims in this post that always hold were verified in Lean 4 with Mathlib, in the file `provas/Provas/Bootstrap.lean` of the site's repository. The proofs cover: the count of all $4^4 = 256$ resamples of $(2,\; 4,\; 6,\; 20)$, the exact counts of all 9 median values, the exact mean and variance of the bootstrap mean ($8$ and $25/2$) and median ($55/8$ and $1{,}343/64$), the general relation $\frac{S}{n^2} = \frac{n-1}{n} \cdot \frac{S}{n(n-1)}$ for every $n \ge 2$, the inequality $(1 - 1/n)^n \le 1/e$ for every $n \ge 1$, the limit $\lim_{n \to \infty} (1 - 1/n)^n = 1/e$, and the exact count of resamples omitting an element ($(n-1)^n$) or hitting the observed maximum ($1 - (1 - 1/n)^n$) for every $n \ge 1$. The [Verified proofs](/en/verified-proofs) page lists every proof on the site, and the post [Lean: the language in which the computer checks your proof](/lean-language-computer-checks-your-proof/) explains how the checker works.

## References

- Bickel, P. J., & Freedman, D. A. (1981). Some Asymptotic Theory for the Bootstrap. *The Annals of Statistics*, 9(6), 1196–1217. DOI: <https://doi.org/10.1214/aos/1176345637>.
- Davison, A. C., & Hinkley, D. V. (1997). *Bootstrap Methods and Their Application*. Cambridge University Press.
- Efron, B. (1979). Bootstrap Methods: Another Look at the Jackknife. *The Annals of Statistics*, 7(1), 1–26. DOI: <https://doi.org/10.1214/aos/1176344552>.
- Efron, B., & Tibshirani, R. J. (1993). *An Introduction to the Bootstrap*. Chapman & Hall/CRC.
