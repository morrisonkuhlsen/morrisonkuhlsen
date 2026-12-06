---
layout: post
image: /assets/images/capa-baixo-peso-funil.avif
title: "Baixo peso ao nascer e o gráfico de funil: por que os municípios pequenos dominam os rankings"
categories: [VISUALIZAÇÃO DE DADOS, ESTATÍSTICA, SAÚDE PÚBLICA]
tags: [Análise de dados, Julia, R, Python]
lang: pt
ref: baixo-peso-grafico-de-funil
author: dante-bertuzzi
description: "Com dados do SINASC 2023, por que os municípios pequenos dominam as pontas do ranking de baixo peso ao nascer e como o gráfico de funil separa acaso de sinal."
mathjax: true
slug: baixo-peso-ao-nascer-grafico-de-funil
---

Em 2023, o município brasileiro com a maior proporção de bebês nascidos com baixo peso foi Entre Rios do Sul, no Rio Grande do Sul: **33,3%**, mais de três vezes a média do país. Parece um alarme. Mas, quando fui ver de perto, a conta era 7 bebês em 21 nascimentos.

Eu passei um bom tempo achando que ranking de municípios era um jeito honesto de comparar lugares. Não é, e este post mostra por quê com dados reais do SUS. Você vai ver de onde vem o problema, fazer a conta à mão para dois municípios (o primeiro do ranking e a maior cidade do país), conhecer o **gráfico de funil**, que é a ferramenta certa para essa comparação, e terminar com o que o funil *não* diz.

O painel abaixo resume tudo. Os números dele são calculados no seu navegador a partir das contagens dos microdados. Ele também responde: procure o seu município, passe o mouse sobre os pontos do funil, clique num estado ou numa região para destacá-los e troque os limites do funil entre 99,8% e 95% para ver o efeito da escolha (a seção 8 explica por que usei 99,8%).

{% include dashboard-baixo-peso.html %}

## 1) O que é baixo peso ao nascer, e de onde vêm os dados

A Organização Mundial da Saúde define **baixo peso ao nascer** como peso ao nascer abaixo de 2.500 g. A mesma página da OMS lembra que ele tem duas origens possíveis, que podem aparecer juntas: o bebê nasceu antes do tempo (prematuridade) ou cresceu menos do que devia dentro do útero (restrição de crescimento intrauterino) [4]. Ou seja, é um indicador que mistura causas diferentes, e isso vai importar no fim.

Os dados vêm do **SINASC**, o Sistema de Informações sobre Nascidos Vivos do Ministério da Saúde. Cada nascimento vivo gera uma Declaração de Nascido Vivo, e o DATASUS publica esses registros, sem identificação, em arquivos por estado [1]. Usei os arquivos de 2023 por **local de residência da mãe** (os arquivos DNRES), que contam o bebê no município onde a mãe mora, e não no município do hospital.

Dos **2.537.576** registros de 2023, **268** não têm o peso anotado e ficam fora da conta. Sobram **2.537.308** nascidos vivos com peso, dos quais **240.434** tinham menos de 2.500 g. A **taxa nacional** de baixo peso é

$$
p = \frac{240.434}{2.537.308} = 0{,}094759 \approx 9{,}48\%.
$$

Em português corrente: em 2023, mais ou menos 1 em cada 10,6 bebês nascidos vivos no Brasil pesava menos de 2,5 kg.

Antes de usar esses números, conferi as contagens por outro caminho: o TabNet, o tabulador do próprio DATASUS [2], com "Peso ao nascer" nas colunas. Os totais por região, por estado e por mês bateram exatamente com os que calculei a partir dos microdados.

## 2) A pergunta errada: quem está no topo do ranking?

São 5.569 municípios com pelo menos um nascido vivo em 2023 (Borá, em São Paulo, não registrou nenhum; os nomes dos municípios vêm da API do IBGE [3]). A forma mais comum de compará-los é ordenar pela taxa e olhar as pontas. Fiz isso: peguei os 5% de taxa mais alta (278 municípios) e os 5% de taxa mais baixa (outros 278).

O município típico teve **134** nascidos vivos em 2023 (essa é a mediana: metade teve menos, metade teve mais). Dos 556 municípios nas duas pontas, **529 estão abaixo da mediana**. São 95% deles. O ranking não está mostrando os lugares com os melhores e os piores bebês. Está mostrando, quase só, os lugares com **poucos** bebês. É o quadro "Quem fica nas pontas" do painel.

Isso acontece nas duas pontas ao mesmo tempo, e é essa a pista. Se os municípios pequenos fossem simplesmente piores, eles se acumulariam só no topo. Eles se acumulam no topo **e** no fundo porque a taxa deles **varia mais**.

## 3) A ideia: com poucos nascimentos, a taxa dá saltos

Em Entre Rios do Sul, com 21 nascimentos, cada bebê vale $1/21 = 0{,}0476$, ou 4,76 pontos percentuais. Um bebê a mais com baixo peso muda a taxa de 28,6% para 33,3%. Em São Paulo, com 128.717 nascimentos, um bebê a mais muda a taxa na sexta casa decimal.

A estatística dá nome e tamanho a esse balanço. Imagine que todo município tivesse a mesma chance $p$ de cada bebê nascer com baixo peso, e que os nascimentos fossem independentes entre si. Nesse mundo, em que só o acaso age, a taxa de um município com $n$ nascimentos oscila em torno de $p$ com um **[erro padrão](/desvio-padrao-x-erro-padrao-qual-a-diferenca/)** de

$$
\text{EP} = \sqrt{\frac{p\,(1-p)}{n}},
$$

em que $p$ é a taxa nacional e $n$ é o número de nascidos vivos do município. O $n$ está no denominador, dentro da raiz: quanto menos nascimentos, maior a oscilação.

- Com $n = 21$: $\text{EP} = \sqrt{0{,}085780 / 21} = 0{,}0639$, ou seja, **6,39 pontos percentuais**.
- Com $n = 128.717$: $\text{EP} = \sqrt{0{,}085780 / 128.717} = 0{,}000816$, ou seja, **0,08 ponto percentual**.

O número $0{,}085780$ é $p(1-p) = 0{,}094759 \times 0{,}905241$. A oscilação em Entre Rios do Sul é $\sqrt{128.717/21} \approx 78$ vezes maior que em São Paulo, só por causa do tamanho.

## 4) Conta à mão: Entre Rios do Sul, 7 em 21

**Pergunta.** Se a chance de baixo peso em Entre Rios do Sul fosse a mesma do país, qual seria a probabilidade de ver 7 ou mais bebês com baixo peso em 21 nascimentos?

**Dados.**

- $n = 21$: nascidos vivos com peso informado, mães residentes em Entre Rios do Sul, 2023 (SINASC).
- $k = 7$: desses, com menos de 2.500 g (SINASC).
- $p = 0{,}094759$: taxa nacional (calculada na seção 1).

**Modelo e condições.** $X$ = número de bebês com baixo peso entre os 21. Se cada nascimento tem a mesma chance $p$ e um não influencia o outro, $X$ segue uma **[distribuição binomial](/formulas/distribuicao-binomial.html)** com $n = 21$ e $p = 0{,}094759$. Essa é a hipótese do "só o acaso": é ela que estamos testando, não uma verdade sobre o município. (A independência falha um pouco com gêmeos, que geram dois registros do mesmo parto; volto a isso na seção 8.)

**Fórmula.** A probabilidade de exatamente $x$ bebês com baixo peso é

$$
P(X = x) = \binom{n}{x}\, p^{x}\, (1-p)^{\,n-x},
$$

em que $\binom{n}{x}$ é o número de maneiras de escolher quais $x$ dos $n$ bebês têm baixo peso.

**Atalho pelo complemento.** Somar de $x = 7$ até $x = 21$ dá 15 termos. Pela regra do complemento, é mais curto somar os 7 termos de $x = 0$ a $x = 6$ e subtrair de 1:

$$
P(X \ge 7) = 1 - P(X \le 6) = 1 - \sum_{x=0}^{6} P(X = x).
$$

**Substituição e conta.** Cada linha da tabela é $\binom{21}{x} \times p^{x} \times (1-p)^{21-x}$, com $p = 0{,}094759$ e $1 - p = 0{,}905241$:

| $x$ | $\binom{21}{x}$ | $p^{x}$ | $(1-p)^{21-x}$ | $P(X = x)$ | soma acumulada |
|---:|---:|---:|---:|---:|---:|
| 0 | 1 | 1 | 0,123607 | 0,123607 | 0,123607 |
| 1 | 21 | $9{,}4759 \times 10^{-2}$ | 0,136546 | 0,271720 | 0,395327 |
| 2 | 210 | $8{,}9794 \times 10^{-3}$ | 0,150840 | 0,284433 | 0,679760 |
| 3 | 1.330 | $8{,}5088 \times 10^{-4}$ | 0,166629 | 0,188569 | 0,868330 |
| 4 | 5.985 | $8{,}0629 \times 10^{-5}$ | 0,184072 | 0,088827 | 0,957156 |
| 5 | 20.349 | $7{,}6404 \times 10^{-6}$ | 0,203340 | 0,031614 | 0,988770 |
| 6 | 54.264 | $7{,}2400 \times 10^{-7}$ | 0,224626 | 0,008825 | 0,997595 |

Os valores da tabela estão arredondados; as contas foram feitas com todas as casas, e por isso a soma acumulada pode diferir em 1 na última casa da soma dos valores arredondados (na linha 3, por exemplo). Conferindo uma linha à mão, a de $x = 2$: $210 \times 0{,}0089794 = 1{,}885674$, e $1{,}885674 \times 0{,}150840 = 0{,}284435$, que bate com 0,284433 a menos do arredondamento dos fatores.

$$
P(X \ge 7) = 1 - 0{,}997595 = 0{,}002405 \approx 0{,}24\%.
$$

**Interpretação.** Se Entre Rios do Sul tivesse exatamente a chance do país, ainda assim veria 7 ou mais bebês com baixo peso em 21 nascimentos em cerca de **24 de cada 10 mil** repetições de um ano como 2023. É raro para *um* município. Mas o Brasil tem milhares de municípios pequenos, e o que é raro para um acontece com alguns todo ano. Voltamos a isso na seção 6.

O valor esperado, para comparação, é $n \cdot p = 21 \times 0{,}094759 = 1{,}99$: cerca de 2 bebês. Entre Rios do Sul teve 7.

## 5) Conta à mão: São Paulo, 10,35% em 128.717

**Dados.** $n = 128.717$ nascidos vivos com peso informado, mães residentes no município de São Paulo, 2023; $k = 13.318$ com baixo peso (SINASC); $p = 0{,}094759$.

**Taxa observada.** $\hat p = 13.318 / 128.717 = 0{,}103467$, ou 10,35%. A diferença para o país é $0{,}103467 - 0{,}094759 = 0{,}008708$: menos de 1 ponto percentual.

**Condição para a aproximação normal.** Com $n$ tão grande, a binomial fica muito parecida com uma normal. A regra de bolso pede $n p \ge 5$ e $n(1-p) \ge 5$. Aqui, $n p = 128.717 \times 0{,}094759 \approx 12.197$ e $n(1-p) = 128.717 \times 0{,}905241 \approx 116.520$. As duas passam com folga.

**Fórmula.** O escore Z mede a distância em erros padrão:

$$
z = \frac{\hat p - p}{\sqrt{p(1-p)/n}}.
$$

**Substituição e conta.**

$$
\sqrt{\frac{0{,}085780}{128.717}} = \sqrt{6{,}6642 \times 10^{-7}} = 0{,}00081635
$$

$$
z = \frac{0{,}008708}{0{,}00081635} = 10{,}67.
$$

**Interpretação.** A taxa de São Paulo está a **10,67 erros padrão** acima da nacional. Pela binomial exata, a chance de chegar a 13.318 ou mais só pelo acaso é da ordem de $3 \times 10^{-26}$. A diferença é pequena em tamanho (menos de 1 ponto percentual), mas **não é acaso**. Isso não quer dizer que ela seja grave nem diz o que a causa. Quer dizer só que o acaso, sozinho, não explica. Também não quer dizer que São Paulo seja fora do comum entre as cidades grandes; volto a isso na seção 8.

As duas contas, lado a lado: o município com a maior taxa do país pode ser acaso, e a maior cidade, com uma taxa só um pouco acima da média, quase certamente não é.

## 6) O gráfico de funil

O **gráfico de funil** organiza essa comparação para todos os municípios de uma vez [5]. No eixo horizontal vai o número de nascidos vivos (em escala logarítmica, porque vai de 3 a 128.717); no vertical, a taxa de baixo peso. Cada ponto é um município.

Em torno da taxa nacional desenhamos os **limites de controle**: para cada tamanho $n$, a faixa em que a taxa de um município cai pelo menos 99,8% das vezes se só o acaso agir. Usei os quantis exatos da binomial, 0,1% e 99,9%:

- **limite inferior**: o menor número de casos $a$ com $P(X \le a) \ge 0{,}001$;
- **limite superior**: o menor número de casos $b$ com $P(X \le b) \ge 0{,}999$.

Para Entre Rios do Sul ($n = 21$), a tabela da seção 4 mostra que $P(X \le 6) = 0{,}997595$, ainda abaixo de 0,999, e que $P(X \le 7) = 0{,}997595 + 0{,}001980 = 0{,}999575$, que passa de 0,999. O limite superior é **7 casos**. O município teve exatamente 7: está **na borda do funil, mas dentro**. O primeiro lugar do ranking é compatível com o acaso.

Como os limites se abrem quando $n$ diminui, a figura tem forma de funil deitado: larga à esquerda, onde estão os municípios pequenos, e estreita à direita.

O resultado para 2023:

- **126 municípios** ficam fora dos limites de 99,8%.
- Se só o acaso agisse, esperaríamos cerca de **6** fora (6,27, somando para cada município a chance de cair fora dos seus limites). Não são 0,2% de 5.569, que dariam 11: como o número de casos é inteiro, a faixa de cada município cobre um pouco mais que 99,8%, e a chance de cair fora fica abaixo de 0,2%.

Esses dois números dizem coisas diferentes, e as duas importam. Primeiro, **a maior parte da variação entre municípios pequenos é acaso**: o ranking engana. Segundo, há **mais variação do que o acaso explica**: 126 contra 6. Existem diferenças reais entre municípios (ou na forma como os nascimentos são registrados), e o funil aponta onde olhar primeiro. Esse excesso de variação além da binomial tem nome, **sobredispersão**, e Spiegelhalter discute como tratá-lo [5].

Entre os 20 municípios com 10.000 nascidos vivos ou mais, 8 estão fora do funil, São Paulo entre eles. Com tantos nascimentos, até diferenças pequenas saem do acaso.

## 7) No código

Os blocos abaixo partem de uma tabela com uma linha por município (código do IBGE, nome, estado, nascidos vivos e nascidos com baixo peso), que publiquei junto com o post. Ela é gerada a partir dos microdados do SINASC pelo script [`scripts/dados/baixo-peso-sinasc-2023.jl`](https://github.com/morrisonkuhlsen/morrisonkuhlsen/blob/master/scripts/dados/baixo-peso-sinasc-2023.jl), que baixa os 27 arquivos do DATASUS com o pacote [MicroSUS.jl](https://github.com/dantebertuzzi/MicroSUS.jl) [6] e também gera os dados do painel.

O primeiro bloco calcula os limites do funil, conta quem fica fora, quantos ficariam fora só pelo acaso e quantos municípios das pontas são pequenos. As três versões usam a mesma definição de quantil da binomial, a mesma taxa nacional e a mesma ordenação, e dão os mesmos números.

<div class="code-tabs">
  <div class="code-tab" data-lang="julia">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Julia</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>using CSV, DataFrames, Distributions, Downloads, Statistics

url = "https://morrisonkuhlsen.com/assets/data/baixo-peso-sinasc-2023-municipios.csv"
mun = CSV.read(Downloads.download(url), DataFrame; types = Dict(:codigo =&gt; String))

# Taxa nacional: todos os nascidos com peso informado em 2023
# (inclui 64 registros sem município de residência, que não estão na tabela)
p = 240_434 / 2_537_308

mun.taxa = mun.baixo_peso ./ mun.nascidos
# Limites de 99,8%: quantis 0,1% e 99,9% da Binomial(nascidos, p), divididos por nascidos
mun.inf = quantile.(Binomial.(mun.nascidos, p), 0.001)
mun.sup = quantile.(Binomial.(mun.nascidos, p), 0.999)
mun.fora = (mun.baixo_peso .&lt; mun.inf) .| (mun.baixo_peso .&gt; mun.sup)

# Quantos ficariam fora se só o acaso agisse: soma de P(X &lt; inf) + P(X &gt; sup)
prob_fora(n, a, b) = cdf(Binomial(n, p), a - 1) + ccdf(Binomial(n, p), b)
esperado = sum(prob_fora.(mun.nascidos, mun.inf, mun.sup))

println("municípios: ", nrow(mun))
println("fora do funil: ", sum(mun.fora))
println("esperados fora só pelo acaso: ", round(esperado; digits = 2))

# Os 5% de taxa mais baixa e os 5% de taxa mais alta: quantos são pequenos?
ordenados = sort(mun, :taxa)
k = round(Int, 0.05 * nrow(mun))
pontas = vcat(first(ordenados, k), last(ordenados, k))
mediana = median(mun.nascidos)
println("mediana de nascidos: ", mediana)
println("municípios nas pontas: ", nrow(pontas),
        "; com menos nascidos que a mediana: ", count(&lt;(mediana), pontas.nascidos))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">municípios: 5569
fora do funil: 126
esperados fora só pelo acaso: 6.27
mediana de nascidos: 134.0
municípios nas pontas: 556; com menos nascidos que a mediana: 529</pre>
</div>
  </div>
  <div class="code-tab" data-lang="r">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">R</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>url &lt;- "https://morrisonkuhlsen.com/assets/data/baixo-peso-sinasc-2023-municipios.csv"
mun &lt;- read.csv(url, colClasses = c(codigo = "character"), encoding = "UTF-8")

# Taxa nacional: todos os nascidos com peso informado em 2023
# (inclui 64 registros sem município de residência, que não estão na tabela)
p &lt;- 240434 / 2537308

mun$taxa &lt;- mun$baixo_peso / mun$nascidos
# Limites de 99,8%: quantis 0,1% e 99,9% da Binomial(nascidos, p)
mun$inf &lt;- qbinom(0.001, mun$nascidos, p)
mun$sup &lt;- qbinom(0.999, mun$nascidos, p)
mun$fora &lt;- mun$baixo_peso &lt; mun$inf | mun$baixo_peso &gt; mun$sup

# Quantos ficariam fora se só o acaso agisse: soma de P(X &lt; inf) + P(X &gt; sup)
esperado &lt;- sum(pbinom(mun$inf - 1, mun$nascidos, p) +
                pbinom(mun$sup, mun$nascidos, p, lower.tail = FALSE))

cat("municípios:", nrow(mun), "\n")
cat("fora do funil:", sum(mun$fora), "\n")
cat("esperados fora só pelo acaso:", round(esperado, 2), "\n")

# Os 5% de taxa mais baixa e os 5% de taxa mais alta: quantos são pequenos?
ordenados &lt;- mun[order(mun$taxa), ]
k &lt;- round(0.05 * nrow(mun))
pontas &lt;- rbind(head(ordenados, k), tail(ordenados, k))
mediana &lt;- median(mun$nascidos)
cat("mediana de nascidos:", mediana, "\n")
cat("municípios nas pontas:", nrow(pontas),
    "; com menos nascidos que a mediana:", sum(pontas$nascidos &lt; mediana), "\n")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">municípios: 5569 
fora do funil: 126 
esperados fora só pelo acaso: 6.27 
mediana de nascidos: 134 
municípios nas pontas: 556 ; com menos nascidos que a mediana: 529 </pre>
</div>
  </div>
  <div class="code-tab" data-lang="python">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Python</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>import pandas as pd
from scipy.stats import binom

url = "https://morrisonkuhlsen.com/assets/data/baixo-peso-sinasc-2023-municipios.csv"
mun = pd.read_csv(url, dtype={"codigo": str})

# Taxa nacional: todos os nascidos com peso informado em 2023
# (inclui 64 registros sem município de residência, que não estão na tabela)
p = 240_434 / 2_537_308

mun["taxa"] = mun["baixo_peso"] / mun["nascidos"]
# Limites de 99,8%: quantis 0,1% e 99,9% da Binomial(nascidos, p)
mun["inf"] = binom.ppf(0.001, mun["nascidos"], p)
mun["sup"] = binom.ppf(0.999, mun["nascidos"], p)
mun["fora"] = (mun["baixo_peso"] &lt; mun["inf"]) | (mun["baixo_peso"] &gt; mun["sup"])

# Quantos ficariam fora se só o acaso agisse: soma de P(X &lt; inf) + P(X &gt; sup)
esperado = (binom.cdf(mun["inf"] - 1, mun["nascidos"], p)
            + binom.sf(mun["sup"], mun["nascidos"], p)).sum()

print("municípios:", len(mun))
print("fora do funil:", int(mun["fora"].sum()))
print("esperados fora só pelo acaso:", round(esperado, 2))

# Os 5% de taxa mais baixa e os 5% de taxa mais alta: quantos são pequenos?
ordenados = mun.sort_values("taxa", kind="stable")
k = round(0.05 * len(mun))
pontas = pd.concat([ordenados.head(k), ordenados.tail(k)])
mediana = mun["nascidos"].median()
print("mediana de nascidos:", mediana)
print("municípios nas pontas:", len(pontas),
      "; com menos nascidos que a mediana:", int((pontas["nascidos"] &lt; mediana).sum()))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">municípios: 5569
fora do funil: 126
esperados fora só pelo acaso: 6.27
mediana de nascidos: 134.0
municípios nas pontas: 556 ; com menos nascidos que a mediana: 529</pre>
</div>
  </div>
</div>

O segundo bloco refaz as contas das seções 4 e 5.

<div class="code-tabs">
  <div class="code-tab" data-lang="julia">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Julia</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>using Distributions, Printf

p = 240_434 / 2_537_308                  # taxa nacional de baixo peso

# Entre Rios do Sul (RS): 7 nascidos com baixo peso em 21
n, k = 21, 7
X = Binomial(n, p)
@printf("esperado: %.4f\n", n * p)
@printf("P(X ≤ 6) = %.4f\n", cdf(X, k - 1))
@printf("P(X ≥ 7) = %.4f\n", ccdf(X, k - 1))
println("limite superior de 99,8%: ", quantile(X, 0.999), " de ", n)

# São Paulo (SP): 13.318 em 128.717, aproximação normal
n, k = 128_717, 13_318
taxa = k / n
ep = sqrt(p * (1 - p) / n)               # erro padrão da proporção sob a taxa nacional
z = (taxa - p) / ep
@printf("taxa = %.4f; erro padrão = %.6f; z = %.2f\n", taxa, ep, z)
@printf("P(X ≥ k), binomial exata = %.1e\n", ccdf(Binomial(n, p), k - 1))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">esperado: 1.9899
P(X ≤ 6) = 0.9976
P(X ≥ 7) = 0.0024
limite superior de 99,8%: 7 de 21
taxa = 0.1035; erro padrão = 0.000816; z = 10.67
P(X ≥ k), binomial exata = 3.4e-26</pre>
</div>
  </div>
  <div class="code-tab" data-lang="r">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">R</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>p &lt;- 240434 / 2537308                    # taxa nacional de baixo peso

# Entre Rios do Sul (RS): 7 nascidos com baixo peso em 21
n &lt;- 21; k &lt;- 7
cat(sprintf("esperado: %.4f\n", n * p))
cat(sprintf("P(X ≤ 6) = %.4f\n", pbinom(k - 1, n, p)))
cat(sprintf("P(X ≥ 7) = %.4f\n", pbinom(k - 1, n, p, lower.tail = FALSE)))
cat("limite superior de 99,8%:", qbinom(0.999, n, p), "de", n, "\n")

# São Paulo (SP): 13.318 em 128.717, aproximação normal
n &lt;- 128717; k &lt;- 13318
taxa &lt;- k / n
ep &lt;- sqrt(p * (1 - p) / n)              # erro padrão da proporção sob a taxa nacional
z &lt;- (taxa - p) / ep
cat(sprintf("taxa = %.4f; erro padrão = %.6f; z = %.2f\n", taxa, ep, z))
cat(sprintf("P(X ≥ k), binomial exata = %.1e\n", pbinom(k - 1, n, p, lower.tail = FALSE)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">esperado: 1.9899
P(X ≤ 6) = 0.9976
P(X ≥ 7) = 0.0024
limite superior de 99,8%: 7 de 21 
taxa = 0.1035; erro padrão = 0.000816; z = 10.67
P(X ≥ k), binomial exata = 3.4e-26</pre>
</div>
  </div>
  <div class="code-tab" data-lang="python">
<div class="code-container">
  <div class="code-header">
    <div class="code-lang">Python</div>
    <div style="flex-grow: 1;"></div>
    <button class="copy-button" onclick="copyCode(this)">
      <i class="bi bi-clipboard"></i>Copiar
    </button>
  </div>
  <div class="code-content">
    <pre><code>from math import sqrt
from scipy.stats import binom

p = 240_434 / 2_537_308                  # taxa nacional de baixo peso

# Entre Rios do Sul (RS): 7 nascidos com baixo peso em 21
n, k = 21, 7
print(f"esperado: {n * p:.4f}")
print(f"P(X ≤ 6) = {binom.cdf(k - 1, n, p):.4f}")
print(f"P(X ≥ 7) = {binom.sf(k - 1, n, p):.4f}")
print("limite superior de 99,8%:", int(binom.ppf(0.999, n, p)), "de", n)

# São Paulo (SP): 13.318 em 128.717, aproximação normal
n, k = 128_717, 13_318
taxa = k / n
ep = sqrt(p * (1 - p) / n)               # erro padrão da proporção sob a taxa nacional
z = (taxa - p) / ep
print(f"taxa = {taxa:.4f}; erro padrão = {ep:.6f}; z = {z:.2f}")
print(f"P(X ≥ k), binomial exata = {binom.sf(k - 1, n, p):.1e}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">esperado: 1.9899
P(X ≤ 6) = 0.9976
P(X ≥ 7) = 0.0024
limite superior de 99,8%: 7 de 21
taxa = 0.1035; erro padrão = 0.000816; z = 10.67
P(X ≥ k), binomial exata = 3.4e-26</pre>
</div>
  </div>
</div>

Os números batem com as contas à mão: $P(X \ge 7) = 0{,}0024$, limite superior de 7 casos em 21, e $z = 10{,}67$ para São Paulo.

## 8) O que o funil não diz

- **Fora do funil não quer dizer atendimento pior.** O funil diz que a taxa dificilmente é acaso. A causa pode estar na população (idade das mães, gravidez de gêmeos, condições de vida), no acesso ao pré-natal, na qualidade do registro ou em outra coisa. Separar essas explicações pede outros dados.
- **Dentro do funil não quer dizer que está tudo bem.** Com 21 nascimentos, o funil é tão largo que só uma diferença enorme sairia dele. Um município pequeno pode ter um problema real e continuar dentro. O funil detecta pouco onde há poucos dados.
- **Muitos municípios, muitos testes.** Olhar 5.569 municípios é fazer 5.569 testes. Com limites de 99,8%, uns 6 ficam fora por puro azar. Por isso não usei limites de 95%: com eles seriam 564 municípios fora, contra cerca de 187 esperados só pelo acaso: um terço do total. Com 99,8%, são 126 fora contra 6 esperados, menos de 5%. É o problema das [comparações múltiplas](/bh-fdr-contraexemplo/).
- **A binomial é uma simplificação.** Ela supõe nascimentos independentes e a mesma chance para todos. Gêmeos geram dois registros do mesmo parto, que não são independentes. E a chance real varia entre mães e entre municípios; é isso que a sobredispersão está captando. Com ela, os limites binomiais ficam estreitos demais para os municípios grandes: estar fora do funil quer dizer "diferente da taxa nacional além do que o acaso explica", e não "fora do comum entre municípios do mesmo tamanho". Tratar a sobredispersão, como discute Spiegelhalter [5], alarga os limites, e municípios grandes que hoje estão fora podem passar para dentro.
- **Baixo peso mistura prematuridade e crescimento restrito** [4]. Duas taxas iguais podem esconder composições diferentes. As semanas de gestação, que também estão no SINASC, ajudariam a separar.
- **Qualidade do registro.** 268 registros não têm peso. Cinco têm 7.000 g ou mais, valor quase certamente errado na digitação. Eles entram na conta como "não baixo peso". Tirá-los mudaria a taxa nacional só na sétima casa decimal; mesmo que os cinco fossem, na verdade, bebês com baixo peso, ela passaria de 0,094759 para 0,094761. O efeito é desprezível, mas lembra que dado administrativo tem erro.
- **Um ano só.** Para município pequeno, juntar vários anos aumenta o $n$ e estreita o funil. Com um ano, quase todos os pequenos ficam dentro por falta de informação.
- **Regiões.** No painel, o Sudeste (10,14%) aparece acima do Norte (8,70%). Esse painel não explica a diferença, e ela pode refletir tanto saúde quanto registro e acesso a serviços. Não tire conclusão causal daqui.

Este post usa dados agregados e públicos para discutir um método estatístico. Ele não serve para avaliar a gestação de ninguém; dúvidas sobre o peso de um bebê são para um profissional de saúde.

## Resumo

- Em 2023, 9,48% dos 2.537.308 nascidos vivos com peso informado no Brasil tinham menos de 2.500 g (SINASC).
- O ranking de municípios por taxa engana: 529 dos 556 municípios nas pontas (5% mais altos e 5% mais baixos) têm menos de 134 nascimentos, a mediana.
- A razão é o erro padrão $\sqrt{p(1-p)/n}$: com $n$ pequeno, a taxa oscila muito só por acaso.
- O primeiro do ranking, Entre Rios do Sul (7 em 21, 33,3%), fica dentro do funil: $P(X \ge 7) = 0{,}24\%$ sob a taxa nacional. São Paulo (10,35%) fica fora, com $z = 10{,}67$.
- O gráfico de funil compara cada município com o que o acaso permite para o seu tamanho. 126 municípios ficam fora, contra cerca de 6 esperados: há variação real, mas o funil não diz a causa.

## Referências

1. DATASUS. *SINASC: Sistema de Informações sobre Nascidos Vivos. Arquivos de dados por local de residência (DNRES), 2023*. Disponível em: <ftp://ftp.datasus.gov.br/dissemin/publicos/SINASC/1996_/Dados/DNRES/>. Acesso em: 6 dez. 2026.
2. DATASUS. *Nascidos vivos: Brasil* (TabNet). Disponível em: <https://tabnet.datasus.gov.br/cgi/deftohtm.exe?sinasc/cnv/nvuf.def>. Acesso em: 6 dez. 2026.
3. IBGE. *API de localidades* (v1), lista de municípios. Disponível em: <https://servicodados.ibge.gov.br/api/v1/localidades/municipios>. Acesso em: 6 dez. 2026.
4. World Health Organization. *Low birth weight* (Nutrition Landscape Information System). Disponível em: <https://www.who.int/data/nutrition/nlis/info/low-birth-weight>. Acesso em: 6 dez. 2026.
5. Spiegelhalter, D. J. (2005). Funnel plots for comparing institutional performance. *Statistics in Medicine*, 24(8), 1185–1202. <https://doi.org/10.1002/sim.1970>
6. Bertuzzi, D. *MicroSUS.jl*. Pacote Julia para baixar e ler os microdados do DATASUS. Disponível em: <https://github.com/dantebertuzzi/MicroSUS.jl>. Acesso em: 6 dez. 2026.
