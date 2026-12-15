---
layout: post
image: /assets/images/capa-mini-llm-en.avif
title: "The math inside an LLM: a 30,000-parameter model opened up, one computation at a time"
categories: [ARTIFICIAL INTELLIGENCE, PROBABILITY, JULIA]
tags: [LLM, Transformer, Julia, R, Python]
lang: en
ref: contas-dentro-de-um-llm
author: dante-bertuzzi
description: "A 30,000-parameter mini-LLM trained on this site and opened up in your browser: tokens, vectors, attention, softmax and temperature, with the math by hand."
mathjax: true
slug: the-math-inside-an-llm
---

When you write to an AI assistant, the answer shows up in pieces, as if someone were typing. In a way, someone is: the model picks a piece of text, appends it and picks the next one. Each pick is a **random draw**, made with probabilities that come out of a long chain of arithmetic: matrix multiplications, sums, means, standard deviations and exponentials.

I wanted to show that arithmetic for real, with no black box. Large models do not fit on a page: GPT-3, for example, has 175 billion adjustable numbers, the **parameters** (Brown et al., 2020). So I trained a tiny model, with the same kind of architecture (a *transformer*), on the Portuguese text of this site. It has 30,396 parameters, reads one character at a time and runs entirely in your browser. It is open on an interactive page, where every number is a real computation of that model and shows its own computation when you click it.

It writes badly, and that is part of the lesson: the arithmetic is the same as in large models, but with few numbers and little training text the result is approximate Portuguese. In this post you will see what goes in, what comes out and every step in between, with an attention computation done by hand with the model's own numbers, the code in Julia, R and Python, and what those probabilities do **not** say.

<figure>
  <a href="/en/formulas/mini-llm.html"><img src="/assets/images/painel-mini-llm-en.avif" alt="Dark dashboard of the mini-LLM: the text “a média aritmética é a soma dos”, the temperature control, the vector of each character as strips of blue and yellow squares, the attention wires and the next-character probabilities, with the space at 99.4%." width="1200" height="630" loading="lazy"></a>
  <figcaption>The dashboard on the <a href="/en/formulas/mini-llm.html">Mini-LLM, one computation at a time</a> page. There you change the text, pick the layer and the attention head, move the temperature, ask the model to write and click any number to see its full computation.</figcaption>
</figure>

Keep that page open next to this text: each section below says where, in the dashboard, the computation it talks about is.

## 1) What the model does

A **language model** does one thing only: it takes a text and returns a **probability distribution** for the next piece. In conditional-probability notation (the [conditional probability page](/en/probability/conditional-probability) explains the bar):

$$P(\text{next character} \mid \text{previous characters})$$

To write, it draws a character from that distribution, appends it to the text and repeats. A model that works this way, one step at a time and feeding its own output back as input, is called **autoregressive**; GPT-3 is described that way in the paper that introduced it (Brown et al., 2020).

Starting from the interactive page's initial text ("a média aritmética é a soma dos", Portuguese for "the arithmetic mean is the sum of the") at temperature 1, the "40 letters" button wrote, right after the page loaded:

> claramos dão clínia volto da protupos h

The words look Portuguese, with spaces in the right places and accents where they usually go, but almost none of them exist. That is what you should expect from a 30,000-parameter model that has seen 1.2 million characters.

## 2) Tokens

The piece the model reads and predicts is called a **token**. In this model, each token is a character: the 26 letters, the accented letters and ç, the digits, the space and some punctuation, **60 symbols** in all. To keep it at 60, I lowercased the text and replaced every character outside that list with a space.

Large models use pieces of words: "statistics" might become "statist" + "ics", for example (the exact split depends on the model). A common technique for choosing those pieces is byte pair encoding (BPE), adapted to text by Sennrich, Haddow and Birch (2016). The arithmetic that comes next is the same; only the size of the list changes.

## 3) From character to vector

The model does not compute with letters. Each of the 60 symbols has a row in a matrix $E$ with 60 rows and 32 columns: a vector of 32 numbers, the symbol's **embedding**. Each position in the window (the model reads up to 32 characters) has another row, in a 32 × 32 matrix $P$. The input vector at position $t$ is the sum of the two rows:

$$x_t = E[\text{character}_t] + P[t]$$

Nobody chose those numbers: they started out random and were adjusted during training. In the first column of the interactive page's dashboard, each strip of 32 small squares is an $x_t$; blue is positive, yellow is negative and gray is close to zero.

From there on, almost everything is **matrix multiplication**, the same as in the [matrices lesson](/en/elementary-math/matrices.html): a vector of 32 numbers times a 32 × 32 matrix gives another vector of 32, and each number in the result is a row times a column. The table below shows where the 30,396 parameters are.

| Piece | Size | Parameters |
|---|---|---:|
| Character embeddings, $E$ | 60 × 32 | 1,920 |
| Position embeddings, $P$ | 32 × 32 | 1,024 |
| Attention, per layer: $W_q, W_k, W_v, W_o$ and the added vectors | 4 × (32 × 32 + 32) | 4,224 |
| Per-position network, per layer: $W_1$ and $W_2$ with the added vectors | (32 × 128 + 128) + (128 × 32 + 32) | 8,352 |
| Normalizations, per layer (two, with scale and shift) | 2 × (32 + 32) | 128 |
| Final normalization | 32 + 32 | 64 |
| Output, $W_s$ and the added vector | 32 × 60 + 60 | 1,980 |
| **Total** (with the 2 layers) | | **30,396** |

The arithmetic: each layer has 4,224 + 8,352 + 128 = 12,704 parameters, and the two add up to 25,408. With the rest, 1,920 + 1,024 + 25,408 + 64 + 1,980 = 30,396.

## 4) Normalization: the z-score again

Before each step, every vector goes through a **layer normalization** (Ba, Kiros and Hinton, 2016). It is the good old [z-score](/en/formulas/z-score.html): subtract the mean of the 32 numbers and divide by the standard deviation.

$$\mu = \frac{1}{32}\sum_{i=1}^{32} x_i \qquad \sigma^2 = \frac{1}{32}\sum_{i=1}^{32} (x_i - \mu)^2 \qquad \hat{x}_i = \frac{x_i - \mu}{\sqrt{\sigma^2 + 0.00001}}$$

Two details for readers coming from statistics. The divisor is **32**, the population one, not 31: nothing is being estimated from a sample here, each vector is just being put on the same scale. And the 0.00001 inside the square root is only there so it never divides by zero. Then each coordinate gets a learned scale $g_i$ and shift $b_i$: $y_i = g_i \hat{x}_i + b_i$. In the dashboard, click the "Normalization" box to see this computation with the 32 numbers of a vector.

## 5) Attention, by hand

**Attention** is the only step in which a position uses the others (Vaswani et al., 2017). Each position computes three vectors from its normalized $x$, multiplying by three matrices: $q$ (the *query*), $k$ (the *key*) and $v$ (the *value*, the content). The weight that position $i$ gives to position $j$ comes from the dot product $q_i \cdot k_j$:

$$s_{ij} = \frac{q_i \cdot k_j}{\sqrt{d}} \qquad w_{ij} = \frac{e^{s_{ij}}}{\sum_{m \le i} e^{s_{im}}} \qquad \text{output}_i = \sum_{j \le i} w_{ij}\, v_j$$

Here $d$ is the length of $q$ and $k$ in each head. Each position only looks at itself and backward ($j \le i$): the model is trained to predict the future, so it cannot see it. In the computation, future positions get $-\infty$ before the softmax and weight zero after it. The model has 4 **heads** per layer, each with its own slice of 8 numbers of $q$, $k$ and $v$; the 4 outputs are joined into a vector of 32 and multiplied by $W_o$.

**The example.** The text is "a soma" (Portuguese for "the sum", 6 characters), and the computation is for layer 1, head 2, at the last position (the second "a"). I picked this head because it learned a rule that is easy to see: in 300 stretches drawn from the part of the text held out for validation, it put on average 53% of its weight on the character immediately before.

**Data** (computed by the model and rounded to 4 decimals; with all the decimals, the final weights change by less than 0.00001): the $q$ vector of position 6,

$$q_6 = (2.3814,\ -0.512,\ -2.324,\ -1.4993,\ 4.7307,\ 3.9062,\ -0.9706,\ 2.8003)$$

and the $k$ vector of position 5, the "m":

$$k_5 = (-3.9329,\ 0.5227,\ 1.9759,\ 3.9364,\ -3.2094,\ -2.7387,\ 3.961,\ -2.7198)$$

The $k$ vectors of the other five positions are in the code further down.

**Step 1, the dot product** $q_6 \cdot k_5$: multiply coordinate by coordinate and add up.

| Coordinate | $q_6$ | $k_5$ | Product |
|---:|---:|---:|---:|
| 1 | 2.3814 | −3.9329 | −9.36580806 |
| 2 | −0.512 | 0.5227 | −0.2676224 |
| 3 | −2.324 | 1.9759 | −4.5919916 |
| 4 | −1.4993 | 3.9364 | −5.90184452 |
| 5 | 4.7307 | −3.2094 | −15.18270858 |
| 6 | 3.9062 | −2.7387 | −10.69790994 |
| 7 | −0.9706 | 3.961 | −3.8445466 |
| 8 | 2.8003 | −2.7198 | −7.61625594 |
| **Sum** | | | **−57.46868764** |

**Step 2, the other products**, the same way: $q_6 \cdot k_1 = -93.18707372$ ("a"), $q_6 \cdot k_2 = -76.17953115$ (space), $q_6 \cdot k_3 = -68.77547831$ ("s"), $q_6 \cdot k_4 = -75.83093498$ ("o") and $q_6 \cdot k_6 = -63.72397305$ (the "a" itself).

**Step 3, divide by** $\sqrt{8} = 2.82842712$. For the "m": $s_{65} = -57.46868764 \div 2.82842712 = -20.3182$. The six scores are:

| Position | Character | $s_{6j}$ | $s_{6j} - (-20.3182)$ | $e^{s_{6j} + 20.3182}$ | Weight $w_{6j}$ |
|---:|:---:|---:|---:|---:|---:|
| 1 | a | −32.9466 | −12.6284 | 0.0000033 | 0.0000029 |
| 2 | (space) | −26.9335 | −6.6153 | 0.0013397 | 0.0011848 |
| 3 | s | −24.3158 | −3.9976 | 0.0183605 | 0.0162375 |
| 4 | o | −26.8103 | −6.4920 | 0.0015155 | 0.0013402 |
| 5 | m | −20.3182 | 0 | 1 | **0.8843714** |
| 6 | a | −22.5298 | −2.2116 | 0.1095277 | 0.0968632 |
| | | | | **1.1307467** | **1** |

**Step 4, the softmax.** Subtract the largest score, −20.3182, from all of them (this does not change the result, because the same factor $e^{20.3182}$ appears on top and bottom, and it avoids huge exponentials), take the exponential of each one and divide by the sum, 1.1307467. For the "m": $1 \div 1.1307467 = 0.8843714$.

**Result:** position 6 gives **88.4%** of its weight to the "m" just before it, 9.7% to itself and almost nothing to the rest.

**Interpretation.** In this head, the output of position 6 is almost just the $v$ vector of the "m": the head carries into the current position the information of which letter came before. That helps predict the next one, because "ma" followed by a space (the end of "soma") is quite different from "na" or "ra". Nobody programmed that rule; it came out of training. What the number does **not** say: that the head "knows" what a syllable is. It only learned the weighting rule that best helped it guess the next character in the training texts.

On the [interactive page](/en/formulas/mini-llm.html), choose layer 1 and head 2, type "a soma", click the last "a" and then the "m" row in the "Attention" box: the "By hand" box redoes this same computation, with every decimal. There the dot product is −57.4689 and the score −20.3183, because the page uses the unrounded vectors; the weights match the ones here.

### In code

The three versions do the same computation, with the example's rounded numbers.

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

# Attention of head 2 in layer 1, at the last position of "a soma"
# (numbers from the mini-LLM, rounded to 4 decimals)
q = [2.3814, -0.512, -2.324, -1.4993, 4.7307, 3.9062, -0.9706, 2.8003]
K = [-3.9718  0.0327  5.1326  4.0793  -6.118  -4.5029  4.8431  -5.1549;   # 'a'
     -3.8762  -0.7952  4.4356  4.6312  -4.648  -3.8475  4.4015  -3.1477;   # ' '
     -3.0965  1.2692  4.5308  4.6495  -3.9617  -1.9901  6.8617  -3.5981;   # 's'
     -3.6315  0.6262  3.6964  2.4765  -4.3254  -4.5263  4.6287  -4.2579;   # 'o'
     -3.9329  0.5227  1.9759  3.9364  -3.2094  -2.7387  3.961  -2.7198;   # 'm'
     -2.3343  0.5798  3.5964  1.8819  -4.6057  -2.9843  3.328  -3.5757]   # 'a'

s = K * q ./ sqrt(8)              # dot product of q with each k, divided by √8
e = exp.(s .- maximum(s))         # subtracting the maximum does not change the softmax
w = e ./ sum(e)                   # weights: positive and adding up to 1

for (ch, sj, wj) in zip(["a", "␣", "s", "o", "m", "a"], s, w)
    @printf("%s  s = %9.4f  weight = %.4f\n", ch, sj, wj)
end
@printf("sum of weights = %.4f\n", sum(w))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">a  s =  -32.9466  weight = 0.0000
␣  s =  -26.9335  weight = 0.0012
s  s =  -24.3158  weight = 0.0162
o  s =  -26.8103  weight = 0.0013
m  s =  -20.3182  weight = 0.8844
a  s =  -22.5298  weight = 0.0969
sum of weights = 1.0000</pre>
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
    <pre><code># Attention of head 2 in layer 1, at the last position of "a soma"
# (numbers from the mini-LLM, rounded to 4 decimals)
q &lt;- c(2.3814, -0.512, -2.324, -1.4993, 4.7307, 3.9062, -0.9706, 2.8003)
K &lt;- rbind(
  c(-3.9718, 0.0327, 5.1326, 4.0793, -6.118, -4.5029, 4.8431, -5.1549),  # 'a'
  c(-3.8762, -0.7952, 4.4356, 4.6312, -4.648, -3.8475, 4.4015, -3.1477),  # ' '
  c(-3.0965, 1.2692, 4.5308, 4.6495, -3.9617, -1.9901, 6.8617, -3.5981),  # 's'
  c(-3.6315, 0.6262, 3.6964, 2.4765, -4.3254, -4.5263, 4.6287, -4.2579),  # 'o'
  c(-3.9329, 0.5227, 1.9759, 3.9364, -3.2094, -2.7387, 3.961, -2.7198),  # 'm'
  c(-2.3343, 0.5798, 3.5964, 1.8819, -4.6057, -2.9843, 3.328, -3.5757)   # 'a'
)
rownames(K) &lt;- c("a", "␣", "s", "o", "m", "a")

s &lt;- as.vector(K %*% q) / sqrt(8)  # dot product of q with each k, divided by √8
e &lt;- exp(s - max(s))               # subtracting the maximum does not change the softmax
w &lt;- e / sum(e)                    # weights: positive and adding up to 1

for (j in seq_along(w)) {
  cat(sprintf("%s  s = %9.4f  weight = %.4f\n", rownames(K)[j], s[j], w[j]))
}
cat(sprintf("sum of weights = %.4f\n", sum(w)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">a  s =  -32.9466  weight = 0.0000
␣  s =  -26.9335  weight = 0.0012
s  s =  -24.3158  weight = 0.0162
o  s =  -26.8103  weight = 0.0013
m  s =  -20.3182  weight = 0.8844
a  s =  -22.5298  weight = 0.0969
sum of weights = 1.0000</pre>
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

# Attention of head 2 in layer 1, at the last position of "a soma"
# (numbers from the mini-LLM, rounded to 4 decimals)
q = np.array([2.3814, -0.512, -2.324, -1.4993, 4.7307, 3.9062, -0.9706, 2.8003])
K = np.array([
    [-3.9718, 0.0327, 5.1326, 4.0793, -6.118, -4.5029, 4.8431, -5.1549],  # 'a',
    [-3.8762, -0.7952, 4.4356, 4.6312, -4.648, -3.8475, 4.4015, -3.1477],  # ' ',
    [-3.0965, 1.2692, 4.5308, 4.6495, -3.9617, -1.9901, 6.8617, -3.5981],  # 's',
    [-3.6315, 0.6262, 3.6964, 2.4765, -4.3254, -4.5263, 4.6287, -4.2579],  # 'o',
    [-3.9329, 0.5227, 1.9759, 3.9364, -3.2094, -2.7387, 3.961, -2.7198],  # 'm',
    [-2.3343, 0.5798, 3.5964, 1.8819, -4.6057, -2.9843, 3.328, -3.5757],  # 'a'
])

s = K @ q / np.sqrt(8)    # dot product of q with each k, divided by √8
e = np.exp(s - s.max())   # subtracting the maximum does not change the softmax
w = e / e.sum()           # weights: positive and adding up to 1

for ch, sj, wj in zip(["a", "␣", "s", "o", "m", "a"], s, w):
    print(f"{ch}  s = {sj:9.4f}  weight = {wj:.4f}")
print(f"sum of weights = {w.sum():.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">a  s =  -32.9466  weight = 0.0000
␣  s =  -26.9335  weight = 0.0012
s  s =  -24.3158  weight = 0.0162
o  s =  -26.8103  weight = 0.0013
m  s =  -20.3182  weight = 0.8844
a  s =  -22.5298  weight = 0.0969
sum of weights = 1.0000</pre>
</div>
  </div>
</div>

## 6) The per-position network and the residual sums

After attention, each position goes on its own through a small network: multiply by $W_1$ (32 × 128), apply the **GELU** function to each of the 128 numbers and multiply by $W_2$ (128 × 32). GELU is a smooth curve that leaves positive numbers almost unchanged and wipes out most negative ones; this model uses the approximation from Hendrycks and Gimpel (2016):

$$\text{GELU}(u) \approx 0.5\,u\left(1 + \tanh\!\left[\sqrt{\frac{2}{\pi}}\,\left(u + 0.044715\,u^3\right)\right]\right)$$

The width of 128, four times the vector's, follows the ratio in the original transformer paper, which used 512 and 2048 (Vaswani et al., 2017).

The two steps, attention and network, do not replace the vector: they **add** to what was already there. With the normalization before each one (the order called Pre-LN; Xiong et al., 2020), each layer does:

$$x \leftarrow x + \text{Attention}(\text{LN}_1(x)) \qquad x \leftarrow x + \text{Network}(\text{LN}_2(x))$$

In the dashboard, the "after layer 1" and "after layer 2" columns show each position's vector after these sums; clicking a cell shows the two contributions, row × column, term by term.

## 7) From score to probability: softmax and temperature

At the end, the last position's vector goes through one final normalization and is multiplied by $W_s$ (32 × 60). Out come 60 numbers, one per symbol, called **logits**: scores with no scale, which can be negative. (The word is the same as the logit of logistic regression, but here it is just the name of these scores before the softmax.) The **softmax** with **temperature** $T$ turns the scores into probabilities:

$$p_c = \frac{e^{\frac{z_c}{T}}}{\sum_{c'} e^{\frac{z_{c'}}{T}}}$$

**Example**, with the text "a soma" and $T = 1$. The four largest scores are those of the space (6.1016), "t" (3.9096), "r" (3.7498) and "n" (3.5825). Subtracting the largest, 6.1016, and taking the exponential: 1 for the space, $e^{-2.192} = 0.1117$ for "t", 0.0952 for "r" and 0.0805 for "n". The sum of all 60 exponentials (the remaining 56 add up to much less) is 1.6306. So:

$$p_{\text{space}} = \frac{1}{1.6306} = 0.6133 \qquad p_{\text{t}} = \frac{0.1117}{1.6306} = 0.0685$$

The model gives the space a **61%** chance. That makes sense: "soma" is a complete word, and a complete word is usually followed by a space.

The temperature divides the scores before the softmax. With $T = 0.5$, the differences double, and the space goes up to 96%; with $T = 1.5$, they shrink, and the space drops to 36%, with the rest spread among the other letters. Low temperature makes the text repetitive and predictable; high temperature, more varied and full of mistakes. The code checks the three cases.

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

# The 60 scores (logits) the mini-LLM gives to the character after "a soma",
# in the order of the model's alphabet (rounded to 4 decimals)
alfabeto = collect(" !%(),-.0123456789:;?abcdefghijklmnopqrstuvwxyzàáâãçéêíóôõúü")
logits = [6.1016, -3.6536, -4.0412, -0.7365, 0.8181, 2.627, -0.1106, 3.057, -5.198, -5.7159, -5.5683, -6.9708, -6.1833, -7.8318, -6.6059, -7.4008, -7.2291, -7.9182, 2.8656, 0.9408, 1.02, -2.4174, 0.2667, -0.9674, 3.3197, -3.4485, -3.1457, -0.2272, -2.1832, -0.2113, -3.7173, -0.9621, 0.3509, 3.1621, 3.5825, -5.9547, -1.113, -4.2624, 3.7498, 3.1056, 3.9096, -1.2579, -1.1903, -1.9823, -1.4748, -1.2614, -0.4555, -7.574, -4.4187, -4.9541, -6.8121, 2.3033, -3.974, -1.6357, -2.2915, -3.7151, -10.9239, -9.6603, -6.2926, -6.3822]

softmax(z) = (e = exp.(z .- maximum(z)); e ./ sum(e))

for T in (0.5, 1.0, 1.5)
    p = softmax(logits ./ T)
    top = sortperm(p, rev = true)[1:4]
    @printf("T = %.1f: ", T)
    println(join([@sprintf("'%c' %.4f", alfabeto[i], p[i]) for i in top], "  "))
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">T = 0.5: ' ' 0.9592  't' 0.0120  'r' 0.0087  'n' 0.0062
T = 1.0: ' ' 0.6133  't' 0.0685  'r' 0.0584  'n' 0.0494
T = 1.5: ' ' 0.3592  't' 0.0833  'r' 0.0749  'n' 0.0670</pre>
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
    <pre><code># The 60 scores (logits) the mini-LLM gives to the character after "a soma",
# in the order of the model's alphabet (rounded to 4 decimals)
alfabeto &lt;- strsplit(" !%(),-.0123456789:;?abcdefghijklmnopqrstuvwxyzàáâãçéêíóôõúü", "")[[1]]
logits &lt;- c(6.1016, -3.6536, -4.0412, -0.7365, 0.8181, 2.627, -0.1106, 3.057, -5.198, -5.7159, -5.5683, -6.9708, -6.1833, -7.8318, -6.6059, -7.4008, -7.2291, -7.9182, 2.8656, 0.9408, 1.02, -2.4174, 0.2667, -0.9674, 3.3197, -3.4485, -3.1457, -0.2272, -2.1832, -0.2113, -3.7173, -0.9621, 0.3509, 3.1621, 3.5825, -5.9547, -1.113, -4.2624, 3.7498, 3.1056, 3.9096, -1.2579, -1.1903, -1.9823, -1.4748, -1.2614, -0.4555, -7.574, -4.4187, -4.9541, -6.8121, 2.3033, -3.974, -1.6357, -2.2915, -3.7151, -10.9239, -9.6603, -6.2926, -6.3822)

softmax &lt;- function(z) { e &lt;- exp(z - max(z)); e / sum(e) }

for (T in c(0.5, 1.0, 1.5)) {
  p &lt;- softmax(logits / T)
  top &lt;- order(p, decreasing = TRUE)[1:4]
  cat(sprintf("T = %.1f: ", T), paste(sprintf("'%s' %.4f", alfabeto[top], p[top]), collapse = "  "), "\n", sep = "")
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">T = 0.5: ' ' 0.9592  't' 0.0120  'r' 0.0087  'n' 0.0062
T = 1.0: ' ' 0.6133  't' 0.0685  'r' 0.0584  'n' 0.0494
T = 1.5: ' ' 0.3592  't' 0.0833  'r' 0.0749  'n' 0.0670</pre>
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

# The 60 scores (logits) the mini-LLM gives to the character after "a soma",
# in the order of the model's alphabet (rounded to 4 decimals)
alfabeto = list(" !%(),-.0123456789:;?abcdefghijklmnopqrstuvwxyzàáâãçéêíóôõúü")
logits = np.array([6.1016, -3.6536, -4.0412, -0.7365, 0.8181, 2.627, -0.1106, 3.057, -5.198, -5.7159, -5.5683, -6.9708, -6.1833, -7.8318, -6.6059, -7.4008, -7.2291, -7.9182, 2.8656, 0.9408, 1.02, -2.4174, 0.2667, -0.9674, 3.3197, -3.4485, -3.1457, -0.2272, -2.1832, -0.2113, -3.7173, -0.9621, 0.3509, 3.1621, 3.5825, -5.9547, -1.113, -4.2624, 3.7498, 3.1056, 3.9096, -1.2579, -1.1903, -1.9823, -1.4748, -1.2614, -0.4555, -7.574, -4.4187, -4.9541, -6.8121, 2.3033, -3.974, -1.6357, -2.2915, -3.7151, -10.9239, -9.6603, -6.2926, -6.3822])

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

for T in (0.5, 1.0, 1.5):
    p = softmax(logits / T)
    top = np.argsort(-p)[:4]
    print(f"T = {T:.1f}: " + "  ".join(f"'{alfabeto[i]}' {p[i]:.4f}" for i in top))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">T = 0.5: ' ' 0.9592  't' 0.0120  'r' 0.0087  'n' 0.0062
T = 1.0: ' ' 0.6133  't' 0.0685  'r' 0.0584  'n' 0.0494
T = 1.5: ' ' 0.3592  't' 0.0833  'r' 0.0749  'n' 0.0670</pre>
</div>
  </div>
</div>

## 8) Training: being wrong less, on average

Where did the 30,396 numbers come from? From training. The site's text was split in two: the first 90% (1,200,969 characters) for training and the last 10% (133,441 characters) for evaluation, never used for fitting.

Training measures the error with **cross-entropy**: for each position, $-\ln p$, where $p$ is the probability the model gave to the character that actually came next, and then takes the average. If the model gave the right character probability 1, the error would be 0; if it gave 0.01, it would be 4.6. A model that guessed the 60 symbols with equal probability would have error $\ln 60 = 4.094$, and that is where the model starts, with random weights.

At each step, training takes 48 stretches of 32 characters, computes the error and the **derivative** of the error with respect to each of the 30,396 weights (by the chain rule, from the output back to the input: **backpropagation**), and moves each weight a little in the direction that lowers the error, with the Adam method (Kingma and Ba, 2015). I wrote those derivatives by hand in NumPy and checked them against finite differences, on a smaller version of the model, at six randomly drawn weights from each of its 38 weight blocks: the worst relative error was 8 × 10⁻⁷.

| Step | Error on the training batch | Validation error |
|---:|---:|---:|
| 1 | 4.0978 | 4.1014 |
| 500 | 2.1511 | 2.2006 |
| 1,000 | 1.9828 | 1.9309 |
| 2,000 | 1.8502 | 1.7627 |
| 4,000 | 1.7626 | 1.6484 |
| 8,000 | 1.6005 | 1.5628 |
| 12,000 | 1.5427 | 1.5281 |

The training-batch error jumps around because each step uses only 48 stretches; the validation error always uses the same 200 stretches and is the number to watch. At the end, **1.5281** nats per character. As a geometric mean, the probability given to the right character is $e^{-1.5281} = 0.217$: it is as if, at each position, the model were hesitating among about $e^{1.5281} = 4.6$ equally likely options (that quantity has a name, **perplexity**). Much better than 60, much worse than a human reader of Portuguese.

The same error in bits, the unit of [Shannon entropy](/en/formulas/shannon-entropy.html), is $1.5281 \div \ln 2 = 2.20$ bits per character.

**Reproducibility.** The code is in the site's repository, in `scripts/dados/mini-llm/`: `corpus.py` builds the text from commit `c18d9a4` of the site, `modelo.py` has the model with its derivatives, `checa_gradiente.py` checks the derivatives and `treina.py` trains with a fixed seed and exports the weights. I ran the training twice on the same machine and the weights came out identical byte for byte. On another machine, the last decimals may change.

## 9) What these probabilities do not say

- **High probability is not truth.** The model estimates which character usually comes next, in the texts it has seen. A likely continuation can be false; the model has no way of checking anything.
- **It is an estimate, with error.** The probabilities come from 1.2 million characters of a single site, about statistics. On another kind of text, the model would be wrong much more often.
- **Sampling changes the answer.** With a temperature above zero, the same text can produce different continuations. Running it again and getting another answer does not mean the model changed its mind: it is another draw from the same distribution.
- **Weights are not rules.** Head 2 of layer 1 looks at the previous letter on average, not always. Reading "what the model thinks" from a single weight is risky.
- **Size changes a lot.** Models like GPT-3 use the same kind of arithmetic, but with billions of parameters, pieces of words instead of characters and far more text. This model is for seeing the arithmetic, not for measuring what a large model can do.

## Summary

- A language model gives a probability distribution for the next token; writing means drawing from that distribution, appending and repeating.
- In between there is only arithmetic: embeddings (rows of a matrix), normalizations (a z-score with divisor $n$), attention (dot products, softmax and weighted averages), a small per-position network and sums.
- The attention of position $i$ is a weighted average of the positions up to $i$, with weights given by the softmax of $\frac{q_i \cdot k_j}{\sqrt{d}}$.
- The softmax with temperature turns the final scores into probabilities: $T < 1$ concentrates, $T > 1$ spreads out.
- Training adjusts the weights to lower the average cross-entropy; this model went from 4.10 to 1.53 nats per character on validation.

## References

- Ba, J. L., Kiros, J. R. and Hinton, G. E. (2016). Layer Normalization. *arXiv*:1607.06450. <https://arxiv.org/abs/1607.06450>
- Brown, T. B. et al. (2020). Language Models are Few-Shot Learners. *arXiv*:2005.14165. <https://arxiv.org/abs/2005.14165>
- Hendrycks, D. and Gimpel, K. (2016). Gaussian Error Linear Units (GELUs). *arXiv*:1606.08415. <https://arxiv.org/abs/1606.08415>
- Kingma, D. P. and Ba, J. (2015). Adam: A Method for Stochastic Optimization. *3rd International Conference on Learning Representations* (ICLR 2015). *arXiv*:1412.6980. <https://arxiv.org/abs/1412.6980>
- Sennrich, R., Haddow, B. and Birch, A. (2016). Neural Machine Translation of Rare Words with Subword Units. *Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics* (ACL 2016). *arXiv*:1508.07909. <https://arxiv.org/abs/1508.07909>
- Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł. and Polosukhin, I. (2017). Attention Is All You Need. *arXiv*:1706.03762. <https://arxiv.org/abs/1706.03762>
- Xiong, R. et al. (2020). On Layer Normalization in the Transformer Architecture. *Proceedings of the 37th International Conference on Machine Learning* (ICML 2020). *arXiv*:2002.04745. <https://arxiv.org/abs/2002.04745>
