---
layout: page
title: Proofs Verified in Lean
description: "Everything the site says always holds, proved in Lean: the list by page, what a formal proof guarantees, what it does not and how to check it."
lang: en
ref: provas-verificadas
permalink: /en/verified-proofs
---

{%- assign P = site.data.provas -%}
{%- assign repo = "https://github.com/morrisonkuhlsen/morrisonkuhlsen/blob/master/" -%}

When a page on this site says something **always** holds (an identity, a rule, a property), that claim is proved in **Lean**, a proof assistant: a program that accepts a proof only if every step follows from the rules of logic. Convincing a person is not enough; the computer checks everything, down to the last detail. The post [Lean: the language in which the computer checks your proof](/lean-language-computer-checks-your-proof/) explains how it works.

There are currently **{{ P.teoremas_en }} theorems** in **{{ P.arquivos }} files**, one per topic. All of them pass in Lean without a single `sorry` (the word that, in Lean, leaves a step unproved).

### What a formal proof guarantees

- **The claim holds in every case**, not just in the examples tested. An identity such as (a + b)² = a² + 2ab + b² is proved for all real numbers.
- **Every assumption is stated.** The statement in Lean is the same as on the page, with the same conditions. When the proof needed a condition the page did not state (a nonzero denominator, P(B) > 0, independent events), the page was corrected to state it.
- **The numbers in the examples are right.** Many files also check the numbers in the worked examples and exercises.

### What it does not guarantee

- **That the Lean statement is what the page meant.** The computer checks the proof, not the translation from the text into Lean. That is why each theorem carries a comment with the page and the claim it covers, and those comments can be read and challenged.
- **What is not a proof.** Code in Julia, R and Python, simulations, charts, table values (quantiles, p-values) and bibliographic references are checked in other ways: by running the code, comparing with reference libraries and opening the sources.
- **That the model fits the data.** A proof says the conclusion follows from the assumptions; whether the assumptions hold in a real problem is a question of statistics, not of logic.

### How to check it yourself

The proofs live in the [`provas/`](https://github.com/morrisonkuhlsen/morrisonkuhlsen/tree/master/provas) folder of the site's repository. With Lean installed (through `elan`), run:

<div class="code-container">
  <div class="code-header">
    <div class="code-lang">bash</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copy
    </button>
  </div>
  <div class="code-content">
    <pre><code>git clone https://github.com/morrisonkuhlsen/morrisonkuhlsen.git
cd morrisonkuhlsen/provas
lake exe cache get   # downloads a prebuilt Mathlib
lake build           # checks every proof</code></pre>
  </div>
</div>

Version used: `{{ P.lean }}`, with Mathlib at commit `{{ P.mathlib | slice: 0, 10 }}`.

### The proofs, by page

Click a page to see its theorems. The comments inside the proof files are in Portuguese, so only the theorem names are listed here.

{%- assign grupos = "matematica|Elementary math,calculo|Calculus,areas|Statistics and probability areas,posts|Posts" | split: "," -%}
{%- for g in grupos -%}
{%- assign par = g | split: "|" -%}
{%- assign itens = P.itens | where: "grupo", par[0] -%}
{%- if itens.size > 0 %}
<h4 class="provas-grupo">{{ par[1] }}</h4>
<div class="provas-lista">
{%- for i in itens -%}
{%- if i.en.size > 0 -%}{%- assign paginas = i.en -%}{%- assign nota = "" -%}{%- else -%}{%- assign paginas = i.pt -%}{%- assign nota = " (in Portuguese)" -%}{%- endif %}
<details class="provas-item">
  <summary><span class="provas-titulo">{{ paginas[0].titulo }}</span> <span class="provas-n">{{ i.n }} {% if i.n == 1 %}theorem{% else %}theorems{% endif %}</span></summary>
  <p>Page{% if paginas.size > 1 %}s{% endif %}: {% for p in paginas %}<a href="{{ p.url }}">{{ p.titulo }}</a>{{ nota }}{% unless forloop.last %}; {% endunless %}{% endfor %}. File: <a href="{{ repo }}{{ i.arquivo }}"><code>{{ i.arquivo }}</code></a>.</p>
  <ul class="provas-nomes">
  {%- for t in i.teoremas %}
    <li><code>{{ t.nome }}</code></li>
  {%- endfor %}
  </ul>
</details>
{%- endfor %}
</div>
{%- endif -%}
{%- endfor %}

### Found something wrong?

If a comment does not match its page, or a page says something always holds that is not listed here, [write to us](/en/contact). Content corrections are recorded in the [errata](/en/errata).
