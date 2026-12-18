---
layout: page
title: Provas Verificadas em Lean
description: "Tudo o que o site afirma valer sempre, provado no Lean: a lista por página, o que uma prova formal garante, o que não garante e como conferir."
lang: pt
ref: provas-verificadas
permalink: /pt/provas-verificadas
---

{%- assign P = site.data.provas -%}
{%- assign repo = "https://github.com/morrisonkuhlsen/morrisonkuhlsen/blob/master/" -%}

Quando uma página do site diz que algo vale **sempre** (uma identidade, uma regra, uma propriedade), essa afirmação é demonstrada no **Lean**, um assistente de provas: um programa que só aceita uma demonstração se cada passo dela seguir das regras da lógica. Não basta convencer uma pessoa; o computador confere tudo, até o último detalhe. O post [Lean: a linguagem em que o computador confere a sua prova](/lean-linguagem-computador-confere-prova/) explica como isso funciona.

Hoje são **{{ P.teoremas_pt }} teoremas** em **{{ P.arquivos }} arquivos**, um por assunto. Todos passam no Lean sem nenhum `sorry` (a palavra que, no Lean, deixa um passo sem prova).

### O que uma prova formal garante

- **A afirmação vale em todos os casos**, e não só nos exemplos testados. Uma identidade como (a + b)² = a² + 2ab + b² é provada para quaisquer números reais.
- **As hipóteses estão todas ditas.** O enunciado em Lean é o mesmo da página, com as mesmas condições. Quando a prova exigiu uma condição que a página não dizia (denominador diferente de zero, P(B) > 0, eventos independentes), a página foi corrigida para dizê-la.
- **As contas dos exemplos estão certas.** Muitos arquivos também conferem os números dos exemplos resolvidos e dos exercícios.

### O que ela não garante

- **Que o enunciado em Lean é o que a página quis dizer.** O computador confere a prova, não a tradução do texto para o Lean. Por isso cada teorema traz um comentário com a página e a afirmação que ele cobre, e esses comentários podem ser lidos e criticados.
- **O que não é demonstração.** Código em Julia, R e Python, simulações, gráficos, valores de tabelas (quantis, p-valores) e referências bibliográficas são conferidos de outro jeito: executando o código, comparando com bibliotecas de referência e abrindo as fontes.
- **Que o modelo serve para os dados.** Uma prova diz que a conclusão segue das hipóteses; se as hipóteses valem num problema real é uma questão de estatística, e não de lógica.

### Como conferir você mesmo

As provas ficam na pasta [`provas/`](https://github.com/morrisonkuhlsen/morrisonkuhlsen/tree/master/provas) do repositório do site. Com o Lean instalado (pelo `elan`), basta:

<div class="code-container">
  <div class="code-header">
    <div class="code-lang">bash</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>git clone https://github.com/morrisonkuhlsen/morrisonkuhlsen.git
cd morrisonkuhlsen/provas
lake exe cache get   # baixa o Mathlib já compilado
lake build           # confere todas as provas</code></pre>
  </div>
</div>

Versão usada: `{{ P.lean }}`, com o Mathlib no commit `{{ P.mathlib | slice: 0, 10 }}`.

### As provas, por página

Clique numa página para ver os teoremas e o comentário de cada um.

{%- assign grupos = "matematica|Matemática elementar,calculo|Cálculo,areas|Áreas de estatística e probabilidade,posts|Posts" | split: "," -%}
{%- for g in grupos -%}
{%- assign par = g | split: "|" -%}
{%- assign itens = P.itens | where: "grupo", par[0] -%}
{%- if itens.size > 0 %}
<h4 class="provas-grupo">{{ par[1] }}</h4>
<div class="provas-lista">
{%- for i in itens -%}
{%- if i.pt.size > 0 -%}{%- assign paginas = i.pt -%}{%- else -%}{%- assign paginas = i.en -%}{%- endif %}
<details class="provas-item">
  <summary><span class="provas-titulo">{{ i.titulo }}</span> <span class="provas-n">{{ i.n }} {% if i.n == 1 %}teorema{% else %}teoremas{% endif %}</span></summary>
  <p>Página{% if paginas.size > 1 %}s{% endif %}: {% for p in paginas %}<a href="{{ p.url }}">{{ p.titulo }}</a>{% unless forloop.last %}; {% endunless %}{% endfor %}. Arquivo: <a href="{{ repo }}{{ i.arquivo }}"><code>{{ i.arquivo }}</code></a>.</p>
  <ul>
  {%- for t in i.teoremas %}
    <li><code>{{ t.nome }}</code>{% if t.doc != "" %}: {{ t.doc | escape }}{% endif %}</li>
  {%- endfor %}
  </ul>
</details>
{%- endfor %}
</div>
{%- endif -%}
{%- endfor %}

### Achou algo errado?

Se um comentário não bate com a página, ou se a página afirma valer sempre algo que não está aqui, [escreva para a gente](/pt/contato). As correções de conteúdo ficam registradas na [errata](/pt/erratas).
