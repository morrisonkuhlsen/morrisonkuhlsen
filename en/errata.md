---
layout: page
title: Errata — Content Corrections
description: "Content errors already corrected on the site, with what was written and what it says now: calculations, formulas, tables, false claims and facts."
lang: en
ref: erratas
permalink: /en/errata
---

An error on a teaching page teaches the error. So when we correct a calculation, a formula or a claim that someone may have learned wrong, the correction is recorded here: **what was written, what it says now, and when**. If you studied from one of these pages before that date, it is worth going over that point again.

**What goes in:** calculations and numerical results, formulas, table values, false claims, historical facts and data without a source. **What stays out:** typos, layout and link errors, which do not change what you learn.

The list gathers the corrections recorded in commit messages since August 2026; earlier corrections have not been collected. When a page exists in both languages, the correction applies to both, and the "commit" link shows the exact change in the repository. Pages marked "(in Portuguese)" have no English version yet.

<div class="errata-lista">
{%- for e in site.data.erratas %}
{%- if e.url_en -%}{%- assign url = e.url_en -%}{%- assign nota = "" -%}{%- else -%}{%- assign url = e.url_pt -%}{%- assign nota = " (in Portuguese)" -%}{%- endif %}
<section class="errata-item">
  <h3><a href="{{ url }}">{{ e.en.pagina }}</a>{{ nota }}</h3>
  <p class="errata-meta"><time datetime="{{ e.data | date: '%Y-%m-%d' }}">{{ e.data | date: "%b %-d, %Y" }}</time> · <a href="https://github.com/morrisonkuhlsen/morrisonkuhlsen/commit/{{ e.commit }}">commit {{ e.commit }}</a></p>
  <ul>
  {%- for it in e.en.itens %}
    <li>{{ it | escape | replace: "Was:", "<strong>Was:</strong>" | replace: "Now:", "<strong>Now:</strong>" }}</li>
  {%- endfor %}
  </ul>
</section>
{%- endfor %}
</div>

### Found an error?

[Write to us](/en/contact), naming the page and the passage. The correction goes into both languages and shows up on this list. The properties the site says always hold are proved in Lean, on the [Verified proofs](/en/verified-proofs) page.
