---
layout: post
image: /assets/images/capa-tensor.avif
title: "What is a tensor: three people, one bit and the perimeter of a triangle"
categories: [MATHEMATICS, PROBABILITY]
tags: [Tensor, Probability, Simulation, Julia, R, Python]
lang: en
ref: o-que-e-um-tensor
author: dante-bertuzzi
description: "Tensors from scratch: a table with three indices, the cut that measures information, the shadow that reveals the perimeter, and a ruler where 64 is small."
mathjax: true
slug: what-is-a-tensor
---

Ana, Bruno and Carla hold the same secret: a 0 or a 1. All three know the same thing. Does it matter **where** each of them stands?

It sounds like a question about laying cables, but it leads to a subject of mathematics manuscripts published in December 2026: **arithmetic tensor geometry**. The name is intimidating. The starting ideas are not: a table with three indices, a cut, the shadow of a triangle and a different way of saying that a number is small. In this post you will understand those four ideas, with every calculation done step by step.

I came to the topic through an [interactive guide in Japanese](https://tensor-geometry-ja-lab.tkbase.chatgpt.site/) to the book *Arithmetic Tensor Geometry Done Right*, signed with the pseudonym @perelman020306 (2026). The book introduces, for undergraduates, manuscripts that OpenAI released in November and December 2026. Here I stay with the elementary part, which can be checked. What has **not** been checked, including what is said about the Riemann hypothesis, is left for section 7.

---

## 1) A tensor is a table with more indices

A list of numbers has one index: "the 3rd number". An ordinary table has two: "row 2, column 5". Nothing stops us from having a table with three: "row 2, column 5, sheet 1". A **tensor**, in the sense used here, is just that: a table of numbers with any number of indices (Kolda and Bader, 2009, define the term this way, as a multidimensional array). The list and the ordinary table, called a **matrix**, are the cases with one and two indices.

In physics and in algebra, the word also carries a rule about how the numbers change when the coordinate system changes. We will not need it.

**The three-person secret as a table.** A **bit** is a piece of information with two possible values, 0 or 1. Let us give each person one index of the table: $a$ is what Ana has, $b$ what Bruno has and $c$ what Carla has. Each index is 0 or 1, so the table has $2\times 2\times 2 = 8$ cells. We put 1 in a cell if the combination can happen and 0 if it cannot:

$$
T[a,b,c]=\begin{cases}1, & \text{if } a=b=c,\\ 0, & \text{otherwise.}\end{cases}
$$

Only 2 of the 8 cells hold the number 1: cell (0, 0, 0) and cell (1, 1, 1). The other six, such as (0, 1, 0), are combinations in which someone would hold a different secret.

**The link with probability.** If the secret is drawn with a fair coin, each of the two possible combinations has chance $\frac{1}{2}$. Replace the 1s with $\frac{1}{2}$ and the table becomes the **joint distribution** of the three people: it gives the chance of each combination. Every joint distribution of three variables with finitely many values is a tensor of this kind. The converse fails: a tensor may have negative numbers, and a probability table may not.

## 2) Cutting the table to measure what is shared

How do we measure **how much** one person shares with the others? The idea is to split the group into two sides, put the possibilities of one side in the rows and those of the other in the columns, and look at the matrix that appears.

**Starting with two variables.** Consider two probability tables, with numbers made up to keep the calculation simple. In the first, $X$ and $Y$ are independent: each cell is the row total times the column total.

| Independent | $Y=0$ | $Y=1$ | Total |
|---|---:|---:|---:|
| $X=0$ | 0.42 | 0.18 | 0.60 |
| $X=1$ | 0.28 | 0.12 | 0.40 |
| **Total** | 0.70 | 0.30 | 1.00 |

| Same bit | $Y=0$ | $Y=1$ | Total |
|---|---:|---:|---:|
| $X=0$ | 0.50 | 0.00 | 0.50 |
| $X=1$ | 0.00 | 0.50 | 0.50 |
| **Total** | 0.50 | 0.50 | 1.00 |

In the first, the bottom row is the top row multiplied by $\frac{2}{3}$: knowing $X$ does not change the proportions of $Y$. There is **one** genuine row; the other is a scaled copy. In the second, neither row is a multiple of the other: there are **two** genuine rows.

This number of genuine rows is the **rank** of the matrix: the largest number of rows such that none of them can be obtained by adding multiples of the others. In a 2 × 2 table, the [determinant](/en/elementary-math/matrices.html) decides. With rows $(p \;\; q)$ and $(r \;\; s)$, it equals $ps-qr$. If it is not zero, the rank is 2; if it is zero and the table is not all zeros, the rank is 1.

In the independent table, the rank is 1:

$$
\begin{aligned}
&0.42\times 0.12-0.18\times 0.28\\
&= 0.0504-0.0504\\
&= 0.
\end{aligned}
$$

In the same-bit table, the rank is 2:

$$
\begin{aligned}
&0.50\times 0.50-0.00\times 0.00\\
&= 0.2500-0\\
&= 0.25.
\end{aligned}
$$

This is no coincidence: in a 2 × 2 probability table, the determinant is zero **exactly** when the variables are [independent](/en/probability/independent-events).

**Now with three people.** Let us compare two situations:

1. **One bit for all three.** Ana, Bruno and Carla hold the same bit. This is the table from section 1.
2. **Two separate bits.** Ana and Bruno share a bit $x$; Bruno and Carla share another, $y$, unrelated to the first. Bruno holds both.

Put Bruno on one side and Ana and Carla on the other. In situation 1, the rows are what Bruno has, and the columns are the pairs (Ana, Carla):

| Bruno | (0, 0) | (0, 1) | (1, 0) | (1, 1) |
|---|---:|---:|---:|---:|
| 0 | 1 | 0 | 0 | 0 |
| 1 | 0 | 0 | 0 | 1 |

Two rows, neither a multiple of the other: rank 2. In situation 2, Bruno has four possibilities, the pairs $(x, y)$. Ana has $x$ and Carla has $y$, so each row has a single 1, in the column of the same pair:

| Bruno | (0, 0) | (0, 1) | (1, 0) | (1, 1) |
|---|---:|---:|---:|---:|
| (0, 0) | 1 | 0 | 0 | 0 |
| (0, 1) | 0 | 1 | 0 | 0 |
| (1, 0) | 0 | 0 | 1 | 0 |
| (1, 1) | 0 | 0 | 0 | 1 |

Four rows, none a combination of the others: rank 4. The base-2 logarithm translates rank into bits: $\log_2 2=1$ and $\log_2 4=2$. Bruno shares 1 bit with the others in situation 1 and 2 bits in situation 2. This number is the **cut rank**.

**What the cut forbids.** Imagine that each person can transform only their own part of the table, with sums and multiplications by constants, without seeing the others' parts. Then the rank of a cut **never increases**. So it is impossible to start from situation 1 (rank 2 at Bruno's cut) and reach situation 2 (rank 4). Copying one bit many times does not create a second bit.

**What the cut does not guarantee.** If the ranks allow a transformation, that does not prove it exists. Here the opposite direction does exist: Bruno turns 00 into 0 and 11 into 1, discards 01 and 10, and the table that remains is the one from situation 1. That "discards" is an operation on the table, not a communication protocol: in real life, it amounts to keeping only the cases in which the two bits came out equal.

The code below builds the two tables, computes the ranks of the three cuts and checks that last transformation.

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
    <pre><code>using LinearAlgebra

# Situation 1: A, B and C hold the same bit (a 2 × 2 × 2 table)
same_bit = zeros(Int, 2, 2, 2)
for s in 0:1
    same_bit[s+1, s+1, s+1] = 1    # Julia indices start at 1
end

# Situation 2: A and B share bit x; B and C share bit y. B holds both (2x + y)
two_bits = zeros(Int, 2, 4, 2)
for x in 0:1, y in 0:1
    two_bits[x+1, 2x+y+1, y+1] = 1
end

# Rank of the cut that separates one person (dimension d) from the other two
cut_rank(T, d) = rank(reshape(permutedims(T, [d; setdiff(1:3, d)]), size(T, d), :))

show_ranks(name, T) = println(name, join(["$p: $(cut_rank(T, d))" for (d, p) in enumerate("ABC")], "   "))
show_ranks("One bit for all three   ", same_bit)
show_ranks("Two separate bits       ", two_bits)

# B acts alone: 00 becomes 0, 11 becomes 1, and 01 and 10 are discarded
L = [1 0 0 0
     0 0 0 1]
result = [sum(L[b, k] * two_bits[a, k, c] for k in 1:4) for a in 1:2, b in 1:2, c in 1:2]
println("Do two bits become one bit for all three? ", result == same_bit ? "yes" : "no")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">One bit for all three   A: 2   B: 2   C: 2
Two separate bits       A: 2   B: 4   C: 2
Do two bits become one bit for all three? yes</pre>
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
    <pre><code># Situation 1: A, B and C hold the same bit (a 2 × 2 × 2 table)
same_bit &lt;- array(0, dim = c(2, 2, 2))
for (s in 0:1) same_bit[s + 1, s + 1, s + 1] &lt;- 1    # R indices start at 1

# Situation 2: A and B share bit x; B and C share bit y. B holds both (2x + y)
two_bits &lt;- array(0, dim = c(2, 4, 2))
for (x in 0:1) for (y in 0:1) two_bits[x + 1, 2 * x + y + 1, y + 1] &lt;- 1

# Rank of the cut that separates one person (dimension d) from the other two
cut_rank &lt;- function(table3, d) {
  flattened &lt;- matrix(aperm(table3, c(d, setdiff(1:3, d))), nrow = dim(table3)[d])
  qr(flattened)$rank
}

show_ranks &lt;- function(name, table3) {
  ranks &lt;- sapply(1:3, function(d) cut_rank(table3, d))
  cat(name, paste0(c("A", "B", "C"), ": ", ranks, collapse = "   "), "\n", sep = "")
}
show_ranks("One bit for all three   ", same_bit)
show_ranks("Two separate bits       ", two_bits)

# B acts alone: 00 becomes 0, 11 becomes 1, and 01 and 10 are discarded
L &lt;- rbind(c(1, 0, 0, 0),
           c(0, 0, 0, 1))
result &lt;- array(0, dim = c(2, 2, 2))
for (person_c in 1:2) result[, , person_c] &lt;- two_bits[, , person_c] %*% t(L)
cat("Do two bits become one bit for all three? ", if (all(result == same_bit)) "yes" else "no", "\n", sep = "")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">One bit for all three   A: 2   B: 2   C: 2
Two separate bits       A: 2   B: 4   C: 2
Do two bits become one bit for all three? yes</pre>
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

# Situation 1: A, B and C hold the same bit (a 2 × 2 × 2 table)
same_bit = np.zeros((2, 2, 2), dtype=int)
for s in range(2):
    same_bit[s, s, s] = 1

# Situation 2: A and B share bit x; B and C share bit y. B holds both (2x + y)
two_bits = np.zeros((2, 4, 2), dtype=int)
for x in range(2):
    for y in range(2):
        two_bits[x, 2 * x + y, y] = 1

# Rank of the cut that separates one person (dimension d) from the other two
def cut_rank(table3, d):
    flattened = np.moveaxis(table3, d, 0).reshape(table3.shape[d], -1)
    return np.linalg.matrix_rank(flattened)

def show_ranks(name, table3):
    print(name + "   ".join(f"{p}: {cut_rank(table3, d)}" for d, p in enumerate("ABC")))

show_ranks("One bit for all three   ", same_bit)
show_ranks("Two separate bits       ", two_bits)

# B acts alone: 00 becomes 0, 11 becomes 1, and 01 and 10 are discarded
L = np.array([[1, 0, 0, 0],
              [0, 0, 0, 1]])
result = np.einsum("bk,akc-&gt;abc", L, two_bits)
print("Do two bits become one bit for all three?", "yes" if np.array_equal(result, same_bit) else "no")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">One bit for all three   A: 2   B: 2   C: 2
Two separate bits       A: 2   B: 4   C: 2
Do two bits become one bit for all three? yes</pre>
</div>
  </div>
</div>

Ana's and Carla's cuts give 2 in both situations. Only Bruno's cut tells them apart.

## 3) Where each person stands: the cost of one bit for three

Now the positions. Put Ana (A), Bruno (B) and Carla (C) at the corners of an equilateral triangle of side 1 and suppose we can only buy wires between two people, paying 1 per bit on each wire of length 1. We want all three to share $n$ bits. Let $x$, $y$ and $z$ be the numbers of bits on wires AB, BC and CA.

<figure>
  <svg viewBox="0 0 420 300" role="img" aria-label="Triangle with Ana at the bottom left corner, Bruno at the bottom right and Carla at the top. The sides are labeled x, between Ana and Bruno, y, between Bruno and Carla, and z, between Carla and Ana. A dashed circle around Ana cuts wires x and z." style="display:block;width:100%;max-width:420px;margin:0 auto;font-family:inherit" fill="none" stroke="currentColor">
    <path d="M90 235 L330 235 L210 45 Z" stroke-width="2.5"/>
    <circle cx="90" cy="235" r="52" stroke="#d9631e" stroke-width="2.5" stroke-dasharray="7 6"/>
    <g fill="currentColor" stroke="none">
      <circle cx="90" cy="235" r="7"/><circle cx="330" cy="235" r="7"/><circle cx="210" cy="45" r="7"/>
      <g font-size="19" text-anchor="middle"><text x="72" y="262">A</text><text x="350" y="262">B</text><text x="210" y="29">C</text></g>
      <g font-size="20" font-style="italic" text-anchor="middle"><text x="222" y="260">x</text><text x="288" y="138">y</text><text x="132" y="138">z</text></g>
    </g>
  </svg>
  <figcaption>Figure 1: the dashed circle separates Ana from the other two. Only wires x and z cross it; everything she shares has to go through them.</figcaption>
</figure>

Isolate Ana. Everything she shares goes through the wires that reach her, $x$ and $z$. By the cut rank, those wires must carry at least $n$ bits. The same holds for Bruno and for Carla:

$$
\begin{aligned}
\text{at Ana:}\quad & x+z\ge n\\
\text{at Bruno:}\quad & x+y\ge n\\
\text{at Carla:}\quad & y+z\ge n
\end{aligned}
$$

Adding the three lines, each letter appears twice:

$$
\begin{aligned}
2x+2y+2z &\ge 3n\\
x+y+z &\ge \frac{3n}{2}.
\end{aligned}
$$

**With numbers.** For $n=100$ bits, the cost is at least $\frac{3\times 100}{2}=150$. The most obvious plan, 100 bits on wire AB and 100 on BC, costs 200. The calculation shows that no network of wires costs less than 150. It does **not** show how to spend 150: it is a floor, not a recipe.

**Any triangle.** If the price of a wire is its length, the floor per bit is **half the perimeter**. Let us see it in the triangle with sides $AB=5$, $BC=4$ and $CA=3$. The cost is $5x+4y+3z$. It can be written using only the three cut sums, with weights 2, 3 and 1:

$$
\begin{aligned}
5x+4y+3z &= 2(x+z)+3(x+y)\\
&\quad +1(y+z)\\
&\ge 2n+3n+1n\\
&= 6n.
\end{aligned}
$$

And half the perimeter is $\frac{5+4+3}{2}=\frac{12}{2}=6$. The weights are never negative because of the [triangle inequality](/en/elementary-math/absolute-value.html): no side is longer than the sum of the other two.

**The cost of including Carla.** Ana and Bruno alone, at distance 5, cost 5 per bit. With Carla at the corner, the floor rises to 6: the detour costs 1 per bit. If Carla stands halfway along the path, 2.5 from each, the floor is $\frac{5+2.5+2.5}{2}=\frac{10}{2}=5$, the same as before. Whoever is on the path does not raise the floor. Whoever leaves the path does.

The plane of the triangle is a measuring instrument, not a map. The prices are a convention, and changing the positions gives another floor, just as valid.

## 4) The mean shadow reveals the perimeter

Why half the perimeter? There is a beautiful way to see it, and it is a mean.

Light the triangle with parallel rays and measure the length of its shadow on a line. Rotate the direction: the shadow grows and shrinks. The statistics question is: what is the **mean shadow** if the direction is drawn at random, with all angles from 0° to 180° equally likely?

**A single side.** A segment of length $\ell$ at angle $\theta$ to the line has shadow $\ell\,\lvert\cos\theta\rvert$. The mean over an interval is the integral divided by the length of the interval, which here is $\pi$ (180° in radians). From 0 to $\frac{\pi}{2}$ the cosine is positive and the area is 1; from $\frac{\pi}{2}$ to $\pi$ it is negative, and the absolute value gives another 1:

$$
\begin{aligned}
&\text{mean shadow of the side}\\
&= \frac{1}{\pi}\int_0^{\pi}\ell\,|\cos\theta|\,d\theta\\
&= \frac{\ell}{\pi}\,(1+1)\\
&= \frac{2\ell}{\pi}.
\end{aligned}
$$

**The whole triangle.** Walk once around the outline of the triangle and watch the shadow of the moving point: it goes from one end of the shadow to the other and back. The outline covers the shadow twice. So, in any direction, the triangle's shadow is **half the sum** of the shadows of its three sides.

Putting the two facts together in the triangle with sides 5, 4 and 3:

$$
\begin{aligned}
\text{mean shadow} &= \frac{1}{2}\left(\frac{2\times 5}{\pi}+\frac{2\times 4}{\pi}\right.\\
&\qquad \left.+\frac{2\times 3}{\pi}\right)\\
&= \frac{1}{2}\times\frac{10+8+6}{\pi}\\
&= \frac{1}{2}\times\frac{24}{\pi}\\
&= \frac{12}{\pi}\\
&\approx 3.8197.
\end{aligned}
$$

The mean shadow is the **perimeter divided by $\pi$**. The result holds for any bounded convex figure in the plane (one with no dents) and is known as Cauchy's perimeter formula (Weisstein, n.d.). The floor from section 3 is the same mean on another scale:

$$
\frac{\pi}{2}\times\frac{12}{\pi}=\frac{12}{2}=6.
$$

Each direction of light corresponds to a family of straight cuts: sliding a line across the plane, the length of the shadow measures for how long it separates the people. Half the perimeter is what you get by putting all those cuts together.

**Checking with random draws.** The code draws 1 million directions and measures the shadow in each, with the vertices at A = (0, 0), B = (5, 0) and C = (1.8, 2.4). This is the [Monte Carlo method](/en/glossary#monte-carlo-method).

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
    <pre><code>using Random, Statistics, Printf

# Triangle with sides 5 (AB), 4 (BC) and 3 (CA)
vertices = [0.0 0.0; 5.0 0.0; 1.8 2.4]

# Length of the triangle's shadow in the direction of angle θ
function shadow(θ)
    projection = vertices * [cos(θ), sin(θ)]
    return maximum(projection) - minimum(projection)
end

Random.seed!(123)
n = 1_000_000
shadows = [shadow(π * rand()) for _ in 1:n]    # uniform directions between 0 and π

@printf("Shadow at 0 degrees: %.4f   at 90 degrees: %.4f\n", shadow(0), shadow(π / 2))
@printf("Simulated mean shadow: %.4f (standard error %.4f)\n", mean(shadows), std(shadows) / sqrt(n))
@printf("Exact mean shadow, 12/π: %.4f\n", 12 / π)
@printf("Estimated half perimeter, π/2 × mean: %.4f\n", π / 2 * mean(shadows))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Shadow at 0 degrees: 5.0000   at 90 degrees: 2.4000
Simulated mean shadow: 3.8201 (standard error 0.0008)
Exact mean shadow, 12/π: 3.8197
Estimated half perimeter, π/2 × mean: 6.0005</pre>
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
    <pre><code># Triangle with sides 5 (AB), 4 (BC) and 3 (CA)
vertices &lt;- rbind(c(0, 0), c(5, 0), c(1.8, 2.4))

# Length of the triangle's shadow in the direction of each angle θ
shadow &lt;- function(theta) {
  projections &lt;- vertices %*% rbind(cos(theta), sin(theta))    # one column per angle
  largest &lt;- pmax(projections[1, ], projections[2, ], projections[3, ])
  smallest &lt;- pmin(projections[1, ], projections[2, ], projections[3, ])
  largest - smallest
}

set.seed(123)
n &lt;- 1000000
shadows &lt;- shadow(runif(n, 0, pi))    # uniform directions between 0 and π

cat(sprintf("Shadow at 0 degrees: %.4f   at 90 degrees: %.4f\n", shadow(0), shadow(pi / 2)))
cat(sprintf("Simulated mean shadow: %.4f (standard error %.4f)\n", mean(shadows), sd(shadows) / sqrt(n)))
cat(sprintf("Exact mean shadow, 12/π: %.4f\n", 12 / pi))
cat(sprintf("Estimated half perimeter, π/2 × mean: %.4f\n", pi / 2 * mean(shadows)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Shadow at 0 degrees: 5.0000   at 90 degrees: 2.4000
Simulated mean shadow: 3.8206 (standard error 0.0008)
Exact mean shadow, 12/π: 3.8197
Estimated half perimeter, π/2 × mean: 6.0014</pre>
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

# Triangle with sides 5 (AB), 4 (BC) and 3 (CA)
vertices = np.array([[0, 0], [5, 0], [1.8, 2.4]])

# Length of the triangle's shadow in the direction of each angle θ
def shadow(theta):
    projections = vertices @ np.array([np.cos(theta), np.sin(theta)])
    return projections.max(axis=0) - projections.min(axis=0)

rng = np.random.default_rng(123)
n = 1_000_000
shadows = shadow(rng.uniform(0, np.pi, n))    # uniform directions between 0 and π
mean = shadows.mean()
standard_error = shadows.std(ddof=1) / np.sqrt(n)

print(f"Shadow at 0 degrees: {shadow(0):.4f}   at 90 degrees: {shadow(np.pi / 2):.4f}")
print(f"Simulated mean shadow: {mean:.4f} (standard error {standard_error:.4f})")
print(f"Exact mean shadow, 12/π: {12 / np.pi:.4f}")
print(f"Estimated half perimeter, π/2 × mean: {np.pi / 2 * mean:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Shadow at 0 degrees: 5.0000   at 90 degrees: 2.4000
Simulated mean shadow: 3.8182 (standard error 0.0008)
Exact mean shadow, 12/π: 3.8197
Estimated half perimeter, π/2 × mean: 5.9976</pre>
</div>
  </div>
</div>

The three languages draw different numbers, so the simulated means differ slightly. All of them are within two standard errors of the exact value, 3.8197.

<figure>
  <img src="/assets/images/grafico-tensor-sombras-en.avif" alt="Plot of the shadow length of the triangle with sides 3, 4 and 5 by direction, from 0 to 180 degrees. The blue curve starts at 5, falls to 3 near 53 degrees, reaches its minimum of 2.4 at 90 degrees, rises to 4 near 143 degrees and returns to 5 at 180 degrees. A dashed orange line marks the mean, 3.82." width="1500" height="930" loading="lazy">
  <figcaption>Figure 2: the shadow of the 3-4-5 triangle in each direction. It ranges from 2.4 to 5; the mean, 12/π ≈ 3.82, depends only on the perimeter.</figcaption>
</figure>

The code for the figure (the published one was generated by the Julia version):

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

vertices = [0.0 0.0; 5.0 0.0; 1.8 2.4]
shadow(θ) = (p = vertices * [cos(θ), sin(θ)]; maximum(p) - minimum(p))

degrees = 0:0.5:180
plot(degrees, shadow.(deg2rad.(degrees)), lw = 2.5, color = "#2540d8", label = "Shadow of the 3-4-5 triangle",
     xlabel = "Direction (degrees)", ylabel = "Shadow length",
     title = "The shadow changes with direction; the mean keeps the perimeter",
     xticks = 0:30:180, xlims = (0, 180), ylims = (0, 5.5), legend = :bottomright,
     size = (1000, 620), dpi = 150, left_margin = 6Plots.mm, bottom_margin = 4Plots.mm,
     right_margin = 5Plots.mm, top_margin = 6Plots.mm, titlefontsize = 13)
hline!([12 / π], lw = 2, ls = :dash, color = "#d9631e", label = "Mean shadow = 12/π ≈ 3.82")
savefig("shadows.png")</code></pre>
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

vertices &lt;- rbind(c(0, 0), c(5, 0), c(1.8, 2.4))
shadow &lt;- function(theta) {
  p &lt;- vertices %*% c(cos(theta), sin(theta))
  max(p) - min(p)
}

degrees &lt;- seq(0, 180, by = 0.5)
curve_data &lt;- data.frame(degrees = degrees, shadow = sapply(degrees * pi / 180, shadow))
labels &lt;- c("Shadow of the 3-4-5 triangle", "Mean shadow = 12/π ≈ 3.82")
figure &lt;- ggplot(curve_data, aes(degrees, shadow)) +
  geom_line(aes(colour = labels[1], linetype = labels[1]), linewidth = 1.1) +
  geom_hline(aes(yintercept = 12 / pi, colour = labels[2], linetype = labels[2]), linewidth = 0.9) +
  scale_colour_manual(values = setNames(c("#2540d8", "#d9631e"), labels), breaks = labels) +
  scale_linetype_manual(values = setNames(c("solid", "dashed"), labels), breaks = labels) +
  scale_x_continuous(breaks = seq(0, 180, 30)) +
  coord_cartesian(ylim = c(0, 5.5)) +
  labs(x = "Direction (degrees)", y = "Shadow length", colour = NULL, linetype = NULL,
       title = "The shadow changes with direction; the mean keeps the perimeter") +
  theme_minimal() + theme(legend.position = "bottom")
ggsave("shadows.png", figure, width = 8, height = 5, dpi = 150)</code></pre>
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

vertices = np.array([[0, 0], [5, 0], [1.8, 2.4]])

def shadow(theta):
    p = vertices @ np.array([np.cos(theta), np.sin(theta)])
    return p.max(axis=0) - p.min(axis=0)

degrees = np.arange(0, 180.5, 0.5)
fig, ax = plt.subplots(figsize=(10, 6.2))
ax.plot(degrees, shadow(np.deg2rad(degrees)), lw=2.5, color="#2540d8", label="Shadow of the 3-4-5 triangle")
ax.axhline(12 / np.pi, lw=2, ls="--", color="#d9631e", label="Mean shadow = 12/π ≈ 3.82")
ax.set(xlabel="Direction (degrees)", ylabel="Shadow length",
       title="The shadow changes with direction; the mean keeps the perimeter",
       xlim=(0, 180), ylim=(0, 5.5), xticks=range(0, 181, 30))
ax.legend(loc="lower right")
fig.savefig("shadows.png", dpi=150)</code></pre>
  </div>
</div>
  </div>
</div>

**What the mean does not say.** It does not identify the figure: a square of side 3 also has perimeter 12 and the same mean shadow. And the calculation depends on drawing the direction uniformly. With the light almost always coming from one side, the mean would be different.

## 5) Another ruler: when 64 is smaller than 3

So far, the "tensor geometry" part. The "arithmetic" part starts by changing the ruler we use for numbers.

On the ordinary ruler, a number is small if it is close to zero on the line. On the **2-adic ruler**, a number is small if it can be divided by 2 many times. Write the fraction $u\neq 0$ by separating the factors of 2:

$$
u=2^{k}\times\frac{r}{s},\qquad r \text{ and } s \text{ odd}.
$$

The 2-adic size of $u$ is, by definition,

$$
|u|_2=\frac{1}{2^{k}},\qquad\text{and}\qquad |0|_2=0.
$$

| Number | Written with factors of 2 | $k$ | Ordinary size | 2-adic size |
|---:|---|---:|---:|---:|
| $3$ | $2^0\times 3$ | 0 | $3$ | $1$ |
| $12$ | $2^2\times 3$ | 2 | $12$ | $\dfrac{1}{4}$ |
| $64$ | $2^6\times 1$ | 6 | $64$ | $\dfrac{1}{64}$ |
| $\dfrac{1}{8}$ | $2^{-3}\times 1$ | −3 | $\dfrac{1}{8}$ | $8$ |

On this ruler, 64 is much smaller than 3, and $\frac{1}{8}$ is the largest on the list. The distance between two numbers is the size of their difference. Between 1 and 65 the difference is 64, and the 2-adic distance is only $\frac{1}{64}$.

It looks like a game, but the ruler is consistent: the size of a product is the product of the sizes, and the size of a sum never exceeds the larger of the two sizes. This last rule is stronger than the one for the ordinary ruler, where $3+4=7$ exceeds 4.

**One ruler for each prime.** The same works with 3, 5, 7 or any [prime number](/en/elementary-math/primes.html) in place of 2. And the rulers balance out. For $72=2^3\times 3^2$:

$$
\begin{aligned}
|72|_2 &= \frac{1}{2^3}=\frac{1}{8}\\
|72|_3 &= \frac{1}{3^2}=\frac{1}{9}\\
72\times\frac{1}{8}\times\frac{1}{9} &= \frac{72}{72}=1.
\end{aligned}
$$

At the other primes, 72 has size 1 and does not change the product. This holds for every nonzero fraction: the ordinary size times the sizes at all primes is always 1, the **product formula** (Conrad, n.d., Theorem 2). A number cannot be small on every ruler at once; being small on one is paid for on another.

## 6) An almost perfect impostor, and its price

Now the two parts meet. The 2 × 2 identity matrix,

$$
I=\begin{pmatrix}1&0\\0&1\end{pmatrix},
$$

is the table of one shared bit, and it has rank 2. Can we **imitate** it with a matrix of rank 1, which shares nothing? Try this one:

$$
Z=\begin{pmatrix}1&\frac{1}{8}\\[4pt]8&1\end{pmatrix}.
$$

The determinant confirms that the rank is 1:

$$
1\times 1-\frac{1}{8}\times 8=1-1=0.
$$

The diagonal is right. The other two cells should be 0, and each one misses in its own way:

- in the top corner, the error is $\frac{1}{8}$: small on the ordinary ruler;
- in the bottom corner, the error is 8: huge on the ordinary ruler, but $\lvert 8\rvert_2=\frac{1}{8}$, small on the 2-adic ruler.

Anyone who accepts both kinds of error will think $Z$ is close to $I$. Replace 8 with $2^{20}$ and both errors drop below one millionth, while the rank stays 1: the imitation looks almost perfect.

**The price.** It is hidden in the fraction. Writing $\frac{1}{8}$ takes a denominator of $2^3$, with the same exponent 3 that made the other error small. The better the imitation, the larger the denominator. And without fractions it is **impossible**: if every cell is an integer, the diagonal is 1 and the top error is less than 1 in size, that error can only be 0, because there is no integer between 0 and 1. The determinant becomes $1\times 1-0=1$, and the rank is 2 again.

This is the spirit of "arithmetic tensor geometry" as the book presents it: if the denominators are kept under control, mixing the two kinds of error should not make an expensive table cheap. In the 2 × 2 case it can be proved in one line, as above. The general case is another story.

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
    <pre><code>using LinearAlgebra

# How many times the prime p divides the integer n (n ≠ 0)
function exponent(n, p)
    k = 0
    while n % p == 0
        n = n ÷ p
        k += 1
    end
    return k
end

# p-adic size of the fraction x ≠ 0: p^(-k), with k = exponent on top - exponent below
padic_size(x, p) = (1 // p)^(exponent(numerator(x), p) - exponent(denominator(x), p))
as_text(x) = isinteger(x) ? "$(numerator(x))" : "$(numerator(x))/$(denominator(x))"

for x in (1 // 1, 3 // 1, 12 // 1, 64 // 1, 1 // 8)
    println("x = ", rpad(as_text(x), 4), " 2-adic size = ", as_text(padic_size(x, 2)))
end
println("2-adic distance between 1 and 65: ", as_text(padic_size((65 - 1) // 1, 2)))
println("Product formula for 72: ", as_text(72 * padic_size(72 // 1, 2) * padic_size(72 // 1, 3)))

# The identity-matrix impostor, with M = 8
M = 8
Z = [1 1//M; M 1]
println("Determinant of Z: ", as_text(Z[1, 1] * Z[2, 2] - Z[1, 2] * Z[2, 1]))
println("Rank of Z: ", rank(Z), "   rank of the identity: ", rank([1 0; 0 1]))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">x = 1    2-adic size = 1
x = 3    2-adic size = 1
x = 12   2-adic size = 1/4
x = 64   2-adic size = 1/64
x = 1/8  2-adic size = 8
2-adic distance between 1 and 65: 1/64
Product formula for 72: 1
Determinant of Z: 0
Rank of Z: 1   rank of the identity: 2</pre>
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
    <pre><code># How many times the prime p divides the integer n (n ≠ 0)
exponent &lt;- function(n, p) {
  k &lt;- 0
  while (n %% p == 0) {
    n &lt;- n / p
    k &lt;- k + 1
  }
  k
}

# p-adic size of the fraction a/b, with a and b nonzero integers
padic_size &lt;- function(a, p, b = 1) p^(exponent(b, p) - exponent(a, p))
as_text &lt;- function(x) as.character(MASS::fractions(x))    # writes 0.25 as 1/4

for (x in list(c(1, 1), c(3, 1), c(12, 1), c(64, 1), c(1, 8))) {
  cat(sprintf("x = %-4s 2-adic size = %s\n", as_text(x[1] / x[2]), as_text(padic_size(x[1], 2, x[2]))))
}
cat("2-adic distance between 1 and 65: ", as_text(padic_size(65 - 1, 2)), "\n", sep = "")
cat("Product formula for 72: ", as_text(72 * padic_size(72, 2) * padic_size(72, 3)), "\n", sep = "")

# The identity-matrix impostor, with M = 8
M &lt;- 8
Z &lt;- rbind(c(1, 1 / M),
           c(M, 1))
cat("Determinant of Z: ", Z[1, 1] * Z[2, 2] - Z[1, 2] * Z[2, 1], "\n", sep = "")
cat("Rank of Z: ", qr(Z)$rank, "   rank of the identity: ", qr(diag(2))$rank, "\n", sep = "")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">x = 1    2-adic size = 1
x = 3    2-adic size = 1
x = 12   2-adic size = 1/4
x = 64   2-adic size = 1/64
x = 1/8  2-adic size = 8
2-adic distance between 1 and 65: 1/64
Product formula for 72: 1
Determinant of Z: 0
Rank of Z: 1   rank of the identity: 2</pre>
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
import numpy as np

# How many times the prime p divides the integer n (n ≠ 0)
def exponent(n, p):
    k = 0
    while n % p == 0:
        n //= p
        k += 1
    return k

# p-adic size of the fraction x ≠ 0: p^(-k), with k = exponent on top - exponent below
def padic_size(x, p):
    x = Fraction(x)
    return Fraction(1, p) ** (exponent(x.numerator, p) - exponent(x.denominator, p))

for x in (1, 3, 12, 64, Fraction(1, 8)):
    print(f"x = {str(x):&lt;4} 2-adic size = {padic_size(x, 2)}")
print("2-adic distance between 1 and 65:", padic_size(65 - 1, 2))
print("Product formula for 72:", 72 * padic_size(72, 2) * padic_size(72, 3))

# The identity-matrix impostor, with M = 8
M = 8
Z = [[1, Fraction(1, M)], [M, 1]]
print("Determinant of Z:", Z[0][0] * Z[1][1] - Z[0][1] * Z[1][0])
print("Rank of Z:", np.linalg.matrix_rank(np.array(Z, dtype=float)), "  rank of the identity:", np.linalg.matrix_rank(np.eye(2)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Output</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">x = 1    2-adic size = 1
x = 3    2-adic size = 1
x = 12   2-adic size = 1/4
x = 64   2-adic size = 1/64
x = 1/8  2-adic size = 8
2-adic distance between 1 and 65: 1/64
Product formula for 72: 1
Determinant of Z: 0
Rank of Z: 1   rank of the identity: 2</pre>
</div>
  </div>
</div>

## 7) What is proved and what is not

Here we need to separate three levels.

**Elementary and checked.** Everything in sections 1 to 6: I redid the calculations, ran the code and proved in Lean the general statements listed at the end of the post.

**Claimed in manuscripts I have not checked.** The full theory, and its use on problems such as the abc conjecture and the [Riemann hypothesis](/riemann-hypothesis-zeros-primes-julia/), is in manuscripts that OpenAI released in the [openai/math](https://github.com/openai/math) repository. According to the repository itself, they were produced by an internal model of the company, are at different stages of verification, and not all of them have a Lean formalization. The text warns: "Some of the unformalized results could have issues" (OpenAI, 2026, accessed December 18, 2026). I have not read the proofs and cannot say whether they are correct.

**The book and the guide.** Both are supporting material. The book states that its notes are independent and do not certify the claims of the manuscripts (@perelman020306, 2026, p. 5). I took from it the ideas of the half perimeter, the shadow and the imitation of the identity matrix; the text, the numerical examples and the code here are mine.

A mathematical result becomes accepted when other people check the proof, and that takes time. For now, the correct sentence is "OpenAI released manuscripts that claim to have proved it", not "it has been proved".

## 8) Cautions when using these ideas

- **Rank is not correlation or effect size.** In a 2 × 2 table, rank 2 says that there is dependence, not that it is strong.
- **With real data, the rank is almost always full.** Sample frequencies vary by chance, and the determinant is rarely exactly zero, even with independent variables. To decide from a sample, use a test, such as the [chi-square test of independence](/en/statistical-tests/chi-square-test-of-independence/).
- **A floor is not a recipe.** Half the perimeter tells you the least you can spend, not how to spend only that.
- **The calculation in section 3 holds for networks of wires.** Sums of different networks escape it: cuts that isolate one person at a time may miss the swap (@perelman020306, 2026, p. 9). The full theory was created for that case.

---

## Summary

- A tensor, here, is a table of numbers with any number of indices. The joint distribution of three variables is an example.
- Cutting the table into two sides gives a matrix, and its rank measures what the sides share: rank 2 is 1 bit, rank 4 is 2 bits. When each person acts on their own part, the rank does not increase.
- For three people on a triangle to share one bit, the cost in wires is at least half the perimeter: $\frac{3}{2}$ for the equilateral triangle of side 1 and 6 for the 3-4-5 triangle.
- The mean shadow of a triangle is the perimeter divided by $\pi$. For 3-4-5, $\frac{12}{\pi}\approx 3.82$.
- On the 2-adic ruler, 64 has size $\frac{1}{64}$: small means divisible by 2 many times.
- A rank-1 matrix can imitate the identity if we accept small errors on both rulers, but it needs fractions with a large denominator.
- The applications to major conjectures are claims in recent manuscripts, which this post does not check.

## Formal proofs

These statements in the post are proved in Lean 4 with Mathlib, in the file `provas/Provas/Tensores.lean` of the site's repository: the zero determinant as the exact sign of independence in 2 × 2 tables, the rank that does not increase, the floors for the triangle and the cost of the detour, the shadow as half the sum over the sides, the mean shadow, the p-adic size of a sum, the calculation with 72 and the imitation of the identity, with and without fractions. The product formula for every fraction and Cauchy's formula for every convex figure are not in the file: for those, see the references. The post [Lean: the language in which the computer checks your proof](/lean-language-computer-checks-your-proof/) explains what that means.

## References

- @perelman020306 (2026). *Arithmetic Tensor Geometry Done Right*. Self-published under a pseudonym. <https://perelmanai.github.io/atg/> (Version of December 17, 2026, checked on December 18, 2026: scope of the notes, p. 5; three wires and half perimeter, pp. 7–8; limits of cuts, p. 9; 2 × 2 imitation, p. 11; shadow, pp. 28–29.)
- Conrad, K. (n.d.). *Ostrowski's theorem for Q*. University of Connecticut. <https://kconrad.math.uconn.edu/blurbs/gradnumthy/ostrowskiQ.pdf> (Product formula: Theorem 2.)
- Kolda, T. G., & Bader, B. W. (2009). Tensor decompositions and applications. *SIAM Review*, 51(3), 455–500. DOI: [10.1137/07070111X](https://doi.org/10.1137/07070111X).
- OpenAI (2026). *openai/math* (manuscript repository, README file). <https://github.com/openai/math> (Accessed December 18, 2026.)
- Weisstein, E. W. (n.d.). Cauchy's perimeter formula. *MathWorld*. <https://mathworld.wolfram.com/CauchysPerimeterFormula.html>
- The interactive guide, in Japanese, that led to this post: <https://tensor-geometry-ja-lab.tkbase.chatgpt.site/> (Accessed December 18, 2026.)
