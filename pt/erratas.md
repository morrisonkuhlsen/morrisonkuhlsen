---
layout: page
title: Errata — Correções de Conteúdo
description: "Erros de conteúdo já corrigidos no site, com o que estava escrito e o que ficou: contas, fórmulas, tabelas, afirmações falsas e fatos."
lang: pt
ref: erratas
permalink: /pt/erratas
---

Um erro numa página de ensino ensina o erro. Por isso, quando corrigimos uma conta, uma fórmula ou uma afirmação que alguém pode ter aprendido errado, a correção fica registrada aqui: **o que estava escrito, o que ficou e quando**. Se você estudou por uma dessas páginas antes da data, vale rever o ponto.

**O que entra:** contas e resultados numéricos, fórmulas, valores de tabelas, afirmações falsas, fatos históricos e dados sem fonte. **O que não entra:** erros de digitação, de layout ou de links, que não mudam o que se aprende.

A lista reúne as correções registradas nas mensagens de commit desde agosto de 2026; correções anteriores não foram levantadas. Quando a página existe nas duas línguas, a correção vale nas duas, e o link "commit" mostra a mudança exata no repositório.

<div class="errata-lista">
{%- for e in site.data.erratas %}
<section class="errata-item">
  <h3><a href="{{ e.url_pt }}">{{ e.pt.pagina }}</a></h3>
  <p class="errata-meta"><time datetime="{{ e.data | date: '%Y-%m-%d' }}">{{ e.data | date: "%d/%m/%Y" }}</time> · <a href="https://github.com/morrisonkuhlsen/morrisonkuhlsen/commit/{{ e.commit }}">commit {{ e.commit }}</a></p>
  <ul>
  {%- for it in e.pt.itens %}
    <li>{{ it | escape | replace: "Estava:", "<strong>Estava:</strong>" | replace: "Ficou:", "<strong>Ficou:</strong>" }}</li>
  {%- endfor %}
  </ul>
</section>
{%- endfor %}
</div>

### Achou um erro?

[Escreva para a gente](/pt/contato), dizendo a página e o trecho. A correção entra nas duas línguas e aparece nesta lista. As propriedades que o site afirma valer sempre estão provadas no Lean, na página [Provas verificadas](/pt/provas-verificadas).
