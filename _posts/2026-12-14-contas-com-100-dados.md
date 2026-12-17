---
layout: post
image: /assets/images/capa-100-dados.avif
title: "100 dados, 31 contas: probabilidade à mão, do primeiro 6 ao Teorema do Limite Central"
categories: [PROBABILIDADE, ESTATÍSTICA, JULIA]
tags: [Probabilidade, Simulação, Julia, R, Python]
lang: pt
ref: contas-com-100-dados
author: dante-bertuzzi
description: "Trinta e uma contas à mão com dados: média, variância, binomial, Poisson, qui-quadrado, Teorema de Bayes, cadeia de Markov, ruína do jogador e parada ótima."
mathjax: true
slug: contas-com-100-dados
---

Comprei 100 dados de seis faces. Dados são o material mais barato que existe para aprender probabilidade: cada conta deste post pode ser conferida jogando os dados na mesa. São 31 contas, da mais simples (a média de um dado) às que só funcionam com muitos dados (a soma de 100 dados, um teste de honestidade e uma "meia-vida"), passando por um problema que Pepys mandou para Newton em 1693.

Cada conta segue o mesmo roteiro: os dados do problema, a fórmula, os números no lugar das letras, a conta uma operação por vez, o resultado e o que ele quer dizer. O código, em Julia, R e Python, confere as contas.

**Hipóteses usadas em todo o post:** cada dado é honesto (as seis faces têm a mesma chance, $\frac{1}{6}$) e os lançamentos são independentes (o resultado de um dado não muda nada nos outros). A seção 11 mostra como testar a primeira hipótese com os seus próprios dados, e as seções 14 e 30 são as exceções: na 14, um dos 100 dados é viciado, e na 30 a chance de 6 é desconhecida.

---

## 1) Um dado: média e variância

**Dados:** as faces $x = 1, 2, 3, 4, 5, 6$, cada uma com probabilidade $P(x) = \frac{1}{6}$.

**Fórmulas.** A média (ou esperança) é a soma de cada valor vezes a sua probabilidade:

$$
E[X] = \sum x \cdot P(x).
$$

A variância mede o quanto os resultados se espalham em torno da média. Pelo atalho,

$$
\mathrm{Var}(X) = E[X^2] - (E[X])^2,
$$

em que $E[X^2] = \sum x^2 \cdot P(x)$. O desvio padrão é a raiz quadrada da variância, e fica na mesma unidade dos resultados (pontos do dado).

**Conta, face a face:**

| Face $x$ | $P(x)$ | $x \cdot P(x)$ | $x^2$ | $x^2 \cdot P(x)$ |
|---:|---:|---:|---:|---:|
| 1 | $\dfrac{1}{6}$ | $\dfrac{1}{6}$ | 1 | $\dfrac{1}{6}$ |
| 2 | $\dfrac{1}{6}$ | $\dfrac{2}{6}$ | 4 | $\dfrac{4}{6}$ |
| 3 | $\dfrac{1}{6}$ | $\dfrac{3}{6}$ | 9 | $\dfrac{9}{6}$ |
| 4 | $\dfrac{1}{6}$ | $\dfrac{4}{6}$ | 16 | $\dfrac{16}{6}$ |
| 5 | $\dfrac{1}{6}$ | $\dfrac{5}{6}$ | 25 | $\dfrac{25}{6}$ |
| 6 | $\dfrac{1}{6}$ | $\dfrac{6}{6}$ | 36 | $\dfrac{36}{6}$ |
| **Soma** | **1** | **$\dfrac{21}{6}$** | | **$\dfrac{91}{6}$** |

- $E[X] = \dfrac{21}{6} = 3{,}5$
- $E[X^2] = \dfrac{91}{6} = 15{,}1667$
- $(E[X])^2 = \left(\dfrac{21}{6}\right)^2 = \dfrac{441}{36}$

$$
\begin{aligned}
\mathrm{Var}(X) &= \frac{91}{6} - \frac{441}{36} \\
&= \frac{546}{36} - \frac{441}{36} \\
&= \frac{105}{36} = \frac{35}{12} = 2{,}9167
\end{aligned}
$$

- desvio padrão: $\sqrt{\dfrac{35}{12}} = 1{,}7078$

**Interpretação.** A média 3,5 é uma face que nunca sai: ela é o ponto de equilíbrio de muitos lançamentos, não um resultado possível. Jogando o dado muitas vezes, a média dos resultados se aproxima de 3,5, e cada lançamento fica, tipicamente, a cerca de 1,7 ponto dela.

## 2) Dois dados: a soma

**Dados:** dois dados; cada um dos 6 resultados do primeiro combina com cada um dos 6 do segundo, o que dá $6 \times 6 = 36$ combinações, todas com a mesma chance $\frac{1}{36}$.

**Contagem.** A tabela mostra a soma de cada combinação:

| 1º \ 2º | 1 | 2 | 3 | 4 | 5 | 6 |
|---:|---:|---:|---:|---:|---:|---:|
| **1** | 2 | 3 | 4 | 5 | 6 | 7 |
| **2** | 3 | 4 | 5 | 6 | 7 | 8 |
| **3** | 4 | 5 | 6 | 7 | 8 | 9 |
| **4** | 5 | 6 | 7 | 8 | 9 | 10 |
| **5** | 6 | 7 | 8 | 9 | 10 | 11 |
| **6** | 7 | 8 | 9 | 10 | 11 | 12 |

Contando quantas vezes cada soma aparece:

| Soma | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Casos | 1 | 2 | 3 | 4 | 5 | 6 | 5 | 4 | 3 | 2 | 1 |
| Probabilidade | 0,0278 | 0,0556 | 0,0833 | 0,1111 | 0,1389 | 0,1667 | 0,1389 | 0,1111 | 0,0833 | 0,0556 | 0,0278 |

A soma 7 é a mais provável: $\frac{6}{36} = \frac{1}{6} = 0{,}1667$. O 2 e o 12 só saem de um jeito cada: $\frac{1}{36} = 0{,}0278$.

**Média e variância da soma.** A média de uma soma é a soma das médias (linearidade da esperança): $3{,}5 + 3{,}5 = 7$. Como os dois dados são independentes, a variância da soma também é a soma das variâncias: $\frac{35}{12} + \frac{35}{12} = \frac{70}{12} = \frac{35}{6} = 5{,}8333$, e o desvio padrão é $\sqrt{\frac{35}{6}} = 2{,}4152$. As duas contas foram conferidas somando as 36 combinações uma a uma (ver "Provas formais").

**Interpretação.** Somar dois dados não dá resultados igualmente prováveis, como num dado só: os valores do meio têm mais combinações. Esse é o primeiro passo do que, com muitos dados, vira a curva normal (seção 9).

## 3) Pelo menos um 6 em quatro lançamentos

**Dados:** 4 lançamentos de um dado; em cada um, a chance de **não** sair 6 é $\frac{5}{6}$.

**Ideia.** "Pelo menos um 6" inclui sair um 6, dois, três ou quatro: são muitos casos. É mais simples calcular o contrário, **nenhum 6**, e usar a regra do complemento:

$$
P(\text{pelo menos um 6}) = 1 - P(\text{nenhum 6}).
$$

**Fórmula.** Como os lançamentos são independentes, a chance de nenhum 6 nos quatro é o produto das chances de cada um:

$$
P(\text{nenhum 6}) = \frac{5}{6}\cdot\frac{5}{6}\cdot\frac{5}{6}\cdot\frac{5}{6} = \left(\frac{5}{6}\right)^4.
$$

**Conta:**

- $5^4 = 5 \cdot 5 \cdot 5 \cdot 5 = 625$
- $6^4 = 6 \cdot 6 \cdot 6 \cdot 6 = 1.296$
- nenhum 6: $\dfrac{625}{1.296} = 0{,}482253$
- $P(\text{pelo menos um 6}) = 1 - \dfrac{625}{1.296} = \dfrac{671}{1.296} = 0{,}517747$

**Resultado:** 51,77%.

**Interpretação.** Em quatro lançamentos, sair pelo menos um 6 é um pouco mais provável que não sair. Repetindo a experiência de "jogar 4 vezes" muitas vezes, cerca de 52 em cada 100 repetições têm algum 6.

## 4) Duplo 6 em 24 jogadas: dois jogos que parecem iguais

**Dados:** 24 jogadas de **dois** dados; em cada jogada, a chance de sair o par (6, 6) é $\frac{1}{36}$ (uma combinação entre 36), e a de **não** sair é $\frac{35}{36}$.

**Fórmula** (mesmo raciocínio da seção 3):

$$
P(\text{pelo menos um duplo 6}) = 1 - \left(\frac{35}{36}\right)^{24}.
$$

**Conta.** Aqui os números ficam grandes demais para escrever por extenso ($36^{24}$ tem 38 algarismos), então a potência foi feita com calculadora:

- $\dfrac{35}{36} = 0{,}972222$
- $\left(\dfrac{35}{36}\right)^{24} = 0{,}508596$
- $1 - 0{,}508596 = 0{,}491404$

**Resultado:** 49,14%.

**Por que os dois jogos parecem iguais.** Uma regra de proporção ingênua diria: no jogo da seção 3 são 4 tentativas com chance $\frac{1}{6}$, e $4 \times \frac{1}{6} = \frac{2}{3}$; neste são 24 tentativas com chance $\frac{1}{36}$, e $24 \times \frac{1}{36} = \frac{2}{3}$. Mesmo número, então mesma chance? Não: as chances verdadeiras são 51,77% e 49,14%, uma acima e outra abaixo de 50%.

A regra de multiplicar o número de tentativas pela chance está errada porque soma as chances de eventos que podem acontecer juntos (sair 6 no 1º **e** no 2º lançamento). Com 7 lançamentos, por exemplo, ela daria $\frac{7}{6}$, uma "probabilidade" maior que 1. A regra do complemento não tem esse problema.

## 5) Seis dados, seis faces diferentes

**Dados:** 6 dados jogados de uma vez. Pergunta: qual a chance de saírem as seis faces, cada uma uma vez?

**Fórmula.** Imagine os dados caindo um por um. O 1º pode dar qualquer face ($\frac{6}{6}$); o 2º precisa dar uma das 5 faces que ainda não saíram ($\frac{5}{6}$); o 3º, uma das 4 restantes ($\frac{4}{6}$); e assim até o 6º, que precisa dar a única face que falta ($\frac{1}{6}$). Pela independência:

$$
P(\text{seis faces diferentes}) = \frac{6}{6}\cdot\frac{5}{6}\cdot\frac{4}{6}\cdot\frac{3}{6}\cdot\frac{2}{6}\cdot\frac{1}{6} = \frac{6!}{6^6}.
$$

**Conta:**

- numerador: $6! = 6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 720$
- denominador: $6^6 = 46.656$
- $\dfrac{720}{46.656} = \dfrac{5}{324} = 0{,}015432$

O produto acumulado, dado a dado: 1; 0,833333; 0,555556; 0,277778; 0,092593; 0,015432.

**Resultado:** 1,54%, ou cerca de 1 jogada em cada 65.

**E com 7 dados?** A chance de todas as faces serem diferentes é zero: há 7 dados e só 6 faces, então pelo menos duas faces precisam se repetir (princípio da casa dos pombos). É a mesma conta do [paradoxo do aniversário](/paradoxo-do-aniversario/), com 6 "dias" em vez de 365.

As contas das seções 2 a 5 dão para conferir sem nenhuma fórmula, listando todos os casos no computador: as 36 combinações de dois dados e as 46.656 jogadas de seis dados.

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
    <pre><code>using Printf

# Seção 2: as 36 combinações de dois dados, contadas uma a uma
contagem = zeros(Int, 12)
for a in 1:6, b in 1:6
    contagem[a + b] += 1
end
for s in 2:12
    @printf("soma %2d: %d de 36 = %.4f\n", s, contagem[s], contagem[s] / 36)
end

# Seções 3 e 4: regra do complemento, com frações exatas
um_seis_em_4 = 1 - (5 // 6)^4
duplo_seis_em_24 = 1 - (big(35) // 36)^24
@printf("\nPelo menos um 6 em 4 lançamentos:    %.4f\n", um_seis_em_4)
@printf("Pelo menos um duplo 6 em 24 jogadas: %.4f\n", duplo_seis_em_24)

# Seção 5: as 6^6 = 46.656 jogadas de seis dados, contando as que têm seis faces diferentes
diferentes = count(allunique(j) for j in Iterators.product(ntuple(_ -&gt; 1:6, 6)...))
@printf("\nSeis dados com faces diferentes: %d de %d = %.4f\n", diferentes, 6^6, diferentes / 6^6)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">soma  2: 1 de 36 = 0.0278
soma  3: 2 de 36 = 0.0556
soma  4: 3 de 36 = 0.0833
soma  5: 4 de 36 = 0.1111
soma  6: 5 de 36 = 0.1389
soma  7: 6 de 36 = 0.1667
soma  8: 5 de 36 = 0.1389
soma  9: 4 de 36 = 0.1111
soma 10: 3 de 36 = 0.0833
soma 11: 2 de 36 = 0.0556
soma 12: 1 de 36 = 0.0278

Pelo menos um 6 em 4 lançamentos:    0.5177
Pelo menos um duplo 6 em 24 jogadas: 0.4914

Seis dados com faces diferentes: 720 de 46656 = 0.0154</pre>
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
    <pre><code># Seção 2: as 36 combinações de dois dados, contadas uma a uma
combinacoes &lt;- expand.grid(a = 1:6, b = 1:6)
contagem &lt;- table(combinacoes$a + combinacoes$b)
for (s in names(contagem)) {
  cat(sprintf("soma %2s: %d de 36 = %.4f\n", s, contagem[[s]], contagem[[s]] / 36))
}

# Seções 3 e 4: regra do complemento
um_seis_em_4 &lt;- 1 - (5 / 6)^4
duplo_seis_em_24 &lt;- 1 - (35 / 36)^24
cat(sprintf("\nPelo menos um 6 em 4 lançamentos:    %.4f\n", um_seis_em_4))
cat(sprintf("Pelo menos um duplo 6 em 24 jogadas: %.4f\n", duplo_seis_em_24))

# Seção 5: as 6^6 = 46.656 jogadas de seis dados, contando as que têm seis faces diferentes
jogadas &lt;- as.matrix(expand.grid(rep(list(1:6), 6)))
diferentes &lt;- sum(apply(jogadas, 1, function(j) !anyDuplicated(j)))
cat(sprintf("\nSeis dados com faces diferentes: %d de %d = %.4f\n",
            diferentes, nrow(jogadas), diferentes / nrow(jogadas)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">soma  2: 1 de 36 = 0.0278
soma  3: 2 de 36 = 0.0556
soma  4: 3 de 36 = 0.0833
soma  5: 4 de 36 = 0.1111
soma  6: 5 de 36 = 0.1389
soma  7: 6 de 36 = 0.1667
soma  8: 5 de 36 = 0.1389
soma  9: 4 de 36 = 0.1111
soma 10: 3 de 36 = 0.0833
soma 11: 2 de 36 = 0.0556
soma 12: 1 de 36 = 0.0278

Pelo menos um 6 em 4 lançamentos:    0.5177
Pelo menos um duplo 6 em 24 jogadas: 0.4914

Seis dados com faces diferentes: 720 de 46656 = 0.0154</pre>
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
    <pre><code>from collections import Counter
from fractions import Fraction
from itertools import product

# Seção 2: as 36 combinações de dois dados, contadas uma a uma
contagem = Counter(a + b for a, b in product(range(1, 7), repeat=2))
for s in range(2, 13):
    print(f"soma {s:2d}: {contagem[s]} de 36 = {contagem[s] / 36:.4f}")

# Seções 3 e 4: regra do complemento, com frações exatas
um_seis_em_4 = 1 - Fraction(5, 6) ** 4
duplo_seis_em_24 = 1 - Fraction(35, 36) ** 24
print(f"\nPelo menos um 6 em 4 lançamentos:    {float(um_seis_em_4):.4f}")
print(f"Pelo menos um duplo 6 em 24 jogadas: {float(duplo_seis_em_24):.4f}")

# Seção 5: as 6^6 = 46.656 jogadas de seis dados, contando as que têm seis faces diferentes
diferentes = sum(len(set(j)) == 6 for j in product(range(1, 7), repeat=6))
print(f"\nSeis dados com faces diferentes: {diferentes} de {6**6} = {diferentes / 6**6:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">soma  2: 1 de 36 = 0.0278
soma  3: 2 de 36 = 0.0556
soma  4: 3 de 36 = 0.0833
soma  5: 4 de 36 = 0.1111
soma  6: 5 de 36 = 0.1389
soma  7: 6 de 36 = 0.1667
soma  8: 5 de 36 = 0.1389
soma  9: 4 de 36 = 0.1111
soma 10: 3 de 36 = 0.0833
soma 11: 2 de 36 = 0.0556
soma 12: 1 de 36 = 0.0278

Pelo menos um 6 em 4 lançamentos:    0.5177
Pelo menos um duplo 6 em 24 jogadas: 0.4914

Seis dados com faces diferentes: 720 de 46656 = 0.0154</pre>
</div>
  </div>
</div>

## 6) Quantos 6 saem em 100 dados

**Dados:** $n = 100$ dados; em cada um, a chance de sair 6 é $p = \frac{1}{6}$. Seja $X$ o número de 6 entre os 100.

**Modelo.** Cada dado é uma tentativa com dois resultados (sair 6 ou não), com a mesma chance e independente das outras. Nessas condições, $X$ segue uma distribuição binomial com $n = 100$ e $p = \frac{1}{6}$:

$$
P(X = k) = \binom{n}{k} p^k (1-p)^{n-k},
$$

em que $\binom{n}{k}$ é o número de formas de escolher quais $k$ dos $n$ dados deram 6.

**Média e desvio padrão** (fórmulas da binomial):

- média: $n p = 100 \times \dfrac{1}{6} = 16{,}6667$
- variância: $n p (1-p) = 100 \times \dfrac{1}{6} \times \dfrac{5}{6} = \dfrac{500}{36} = 13{,}8889$
- desvio padrão: $\sqrt{13{,}8889} = 3{,}7268$

**Exemplo: a chance de saírem exatamente 18 seis.**

**Substituição:**

$$
P(X = 18) = \binom{100}{18}\left(\frac{1}{6}\right)^{18}\left(\frac{5}{6}\right)^{82}.
$$

**Conta**, fator por fator (com calculadora):

- $\binom{100}{18} = 30.664.510.802.988.208.300 \approx 3{,}0665 \times 10^{19}$
- $\left(\dfrac{1}{6}\right)^{18} = \dfrac{1}{101.559.956.668.416} \approx 9{,}8464 \times 10^{-15}$
- $\left(\dfrac{5}{6}\right)^{82} \approx 3{,}2147 \times 10^{-7}$
- primeiro produto: $3{,}0665 \times 10^{19} \times 9{,}8464 \times 10^{-15} = 301.935{,}05$
- segundo produto: $301.935{,}05 \times 3{,}2147 \times 10^{-7}$
- resultado: $0{,}097062$

Cada produto foi feito com os fatores completos, não com os arredondados que aparecem na lista.

**Resultado:** $P(X = 18) = 9{,}71\%$.

**Outros valores** (do código abaixo):

- $P(X = 16) = 10{,}65\%$ e $P(X = 17) = 10{,}52\%$ são os dois valores mais prováveis; nenhum valor isolado passa de 11%;
- $P(X = 0) = \left(\dfrac{5}{6}\right)^{100} = 1{,}2075 \times 10^{-8}$: nenhum 6 em 100 dados acontece cerca de 1 vez em 83 milhões;
- $P(X \ge 25) = 2{,}17\%$: 25 ou mais seis é raro, mas não impossível.

**Interpretação.** A média 16,67 não é um resultado possível (o número de 6 é inteiro); o resultado típico fica entre 13 e 20 seis, a cerca de um desvio padrão (3,73) da média.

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

# Número de 6 em 100 dados: binomial com n = 100 e p = 1/6
numero_de_seis = Binomial(100, 1 / 6)

@printf("Média:          %.4f\n", mean(numero_de_seis))
@printf("Desvio padrão:  %.4f\n", std(numero_de_seis))
@printf("P(X = 0):       %.4e\n", pdf(numero_de_seis, 0))
@printf("P(X = 16):      %.4f\n", pdf(numero_de_seis, 16))
@printf("P(X = 17):      %.4f\n", pdf(numero_de_seis, 17))
@printf("P(X = 18):      %.4f\n", pdf(numero_de_seis, 18))
@printf("P(X &gt;= 25):     %.4f\n", 1 - cdf(numero_de_seis, 24))   # complemento de P(X &lt;= 24)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Média:          16.6667
Desvio padrão:  3.7268
P(X = 0):       1.2075e-08
P(X = 16):      0.1065
P(X = 17):      0.1052
P(X = 18):      0.0971
P(X &gt;= 25):     0.0217</pre>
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
    <pre><code># Número de 6 em 100 dados: binomial com n = 100 e p = 1/6
n &lt;- 100
p &lt;- 1 / 6

cat(sprintf("Média:          %.4f\n", n * p))
cat(sprintf("Desvio padrão:  %.4f\n", sqrt(n * p * (1 - p))))
cat(sprintf("P(X = 0):       %.4e\n", dbinom(0, n, p)))
cat(sprintf("P(X = 16):      %.4f\n", dbinom(16, n, p)))
cat(sprintf("P(X = 17):      %.4f\n", dbinom(17, n, p)))
cat(sprintf("P(X = 18):      %.4f\n", dbinom(18, n, p)))
cat(sprintf("P(X &gt;= 25):     %.4f\n", pbinom(24, n, p, lower.tail = FALSE)))   # P(X &gt; 24)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Média:          16.6667
Desvio padrão:  3.7268
P(X = 0):       1.2075e-08
P(X = 16):      0.1065
P(X = 17):      0.1052
P(X = 18):      0.0971
P(X &gt;= 25):     0.0217</pre>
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
    <pre><code>from scipy.stats import binom

# Número de 6 em 100 dados: binomial com n = 100 e p = 1/6
numero_de_seis = binom(100, 1 / 6)

print(f"Média:          {numero_de_seis.mean():.4f}")
print(f"Desvio padrão:  {numero_de_seis.std():.4f}")
print(f"P(X = 0):       {numero_de_seis.pmf(0):.4e}")
print(f"P(X = 16):      {numero_de_seis.pmf(16):.4f}")
print(f"P(X = 17):      {numero_de_seis.pmf(17):.4f}")
print(f"P(X = 18):      {numero_de_seis.pmf(18):.4f}")
print(f"P(X &gt;= 25):     {numero_de_seis.sf(24):.4f}")   # sf(24) = P(X &gt; 24)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Média:          16.6667
Desvio padrão:  3.7268
P(X = 0):       1.2075e-08
P(X = 16):      0.1065
P(X = 17):      0.1052
P(X = 18):      0.0971
P(X &gt;= 25):     0.0217</pre>
</div>
  </div>
</div>

## 7) Quanto tempo até o primeiro 6

**Dados:** um dado jogado até sair 6. Seja $T$ o número de lançamentos até o primeiro 6, contando o lançamento em que ele sai ($T = 1, 2, 3, \dots$).

**Fórmula.** O primeiro 6 sai no lançamento $k$ quando os $k - 1$ primeiros não dão 6 e o $k$-ésimo dá:

$$
P(T = k) = \left(\frac{5}{6}\right)^{k-1}\cdot\frac{1}{6}.
$$

Essa é a distribuição geométrica, na versão que conta as tentativas até o 1º sucesso (há outra versão, que conta só os fracassos antes dele).

**Conta, para os primeiros lançamentos:**

| $k$ | $\left(\dfrac{5}{6}\right)^{k-1}$ | $P(T = k)$ |
|---:|---:|---:|
| 1 | 1 | 0,1667 |
| 2 | 0,8333 | 0,1389 |
| 3 | 0,6944 | 0,1157 |
| 4 | 0,5787 | 0,0965 |
| 5 | 0,4823 | 0,0804 |
| 6 | 0,4019 | 0,0670 |

**Demorar mais de $k$ lançamentos** é o mesmo que os $k$ primeiros não darem 6: $P(T > k) = \left(\frac{5}{6}\right)^k$. Para $k = 6$: $\left(\frac{5}{6}\right)^6 = 0{,}3349$. Ou seja, em 33,49% das vezes o 6 demora mais que 6 lançamentos.

**A média.** A média é $E[T] = \sum_{k \ge 1} k \cdot \left(\frac{5}{6}\right)^{k-1} \cdot \left(\frac{1}{6}\right)$. Essa soma infinita tem valor conhecido: para um número $q$ entre 0 e 1, $\sum_{k \ge 1} k\, q^{k-1} = \frac{1}{(1-q)^2}$. Com $q = \frac{5}{6}$:

- $1 - q = \dfrac{1}{6}$
- $(1 - q)^2 = \dfrac{1}{36}$
- $\sum_{k \ge 1} k \left(\dfrac{5}{6}\right)^{k-1} = 36$
- $E[T] = 36 \times \dfrac{1}{6} = 6$

Em geral, se cada tentativa dá certo com chance $p$, a média é $\frac{1}{p}$ (provado em Lean; ver "Provas formais").

**Interpretação.** Em média, o primeiro 6 demora 6 lançamentos. Mas "média 6" não quer dizer "em 6 lançamentos sai": um terço das vezes demora mais que isso. E em pouco mais da metade das vezes ele sai até o 4º lançamento: $P(T \le 4) = 1 - \left(\frac{5}{6}\right)^4 = 51{,}77\%$, a mesma conta da seção 3.

## 8) Quanto tempo até ver as seis faces

**Dados:** um dado jogado até que todas as seis faces tenham aparecido pelo menos uma vez.

**Ideia.** Divida a espera em etapas. Na etapa $j$, já saíram $j$ faces diferentes, e cada lançamento traz uma face nova com chance $\frac{6 - j}{6}$. Cada etapa é uma espera geométrica (seção 7), com média $\frac{1}{p} = \frac{6}{6 - j}$. A espera total é a soma das etapas, e a média de uma soma é a soma das médias.

**Conta:**

| Etapa | Faces já vistas | Chance de face nova | Média da espera |
|---:|---:|---:|---:|
| 1 | 0 | $\dfrac{6}{6}$ | $\dfrac{6}{6}$ = 1 |
| 2 | 1 | $\dfrac{5}{6}$ | $\dfrac{6}{5}$ = 1,2 |
| 3 | 2 | $\dfrac{4}{6}$ | $\dfrac{6}{4}$ = 1,5 |
| 4 | 3 | $\dfrac{3}{6}$ | $\dfrac{6}{3}$ = 2 |
| 5 | 4 | $\dfrac{2}{6}$ | $\dfrac{6}{2}$ = 3 |
| 6 | 5 | $\dfrac{1}{6}$ | $\dfrac{6}{1}$ = 6 |
| **Total** | | | **14,7** |

**Resultado:** em média, são precisos 14,7 lançamentos para ver as seis faces.

**Interpretação.** A última face sozinha leva, em média, 6 lançamentos, mais que as três primeiras juntas ($1 + 1{,}2 + 1{,}5 = 3{,}7$). É o mesmo problema de completar um álbum: as últimas figurinhas são as que mais demoram (veja o post [Quanto custa completar o álbum de figurinhas da Copa do Mundo?](/figurinhas-copa/)).

## 9) A soma dos 100 dados

**Dados:** 100 dados jogados de uma vez; $S$ é a soma das faces.

**Média e variância.** A média da soma é a soma das médias, e, como os dados são independentes, a variância da soma é a soma das variâncias (seção 1):

- média: $100 \times 3{,}5 = 350$
- variância: $100 \times \dfrac{35}{12} = \dfrac{3.500}{12} = 291{,}6667$
- desvio padrão: $\sqrt{291{,}6667} = 17{,}0783$

**Pergunta 1: qual a chance de a soma dar 380 ou mais?**

A conta exata existe, mas é longa: a soma vai de 100 a 600, e cada valor tem um número enorme de combinações. O Teorema do Limite Central (TLC) diz que a soma de muitas variáveis independentes e iguais fica próxima de uma distribuição normal. Com 100 dados, a aproximação deve ser boa (a seguir ela é comparada com a conta exata).

**Correção de continuidade.** A soma só assume valores inteiros, e a normal é contínua. Para aproximar "$S \ge 380$", usa-se o ponto 379,5, no meio do caminho entre 379 e 380.

**Escore Z:**

$$
z = \frac{379{,}5 - 350}{17{,}0783} = \frac{29{,}5}{17{,}0783} = 1{,}7273.
$$

**Leitura da tabela Z.** Arredondando para $z = 1{,}73$, a tabela da normal padrão dá $P(Z \le 1{,}73) = 0{,}9582$. Então:

$$
P(S \ge 380) \approx 1 - 0{,}9582 = 0{,}0418.
$$

Com o $z$ completo (1,7273, sem arredondar), o software dá 0,0421. A conta exata, feita no computador somando a probabilidade de cada valor de 380 a 600, dá **0,0420**.

**Pergunta 2: qual a chance de a soma ficar entre 330 e 370 (inclusive)?**

Com a correção de continuidade, o intervalo vai de 329,5 a 370,5:


$$
\begin{aligned}
z_1 &= \frac{329{,}5 - 350}{17{,}0783} = \frac{-20{,}5}{17{,}0783} \\
&= -1{,}2004 \\[6pt]
z_2 &= \frac{370{,}5 - 350}{17{,}0783} = \frac{20{,}5}{17{,}0783} \\
&= 1{,}2004
\end{aligned}
$$

- tabela Z, com $z = 1{,}20$: $P(Z \le 1{,}20) = 0{,}8849$
- pela simetria da normal: $P(-1{,}20 \le Z \le 1{,}20) = 2 \times 0{,}8849 - 1 = 0{,}7698$

Com o $z$ completo, o software dá 0,7700; a conta exata dá **0,7697**.

**Interpretação.** Jogando os 100 dados, a soma fica entre 330 e 370 em cerca de 77% das vezes, e passa de 379 em cerca de 4%. A aproximação normal errou na terceira casa decimal. "Com 100 dados a aproximação é boa" foi conferido aqui contra a conta exata; a famosa regra "$n \ge 30$" é só uma regra de bolso, não um teorema.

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

# Distribuição exata da soma: começa com "soma 0 com certeza" e, a cada dado,
# espalha a probabilidade de cada soma pelas 6 faces (convolução)
dist = [1.0]                      # dist[i] = P(soma = i - 1)
for _ in 1:100
    nova = zeros(length(dist) + 6)
    for (i, prob) in enumerate(dist), face in 1:6
        nova[i + face] += prob / 6
    end
    global dist = nova
end
P(s) = dist[s + 1]                # P(soma = s)

exata_380 = sum(P(s) for s in 380:600)
exata_330_370 = sum(P(s) for s in 330:370)

# Aproximação normal com correção de continuidade: média 350, variância 100 · 35/12
normal = Normal(350, sqrt(100 * 35 / 12))
aprox_380 = 1 - cdf(normal, 379.5)
aprox_330_370 = cdf(normal, 370.5) - cdf(normal, 329.5)

@printf("P(soma &gt;= 380):        exata %.4f   normal %.4f\n", exata_380, aprox_380)
@printf("P(330 &lt;= soma &lt;= 370): exata %.4f   normal %.4f\n", exata_330_370, aprox_330_370)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">P(soma &gt;= 380):        exata 0.0420   normal 0.0421
P(330 &lt;= soma &lt;= 370): exata 0.7697   normal 0.7700</pre>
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
    <pre><code># Distribuição exata da soma: começa com "soma 0 com certeza" e, a cada dado,
# espalha a probabilidade de cada soma pelas 6 faces (convolução)
dist &lt;- 1                          # dist[i] = P(soma = i - 1)
for (dado in 1:100) {
  nova &lt;- numeric(length(dist) + 6)
  for (face in 1:6) {
    posicoes &lt;- seq_along(dist) + face
    nova[posicoes] &lt;- nova[posicoes] + dist / 6
  }
  dist &lt;- nova
}
P &lt;- function(s) dist[s + 1]       # P(soma = s)

exata_380 &lt;- sum(P(380:600))
exata_330_370 &lt;- sum(P(330:370))

# Aproximação normal com correção de continuidade: média 350, variância 100 · 35/12
dp &lt;- sqrt(100 * 35 / 12)
aprox_380 &lt;- pnorm(379.5, 350, dp, lower.tail = FALSE)
aprox_330_370 &lt;- pnorm(370.5, 350, dp) - pnorm(329.5, 350, dp)

cat(sprintf("P(soma &gt;= 380):        exata %.4f   normal %.4f\n", exata_380, aprox_380))
cat(sprintf("P(330 &lt;= soma &lt;= 370): exata %.4f   normal %.4f\n", exata_330_370, aprox_330_370))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">P(soma &gt;= 380):        exata 0.0420   normal 0.0421
P(330 &lt;= soma &lt;= 370): exata 0.7697   normal 0.7700</pre>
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
    <pre><code>import numpy as np
from scipy.stats import norm

# Distribuição exata da soma: começa com "soma 0 com certeza" e, a cada dado,
# convolui com a distribuição de um dado (faces 0 a 6, com a face 0 impossível)
um_dado = np.array([0] + [1 / 6] * 6)   # um_dado[k] = P(face = k)
dist = np.array([1.0])                  # dist[s] = P(soma = s)
for _ in range(100):
    dist = np.convolve(dist, um_dado)

exata_380 = dist[380:].sum()
exata_330_370 = dist[330:371].sum()

# Aproximação normal com correção de continuidade: média 350, variância 100 · 35/12
dp = np.sqrt(100 * 35 / 12)
aprox_380 = norm.sf(379.5, 350, dp)
aprox_330_370 = norm.cdf(370.5, 350, dp) - norm.cdf(329.5, 350, dp)

print(f"P(soma &gt;= 380):        exata {exata_380:.4f}   normal {aprox_380:.4f}")
print(f"P(330 &lt;= soma &lt;= 370): exata {exata_330_370:.4f}   normal {aprox_330_370:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">P(soma &gt;= 380):        exata 0.0420   normal 0.0421
P(330 &lt;= soma &lt;= 370): exata 0.7697   normal 0.7700</pre>
</div>
  </div>
</div>

## 10) Um lançamento dos 100 dados: média, desvio padrão e intervalo

Agora com dados de verdade, ou quase: os 100 resultados abaixo vieram de um lançamento **simulado no computador** (Julia, semente 2026), para que todo leitor chegue aos mesmos números. Com os seus dados, troque a lista no código.

**Dados** (frequência de cada face, contada da lista do código):

| Face $x$ | Frequência $f$ | $f \cdot x$ | $f \cdot x^2$ |
|---:|---:|---:|---:|
| 1 | 17 | 17 | 17 |
| 2 | 11 | 22 | 44 |
| 3 | 16 | 48 | 144 |
| 4 | 19 | 76 | 304 |
| 5 | 19 | 95 | 475 |
| 6 | 18 | 108 | 648 |
| **Soma** | **100** | **366** | **1.632** |

**Média amostral:** $\bar{x} = \frac{366}{100} = 3{,}66$.

**Desvio padrão amostral.** Como estes 100 resultados são uma **amostra** (e não todos os lançamentos possíveis), o divisor é $n - 1 = 99$. Pelo atalho da soma dos quadrados:

$$
s^2 = \frac{\sum f x^2 - \frac{(\sum f x)^2}{n}}{n - 1}.
$$

- $(\sum f x)^2 = 366^2 = 133.956$
- $\dfrac{133.956}{100} = 1.339{,}56$
- $1.632 - 1.339{,}56 = 292{,}44$
- $s^2 = \dfrac{292{,}44}{99} = 2{,}9539$
- $s = \sqrt{2{,}9539} = 1{,}7187$

Comparando com a seção 1: a média da amostra (3,66) ficou perto de 3,5, e o desvio padrão da amostra (1,7187) ficou perto de 1,7078.

**Intervalo de 95% para a média.** Como a soma (e portanto a média) de 100 dados independentes é bem aproximada pela normal (seção 9) e, sob a hipótese de dado honesto, o desvio padrão de cada lançamento é conhecido ($\sigma = 1{,}7078$, seção 1), o erro padrão da média de 100 lançamentos é

$$
\frac{\sigma}{\sqrt{n}} = \frac{1{,}7078}{\sqrt{100}} = \frac{1{,}7078}{10} = 0{,}17078.
$$

Com 95% de confiança, usa-se $z = 1{,}96$ (tabela Z: $P(Z \le 1{,}96) = 0{,}975$):

- margem: $1{,}96 \times 0{,}17078 = 0{,}3347$
- intervalo: $3{,}66 - 0{,}3347 = 3{,}3253$ e $3{,}66 + 0{,}3347 = 3{,}9947$, isto é, $[3{,}3253; 3{,}9947]$

**Interpretação.** O intervalo contém 3,5, a média de um dado honesto. O "95%" é sobre o **método**: se você repetisse o lançamento dos 100 dados muitas vezes e montasse um intervalo assim a cada vez, cerca de 95% desses intervalos conteriam a média verdadeira. Não quer dizer que há 95% de chance de a média estar **neste** intervalo específico.

## 11) Os dados são honestos? O teste qui-quadrado

**Pergunta.** As frequências da seção 10 (17, 11, 16, 19, 19, 18) são compatíveis com um dado honesto, ou a face 2, que saiu só 11 vezes, indica um problema?

**Hipóteses.** A hipótese nula ($H_0$) é "as seis faces têm chance $\frac{1}{6}$"; a alternativa é "pelo menos uma face tem outra chance".

**Esperado.** Sob $H_0$, cada face deveria sair $E = \frac{100}{6} = 16{,}6667$ vezes. Uma condição costumeira do teste é que cada esperado seja pelo menos 5 (outra regra de bolso); aqui ele é 16,67.

**Estatística de teste:**

$$
\chi^2 = \sum \frac{(O - E)^2}{E},
$$

em que $O$ é a frequência observada de cada face.

**Conta, face a face:**

| Face | $O$ | $O - E$ | $(O - E)^2$ | $\dfrac{(O - E)^2}{E}$ |
|---:|---:|---:|---:|---:|
| 1 | 17 | 0,3333 | 0,1111 | 0,0067 |
| 2 | 11 | −5,6667 | 32,1111 | 1,9267 |
| 3 | 16 | −0,6667 | 0,4444 | 0,0267 |
| 4 | 19 | 2,3333 | 5,4444 | 0,3267 |
| 5 | 19 | 2,3333 | 5,4444 | 0,3267 |
| 6 | 18 | 1,3333 | 1,7778 | 0,1067 |
| **Soma** | **100** | **0** | | **2,7200** |

A soma foi feita com os valores completos; em frações exatas, $\chi^2 = \frac{408}{150} = 2{,}72$. Um atalho que dá o mesmo resultado quando o esperado é igual em todas as faces: $\chi^2 = \frac{6}{n} \sum O^2 - n = 0{,}06 \times 1.712 - 100 = 102{,}72 - 100 = 2{,}72$.

**Graus de liberdade e valor crítico.** São 6 faces e uma restrição (as frequências somam 100), então $6 - 1 = 5$ graus de liberdade. Na tabela do qui-quadrado com 5 graus de liberdade e nível de significância de 5%, o valor crítico é 11,07. O p-valor (do software) é 0,7431.

**Resultado:** $\chi^2 = 2{,}72$, bem abaixo de 11,07; não se rejeita $H_0$.

**Interpretação e limites.**

- As frequências observadas são compatíveis com um dado honesto: diferenças desse tamanho aparecem com frequência em 100 lançamentos de dados honestos (o p-valor 0,7431 diz que, com dados honestos, um $\chi^2$ igual ou maior que 2,72 aconteceria em cerca de 74% dos lançamentos).
- "Não rejeitar $H_0$" **não prova** que os dados são honestos. Com 100 lançamentos, o teste só enxerga vieses grandes. Um exemplo com números inventados: se a face 6 tivesse chance $\dfrac{1}{4}$ (e as outras $0{,}15$ cada), o teste com 100 lançamentos detectaria o viés só em cerca de 35% das vezes (estimativa por simulação, com 200.000 repetições).
- Aqui cada um dos 100 dados foi jogado uma vez, e o teste trata os 100 resultados como vindos de um único "dado médio". Para testar um dado específico, jogue esse dado muitas vezes.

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
    <pre><code>using Statistics, Distributions, Printf

# Um lançamento dos 100 dados (simulado no computador); troque pelos seus resultados
dados = [4, 2, 4, 4, 1, 2, 5, 6, 3, 6, 2, 6, 5, 1, 6, 1, 2, 2, 4, 5,
           4, 5, 6, 6, 6, 5, 3, 1, 4, 3, 3, 4, 5, 6, 4, 3, 4, 5, 5, 5,
           1, 6, 5, 3, 2, 5, 6, 4, 1, 4, 3, 5, 2, 6, 1, 6, 4, 2, 5, 1,
           6, 1, 3, 5, 2, 3, 5, 4, 4, 6, 5, 5, 1, 3, 3, 1, 1, 6, 5, 4,
           2, 4, 6, 1, 3, 6, 6, 1, 4, 3, 2, 4, 1, 3, 3, 4, 1, 3, 1, 5]

frequencia = [count(==(face), dados) for face in 1:6]
println("Frequências das faces 1 a 6: ", frequencia)
@printf("Soma: %d   Média: %.4f   Desvio padrão (divisor n - 1): %.4f\n",
        sum(dados), mean(dados), std(dados))

# Seção 10: intervalo de 95% para a média, com o desvio padrão do dado honesto (σ² = 35/12)
erro_padrao = sqrt(35 / 12) / sqrt(length(dados))
z = quantile(Normal(), 0.975)
@printf("Intervalo de 95%%: [%.4f; %.4f]\n", mean(dados) - z * erro_padrao, mean(dados) + z * erro_padrao)

# Seção 11: teste qui-quadrado de aderência ao dado honesto
esperado = length(dados) / 6
qui2 = sum((frequencia .- esperado) .^ 2 ./ esperado)
@printf("Qui-quadrado: %.4f   p-valor (5 graus de liberdade): %.4f\n", qui2, 1 - cdf(Chisq(5), qui2))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Frequências das faces 1 a 6: [17, 11, 16, 19, 19, 18]
Soma: 366   Média: 3.6600   Desvio padrão (divisor n - 1): 1.7187
Intervalo de 95%: [3.3253; 3.9947]
Qui-quadrado: 2.7200   p-valor (5 graus de liberdade): 0.7431</pre>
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
    <pre><code># Um lançamento dos 100 dados (simulado no computador); troque pelos seus resultados
dados &lt;- c(4, 2, 4, 4, 1, 2, 5, 6, 3, 6, 2, 6, 5, 1, 6, 1, 2, 2, 4, 5,
       4, 5, 6, 6, 6, 5, 3, 1, 4, 3, 3, 4, 5, 6, 4, 3, 4, 5, 5, 5,
       1, 6, 5, 3, 2, 5, 6, 4, 1, 4, 3, 5, 2, 6, 1, 6, 4, 2, 5, 1,
       6, 1, 3, 5, 2, 3, 5, 4, 4, 6, 5, 5, 1, 3, 3, 1, 1, 6, 5, 4,
       2, 4, 6, 1, 3, 6, 6, 1, 4, 3, 2, 4, 1, 3, 3, 4, 1, 3, 1, 5)

frequencia &lt;- tabulate(dados, nbins = 6)
cat("Frequências das faces 1 a 6:", frequencia, "\n")
cat(sprintf("Soma: %d   Média: %.4f   Desvio padrão (divisor n - 1): %.4f\n",
            sum(dados), mean(dados), sd(dados)))

# Seção 10: intervalo de 95% para a média, com o desvio padrão do dado honesto (σ² = 35/12)
erro_padrao &lt;- sqrt(35 / 12) / sqrt(length(dados))
z &lt;- qnorm(0.975)
cat(sprintf("Intervalo de 95%%: [%.4f; %.4f]\n",
            mean(dados) - z * erro_padrao, mean(dados) + z * erro_padrao))

# Seção 11: teste qui-quadrado de aderência ao dado honesto
teste &lt;- chisq.test(frequencia, p = rep(1 / 6, 6))
cat(sprintf("Qui-quadrado: %.4f   p-valor (5 graus de liberdade): %.4f\n",
            teste$statistic, teste$p.value))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Frequências das faces 1 a 6: 17 11 16 19 19 18 
Soma: 366   Média: 3.6600   Desvio padrão (divisor n - 1): 1.7187
Intervalo de 95%: [3.3253; 3.9947]
Qui-quadrado: 2.7200   p-valor (5 graus de liberdade): 0.7431</pre>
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
    <pre><code>import numpy as np
from scipy.stats import chisquare, norm

# Um lançamento dos 100 dados (simulado no computador); troque pelos seus resultados
dados = np.array([4, 2, 4, 4, 1, 2, 5, 6, 3, 6, 2, 6, 5, 1, 6, 1, 2, 2, 4, 5,
                  4, 5, 6, 6, 6, 5, 3, 1, 4, 3, 3, 4, 5, 6, 4, 3, 4, 5, 5, 5,
                  1, 6, 5, 3, 2, 5, 6, 4, 1, 4, 3, 5, 2, 6, 1, 6, 4, 2, 5, 1,
                  6, 1, 3, 5, 2, 3, 5, 4, 4, 6, 5, 5, 1, 3, 3, 1, 1, 6, 5, 4,
                  2, 4, 6, 1, 3, 6, 6, 1, 4, 3, 2, 4, 1, 3, 3, 4, 1, 3, 1, 5])

frequencia = np.bincount(dados, minlength=7)[1:]
print("Frequências das faces 1 a 6:", frequencia.tolist())
print(f"Soma: {dados.sum()}   Média: {dados.mean():.4f}   "
      f"Desvio padrão (divisor n - 1): {dados.std(ddof=1):.4f}")

# Seção 10: intervalo de 95% para a média, com o desvio padrão do dado honesto (σ² = 35/12)
erro_padrao = np.sqrt(35 / 12) / np.sqrt(len(dados))
z = norm.ppf(0.975)
print(f"Intervalo de 95%: [{dados.mean() - z * erro_padrao:.4f}; {dados.mean() + z * erro_padrao:.4f}]")

# Seção 11: teste qui-quadrado de aderência ao dado honesto (esperado igual em cada face)
teste = chisquare(frequencia)
print(f"Qui-quadrado: {teste.statistic:.4f}   p-valor (5 graus de liberdade): {teste.pvalue:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Frequências das faces 1 a 6: [17, 11, 16, 19, 19, 18]
Soma: 366   Média: 3.6600   Desvio padrão (divisor n - 1): 1.7187
Intervalo de 95%: [3.3253; 3.9947]
Qui-quadrado: 2.7200   p-valor (5 graus de liberdade): 0.7431</pre>
</div>
  </div>
</div>

## 12) Meia-vida com dados

**O experimento.** Jogue os 100 dados, tire os que deram 6 e jogue de novo os que sobraram. Repita até não sobrar nenhum.

**Dados:** a cada rodada, cada dado que ainda está no jogo sai com chance $\frac{1}{6}$ e fica com chance $\frac{5}{6}$.

**Fórmula.** Depois de $k$ rodadas, cada dado ainda está no jogo com chance $\left(\frac{5}{6}\right)^k$ (ele precisou não dar 6 em $k$ rodadas seguidas). O número esperado de dados restantes é

$$
N_k = 100 \cdot \left(\frac{5}{6}\right)^k.
$$

**Conta, rodada a rodada** (cada linha é a anterior vezes $\frac{5}{6}$):

| Rodada $k$ | Esperado $N_k$ |
|---:|---:|
| 0 | 100,00 |
| 1 | 83,33 |
| 2 | 69,44 |
| 3 | 57,87 |
| 4 | 48,23 |
| 5 | 40,19 |
| 6 | 33,49 |
| 7 | 27,91 |
| 8 | 23,26 |

**A meia-vida** é o número de rodadas para o esperado cair à metade: $\left(\frac{5}{6}\right)^k = \frac{1}{2}$. Aplicando o logaritmo natural dos dois lados:

- $k \cdot \ln\left(\dfrac{5}{6}\right) = \ln\left(\dfrac{1}{2}\right)$
- $k \cdot (-\ln\left(\dfrac{6}{5}\right)) = -\ln 2$
- $k = \dfrac{\ln 2}{\ln\left(\dfrac{6}{5}\right)}$
- $\ln 2 = 0{,}693147$ e $\ln\left(\dfrac{6}{5}\right) = \ln 1{,}2 = 0{,}182322$
- $k = \dfrac{0{,}693147}{0{,}182322} = 3{,}8018$

**Resultado:** a meia-vida é de 3,80 rodadas. Na tabela: depois de 3 rodadas o esperado ainda é 57,87 (mais da metade); depois de 4, já é 48,23.

**Interpretação.** O número de dados cai sempre na mesma **proporção** ($\frac{1}{6}$ dos que restam), não na mesma quantidade. Por isso a queda é rápida no começo e lenta no fim: é uma função exponencial decrescente, a mesma ideia de meia-vida da lição [Crescimento Exponencial](/matematica-basica/exponencial.html). O código simula o experimento uma vez em cada linguagem:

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
    <pre><code>using Random, Printf

Random.seed!(123)
restantes = 100
rodada = 0
println("rodada  restantes  esperado")
@printf("%6d  %9d  %8.2f\n", rodada, restantes, 100.0)
while restantes &gt; 0
    global rodada += 1
    lancamento = rand(1:6, restantes)            # joga os dados que restam
    global restantes -= count(==(6), lancamento)  # tira os que deram 6
    rodada &lt;= 10 &amp;&amp; @printf("%6d  %9d  %8.2f\n", rodada, restantes, 100 * (5 / 6)^rodada)
end
println("O último dado saiu na rodada $rodada")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">rodada  restantes  esperado
     0        100    100.00
     1         83     83.33
     2         71     69.44
     3         57     57.87
     4         45     48.23
     5         38     40.19
     6         32     33.49
     7         27     27.91
     8         25     23.26
     9         21     19.38
    10         16     16.15
O último dado saiu na rodada 27</pre>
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
    <pre><code>set.seed(123)
restantes &lt;- 100
rodada &lt;- 0
cat("rodada  restantes  esperado\n")
cat(sprintf("%6d  %9d  %8.2f\n", rodada, restantes, 100))
while (restantes &gt; 0) {
  rodada &lt;- rodada + 1
  lancamento &lt;- sample.int(6, restantes, replace = TRUE)   # joga os dados que restam
  restantes &lt;- restantes - sum(lancamento == 6)             # tira os que deram 6
  if (rodada &lt;= 10) {
    cat(sprintf("%6d  %9d  %8.2f\n", rodada, restantes, 100 * (5 / 6)^rodada))
  }
}
cat(sprintf("O último dado saiu na rodada %d\n", rodada))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">rodada  restantes  esperado
     0        100    100.00
     1         79     83.33
     2         59     69.44
     3         52     57.87
     4         49     48.23
     5         41     40.19
     6         36     33.49
     7         32     27.91
     8         24     23.26
     9         17     19.38
    10         15     16.15
O último dado saiu na rodada 26</pre>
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
    <pre><code>import numpy as np

rng = np.random.default_rng(123)
restantes = 100
rodada = 0
print("rodada  restantes  esperado")
print(f"{rodada:6d}  {restantes:9d}  {100:8.2f}")
while restantes &gt; 0:
    rodada += 1
    lancamento = rng.integers(1, 7, size=restantes)   # joga os dados que restam
    restantes -= int((lancamento == 6).sum())          # tira os que deram 6
    if rodada &lt;= 10:
        print(f"{rodada:6d}  {restantes:9d}  {100 * (5 / 6) ** rodada:8.2f}")
print(f"O último dado saiu na rodada {rodada}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">rodada  restantes  esperado
     0        100    100.00
     1         86     83.33
     2         73     69.44
     3         65     57.87
     4         52     48.23
     5         47     40.19
     6         37     33.49
     7         33     27.91
     8         28     23.26
     9         24     19.38
    10         19     16.15
O último dado saiu na rodada 38</pre>
</div>
  </div>
</div>

Cada linguagem tem o seu gerador de números aleatórios, por isso os três experimentos são diferentes, e todos ficam perto do esperado nas primeiras rodadas. O último dado saiu na rodada 27 (Julia), 26 (R) e 38 (Python). Quanto tempo o **último** dado demora varia muito: em média são 28,95 rodadas, e a chance de o jogo durar 38 rodadas ou mais é de 11,10%. Esses números vêm da chance de todos os dados já terem saído depois de $k$ rodadas, que é $\left(1 - \left(\frac{5}{6}\right)^k\right)^{100}$: cada dado saiu com chance $1 - \left(\frac{5}{6}\right)^k$, e os 100 dados são independentes.

<figure>
  <img src="/assets/images/grafico-dados-decaimento.avif" alt="Gráfico do número de dados restantes ao longo de 30 rodadas. Vinte linhas cinzas finas, uma por simulação, descem de 100 até perto de zero, espalhadas em torno de uma linha azul grossa, a curva esperada 100 vezes (5/6) elevado a k. Uma linha laranja pontilhada horizontal marca 50 dados, e uma linha laranja tracejada vertical marca a meia-vida, em 3,80 rodadas; as duas se cruzam sobre a curva azul." width="1500" height="930" loading="lazy">
  <figcaption>Figura 1: vinte simulações do experimento (cinza) e o número esperado de dados restantes (azul). As simulações se espalham em torno da curva esperada, que cai à metade em 3,80 rodadas.</figcaption>
</figure>

O código da figura, nas três linguagens:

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
    <pre><code>using Plots, Random

# Uma simulação completa: quantos dados restam depois de cada rodada (até 30 rodadas)
function simular(rodadas)
    restantes = [100]
    for _ in 1:rodadas
        n = restantes[end]
        push!(restantes, n - count(==(6), rand(1:6, n)))
    end
    return restantes
end

Random.seed!(123)
rodadas = 0:30
plot(xlabel = "Rodada", ylabel = "Dados restantes",
     title = "100 dados: a cada rodada, saem os que deram 6", legend = :topright,
     size = (1000, 620), dpi = 150, xlims = (0, 30), ylims = (0, 100),
     left_margin = 5Plots.mm, bottom_margin = 4Plots.mm)
for i in 1:20
    plot!(rodadas, simular(30), color = "#8b91a0", alpha = 0.6, lw = 1,
          label = i == 1 ? "20 simulações" : "")
end
plot!(rodadas, 100 .* (5 / 6) .^ rodadas, color = "#2540d8", lw = 3,
      label = "Esperado: 100 · (5/6)ᵏ")
hline!([50], color = "#d9631e", ls = :dot, label = "Metade (50 dados)")
vline!([log(2) / log(6 / 5)], color = "#d9631e", ls = :dash, label = "Meia-vida: 3,80 rodadas")
savefig("decaimento.png")</code></pre>
  </div>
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
    <pre><code>library(ggplot2)

# Uma simulação completa: quantos dados restam depois de cada rodada (até 30 rodadas)
simular &lt;- function(rodadas) {
  restantes &lt;- 100
  for (r in 1:rodadas) {
    n &lt;- restantes[length(restantes)]
    restantes &lt;- c(restantes, n - sum(sample.int(6, n, replace = TRUE) == 6))
  }
  restantes
}

set.seed(123)
rodadas &lt;- 0:30
simulacoes &lt;- do.call(rbind, lapply(1:20, function(i)
  data.frame(rodada = rodadas, restantes = simular(30), simulacao = i)))
esperado &lt;- data.frame(rodada = rodadas, restantes = 100 * (5 / 6)^rodadas)

grafico &lt;- ggplot() +
  geom_line(data = simulacoes, aes(rodada, restantes, group = simulacao,
                                   colour = "20 simulações"), alpha = 0.6) +
  geom_line(data = esperado, aes(rodada, restantes,
                                 colour = "Esperado: 100 · (5/6)ᵏ"), linewidth = 1.3) +
  geom_hline(yintercept = 50, colour = "#d9631e", linetype = "dotted") +
  geom_vline(xintercept = log(2) / log(6 / 5), colour = "#d9631e", linetype = "dashed") +
  scale_colour_manual(values = c("#8b91a0", "#2540d8")) +
  labs(x = "Rodada", y = "Dados restantes", colour = NULL,
       title = "100 dados: a cada rodada, saem os que deram 6",
       caption = "Linha pontilhada: metade (50 dados). Linha tracejada: meia-vida, 3,80 rodadas.") +
  theme_minimal() + theme(legend.position = "bottom")
ggsave("decaimento.png", grafico, width = 8, height = 5, dpi = 150)</code></pre>
  </div>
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
    <pre><code>import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(123)

# Uma simulação completa: quantos dados restam depois de cada rodada (até 30 rodadas)
def simular(rodadas):
    restantes = [100]
    for _ in range(rodadas):
        n = restantes[-1]
        restantes.append(n - int((rng.integers(1, 7, size=n) == 6).sum()))
    return restantes

rodadas = np.arange(31)
fig, ax = plt.subplots(figsize=(8, 5))
for i in range(20):
    ax.plot(rodadas, simular(30), color="#8b91a0", alpha=0.6, lw=1,
            label="20 simulações" if i == 0 else None)
ax.plot(rodadas, 100 * (5 / 6) ** rodadas, color="#2540d8", lw=3, label="Esperado: 100 · (5/6)ᵏ")
ax.axhline(50, color="#d9631e", ls=":", label="Metade (50 dados)")
ax.axvline(np.log(2) / np.log(6 / 5), color="#d9631e", ls="--", label="Meia-vida: 3,80 rodadas")
ax.set(xlabel="Rodada", ylabel="Dados restantes", xlim=(0, 30), ylim=(0, 100),
       title="100 dados: a cada rodada, saem os que deram 6")
ax.legend(loc="upper right")
fig.savefig("decaimento.png", dpi=150, bbox_inches="tight")</code></pre>
  </div>
</div>
  </div>
</div>

## 13) Dois 6 seguidos em n lançamentos

**Pergunta.** Jogando um dado $n$ vezes, qual a chance de sair 6 duas vezes seguidas, em algum momento, pelo menos uma vez?

**Dados:** um dado jogado $n$ vezes, em sequência; em cada lançamento, a chance de sair 6 é $\frac{1}{6}$ e a de não sair é $\frac{5}{6}$.

**O atalho que não funciona.** Em $n$ lançamentos há $n - 1$ pares de vizinhos (1º e 2º, 2º e 3º, e assim por diante), e cada par é um duplo 6 com chance $\frac{1}{6} \cdot \frac{1}{6} = \frac{1}{36}$. Dá vontade de repetir a seção 4 e escrever $1 - \left(\frac{35}{36}\right)^{n-1}$. Só que lá cada jogada usava dois dados novos; aqui os pares vizinhos **dividem um lançamento** (o 2º está no primeiro par e no segundo), então não são independentes, e a multiplicação não vale.

**Ideia.** De novo o complemento: seja $a_n$ a chance de **não** haver dois 6 seguidos em $n$ lançamentos. Olhe para o começo da sequência. Para não haver dois 6 seguidos, só há dois caminhos:

- o 1º lançamento não é 6 (chance $\frac{5}{6}$), e os $n - 1$ restantes não têm dois 6 seguidos (chance $a_{n-1}$);
- o 1º é 6 e o 2º não é (chance $\frac{1}{6} \cdot \frac{5}{6} = \frac{5}{36}$), e os $n - 2$ restantes não têm dois 6 seguidos (chance $a_{n-2}$).

**Fórmula.** Os dois caminhos não podem acontecer juntos, então as chances se somam. Para $n \ge 2$:

$$
a_n = \frac{5}{6}\, a_{n-1} + \frac{5}{36}\, a_{n-2},
$$

com $a_0 = a_1 = 1$ (com menos de dois lançamentos, é certo que não há dois 6 seguidos). A chance procurada é $P_n = 1 - a_n$. Uma fórmula assim, em que cada valor sai dos anteriores, é uma **relação de recorrência**.

**Conta, para 4 lançamentos:**

$$
\begin{aligned}
a_2 &= \frac{5}{6} \cdot 1 + \frac{5}{36} \cdot 1 \\
&= \frac{30}{36} + \frac{5}{36} = \frac{35}{36} \\[6pt]
a_3 &= \frac{5}{6} \cdot \frac{35}{36} + \frac{5}{36} \cdot 1 \\
&= \frac{175}{216} + \frac{30}{216} = \frac{205}{216} \\[6pt]
a_4 &= \frac{5}{6} \cdot \frac{205}{216} + \frac{5}{36} \cdot \frac{35}{36} \\
&= \frac{1.025}{1.296} + \frac{175}{1.296} = \frac{1.200}{1.296} \\[6pt]
P_4 &= 1 - \frac{1.200}{1.296} = \frac{96}{1.296} = 0{,}0741
\end{aligned}
$$

**Resultado para 4 lançamentos:** 7,41%. Continuando a mesma conta no computador, e comparando com o atalho errado:

| Lançamentos $n$ | Chance de dois 6 seguidos | Atalho errado $1 - \left(\dfrac{35}{36}\right)^{n-1}$ |
|---:|---:|---:|
| 2 | 2,78% | 2,78% |
| 3 | 5,09% | 5,48% |
| 4 | 7,41% | 8,10% |
| 6 | 11,85% | 13,14% |
| 10 | 20,12% | 22,39% |
| 20 | 37,55% | 41,45% |
| 29 | 49,96% | 54,56% |
| 30 | 51,18% | 55,82% |
| 50 | 70,16% | 74,85% |
| 100 | 91,29% | 93,85% |

A partir de 3 lançamentos, o atalho exagera. O motivo é que os duplos 6 andam em grupo: a sequência 6, 6, 6 já tem dois pares, mas conta como uma sequência só.

**Fórmula direta, para qualquer $n$.** Essa recorrência tem uma solução que dispensa calcular os valores anteriores:

$$
\begin{aligned}
P_n = 1 &- \frac{15 + 7\sqrt{5}}{30}\left(\frac{5 + 3\sqrt{5}}{12}\right)^n \\
&- \frac{15 - 7\sqrt{5}}{30}\left(\frac{5 - 3\sqrt{5}}{12}\right)^n
\end{aligned}
$$

Os números entre parênteses, $0{,}975684$ e $-0{,}142350$, são as raízes de $r^2 = \frac{5}{6} r + \frac{5}{36}$, a equação que aparece ao procurar soluções da forma $a_n = r^n$. Os coeficientes, $1{,}021749$ e $-0{,}021749$, são os que fazem $a_0 = a_1 = 1$. Para $n = 100$, a segunda parcela é praticamente zero, e sobra:

$$
\begin{aligned}
P_{100} &\approx 1 - 1{,}021749 \times 0{,}975684^{100} \\
&= 1 - 0{,}0871 = 0{,}9129
\end{aligned}
$$

É o mesmo valor da tabela (conta feita com todas as casas).

**Quanto tempo até o primeiro duplo 6 seguido.** Seja $m$ a média de lançamentos até saírem dois 6 seguidos, começando do zero, e $u$ a média de lançamentos que **ainda faltam** quando o último foi 6. Cada lançamento gasta 1 e leva a uma das duas situações, ou ao fim:

- do zero: $m = 1 + \dfrac{5}{6} m + \dfrac{1}{6} u$ (não saiu 6, continua do zero; saiu 6, faltam $u$);
- depois de um 6: $u = 1 + \dfrac{5}{6} m$ (não saiu 6, volta ao zero; saiu 6, acabou).

Pondo a segunda na primeira:

$$
\begin{aligned}
m &= 1 + \frac{5}{6} m + \frac{1}{6}\left(1 + \frac{5}{6} m\right) \\
m &= \frac{7}{6} + \frac{30}{36} m + \frac{5}{36} m \\
m - \frac{35}{36} m &= \frac{7}{6} \\
\frac{1}{36} m &= \frac{7}{6} \\
m &= 36 \cdot \frac{7}{6} = 42
\end{aligned}
$$

**Interpretação.** Em 100 lançamentos, dois 6 seguidos são quase a regra: aparecem em cerca de 91% das vezes. Lendo a lista simulada da seção 10 na ordem, como se fosse um dado jogado 100 vezes, eles também estão lá. A chance passa de 50% a partir de 30 lançamentos, mas a espera média é de 42, porque algumas esperas muito longas puxam a média para cima. E, se acabou de sair um 6, a chance de o próximo ser 6 continua $\frac{1}{6}$: dois 6 seguidos, sozinhos, não são sinal de dado viciado nem de "maré de sorte".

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
    <pre><code>using Printf

# P(n) = chance de sair 6 duas vezes seguidas, pelo menos uma vez, em n lançamentos.
# O laço guarda a chance de NÃO ter saído: a(n) = 5/6 · a(n-1) + 5/36 · a(n-2)
function chance_dois_seguidos(n)
    anterior, atual = 1.0, 1.0            # a(0) e a(1): com menos de 2 lançamentos, é certo não sair
    for _ in 2:n
        anterior, atual = atual, 5 / 6 * atual + 5 / 36 * anterior
    end
    return 1 - atual
end

# Conferência por força bruta: todas as 6^6 sequências de 6 lançamentos
tem_par(s) = any(s[i] == 6 &amp;&amp; s[i+1] == 6 for i in 1:length(s)-1)
casos = count(tem_par, Iterators.product(ntuple(_ -&gt; 1:6, 6)...))
@printf("6 lançamentos: %d de %d = %.4f (recorrência: %.4f)\n\n",
        casos, 6^6, casos / 6^6, chance_dois_seguidos(6))

for n in [2, 3, 4, 6, 10, 20, 29, 30, 50, 100]
    @printf("n = %3d: %.4f\n", n, chance_dois_seguidos(n))
end

# Espera média: soma das chances de ainda não ter saído depois de 0, 1, 2, ... lançamentos
espera_media = sum(1 - chance_dois_seguidos(n) for n in 0:2000)
@printf("\nEspera média: %.2f lançamentos\n", espera_media)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 lançamentos: 5531 de 46656 = 0.1185 (recorrência: 0.1185)

n =   2: 0.0278
n =   3: 0.0509
n =   4: 0.0741
n =   6: 0.1185
n =  10: 0.2012
n =  20: 0.3755
n =  29: 0.4996
n =  30: 0.5118
n =  50: 0.7016
n = 100: 0.9129

Espera média: 42.00 lançamentos</pre>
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
    <pre><code># P(n) = chance de sair 6 duas vezes seguidas, pelo menos uma vez, em n lançamentos.
# O laço guarda a chance de NÃO ter saído: a(n) = 5/6 · a(n-1) + 5/36 · a(n-2)
chance_dois_seguidos &lt;- function(n) {
  anterior &lt;- 1                           # a(0) e a(1): com menos de 2 lançamentos, é certo não sair
  atual &lt;- 1
  for (i in seq_len(max(n - 1, 0))) {
    proximo &lt;- 5 / 6 * atual + 5 / 36 * anterior
    anterior &lt;- atual
    atual &lt;- proximo
  }
  1 - atual
}

# Conferência por força bruta: todas as 6^6 sequências de 6 lançamentos
sequencias &lt;- as.matrix(expand.grid(rep(list(1:6), 6)))
tem_par &lt;- rowSums(sequencias[, 1:5] == 6 &amp; sequencias[, 2:6] == 6) &gt; 0
cat(sprintf("6 lançamentos: %d de %d = %.4f (recorrência: %.4f)\n\n",
            sum(tem_par), nrow(sequencias), mean(tem_par), chance_dois_seguidos(6)))

for (n in c(2, 3, 4, 6, 10, 20, 29, 30, 50, 100)) {
  cat(sprintf("n = %3d: %.4f\n", n, chance_dois_seguidos(n)))
}

# Espera média: soma das chances de ainda não ter saído depois de 0, 1, 2, ... lançamentos
espera_media &lt;- sum(1 - sapply(0:2000, chance_dois_seguidos))
cat(sprintf("\nEspera média: %.2f lançamentos\n", espera_media))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 lançamentos: 5531 de 46656 = 0.1185 (recorrência: 0.1185)

n =   2: 0.0278
n =   3: 0.0509
n =   4: 0.0741
n =   6: 0.1185
n =  10: 0.2012
n =  20: 0.3755
n =  29: 0.4996
n =  30: 0.5118
n =  50: 0.7016
n = 100: 0.9129

Espera média: 42.00 lançamentos</pre>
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
    <pre><code>from itertools import pairwise, product

# P(n) = chance de sair 6 duas vezes seguidas, pelo menos uma vez, em n lançamentos.
# O laço guarda a chance de NÃO ter saído: a(n) = 5/6 · a(n-1) + 5/36 · a(n-2)
def chance_dois_seguidos(n):
    anterior, atual = 1.0, 1.0            # a(0) e a(1): com menos de 2 lançamentos, é certo não sair
    for _ in range(2, n + 1):
        anterior, atual = atual, 5 / 6 * atual + 5 / 36 * anterior
    return 1 - atual

# Conferência por força bruta: todas as 6^6 sequências de 6 lançamentos
casos = sum((6, 6) in pairwise(s) for s in product(range(1, 7), repeat=6))
print(f"6 lançamentos: {casos} de {6**6} = {casos / 6**6:.4f} "
      f"(recorrência: {chance_dois_seguidos(6):.4f})\n")

for n in [2, 3, 4, 6, 10, 20, 29, 30, 50, 100]:
    print(f"n = {n:3d}: {chance_dois_seguidos(n):.4f}")

# Espera média: soma das chances de ainda não ter saído depois de 0, 1, 2, ... lançamentos
espera_media = sum(1 - chance_dois_seguidos(n) for n in range(2001))
print(f"\nEspera média: {espera_media:.2f} lançamentos")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 lançamentos: 5531 de 46656 = 0.1185 (recorrência: 0.1185)

n =   2: 0.0278
n =   3: 0.0509
n =   4: 0.0741
n =   6: 0.1185
n =  10: 0.2012
n =  20: 0.3755
n =  29: 0.4996
n =  30: 0.5118
n =  50: 0.7016
n = 100: 0.9129

Espera média: 42.00 lançamentos</pre>
</div>
  </div>
</div>

## 14) Qual dado está na mão? O Teorema de Bayes

**A pergunta ao contrário.** Até a seção 13, quase todas as contas supunham um dado honesto e calculavam a chance dos resultados. Agora é o inverso: os resultados já saíram, e a pergunta é qual a chance de o **dado** ser honesto.

**Dados** (números inventados para a conta ficar simples). Entre os 100 dados, 99 são honestos e 1 é viciado: nele, o 6 sai com chance $\frac{1}{2}$. Você pega um dado ao acaso, sem saber qual é, joga 3 vezes e saem três 6. Qual a chance de ser o viciado?

Chame de $V$ o evento "o dado é o viciado", de $H$ "o dado é honesto" e de $D$ o que foi observado, "três 6 em três lançamentos":

- antes de jogar (probabilidade **a priori**): $P(V) = \dfrac{1}{100}$ e $P(H) = \dfrac{99}{100}$
- chance de três 6 com o viciado: $P(D \mid V) = \left(\dfrac{1}{2}\right)^3 = \dfrac{1}{8}$
- chance de três 6 com um honesto: $P(D \mid H) = \left(\dfrac{1}{6}\right)^3 = \dfrac{1}{216}$

A barra lê-se "dado que". As potências valem porque, escolhido o dado, os lançamentos são independentes.

**Fórmula.** O Teorema de Bayes compara um caminho (ser o viciado **e** dar três 6) com todos os caminhos que levam a três 6.

Chame de $c_V$ e $c_H$ as chances dos dois caminhos, o do viciado e o do honesto:

$$
\begin{aligned}
c_V &= P(D \mid V)\, P(V) \\
c_H &= P(D \mid H)\, P(H)
\end{aligned}
$$

Com elas, a fórmula fica:

$$
P(V \mid D) = \frac{c_V}{c_V + c_H}.
$$

**Conta:**

$$
\begin{aligned}
c_V &= \frac{1}{8} \cdot \frac{1}{100} \\
&= \frac{1}{800} = \frac{3}{2.400} \\[6pt]
c_H &= \frac{1}{216} \cdot \frac{99}{100} \\
&= \frac{99}{21.600} = \frac{11}{2.400} \\[6pt]
c_V + c_H &= \frac{3}{2.400} + \frac{11}{2.400} \\
&= \frac{14}{2.400} \\[6pt]
P(V \mid D) &= \frac{3}{2.400} \div \frac{14}{2.400} \\
&= \frac{3}{14} = 0{,}2143
\end{aligned}
$$

**Resultado:** 21,43% (probabilidade **a posteriori**, depois de ver os lançamentos).

**Interpretação.** Três 6 seguidos parecem denunciar o dado, mas ele ainda é provavelmente honesto: $\frac{11}{14} = 78{,}57\%$. O viciado dá três 6 com muito mais facilidade, só que há 99 honestos para cada viciado. Esquecer essa proporção de partida é um erro comum nesse tipo de conta, e confundir $P(D \mid H)$, que é $0{,}46\%$, com $P(H \mid D)$, que é 78,57%, é outra forma do mesmo erro.

**E com mais lançamentos?** Cada 6 multiplica por 3 a razão entre a chance de ser o viciado e a de ser honesto, porque $\frac{1}{2} \div \frac{1}{6} = 3$. Essa razão começa em 1 para 99; depois de $k$ lançamentos, todos 6, ela é $3^k$ para 99, e

$$
P(V \mid k \text{ vezes } 6) = \frac{3^k}{3^k + 99}.
$$

| 6 seguidos $k$ | $3^k$ | Chance de ser o viciado |
|---:|---:|---:|
| 0 | 1 | 1,00% |
| 1 | 3 | 2,94% |
| 2 | 9 | 8,33% |
| 3 | 27 | 21,43% |
| 4 | 81 | 45,00% |
| 5 | 243 | 71,05% |

Só com cinco 6 seguidos passa a ser mais provável que o dado seja o viciado. A conta também anda para trás: se, depois dos três 6, o quarto lançamento **não** for 6, a chance cai de 21,43% para 14,06%, porque não sair 6 é mais comum no dado honesto ($\frac{5}{6}$) do que no viciado ($\frac{1}{2}$).

**Limites.** O resultado depende do que se supôs antes: quantos viciados existem e qual é o vício. Com outros números, a resposta muda. É a diferença em relação à seção 11: o qui-quadrado diz se as frequências são compatíveis com um dado honesto, mas não dá a probabilidade de o dado ser honesto; Bayes dá, desde que você informe a chance de partida.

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
    <pre><code>using Printf

# Teorema de Bayes: chance de o dado ser o viciado depois de k lançamentos, todos 6
function chance_viciado(k)
    viciado = (1 // 2)^k * (1 // 100)     # sai k vezes 6 E o dado é o viciado
    honesto = (1 // 6)^k * (99 // 100)    # sai k vezes 6 E o dado é honesto
    return viciado / (viciado + honesto)
end

for k in 0:5
    @printf("6 seguidos: %d -&gt; %.4f\n", k, chance_viciado(k))
end

# O mesmo, um lançamento por vez: a chance de depois vira a chance de antes do próximo
function atualizar(p, saiu_seis)
    no_viciado = 1 // 2                   # no viciado, sair 6 e não sair 6 têm a mesma chance
    no_honesto = saiu_seis ? 1 // 6 : 5 // 6
    return no_viciado * p / (no_viciado * p + no_honesto * (1 - p))
end

p = 1 // 100
println()
for saiu_seis in [true, true, true, false]
    global p = atualizar(p, saiu_seis)
    @printf("%s -&gt; %.4f\n", saiu_seis ? "saiu 6    " : "não saiu 6", p)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 seguidos: 0 -&gt; 0.0100
6 seguidos: 1 -&gt; 0.0294
6 seguidos: 2 -&gt; 0.0833
6 seguidos: 3 -&gt; 0.2143
6 seguidos: 4 -&gt; 0.4500
6 seguidos: 5 -&gt; 0.7105

saiu 6     -&gt; 0.0294
saiu 6     -&gt; 0.0833
saiu 6     -&gt; 0.2143
não saiu 6 -&gt; 0.1406</pre>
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
    <pre><code># Teorema de Bayes: chance de o dado ser o viciado depois de k lançamentos, todos 6
for (k in 0:5) {
  viciado &lt;- (1 / 2)^k * (1 / 100)     # sai k vezes 6 E o dado é o viciado
  honesto &lt;- (1 / 6)^k * (99 / 100)    # sai k vezes 6 E o dado é honesto
  cat(sprintf("6 seguidos: %d -&gt; %.4f\n", k, viciado / (viciado + honesto)))
}

# O mesmo, um lançamento por vez: a chance de depois vira a chance de antes do próximo
atualizar &lt;- function(p, saiu_seis) {
  no_viciado &lt;- 1 / 2                  # no viciado, sair 6 e não sair 6 têm a mesma chance
  no_honesto &lt;- if (saiu_seis) 1 / 6 else 5 / 6
  no_viciado * p / (no_viciado * p + no_honesto * (1 - p))
}

p &lt;- 1 / 100
cat("\n")
for (saiu_seis in c(TRUE, TRUE, TRUE, FALSE)) {
  p &lt;- atualizar(p, saiu_seis)
  cat(sprintf("%s -&gt; %.4f\n", if (saiu_seis) "saiu 6    " else "não saiu 6", p))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 seguidos: 0 -&gt; 0.0100
6 seguidos: 1 -&gt; 0.0294
6 seguidos: 2 -&gt; 0.0833
6 seguidos: 3 -&gt; 0.2143
6 seguidos: 4 -&gt; 0.4500
6 seguidos: 5 -&gt; 0.7105

saiu 6     -&gt; 0.0294
saiu 6     -&gt; 0.0833
saiu 6     -&gt; 0.2143
não saiu 6 -&gt; 0.1406</pre>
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
    <pre><code>from fractions import Fraction

# Teorema de Bayes: chance de o dado ser o viciado depois de k lançamentos, todos 6
for k in range(6):
    viciado = Fraction(1, 2) ** k * Fraction(1, 100)     # sai k vezes 6 E o dado é o viciado
    honesto = Fraction(1, 6) ** k * Fraction(99, 100)    # sai k vezes 6 E o dado é honesto
    print(f"6 seguidos: {k} -&gt; {float(viciado / (viciado + honesto)):.4f}")

# O mesmo, um lançamento por vez: a chance de depois vira a chance de antes do próximo
def atualizar(p, saiu_seis):
    no_viciado = Fraction(1, 2)        # no viciado, sair 6 e não sair 6 têm a mesma chance
    no_honesto = Fraction(1, 6) if saiu_seis else Fraction(5, 6)
    return no_viciado * p / (no_viciado * p + no_honesto * (1 - p))

p = Fraction(1, 100)
print()
for saiu_seis in [True, True, True, False]:
    p = atualizar(p, saiu_seis)
    print(f"{'saiu 6    ' if saiu_seis else 'não saiu 6'} -&gt; {float(p):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">6 seguidos: 0 -&gt; 0.0100
6 seguidos: 1 -&gt; 0.0294
6 seguidos: 2 -&gt; 0.0833
6 seguidos: 3 -&gt; 0.2143
6 seguidos: 4 -&gt; 0.4500
6 seguidos: 5 -&gt; 0.7105

saiu 6     -&gt; 0.0294
saiu 6     -&gt; 0.0833
saiu 6     -&gt; 0.2143
não saiu 6 -&gt; 0.1406</pre>
</div>
  </div>
</div>

## 15) Uma informação muda a chance: probabilidade condicional

**Pergunta.** Dois dados são jogados. Qual a chance de a soma ser 10 ou mais? E se alguém contar que o 1º dado deu 6?

**Dados:** as 36 combinações da seção 2. Soma 10 ou mais acontece em $3 + 2 + 1 = 6$ delas.

**Fórmula.** A chance de $A$ **sabendo que** $B$ aconteceu é a parte de $B$ em que $A$ também acontece (vale quando $P(B) > 0$):

$$
P(A \mid B) = \frac{P(A \text{ e } B)}{P(B)}.
$$

**Conta.** Aqui $A$ é "soma 10 ou mais".

- Sem informação: $P(A) = \dfrac{6}{36} = \dfrac{1}{6} = 0{,}1667$.
- Sabendo que o 1º deu 6: sobram 6 combinações, e servem (6, 4), (6, 5) e (6, 6):

$$
P(A \mid \text{1º é 6}) = \frac{\frac{3}{36}}{\frac{6}{36}} = \frac{3}{6} = 0{,}5
$$

- Sabendo só que **saiu pelo menos um 6**: sobram 11 combinações (6 com o 1º igual a 6, mais 6 com o 2º, menos a (6, 6), contada duas vezes), e servem 5 delas, (4, 6), (5, 6), (6, 6), (6, 5) e (6, 4):

$$
P(A \mid \text{algum 6}) = \frac{\frac{5}{36}}{\frac{11}{36}} = \frac{5}{11} = 0{,}4545
$$

**Interpretação.** A chance vai de 16,67% para 50% ou para 45,45%, conforme a informação. "O 1º deu 6" e "saiu pelo menos um 6" parecem a mesma notícia, mas deixam conjuntos diferentes de casos possíveis. Os dados não mudaram; mudou o que se sabe sobre eles.

## 16) O maior de três dados

**Pergunta.** Jogando três dados, qual a chance de o maior resultado ser 6? E, em média, quanto vale o maior?

**Ideia.** O maior é no máximo $m$ quando **os três** são no máximo $m$. Pela independência, sendo $M$ o maior:

$$
P(M \le m) = \left(\frac{m}{6}\right)^3 = \frac{m^3}{216}.
$$

Para o maior ser **exatamente** $m$, tira-se a chance de ele ser no máximo $m - 1$:

$$
P(M = m) = \frac{m^3 - (m-1)^3}{216}.
$$

**Conta:**

| $m$ | Casos: $m^3 - (m-1)^3$ | $P(M = m)$ | $m$ vezes casos |
|---:|---:|---:|---:|
| 1 | 1 − 0 = 1 | 0,0046 | 1 |
| 2 | 8 − 1 = 7 | 0,0324 | 14 |
| 3 | 27 − 8 = 19 | 0,0880 | 57 |
| 4 | 64 − 27 = 37 | 0,1713 | 148 |
| 5 | 125 − 64 = 61 | 0,2824 | 305 |
| 6 | 216 − 125 = 91 | 0,4213 | 546 |
| **Soma** | **216** | **1** | **1.071** |

- $P(M = 6) = \dfrac{91}{216} = 0{,}4213$
- $E[M] = \dfrac{1.071}{216} = 4{,}9583$

**Interpretação.** O maior de três dados é 6 em 42,13% das vezes e vale, em média, 4,96, contra 3,5 de um dado só. Escolher o melhor de vários resultados puxa a média para cima, mesmo com dados honestos: é um viés de seleção em miniatura.

## 17) Quanto tempo até o terceiro 6

**Pergunta.** Quantos lançamentos são precisos, em média, até sair o 3º 6? E qual a chance de ele já ter saído até esse número de lançamentos?

**Dados:** um dado jogado em sequência; $T_3$ é o número do lançamento em que sai o 3º 6.

**Média.** São três esperas geométricas em fila (seção 7), cada uma com média 6. A média da soma é a soma das médias: $6 + 6 + 6 = 18$.

**Distribuição.** O 3º 6 sai no lançamento $n$ quando há exatamente dois 6 nos $n - 1$ primeiros e outro 6 no $n$-ésimo. Para $n \ge 3$:

$$
P(T_3 = n) = \binom{n-1}{2}\left(\frac{1}{6}\right)^3\left(\frac{5}{6}\right)^{n-3}.
$$

Essa é a **distribuição binomial negativa**, na versão que conta todos os lançamentos. Os programas costumam usar outra versão, que conta só os fracassos antes do 3º sucesso: 18 lançamentos viram 15 fracassos.

**Conta de $P(T_3 \le 18)$.** O 3º 6 sai até o 18º lançamento quando há três ou mais 6 em 18 lançamentos. Pelo complemento, com a binomial da seção 6:

- nenhum 6: $\left(\dfrac{5}{6}\right)^{18} = 0{,}037561$
- um 6: $18 \cdot \dfrac{1}{6} \cdot \left(\dfrac{5}{6}\right)^{17} = 0{,}135220$
- dois 6: $153 \cdot \dfrac{1}{36} \cdot \left(\dfrac{5}{6}\right)^{16} = 0{,}229874$
- soma, com todas as casas: $0{,}402654$
- $P(T_3 \le 18) = 1 - 0{,}402654 = 0{,}597346$

**Interpretação.** A espera média é de 18 lançamentos, e em 59,73% das vezes o 3º 6 já saiu até lá. Nos outros 40,27% ele demora mais, às vezes bem mais. Como na seção 7, a média não é um prazo.

## 18) Dados viciados no saco: sorteio sem reposição

**Pergunta.** Suponha (números inventados) que 10 dos 100 dados sejam viciados. Você tira 5 do saco, **sem devolver**. Qual a chance de vir pelo menos um viciado?

**Por que não é binomial.** Cada dado retirado muda o que sobra no saco, então as retiradas não são independentes. O número de viciados entre os 5 segue a **distribuição hipergeométrica**:

$$
P(X = k) = \frac{\binom{10}{k}\binom{90}{5-k}}{\binom{100}{5}},
$$

em que se contam os grupos com $k$ dos 10 viciados e $5 - k$ dos 90 honestos, entre todos os grupos de 5.

**Conta, pelo complemento:**

$$
\begin{aligned}
P(X = 0) &= \frac{\binom{90}{5}}{\binom{100}{5}} \\
&= \frac{43.949.268}{75.287.520} = 0{,}583752 \\[6pt]
P(X \ge 1) &= 1 - 0{,}583752 \\
&= 0{,}416248
\end{aligned}
$$

O mesmo valor sai tirando um dado por vez, todos honestos: $\frac{90}{100} \cdot \frac{89}{99} \cdot \frac{88}{98} \cdot \frac{87}{97} \cdot \frac{86}{96} = 0{,}583752$.

**Interpretação.** Em 41,62% das vezes vem pelo menos um viciado, embora o número médio de viciados entre os 5 seja só $5 \cdot \frac{10}{100} = 0{,}5$. Se cada dado voltasse para o saco, a conta seria $1 - 0{,}9^5 = 0{,}40951$, ou 40,95%: parecida, porque 5 é pouco perto de 100. Com amostras maiores em relação ao total, a diferença cresce.

## 19) Doze dados, cada face duas vezes

**Pergunta.** Jogando 12 dados, o número esperado de cada face é $\frac{12}{6} = 2$. Qual a chance de sair **exatamente** isso, cada face 2 vezes?

**Fórmula.** É a binomial com mais de dois resultados possíveis, a **distribuição multinomial**. Com 12 dados e as contagens $n_1, \dots, n_6$ das faces:

$$
P = \frac{12!}{n_1!\, n_2! \cdots n_6!}\left(\frac{1}{6}\right)^{12}.
$$

A fração conta em quantas ordens essas faces podem aparecer; cada ordem tem chance $\left(\frac{1}{6}\right)^{12}$.

**Conta:**

- $12! = 479.001.600$
- $(2!)^6 = 2^6 = 64$
- número de ordens: $\dfrac{479.001.600}{64} = 7.484.400$
- total de jogadas: $6^{12} = 2.176.782.336$
- $P = \dfrac{7.484.400}{2.176.782.336} = 0{,}003438$

**Resultado:** 0,34%, cerca de 1 jogada em cada 291.

**Interpretação.** O resultado "perfeito" é raro. Frequências desiguais são o normal, mesmo com dados honestos, e é por isso que o teste da seção 11 pergunta se a desigualdade é **grande demais**, e não se ela existe.

O código confere as contas das seções 15 a 19:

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

# Seção 15: probabilidade condicional, contando as 36 combinações de dois dados
pares = vec(collect(Iterators.product(1:6, 1:6)))
soma_alta(j) = sum(j) &gt;= 10
function condicional(condicao)
    possiveis = filter(condicao, pares)          # só os casos em que a condição vale
    favoraveis = count(soma_alta, possiveis)
    return "$favoraveis de $(length(possiveis)) = " * @sprintf("%.4f", favoraveis / length(possiveis))
end
println("Soma &gt;= 10: ", condicional(j -&gt; true))
println("Sabendo que o 1º deu 6: ", condicional(j -&gt; j[1] == 6))
println("Sabendo que saiu pelo menos um 6: ", condicional(j -&gt; 6 in j))

# Seção 16: o maior de três dados, contando as 216 jogadas
maiores = [maximum(j) for j in Iterators.product(1:6, 1:6, 1:6)]
for m in 1:6
    @printf("maior = %d: %2d de 216 = %.4f\n", m, count(==(m), maiores), count(==(m), maiores) / 216)
end
@printf("Média do maior: %.4f\n", sum(maiores) / 216)

# Seção 17: NegativeBinomial conta os fracassos antes do 3º sucesso; 18 lançamentos = 15 fracassos
@printf("3º seis até o 18º lançamento: %.4f\n", cdf(NegativeBinomial(3, 1 / 6), 15))

# Seção 18: 5 dados tirados de 100, dos quais 10 são viciados (viciados, honestos, retirados)
@printf("Pelo menos um viciado em 5:   %.4f\n", 1 - pdf(Hypergeometric(10, 90, 5), 0))

# Seção 19: 12 dados, cada face exatamente 2 vezes
@printf("Cada face 2 vezes em 12:      %.6f\n", pdf(Multinomial(12, fill(1 / 6, 6)), fill(2, 6)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Soma &gt;= 10: 6 de 36 = 0.1667
Sabendo que o 1º deu 6: 3 de 6 = 0.5000
Sabendo que saiu pelo menos um 6: 5 de 11 = 0.4545
maior = 1:  1 de 216 = 0.0046
maior = 2:  7 de 216 = 0.0324
maior = 3: 19 de 216 = 0.0880
maior = 4: 37 de 216 = 0.1713
maior = 5: 61 de 216 = 0.2824
maior = 6: 91 de 216 = 0.4213
Média do maior: 4.9583
3º seis até o 18º lançamento: 0.5973
Pelo menos um viciado em 5:   0.4162
Cada face 2 vezes em 12:      0.003438</pre>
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
    <pre><code># Seção 15: probabilidade condicional, contando as 36 combinações de dois dados
pares &lt;- expand.grid(a = 1:6, b = 1:6)
soma_alta &lt;- pares$a + pares$b &gt;= 10
condicional &lt;- function(condicao) {
  favoraveis &lt;- sum(soma_alta &amp; condicao)        # só os casos em que a condição vale
  sprintf("%d de %d = %.4f", favoraveis, sum(condicao), favoraveis / sum(condicao))
}
cat("Soma &gt;= 10: ", condicional(rep(TRUE, 36)), "\n", sep = "")
cat("Sabendo que o 1º deu 6: ", condicional(pares$a == 6), "\n", sep = "")
cat("Sabendo que saiu pelo menos um 6: ", condicional(pares$a == 6 | pares$b == 6), "\n", sep = "")

# Seção 16: o maior de três dados, contando as 216 jogadas
maiores &lt;- apply(expand.grid(1:6, 1:6, 1:6), 1, max)
for (m in 1:6) {
  cat(sprintf("maior = %d: %2d de 216 = %.4f\n", m, sum(maiores == m), mean(maiores == m)))
}
cat(sprintf("Média do maior: %.4f\n", mean(maiores)))

# Seção 17: pnbinom conta os fracassos antes do 3º sucesso; 18 lançamentos = 15 fracassos
cat(sprintf("3º seis até o 18º lançamento: %.4f\n", pnbinom(15, size = 3, prob = 1 / 6)))

# Seção 18: 5 dados tirados de 100, dos quais 10 são viciados (viciados, honestos, retirados)
cat(sprintf("Pelo menos um viciado em 5:   %.4f\n", 1 - dhyper(0, 10, 90, 5)))

# Seção 19: 12 dados, cada face exatamente 2 vezes
cat(sprintf("Cada face 2 vezes em 12:      %.6f\n", dmultinom(rep(2, 6), prob = rep(1 / 6, 6))))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Soma &gt;= 10: 6 de 36 = 0.1667
Sabendo que o 1º deu 6: 3 de 6 = 0.5000
Sabendo que saiu pelo menos um 6: 5 de 11 = 0.4545
maior = 1:  1 de 216 = 0.0046
maior = 2:  7 de 216 = 0.0324
maior = 3: 19 de 216 = 0.0880
maior = 4: 37 de 216 = 0.1713
maior = 5: 61 de 216 = 0.2824
maior = 6: 91 de 216 = 0.4213
Média do maior: 4.9583
3º seis até o 18º lançamento: 0.5973
Pelo menos um viciado em 5:   0.4162
Cada face 2 vezes em 12:      0.003438</pre>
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
    <pre><code>from itertools import product
from scipy.stats import hypergeom, multinomial, nbinom

# Seção 15: probabilidade condicional, contando as 36 combinações de dois dados
pares = list(product(range(1, 7), repeat=2))
def condicional(condicao):
    possiveis = [j for j in pares if condicao(j)]   # só os casos em que a condição vale
    favoraveis = sum(sum(j) &gt;= 10 for j in possiveis)
    return f"{favoraveis} de {len(possiveis)} = {favoraveis / len(possiveis):.4f}"

print("Soma &gt;= 10: ", condicional(lambda j: True), sep="")
print("Sabendo que o 1º deu 6: ", condicional(lambda j: j[0] == 6), sep="")
print("Sabendo que saiu pelo menos um 6: ", condicional(lambda j: 6 in j), sep="")

# Seção 16: o maior de três dados, contando as 216 jogadas
maiores = [max(j) for j in product(range(1, 7), repeat=3)]
for m in range(1, 7):
    print(f"maior = {m}: {maiores.count(m):2d} de 216 = {maiores.count(m) / 216:.4f}")
print(f"Média do maior: {sum(maiores) / 216:.4f}")

# Seção 17: nbinom conta os fracassos antes do 3º sucesso; 18 lançamentos = 15 fracassos
print(f"3º seis até o 18º lançamento: {nbinom.cdf(15, 3, 1 / 6):.4f}")

# Seção 18: 5 dados tirados de 100, dos quais 10 são viciados (total, viciados, retirados)
print(f"Pelo menos um viciado em 5:   {1 - hypergeom.pmf(0, 100, 10, 5):.4f}")

# Seção 19: 12 dados, cada face exatamente 2 vezes
print(f"Cada face 2 vezes em 12:      {multinomial.pmf([2] * 6, 12, [1 / 6] * 6):.6f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Soma &gt;= 10: 6 de 36 = 0.1667
Sabendo que o 1º deu 6: 3 de 6 = 0.5000
Sabendo que saiu pelo menos um 6: 5 de 11 = 0.4545
maior = 1:  1 de 216 = 0.0046
maior = 2:  7 de 216 = 0.0324
maior = 3: 19 de 216 = 0.0880
maior = 4: 37 de 216 = 0.1713
maior = 5: 61 de 216 = 0.2824
maior = 6: 91 de 216 = 0.4213
Média do maior: 4.9583
3º seis até o 18º lançamento: 0.5973
Pelo menos um viciado em 5:   0.4162
Cada face 2 vezes em 12:      0.003438</pre>
</div>
  </div>
</div>

## 20) Eventos raros: a distribuição de Poisson

**Pergunta.** Jogando três dados, a chance de um triplo 6 é $\left(\frac{1}{6}\right)^3 = \frac{1}{216}$. Em 216 jogadas, qual a chance de não sair nenhum? E de sair um, dois, três?

**Modelo.** A conta exata é uma binomial com $n = 216$ e $p = \frac{1}{216}$. Quando $n$ é grande e $p$ é pequeno, ela fica próxima da **distribuição de Poisson**, que só precisa da média $\lambda = n p$:

$$
P(X = k) \approx \frac{e^{-\lambda}\, \lambda^k}{k!},
$$

em que $e = 2{,}71828\dots$ é a base do logaritmo natural.

**Conta:**

- $\lambda = 216 \cdot \dfrac{1}{216} = 1$
- nenhum triplo 6: $\dfrac{e^{-1} \cdot 1^0}{0!} = e^{-1} = 0{,}3679$
- um triplo 6: $\dfrac{e^{-1} \cdot 1^1}{1!} = 0{,}3679$
- dois triplos 6: $\dfrac{e^{-1} \cdot 1^2}{2!} = \dfrac{0{,}3679}{2} = 0{,}1839$

| Triplos 6 | Exata (binomial) | Poisson |
|---:|---:|---:|
| 0 | 0,3670 | 0,3679 |
| 1 | 0,3687 | 0,3679 |
| 2 | 0,1844 | 0,1839 |
| 3 | 0,0612 | 0,0613 |
| 4 | 0,0152 | 0,0153 |

**Interpretação.** Um evento de "1 em 216" não tem presença garantida em 216 tentativas: em 36,70% das vezes ele não aparece nenhuma vez. A aproximação errou menos de 0,001 em cada linha.

**Quando não usar.** A Poisson pede $p$ pequeno. Para o número de 6 em 100 dados (seção 6), com $p = \frac{1}{6}$ e $\lambda = 16{,}67$, ela erra bastante: dá 3,36% para 25 ou mais seis, contra 2,17% da conta exata. O motivo é que a variância da Poisson é igual à média (16,67), e a da binomial aqui é 13,89.

## 21) A média se aproxima de 3,5: a lei dos grandes números

**Pergunta.** Quantos dados é preciso jogar para a média ficar perto de 3,5?

**A lei.** Com lançamentos independentes do mesmo dado honesto, a média dos $n$ primeiros resultados tende a 3,5 quando $n$ cresce, com probabilidade 1. É a **lei dos grandes números**.

**Conta.** O erro padrão da média (seção 10) mostra a velocidade: $\frac{1{,}7078}{\sqrt{n}}$. A chance de a média ficar entre 3,4 e 3,6 foi calculada de forma exata, com a mesma técnica da seção 9:

| Dados $n$ | Erro padrão da média | Chance de a média ficar entre 3,4 e 3,6 | Desvio padrão da soma |
|---:|---:|---:|---:|
| 10 | 0,5401 | 21,58% | 5,40 |
| 100 | 0,1708 | 46,08% | 17,08 |
| 1.000 | 0,0540 | 93,73% | 54,01 |

**Interpretação.** Para o erro da média cair 10 vezes, são precisos 100 vezes mais dados. Repare na última coluna, que é $1{,}7078 \cdot \sqrt{n}$: a **soma** se afasta cada vez mais do esperado, em pontos, enquanto a **média** se aproxima. Os lançamentos futuros não compensam os passados; eles só diluem o desvio. Esperar uma compensação ("saiu pouco 6, agora vai sair mais") é a falácia do jogador.

## 22) Três 6 seguidos: uma cadeia de Markov

**Pergunta.** A seção 13 resolveu dois 6 seguidos. E três? Uma **cadeia de Markov** resolve os dois casos com a mesma receita: descreve-se a situação por um **estado**, e a chance do próximo estado depende só do estado atual.

**Estados**, para dois 6 seguidos: 0 (o último lançamento não foi 6), 1 (o último foi 6) e 2 (já saíram dois seguidos; o jogo acabou).

| De \ para | 0 | 1 | 2 |
|---|---:|---:|---:|
| **0** | $\dfrac{5}{6}$ | $\dfrac{1}{6}$ | 0 |
| **1** | $\dfrac{5}{6}$ | 0 | $\dfrac{1}{6}$ |
| **2** | 0 | 0 | 1 |

**Conta, lançamento a lançamento.** Começa-se no estado 0 com certeza. A cada lançamento, $\frac{5}{6}$ da chance dos estados 0 e 1 vai para o estado 0; $\frac{1}{6}$ da chance do 0 vai para o 1; e $\frac{1}{6}$ da chance do 1 se junta ao 2:

| Lançamentos | Estado 0 | Estado 1 | Estado 2 |
|---:|---:|---:|---:|
| 0 | 1 | 0 | 0 |
| 1 | $\dfrac{5}{6}$ | $\dfrac{1}{6}$ | 0 |
| 2 | $\dfrac{30}{36}$ | $\dfrac{5}{36}$ | $\dfrac{1}{36}$ |
| 3 | $\dfrac{175}{216}$ | $\dfrac{30}{216}$ | $\dfrac{11}{216}$ |
| 4 | $\dfrac{1.025}{1.296}$ | $\dfrac{175}{1.296}$ | $\dfrac{96}{1.296}$ |

O último valor, $\frac{96}{1.296} = 7{,}41\%$, é o mesmo da seção 13, por outro caminho.

**Três 6 seguidos.** Basta um estado a mais. O computador faz as 100 rodadas: a chance de três 6 seguidos em 100 lançamentos é **31,89%**, contra 91,29% para dois.

**Espera média.** Seja $E_k$ a média de lançamentos até saírem $k$ seis seguidos. Primeiro espera-se por $k - 1$ seguidos; depois vem mais um lançamento, e, se ele não for 6 (chance $\frac{5}{6}$), recomeça-se do zero:

$$
\begin{aligned}
E_k &= E_{k-1} + 1 + \frac{5}{6} E_k \\
\frac{1}{6} E_k &= E_{k-1} + 1 \\
E_k &= 6\,(E_{k-1} + 1)
\end{aligned}
$$

- $E_1 = 6 \cdot (0 + 1) = 6$ (seção 7)
- $E_2 = 6 \cdot (6 + 1) = 42$ (seção 13)
- $E_3 = 6 \cdot (42 + 1) = 258$

**Interpretação.** Cada 6 a mais na sequência multiplica a espera por um pouco mais que 6. Uma sequência longa de um mesmo resultado é rara em poucos lançamentos e comum em muitos.

## 23) A ruína do jogador

**Pergunta.** Na seção 4, a chance de sair um duplo 6 em 24 jogadas é 49,14%, quase meio a meio. Um jogador com 10 fichas aposta 1 ficha por rodada nesse evento: ganha 1 se sair o duplo 6, perde 1 se não sair. Ele só para quando dobrar (20 fichas) ou zerar. Qual a chance de dobrar?

**Dados:**

- chance de ganhar a rodada: $p = 0{,}491404$
- chance de perder: $1 - p = 0{,}508596$
- valor esperado por rodada: $0{,}491404 - 0{,}508596 = -0{,}0172$ ficha, menos de 2 centésimos

**Fórmula.** Seja $s_i$ a chance de chegar à meta $N$ tendo $i$ fichas. Depois de uma rodada, tem-se $i + 1$ ou $i - 1$ fichas:

$$
s_i = p\, s_{i+1} + (1 - p)\, s_{i-1},
$$

com $s_0 = 0$ (zerou) e $s_N = 1$ (chegou à meta). Para $p \ne \frac{1}{2}$, a solução é

$$
s_i = \frac{1 - r^i}{1 - r^N}, \quad r = \frac{1 - p}{p}.
$$

Se a meta é o dobro das fichas, $N = 2i$, o denominador é $1 - r^{2i} = (1 - r^i)(1 + r^i)$, e a fórmula fica mais curta:

$$
s_i = \frac{1}{1 + r^i}.
$$

No jogo justo, $p = \frac{1}{2}$, a solução é $s_i = \frac{i}{N}$: dobrar tem chance de 50%, com qualquer número de fichas.

**Conta, com 10 fichas:**

- $r = \dfrac{0{,}508596}{0{,}491404} = 1{,}034986$
- $r^{10} = 1{,}410408$
- $s_{10} = \dfrac{1}{1 + 1{,}410408} = \dfrac{1}{2{,}410408} = 0{,}4149$

| Fichas no início | Meta | Chance de dobrar antes de zerar |
|---:|---:|---:|
| 1 | 2 | 49,14% |
| 10 | 20 | 41,49% |
| 50 | 100 | 15,19% |
| 100 | 200 | 3,11% |

**Interpretação.** Uma desvantagem que mal se nota em uma rodada domina o resultado quando o jogo se repete muitas vezes: com 100 fichas, a chance de dobrar cai para 3,11%. Esse é o mecanismo por trás dos jogos em que a banca tem uma pequena vantagem. Nenhum jeito de apostar torna positivo um valor esperado negativo; a conta explica por que se perde, não como ganhar.

O código confere as contas das seções 20 a 23:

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

# Seção 20: triplos 6 em 216 jogadas de três dados, conta exata (binomial) e Poisson
println("triplos 6   exata    Poisson")
for k in 0:4
    @printf("%9d   %.4f   %.4f\n", k, pdf(Binomial(216, 1 / 216), k), pdf(Poisson(1), k))
end

# Seção 21: chance exata de a média de n dados ficar entre 3,4 e 3,6
println("\n   n   média a até 0,1 de 3,5")
for n in [10, 100, 1000]
    dist = [1.0]                                  # dist[s + 1] = P(soma = s)
    for _ in 1:n
        dist = sum([zeros(face); dist; zeros(6 - face)] for face in 1:6) / 6
    end
    @printf("%4d   %.4f\n", n, sum(dist[34n÷10+1:36n÷10+1]))
end

# Seção 22: cadeia de Markov; o estado é o número de 6 seguidos até agora (0, 1, ..., alvo)
function chance_seguidos(alvo, n)
    P = zeros(alvo + 1, alvo + 1)
    for i in 1:alvo
        P[i, 1] = 5 / 6                           # não saiu 6: volta ao zero
        P[i, i+1] = 1 / 6                         # saiu 6: avança um estado
    end
    P[end, end] = 1                               # alvo atingido: fica lá
    return (P^n)[1, end]
end
@printf("\nDois 6 seguidos em 4 lançamentos:   %.4f\n", chance_seguidos(2, 4))
@printf("Dois 6 seguidos em 100 lançamentos: %.4f\n", chance_seguidos(2, 100))
@printf("Três 6 seguidos em 100 lançamentos: %.4f\n", chance_seguidos(3, 100))

# Seção 23: ruína do jogador, apostando 1 ficha por vez no duplo 6 em 24 jogadas
p = 1 - (35 / 36)^24
r = (1 - p) / p
println("\nfichas   chance de dobrar antes de zerar")
for a in [1, 10, 50, 100]
    @printf("%6d   %.4f\n", a, (1 - r^a) / (1 - r^(2a)))
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">triplos 6   exata    Poisson
        0   0.3670   0.3679
        1   0.3687   0.3679
        2   0.1844   0.1839
        3   0.0612   0.0613
        4   0.0152   0.0153

   n   média a até 0,1 de 3,5
  10   0.2158
 100   0.4608
1000   0.9373

Dois 6 seguidos em 4 lançamentos:   0.0741
Dois 6 seguidos em 100 lançamentos: 0.9129
Três 6 seguidos em 100 lançamentos: 0.3189

fichas   chance de dobrar antes de zerar
     1   0.4914
    10   0.4149
    50   0.1519
   100   0.0311</pre>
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
    <pre><code># Seção 20: triplos 6 em 216 jogadas de três dados, conta exata (binomial) e Poisson
cat("triplos 6   exata    Poisson\n")
for (k in 0:4) {
  cat(sprintf("%9d   %.4f   %.4f\n", k, dbinom(k, 216, 1 / 216), dpois(k, 1)))
}

# Seção 21: chance exata de a média de n dados ficar entre 3,4 e 3,6
cat("\n   n   média a até 0,1 de 3,5\n")
for (n in c(10, 100, 1000)) {
  dist &lt;- 1                                       # dist[s + 1] = P(soma = s)
  for (dado in 1:n) {
    dist &lt;- Reduce(`+`, lapply(1:6, function(face) c(numeric(face), dist, numeric(6 - face)))) / 6
  }
  somas &lt;- (34 * n / 10):(36 * n / 10)
  cat(sprintf("%4d   %.4f\n", n, sum(dist[somas + 1])))
}

# Seção 22: cadeia de Markov; o estado é o número de 6 seguidos até agora (0, 1, ..., alvo)
chance_seguidos &lt;- function(alvo, n) {
  P &lt;- matrix(0, alvo + 1, alvo + 1)
  for (i in 1:alvo) {
    P[i, 1] &lt;- 5 / 6                              # não saiu 6: volta ao zero
    P[i, i + 1] &lt;- 1 / 6                          # saiu 6: avança um estado
  }
  P[alvo + 1, alvo + 1] &lt;- 1                      # alvo atingido: fica lá
  chances &lt;- c(1, numeric(alvo))                  # começa no estado 0
  for (lancamento in 1:n) chances &lt;- chances %*% P
  chances[alvo + 1]
}
cat(sprintf("\nDois 6 seguidos em 4 lançamentos:   %.4f\n", chance_seguidos(2, 4)))
cat(sprintf("Dois 6 seguidos em 100 lançamentos: %.4f\n", chance_seguidos(2, 100)))
cat(sprintf("Três 6 seguidos em 100 lançamentos: %.4f\n", chance_seguidos(3, 100)))

# Seção 23: ruína do jogador, apostando 1 ficha por vez no duplo 6 em 24 jogadas
p &lt;- 1 - (35 / 36)^24
r &lt;- (1 - p) / p
cat("\nfichas   chance de dobrar antes de zerar\n")
for (a in c(1, 10, 50, 100)) {
  cat(sprintf("%6d   %.4f\n", a, (1 - r^a) / (1 - r^(2 * a))))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">triplos 6   exata    Poisson
        0   0.3670   0.3679
        1   0.3687   0.3679
        2   0.1844   0.1839
        3   0.0612   0.0613
        4   0.0152   0.0153

   n   média a até 0,1 de 3,5
  10   0.2158
 100   0.4608
1000   0.9373

Dois 6 seguidos em 4 lançamentos:   0.0741
Dois 6 seguidos em 100 lançamentos: 0.9129
Três 6 seguidos em 100 lançamentos: 0.3189

fichas   chance de dobrar antes de zerar
     1   0.4914
    10   0.4149
    50   0.1519
   100   0.0311</pre>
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
    <pre><code>import numpy as np
from scipy.stats import binom, poisson

# Seção 20: triplos 6 em 216 jogadas de três dados, conta exata (binomial) e Poisson
print("triplos 6   exata    Poisson")
for k in range(5):
    print(f"{k:9d}   {binom.pmf(k, 216, 1 / 216):.4f}   {poisson.pmf(k, 1):.4f}")

# Seção 21: chance exata de a média de n dados ficar entre 3,4 e 3,6
print("\n   n   média a até 0,1 de 3,5")
um_dado = np.array([0] + [1 / 6] * 6)             # um_dado[k] = P(face = k)
for n in [10, 100, 1000]:
    dist = np.array([1.0])                        # dist[s] = P(soma = s)
    for _ in range(n):
        dist = np.convolve(dist, um_dado)
    print(f"{n:4d}   {dist[34 * n // 10 : 36 * n // 10 + 1].sum():.4f}")

# Seção 22: cadeia de Markov; o estado é o número de 6 seguidos até agora (0, 1, ..., alvo)
def chance_seguidos(alvo, n):
    P = np.zeros((alvo + 1, alvo + 1))
    for i in range(alvo):
        P[i, 0] = 5 / 6                           # não saiu 6: volta ao zero
        P[i, i + 1] = 1 / 6                       # saiu 6: avança um estado
    P[alvo, alvo] = 1                             # alvo atingido: fica lá
    return np.linalg.matrix_power(P, n)[0, alvo]

print(f"\nDois 6 seguidos em 4 lançamentos:   {chance_seguidos(2, 4):.4f}")
print(f"Dois 6 seguidos em 100 lançamentos: {chance_seguidos(2, 100):.4f}")
print(f"Três 6 seguidos em 100 lançamentos: {chance_seguidos(3, 100):.4f}")

# Seção 23: ruína do jogador, apostando 1 ficha por vez no duplo 6 em 24 jogadas
p = 1 - (35 / 36) ** 24
r = (1 - p) / p
print("\nfichas   chance de dobrar antes de zerar")
for a in [1, 10, 50, 100]:
    print(f"{a:6d}   {(1 - r**a) / (1 - r ** (2 * a)):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">triplos 6   exata    Poisson
        0   0.3670   0.3679
        1   0.3687   0.3679
        2   0.1844   0.1839
        3   0.0612   0.0613
        4   0.0152   0.0153

   n   média a até 0,1 de 3,5
  10   0.2158
 100   0.4608
1000   0.9373

Dois 6 seguidos em 4 lançamentos:   0.0741
Dois 6 seguidos em 100 lançamentos: 0.9129
Três 6 seguidos em 100 lançamentos: 0.3189

fichas   chance de dobrar antes de zerar
     1   0.4914
    10   0.4149
    50   0.1519
   100   0.0311</pre>
</div>
  </div>
</div>

## 24) Dois dados com a mesma face

**Pergunta.** Dois dados são jogados juntos. Qual a chance de os dois mostrarem a mesma face, qualquer que seja ela?

**Dados:** dois dados honestos e independentes (as hipóteses do post). Como na seção 2, há $6 \times 6 = 36$ pares de resultados, todos com a mesma chance, $\dfrac{1}{6} \cdot \dfrac{1}{6} = \dfrac{1}{36}$.

**Fórmula.** Quando os casos têm a mesma chance, a chance de um evento é a fração dos casos em que ele acontece:

$$
P(A) = \frac{\text{casos favoráveis}}{\text{casos possíveis}}.
$$

**Casos favoráveis.** As faces são iguais nos pares (1, 1), (2, 2), (3, 3), (4, 4), (5, 5) e (6, 6): são 6, a diagonal da tabela de 36.

**Conta:**

$$
\begin{aligned}
P(\text{faces iguais}) &= \frac{6}{36} \\
&= \frac{1}{6} \\
&= 0{,}1667
\end{aligned}
$$

**Segundo caminho: pelo complemento.** As faces são diferentes quando o 1º dado dá qualquer uma das 6 faces e o 2º dá uma das outras 5: são $6 \times 5 = 30$ casos.

$$
\begin{aligned}
P(\text{faces diferentes}) &= \frac{30}{36} \\
&= \frac{5}{6}
\end{aligned}
$$

$$
\begin{aligned}
P(\text{faces iguais}) &= 1 - \frac{5}{6} \\
&= \frac{1}{6}
\end{aligned}
$$

**Intuição.** O 1º dado pode cair em qualquer face, porque não precisa acertar nada. Só o 2º precisa coincidir com ele, e isso tem chance $\frac{1}{6}$. Com dois dados de $n$ faces, o mesmo raciocínio dá $n$ pares iguais entre $n^2$, ou seja, $\frac{n}{n^2} = \frac{1}{n}$.

**Interpretação.** As faces saem iguais em 16,67% dos lançamentos de dois dados: 1 lançamento em 6, na média de muitos lançamentos. Isso não garante faces iguais a cada 6 lançamentos.

## 25) Dois 6: a face escolhida antes

**Pergunta.** E se a face for escolhida antes do lançamento? Qual a chance de sair 6 nos dois dados?

**Dados:** os mesmos da seção 24. Agora só um dos 36 pares serve: o (6, 6).

**Conta, pela contagem:**

$$
P(\text{dois 6}) = \frac{1}{36} = 0{,}0278
$$

**Segundo caminho: pela independência.** Como os dados são independentes, a chance de os dois darem 6 é o produto das chances de cada um dar 6:

$$
\begin{aligned}
P(\text{dois 6}) &= P(\text{1º dá 6}) \cdot P(\text{2º dá 6}) \\
&= \frac{1}{6} \cdot \frac{1}{6} \\
&= \frac{1}{36}
\end{aligned}
$$

**Terceiro caminho: pelo complemento.** O contrário de "dois 6" é "pelo menos um dos dados não dá 6". Cada dado deixa de dar 6 com chance $\frac{5}{6}$, e os dois deixam de dar 6 juntos com chance $\frac{5}{6} \cdot \frac{5}{6} = \frac{25}{36}$. Pela regra da adição, que desconta o caso contado duas vezes:

$$
\begin{aligned}
P(\text{algum não dá 6}) &= \frac{5}{6} + \frac{5}{6} - \frac{25}{36} \\
&= \frac{30}{36} + \frac{30}{36} - \frac{25}{36} \\
&= \frac{35}{36}
\end{aligned}
$$

$$
\begin{aligned}
P(\text{dois 6}) &= 1 - \frac{35}{36} \\
&= \frac{1}{36}
\end{aligned}
$$

**Ligação com a seção 24.** "Faces iguais" junta seis casos que não acontecem ao mesmo tempo: dois 1, dois 2, e assim por diante, até dois 6. Cada um tem chance $\frac{1}{36}$, e a soma dá a chance da seção 24:

$$
\begin{aligned}
P(\text{faces iguais}) &= 6 \cdot \frac{1}{36} \\
&= \frac{6}{36} \\
&= \frac{1}{6}
\end{aligned}
$$

**Interpretação.** Dois 6 saem em 2,78% dos lançamentos, 1 em 36. "Saíram iguais?" e "saíram dois 6?" parecem a mesma pergunta, mas a primeira aceita seis resultados e a segunda só um: escolher a face antes torna o evento 6 vezes menos provável. O mesmo vale para qualquer coincidência: é bem mais provável que aconteça *alguma* coincidência do que uma coincidência marcada de antemão.

## 26) Exatamente dois 6 em quatro dados

**Pergunta.** Quatro dados são jogados juntos. Qual a chance de sair 6 em exatamente dois deles?

**Dados:**

- número de dados: $n = 4$ (do enunciado);
- chance de 6 em um dado: $p = \frac{1}{6}$; chance de outra face: $1 - p = \frac{5}{6}$;
- $S$ é a quantidade de dados que mostram 6.

**Passo 1: em quais dois dados sai o 6.** Chame os dados de A, B, C e D. Os dois que mostram 6 podem ser:

- A e B, A e C, A e D;
- B e C, B e D;
- C e D.

São 6 maneiras. Para contar sem listar: o 1º dado escolhido tem 4 opções e o 2º tem as 3 que sobram, o que dá $4 \times 3 = 12$. Só que cada par foi contado duas vezes ("A, depois B" é o mesmo par que "B, depois A"), então se divide por 2:

$$
\frac{4 \times 3}{2} = \frac{12}{2} = 6.
$$

Essa conta é a **combinação** de 4 elementos, 2 a 2, escrita $\binom{4}{2}$ (lê-se "4 escolhe 2"). Com fatoriais ($4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24$ e $2! = 2 \cdot 1 = 2$):

$$
\begin{aligned}
\binom{4}{2} &= \frac{4!}{2! \cdot 2!} \\
&= \frac{24}{2 \cdot 2} \\
&= \frac{24}{4} \\
&= 6.
\end{aligned}
$$

No denominador, um $2!$ desconta a ordem dos 2 dados escolhidos, e o outro, a ordem dos 2 que ficaram de fora. O 6 aqui conta **maneiras**; é coincidência ser igual ao número de faces.

**Passo 2: a chance de cada maneira.** Fixe uma delas, por exemplo A e B com 6, C e D sem 6. Como os dados são independentes, multiplicam-se as quatro chances:

$$
\begin{aligned}
\frac{1}{6} \cdot \frac{1}{6} \cdot \frac{5}{6} \cdot \frac{5}{6} &= \frac{1 \cdot 1 \cdot 5 \cdot 5}{6 \cdot 6 \cdot 6 \cdot 6} \\
&= \frac{25}{1.296}
\end{aligned}
$$

As outras cinco maneiras têm a mesma chance: só muda a ordem dos fatores.

**Passo 3: somar as maneiras.** As 6 maneiras não acontecem ao mesmo tempo (com exatamente dois 6, um único par de dados mostra os 6), então as chances se somam:

$$
\begin{aligned}
P(S &= 2) \\
&= 6 \times \frac{25}{1.296} \\
&= \frac{150}{1.296}
\end{aligned}
$$

Dividindo o numerador e o denominador por 6:

$$
P(S = 2) = \frac{25}{216} = 0{,}1157
$$

**A fórmula geral** é a da distribuição binomial (seção 6), com $n = 4$:

$$
\begin{aligned}
P(S &= s) \\
&= \binom{4}{s}\left(\frac{1}{6}\right)^{s}\left(\frac{5}{6}\right)^{4-s}.
\end{aligned}
$$

**Conferência pela contagem completa.** Os quatro dados têm $6^4 = 1.296$ resultados igualmente prováveis (seção 3). Para cada quantidade $s$ de 6, há $\binom{4}{s}$ escolhas de quais dados mostram 6, e cada um dos outros $4 - s$ dados tem 5 faces possíveis:

| Quantos 6 ($s$) | Casos: $\binom{4}{s} \cdot 5^{4-s}$ | $P(S = s)$ |
|---:|---:|---:|
| 0 | 1 · 625 = 625 | 0,4823 |
| 1 | 4 · 125 = 500 | 0,3858 |
| 2 | 6 · 25 = 150 | 0,1157 |
| 3 | 4 · 5 = 20 | 0,0154 |
| 4 | 1 · 1 = 1 | 0,0008 |
| **Soma** | **1.296** | **1** |

**Se a pergunta for "pelo menos dois 6":** três ou quatro 6 também contam.

$$
\begin{aligned}
P(S \ge 2) &= \frac{150 + 20 + 1}{1.296} \\
&= \frac{171}{1.296}
\end{aligned}
$$

Dividindo o numerador e o denominador por 9:

$$
P(S \ge 2) = \frac{19}{144} = 0{,}1319
$$

**Interpretação.** Exatamente dois 6 saem em 11,57% dos lançamentos dos quatro dados, cerca de 1 em 9; aceitando também três ou quatro 6, a chance sobe para 13,19%. Jogar os quatro de uma vez ou um de cada vez dá no mesmo, porque os dados são independentes.

## 27) Quantas rodadas até sair exatamente dois 6

**Pergunta.** Jogando os quatro dados repetidas vezes, quantas rodadas são precisas até sair exatamente dois 6?

**Dados:**

- chance de sucesso em uma rodada: $p = \frac{25}{216}$ (seção 26);
- chance de fracasso: $1 - p = \frac{216 - 25}{216} = \frac{191}{216}$;
- $T$ é o número da rodada em que sai o primeiro sucesso, contando essa rodada ($T = 1, 2, 3, \dots$).

**Fórmula.** As rodadas são independentes e têm a mesma chance $p$, então $T$ segue a distribuição geométrica da seção 7, com outro $p$:

$$
\begin{aligned}
P(T &= t) \\
&= \left(\frac{191}{216}\right)^{t-1} \cdot \frac{25}{216}.
\end{aligned}
$$

**Média.** Pela seção 7, a média da geométrica é $\frac{1}{p}$. Uma forma de ver por quê: a primeira rodada sempre é gasta; com chance $p$ ela resolve, e com chance $1 - p$ tudo recomeça, com a mesma espera média de antes. Assim, $E[T] = 1 + (1 - p)\,E[T]$, o que dá $p\,E[T] = 1$. Substituindo:

$$
\begin{aligned}
E[T] &= \frac{1}{p} \\
&= \frac{1}{\frac{25}{216}} \\
&= \frac{216}{25} \\
&= 8{,}64 \text{ rodadas}
\end{aligned}
$$

**Quantas rodadas para ter uma certa chance.** Demorar mais de $t$ rodadas é falhar nas $t$ primeiras, o que tem chance $\left(\frac{191}{216}\right)^t$. Logo:

$$
P(T \le t) = 1 - \left(\frac{191}{216}\right)^t.
$$

Para essa chance chegar a um nível $c$, é preciso $\left(\frac{191}{216}\right)^t \le 1 - c$. Aplicando o logaritmo natural dos dois lados e dividindo por $\ln\left(\frac{191}{216}\right) = -0{,}1230$, que é negativo e por isso inverte a desigualdade:

$$
t \ge \frac{\ln(1 - c)}{\ln\left(\frac{191}{216}\right)} = \frac{\ln(1 - c)}{-0{,}1230}.
$$

Como $t$ é um número inteiro de rodadas, arredonda-se para cima. As divisões usam o logaritmo com todas as casas:

| Chance $c$ | $\ln(1 - c)$ | $\dfrac{\ln(1 - c)}{-0{,}1230}$ | Rodadas |
|---:|---:|---:|---:|
| 50% | −0,6931 | 5,64 | 6 |
| 90% | −2,3026 | 18,72 | 19 |
| 95% | −2,9957 | 24,35 | 25 |
| 99% | −4,6052 | 37,44 | 38 |

Conferindo a primeira linha: $P(T \le 5) = 1 - 0{,}5406 = 0{,}4594$, abaixo de 50%, e $P(T \le 6) = 1 - 0{,}4781 = 0{,}5219$, acima.

**Interpretação.** Em média, são 8,64 rodadas, cerca de 9. Mas a espera varia muito: em metade das vezes o sucesso vem até a 6ª rodada, e em 10,93% das vezes ($\left(\frac{191}{216}\right)^{18} = 0{,}1093$) ele ainda não veio depois de 18 rodadas. A mediana (6) fica abaixo da média (8,64) porque algumas esperas longas puxam a média para cima. E o processo não tem memória: depois de 10 rodadas sem sucesso, a espera média dali em diante continua sendo 8,64 rodadas. Se valer "pelo menos dois 6" ($p = \frac{19}{144}$), a média cai para $\frac{144}{19} = 7{,}58$ rodadas.

O código confere as contas das seções 24 a 27:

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

# Seção 24: dois dados com a mesma face, contando os 36 pares
pares = [(a, b) for a in 1:6 for b in 1:6]
iguais = count(((a, b),) -&gt; a == b, pares)
@printf("Faces iguais: %d de %d = %.4f\n", iguais, length(pares), iguais / length(pares))

# Seção 25: os dois dados com a face 6
dois_seis = count(((a, b),) -&gt; a == 6 &amp;&amp; b == 6, pares)
@printf("Dois 6: %d de %d = %.4f\n", dois_seis, length(pares), dois_seis / length(pares))

# Seção 26: quantos 6 saem em quatro dados, contando os 1.296 resultados e pela binomial
println("\nquantos 6   casos   contagem   binomial")
resultados = Iterators.product(1:6, 1:6, 1:6, 1:6)
for s in 0:4
    casos = count(r -&gt; count(==(6), r) == s, resultados)
    @printf("%9d   %5d   %.4f     %.4f\n", s, casos, casos / 6^4, pdf(Binomial(4, 1 / 6), s))
end
@printf("Pelo menos dois 6: %.4f\n", 1 - cdf(Binomial(4, 1 / 6), 1))

# Seção 27: rodadas dos quatro dados até sair exatamente dois 6
p = pdf(Binomial(4, 1 / 6), 2)
@printf("\nMédia de rodadas: %.2f\n", 1 / p)
# Geometric(p) do Julia conta os fracassos antes do 1º sucesso; soma-se 1 para contar as rodadas
espera = Geometric(p)
for c in [0.50, 0.90, 0.95, 0.99]
    @printf("Chance de %2.0f%%: %2d rodadas\n", 100c, quantile(espera, c) + 1)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Faces iguais: 6 de 36 = 0.1667
Dois 6: 1 de 36 = 0.0278

quantos 6   casos   contagem   binomial
        0     625   0.4823     0.4823
        1     500   0.3858     0.3858
        2     150   0.1157     0.1157
        3      20   0.0154     0.0154
        4       1   0.0008     0.0008
Pelo menos dois 6: 0.1319

Média de rodadas: 8.64
Chance de 50%:  6 rodadas
Chance de 90%: 19 rodadas
Chance de 95%: 25 rodadas
Chance de 99%: 38 rodadas</pre>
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
    <pre><code># Seção 24: dois dados com a mesma face, contando os 36 pares
pares &lt;- expand.grid(a = 1:6, b = 1:6)
iguais &lt;- sum(pares$a == pares$b)
cat(sprintf("Faces iguais: %d de %d = %.4f\n", iguais, nrow(pares), iguais / nrow(pares)))

# Seção 25: os dois dados com a face 6
dois_seis &lt;- sum(pares$a == 6 &amp; pares$b == 6)
cat(sprintf("Dois 6: %d de %d = %.4f\n", dois_seis, nrow(pares), dois_seis / nrow(pares)))

# Seção 26: quantos 6 saem em quatro dados, contando os 1.296 resultados e pela binomial
cat("\nquantos 6   casos   contagem   binomial\n")
resultados &lt;- expand.grid(rep(list(1:6), 4))
seis &lt;- rowSums(resultados == 6)
for (s in 0:4) {
  casos &lt;- sum(seis == s)
  cat(sprintf("%9d   %5d   %.4f     %.4f\n", s, casos, casos / 6^4, dbinom(s, 4, 1 / 6)))
}
cat(sprintf("Pelo menos dois 6: %.4f\n", 1 - pbinom(1, 4, 1 / 6)))

# Seção 27: rodadas dos quatro dados até sair exatamente dois 6
p &lt;- dbinom(2, 4, 1 / 6)
cat(sprintf("\nMédia de rodadas: %.2f\n", 1 / p))
# qgeom do R conta os fracassos antes do 1º sucesso; soma-se 1 para contar as rodadas
for (c in c(0.50, 0.90, 0.95, 0.99)) {
  cat(sprintf("Chance de %2.0f%%: %2d rodadas\n", 100 * c, qgeom(c, p) + 1))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Faces iguais: 6 de 36 = 0.1667
Dois 6: 1 de 36 = 0.0278

quantos 6   casos   contagem   binomial
        0     625   0.4823     0.4823
        1     500   0.3858     0.3858
        2     150   0.1157     0.1157
        3      20   0.0154     0.0154
        4       1   0.0008     0.0008
Pelo menos dois 6: 0.1319

Média de rodadas: 8.64
Chance de 50%:  6 rodadas
Chance de 90%: 19 rodadas
Chance de 95%: 25 rodadas
Chance de 99%: 38 rodadas</pre>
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
    <pre><code>from itertools import product
from scipy.stats import binom, geom

# Seção 24: dois dados com a mesma face, contando os 36 pares
pares = list(product(range(1, 7), repeat=2))
iguais = sum(a == b for a, b in pares)
print(f"Faces iguais: {iguais} de {len(pares)} = {iguais / len(pares):.4f}")

# Seção 25: os dois dados com a face 6
dois_seis = sum(a == 6 and b == 6 for a, b in pares)
print(f"Dois 6: {dois_seis} de {len(pares)} = {dois_seis / len(pares):.4f}")

# Seção 26: quantos 6 saem em quatro dados, contando os 1.296 resultados e pela binomial
print("\nquantos 6   casos   contagem   binomial")
resultados = list(product(range(1, 7), repeat=4))
for s in range(5):
    casos = sum(r.count(6) == s for r in resultados)
    print(f"{s:9d}   {casos:5d}   {casos / 6**4:.4f}     {binom.pmf(s, 4, 1 / 6):.4f}")
print(f"Pelo menos dois 6: {1 - binom.cdf(1, 4, 1 / 6):.4f}")

# Seção 27: rodadas dos quatro dados até sair exatamente dois 6
p = binom.pmf(2, 4, 1 / 6)
print(f"\nMédia de rodadas: {1 / p:.2f}")
# geom do SciPy já conta as tentativas até o 1º sucesso (k ≥ 1): não é preciso somar 1
for c in [0.50, 0.90, 0.95, 0.99]:
    print(f"Chance de {100 * c:2.0f}%: {geom.ppf(c, p):2.0f} rodadas")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Faces iguais: 6 de 36 = 0.1667
Dois 6: 1 de 36 = 0.0278

quantos 6   casos   contagem   binomial
        0     625   0.4823     0.4823
        1     500   0.3858     0.3858
        2     150   0.1157     0.1157
        3      20   0.0154     0.0154
        4       1   0.0008     0.0008
Pelo menos dois 6: 0.1319

Média de rodadas: 8.64
Chance de 50%:  6 rodadas
Chance de 90%: 19 rodadas
Chance de 95%: 25 rodadas
Chance de 99%: 38 rodadas</pre>
</div>
  </div>
</div>

## 28) Newton e Pepys: um 6 em 6 dados, dois em 12 ou três em 18?

**Um pouco de história.** Em novembro de 1693, Samuel Pepys escreveu a Isaac Newton com uma pergunta sobre uma aposta com dados, e Newton respondeu em três cartas. Pepys achava que a terceira opção abaixo era a mais provável; Newton mostrou que era a primeira. Segundo Stigler (2006), que analisou as cartas, a resposta de Newton estava certa e a sua contagem exata estava correta, mas o argumento lógico que ele deu para justificá-la tinha um erro. A pergunta, na forma em que Stigler a resume:

**Pergunta.** Com dados honestos, o que é mais provável?

- A: pelo menos um 6, jogando 6 dados;
- B: pelo menos dois 6, jogando 12 dados;
- C: pelo menos três 6, jogando 18 dados.

À primeira vista, as três parecem iguais, porque em todas se pede a mesma proporção: um 6 para cada 6 dados.

**Dados:** chance de 6 em um dado, $p = \frac{1}{6}$. O número de 6 em $n$ dados segue a binomial (seção 6). Em cada caso se usa o complemento: "pelo menos $k$" é 1 menos a chance de "menos de $k$".

**A, com 6 dados:**

- nenhum 6: $\left(\dfrac{5}{6}\right)^6 = 0{,}334898$
- $P_A = 1 - 0{,}334898 = 0{,}665102$

**B, com 12 dados:**

- nenhum 6: $\left(\dfrac{5}{6}\right)^{12} = 0{,}112157$
- um 6: $\dbinom{12}{1} \cdot \dfrac{1}{6} \cdot \left(\dfrac{5}{6}\right)^{11} = 12 \cdot \dfrac{1}{6} \cdot \left(\dfrac{5}{6}\right)^{11} = 0{,}269176$
- soma: $0{,}112157 + 0{,}269176 = 0{,}381333$
- $P_B = 1 - 0{,}381333 = 0{,}618667$

**C, com 18 dados:** é a conta da seção 17, porque ter três ou mais 6 em 18 dados é o mesmo que o 3º 6 sair até o 18º lançamento.

- nenhum 6, um 6 e dois 6: $0{,}037561 + 0{,}135220 + 0{,}229874 = 0{,}402654$ (com todas as casas)
- $P_C = 1 - 0{,}402654 = 0{,}597346$

| Aposta | Pede | Chance | Chance de acertar exatamente a média |
|---|---|---:|---:|
| A | pelo menos 1 seis em 6 dados | 66,51% | 40,19% |
| B | pelo menos 2 seis em 12 dados | 61,87% | 29,61% |
| C | pelo menos 3 seis em 18 dados | 59,73% | 24,52% |

**Por que a chance cai.** Nos três casos se pede "pelo menos a média". Stigler (2006) explica que, nesses casos, a chance de ficar na média ou acima dela passa de 50% por uma parte da chance de cair **exatamente** na média. Essa chance de acertar a média em cheio diminui quando o número de dados cresce, porque os resultados se espalham por mais valores (última coluna da tabela). Assim, a vantagem sobre 50% encolhe de A para C.

**Interpretação.** A aposta A é a melhor: 66,51%, contra 61,87% e 59,73%. Pedir a mesma proporção com mais dados não dá a mesma chance. O resultado depende de o dado ser honesto: Stigler (2006) cita um exemplo em que, com chance $\frac{1}{4}$ por lançamento em vez de $\frac{1}{6}$, B passa a ser mais provável que A (84,16% contra 82,20%).

## 29) 6-6 ou 6-5: qual sequência demora mais?

**Pergunta.** Um dado é jogado várias vezes seguidas. Em média, quantos lançamentos são precisos até aparecer um 6 seguido de outro 6 (6-6)? E até aparecer um 6 seguido de um 5 (6-5)?

À primeira vista, as esperas deveriam ser iguais: em cada par de lançamentos seguidos, as duas sequências têm a mesma chance, $\frac{1}{36}$.

**Dados:** chance de cada face, $\frac{1}{6}$. A conta usa dois estados, como na seção 13:

- estado 0: o último lançamento não foi 6 (ou ainda não se jogou nada);
- estado 1: o último lançamento foi 6;
- $E_0$ e $E_1$ são as esperas médias, em lançamentos que ainda faltam, a partir de cada estado.

**Equações para 6-6.** A partir do estado 0, gasta-se um lançamento; com chance $\frac{1}{6}$ sai 6 e se passa ao estado 1, e com chance $\frac{5}{6}$ se continua no 0. A partir do estado 1, gasta-se um lançamento; com chance $\frac{1}{6}$ sai 6 e a espera acaba, e com chance $\frac{5}{6}$ se volta ao estado 0:

$$
\begin{gathered}
E_0 = 1 + \frac{1}{6}E_1 + \frac{5}{6}E_0 \\
E_1 = 1 + \frac{5}{6}E_0.
\end{gathered}
$$

Na primeira equação, tirando $\frac{5}{6}E_0$ dos dois lados, fica $\frac{1}{6}E_0 = 1 + \frac{1}{6}E_1$; multiplicando por 6, $E_0 = 6 + E_1$. Substituindo na segunda:

$$
\begin{aligned}
E_1 &= 1 + \frac{5}{6}(6 + E_1) \\
&= 1 + 5 + \frac{5}{6}E_1 \\
&= 6 + \frac{5}{6}E_1
\end{aligned}
$$

Tirando $\frac{5}{6}E_1$ dos dois lados, $\frac{1}{6}E_1 = 6$, logo $E_1 = 36$ e $E_0 = 6 + 36 = 42$.

**Equações para 6-5.** A equação do estado 0 é a mesma, e continua valendo $E_0 = 6 + E_1$. A do estado 1 muda: com chance $\frac{1}{6}$ sai 5 e a espera acaba; com chance $\frac{1}{6}$ sai outro 6, que já serve de começo, e se fica no estado 1; com chance $\frac{4}{6}$ sai de 1 a 4 e se volta ao estado 0:

$$
E_1 = 1 + \frac{1}{6}E_1 + \frac{4}{6}E_0
$$

Substituindo $E_0 = 6 + E_1$:

$$
\begin{aligned}
E_1 &= 1 + \frac{1}{6}E_1 + \frac{4}{6}(6 + E_1) \\
&= 1 + 4 + \frac{1}{6}E_1 + \frac{4}{6}E_1 \\
&= 5 + \frac{5}{6}E_1
\end{aligned}
$$

Tirando $\frac{5}{6}E_1$ dos dois lados, $\frac{1}{6}E_1 = 5$, logo $E_1 = 30$ e $E_0 = 6 + 30 = 36$.

**De onde vem a diferença.** Quando o 6-6 falha depois de um 6, o lançamento que falhou nunca é um 6, e tudo recomeça do zero. Quando o 6-5 falha porque saiu outro 6, esse 6 já serve como começo. Outra forma de ver: no longo prazo, as duas sequências aparecem com a mesma frequência, mas os 6-6 vêm agrupados (6-6-6 contém dois 6-6 sobrepostos), e por isso os intervalos entre eles são mais irregulares e a primeira aparição demora mais.

**Uma corrida entre as duas.** Se as duas sequências forem esperadas no mesmo dado, qual sai primeiro? Seja $x$ a chance de o 6-5 sair antes, a partir do estado 0, e $y$, a partir do estado 1. Do estado 1, o 5 dá a vitória ao 6-5, o 6 dá a vitória ao 6-6, e de 1 a 4 se volta ao estado 0:

$$
\begin{gathered}
x = \frac{1}{6}y + \frac{5}{6}x \\
y = \frac{1}{6} \cdot 1 + \frac{1}{6} \cdot 0 + \frac{4}{6}x.
\end{gathered}
$$

A primeira dá $\frac{1}{6}x = \frac{1}{6}y$, ou seja, $x = y$. Na segunda, $y = \frac{1}{6} + \frac{4}{6}y$, logo $\frac{2}{6}y = \frac{1}{6}$ e $y = \frac{1}{2}$. Então $x = \frac{1}{2}$.

**Interpretação.** A espera média por 6-6 é de 42 lançamentos (a mesma da seção 13), e por 6-5, de 36. Mesmo assim, numa corrida, cada sequência sai primeiro em 50% das vezes: depois de um 6, o lançamento seguinte decide, e 5 e 6 têm a mesma chance. Esperar mais em média não quer dizer perder mais vezes: média de espera e chance de chegar primeiro respondem a perguntas diferentes.

## 30) Bayes com infinitas hipóteses: qual a chance de 6 deste dado?

**Pergunta.** Suponha que um dado foi jogado 100 vezes e deu 18 seis (um resultado ilustrativo; num dado honesto, sai exatamente isso em 9,71% das vezes, seção 6). Sem supor que o dado é honesto, o que dá para dizer da chance $p$ de esse dado dar 6?

**Ideia.** Na seção 14, havia só duas hipóteses: o dado honesto ou o viciado. Aqui, $p$ pode ser qualquer número entre 0 e 1. O Teorema de Bayes continua valendo: o que se pensa de $p$ depois dos dados (a **distribuição a posteriori**) é proporcional ao que se pensava antes (a **distribuição a priori**) vezes a chance dos dados para cada valor de $p$.

**Dados:**

- $n = 100$ lançamentos e $k = 18$ seis (do enunciado);
- priori uniforme: antes dos lançamentos, todos os valores de $p$ entre 0 e 1 são tratados como igualmente plausíveis (densidade 1 em $[0, 1]$). É uma escolha, e o resultado depende dela.

**Fórmula.** Para cada $p$, a chance de 18 seis em 100 é a da binomial, $\binom{100}{18}p^{18}(1-p)^{82}$. Multiplicando pela priori, que vale 1, e deixando de lado a constante $\binom{100}{18}$, que não depende de $p$, para $p$ entre 0 e 1:

$$
f(p \mid \text{dados}) \propto p^{18}(1-p)^{82}.
$$

O símbolo $\propto$ quer dizer "proporcional a": falta só a constante que faz a área sob a curva dar 1. Uma densidade da forma $p^{a-1}(1-p)^{b-1}$ é a da **distribuição beta**, Beta($a$, $b$). Aqui, $a - 1 = 18$ e $b - 1 = 82$: a posteriori é a Beta(19, 83). Em geral, com priori uniforme e $k$ sucessos em $n$ tentativas, a posteriori é a Beta($k + 1$, $n - k + 1$).

**Média a posteriori.** É a média de $p$ pesada pela densidade:

$$
\begin{aligned}
E[p \mid \text{dados}] &= \frac{\int_0^1 p \cdot p^{18}(1-p)^{82}\,dp}{\int_0^1 p^{18}(1-p)^{82}\,dp} \\
&= \frac{\int_0^1 p^{19}(1-p)^{82}\,dp}{\int_0^1 p^{18}(1-p)^{82}\,dp}.
\end{aligned}
$$

Para fazer essa divisão sem calcular as integrais, usa-se uma relação entre elas. Para inteiros $a, b \ge 0$, chame $I(a, b) = \int_0^1 p^{a}(1-p)^{b}\,dp$. Integrando $I(a + 1, b)$ por partes, com $u = p^{a+1}$ e $dv = (1-p)^b\,dp$ (então $du = (a+1)p^a\,dp$ e $v = -\frac{(1-p)^{b+1}}{b+1}$), o termo de fronteira $u \cdot v$ vale zero em $p = 0$ e em $p = 1$, e sobra:

$$
I(a + 1, b) = \frac{a + 1}{b + 1}\, I(a, b + 1).
$$

Como $(1-p)^{b+1} = (1-p)^b - p(1-p)^b$, vale $I(a, b + 1) = I(a, b) - I(a + 1, b)$. Substituindo e multiplicando por $b + 1$:

$$
\begin{aligned}
(b + 1)\, I(a + 1, b) &= (a + 1)\, I(a, b) \\
&\quad - (a + 1)\, I(a + 1, b)
\end{aligned}
$$

$$
(a + b + 2)\, I(a + 1, b) = (a + 1)\, I(a, b)
$$

$$
\frac{I(a + 1, b)}{I(a, b)} = \frac{a + 1}{a + b + 2}
$$

Com $a = 18$ e $b = 82$:

$$
\begin{aligned}
E[p \mid \text{dados}] &= \frac{18 + 1}{18 + 82 + 2} \\
&= \frac{19}{102} \\
&= 0{,}1863
\end{aligned}
$$

Em geral, a média a posteriori é $\frac{k + 1}{n + 2}$: é como se, aos dados, se somassem um sucesso e um fracasso.

**Intervalo de credibilidade.** Os valores que deixam 2,5% da área da Beta(19, 83) de cada lado não têm fórmula simples; vêm do software (`quantile(Beta(19, 83), 0.025)` no Julia, `qbeta(0.025, 19, 83)` no R, `beta.ppf(0.025, 19, 83)` no SciPy, e o mesmo com 0,975):

- intervalo de credibilidade de 95%: $[0{,}1172;\ 0{,}2670]$;
- $P(p > \tfrac{1}{6} \mid \text{dados}) = 0{,}6803$.

**Interpretação.** Com 18 seis em 100, a estimativa média da chance de 6 é 18,63%, um pouco acima da proporção observada, 18%, porque a priori uniforme puxa a estimativa na direção de 50%. Dentro deste modelo, há 95% de probabilidade de $p$ estar entre 11,72% e 26,70%. Essa frase vale para um intervalo de credibilidade, mas **não** para um intervalo de confiança como o da seção 10, em que o parâmetro é um número fixo e os 95% descrevem o método. O preço é depender da priori: com outra priori, outro intervalo. O intervalo contém $\frac{1}{6} = 16{,}67\%$, e a chance a posteriori de $p$ passar de $\frac{1}{6}$ é de 68,03%: 100 lançamentos não bastam para dizer se este dado dá mais 6 que um dado honesto.

## 31) Parar ou jogar de novo: parada ótima

**Pergunta.** Você joga um dado e ganha, em pontos, o valor da face. Depois de ver a face, pode parar ou jogar de novo, mas, se jogar de novo, perde o valor anterior e fica com o novo. Com até 2 lançamentos, quando vale a pena jogar de novo, e quanto vale o jogo em média? E com até 3?

**Ideia.** Resolve-se de trás para frente. No último lançamento não há escolha: fica-se com a face, e a média é 3,5 (seção 1). Num lançamento anterior, compara-se a face com o que se espera ganhar continuando: se a face for maior, para; se for menor, joga de novo.

**Dados:** $V_k$ é o valor médio do jogo com até $k$ lançamentos, jogando da melhor maneira. $V_1 = 3{,}5$.

**Fórmula.** Para cada face, fica-se com o maior entre a face e o valor de continuar, $V_k$:

$$
V_{k+1} = \frac{1}{6}\sum_{\text{face} = 1}^{6} \max(\text{face},\ V_k).
$$

**Com até 2 lançamentos.** Continuar vale $V_1 = 3{,}5$. Então se para com 4, 5 ou 6 e se joga de novo com 1, 2 ou 3 (e, nesses três casos, o valor médio é 3,5):

$$
\begin{aligned}
V_2 &= \frac{3{,}5 + 3{,}5 + 3{,}5 + 4 + 5 + 6}{6} \\
&= \frac{10{,}5 + 15}{6} \\
&= \frac{25{,}5}{6} \\
&= 4{,}25
\end{aligned}
$$

**Com até 3 lançamentos.** No 1º lançamento, continuar vale $V_2 = 4{,}25$. Então se para com 5 ou 6 e se joga de novo com 1, 2, 3 ou 4:

$$
\begin{aligned}
V_3 &= \frac{4 \times 4{,}25 + 5 + 6}{6} \\
&= \frac{17 + 11}{6} \\
&= \frac{28}{6} \\
&= \frac{14}{3} \\
&= 4{,}6667
\end{aligned}
$$

**Mais lançamentos.** A mesma conta, repetida:

| Até $k$ lançamentos | Para no 1º lançamento com | $V_k$ |
|---:|---|---:|
| 1 | qualquer face | 3,5000 |
| 2 | 4, 5 ou 6 | 4,2500 |
| 3 | 5 ou 6 | 4,6667 |
| 4 | 5 ou 6 | 4,9444 |
| 5 | 5 ou 6 | 5,1296 |

**Interpretação.** A regra "pare quando o que você tem vale mais do que o que espera ganhar continuando" leva o valor médio de 3,5 para 4,25 com uma chance a mais e para 4,67 com duas. Com até 3 lançamentos, um 4 no primeiro deve ser jogado de novo, embora esteja acima da média de um dado: a comparação é com o valor de continuar (4,25), não com 3,5. Cada lançamento extra ajuda menos que o anterior (+0,75, +0,42, +0,28, +0,19), e o valor nunca passa de 6. Limite da conta: ela só olha a média. Quem não pode correr o risco de terminar com um 1 pode preferir parar antes, mesmo perdendo um pouco na média.

O código confere as contas das seções 28 a 31:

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

# Seção 28: Newton e Pepys, pelo menos k seis em 6k dados
for k in 1:3
    @printf("Pelo menos %d seis em %2d dados: %.4f\n", k, 6k, 1 - cdf(Binomial(6k, 1 / 6), k - 1))
end

# Seção 29: espera média por 6-6 e por 6-5; E₀ e E₁ são as esperas a partir dos estados
# "o último lançamento não foi 6" e "o último foi 6"; cada linha é uma equação da seção
seis_seis = [1/6 -1/6; -5/6 1] \ [1, 1]
seis_cinco = [1/6 -1/6; -4/6 5/6] \ [1, 1]
@printf("\nEspera média por 6-6: %.2f lançamentos\n", seis_seis[1])
@printf("Espera média por 6-5: %.2f lançamentos\n", seis_cinco[1])
# corrida: x e y são as chances de o 6-5 sair antes do 6-6, a partir de cada estado
corrida = [1/6 -1/6; -4/6 1] \ [0, 1/6]
@printf("Chance de o 6-5 sair antes do 6-6: %.4f\n", corrida[1])

# Seção 30: priori uniforme e 18 seis em 100 lançamentos dão a posteriori Beta(19, 83)
posteriori = Beta(19, 83)
@printf("\nMédia a posteriori: %.4f\n", mean(posteriori))
@printf("Intervalo de credibilidade de 95%%: [%.4f, %.4f]\n",
        quantile(posteriori, 0.025), quantile(posteriori, 0.975))
@printf("P(p &gt; 1/6 | dados): %.4f\n", 1 - cdf(posteriori, 1 / 6))

# Seção 31: valor do jogo com até k lançamentos; relança quando a face fica abaixo
# do valor de continuar
println("\nlançamentos   valor do jogo")
valor = 3.5                                       # um lançamento só: a média de um dado
@printf("%11d   %.4f\n", 1, valor)
for k in 2:5
    global valor = sum(max.(1:6, valor)) / 6
    @printf("%11d   %.4f\n", k, valor)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Pelo menos 1 seis em  6 dados: 0.6651
Pelo menos 2 seis em 12 dados: 0.6187
Pelo menos 3 seis em 18 dados: 0.5973

Espera média por 6-6: 42.00 lançamentos
Espera média por 6-5: 36.00 lançamentos
Chance de o 6-5 sair antes do 6-6: 0.5000

Média a posteriori: 0.1863
Intervalo de credibilidade de 95%: [0.1172, 0.2670]
P(p &gt; 1/6 | dados): 0.6803

lançamentos   valor do jogo
          1   3.5000
          2   4.2500
          3   4.6667
          4   4.9444
          5   5.1296</pre>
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
    <pre><code># Seção 28: Newton e Pepys, pelo menos k seis em 6k dados
for (k in 1:3) {
  cat(sprintf("Pelo menos %d seis em %2d dados: %.4f\n", k, 6 * k, 1 - pbinom(k - 1, 6 * k, 1 / 6)))
}

# Seção 29: espera média por 6-6 e por 6-5; E₀ e E₁ são as esperas a partir dos estados
# "o último lançamento não foi 6" e "o último foi 6"; cada linha é uma equação da seção
seis_seis &lt;- solve(matrix(c(1/6, -1/6, -5/6, 1), 2, byrow = TRUE), c(1, 1))
seis_cinco &lt;- solve(matrix(c(1/6, -1/6, -4/6, 5/6), 2, byrow = TRUE), c(1, 1))
cat(sprintf("\nEspera média por 6-6: %.2f lançamentos\n", seis_seis[1]))
cat(sprintf("Espera média por 6-5: %.2f lançamentos\n", seis_cinco[1]))
# corrida: x e y são as chances de o 6-5 sair antes do 6-6, a partir de cada estado
corrida &lt;- solve(matrix(c(1/6, -1/6, -4/6, 1), 2, byrow = TRUE), c(0, 1/6))
cat(sprintf("Chance de o 6-5 sair antes do 6-6: %.4f\n", corrida[1]))

# Seção 30: priori uniforme e 18 seis em 100 lançamentos dão a posteriori Beta(19, 83)
cat(sprintf("\nMédia a posteriori: %.4f\n", 19 / (19 + 83)))
cat(sprintf("Intervalo de credibilidade de 95%%: [%.4f, %.4f]\n",
            qbeta(0.025, 19, 83), qbeta(0.975, 19, 83)))
cat(sprintf("P(p &gt; 1/6 | dados): %.4f\n", 1 - pbeta(1 / 6, 19, 83)))

# Seção 31: valor do jogo com até k lançamentos; relança quando a face fica abaixo
# do valor de continuar
cat("\nlançamentos   valor do jogo\n")
valor &lt;- 3.5                                      # um lançamento só: a média de um dado
cat(sprintf("%11d   %.4f\n", 1, valor))
for (k in 2:5) {
  valor &lt;- mean(pmax(1:6, valor))
  cat(sprintf("%11d   %.4f\n", k, valor))
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Pelo menos 1 seis em  6 dados: 0.6651
Pelo menos 2 seis em 12 dados: 0.6187
Pelo menos 3 seis em 18 dados: 0.5973

Espera média por 6-6: 42.00 lançamentos
Espera média por 6-5: 36.00 lançamentos
Chance de o 6-5 sair antes do 6-6: 0.5000

Média a posteriori: 0.1863
Intervalo de credibilidade de 95%: [0.1172, 0.2670]
P(p &gt; 1/6 | dados): 0.6803

lançamentos   valor do jogo
          1   3.5000
          2   4.2500
          3   4.6667
          4   4.9444
          5   5.1296</pre>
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
    <pre><code>import numpy as np
from scipy.stats import beta, binom

# Seção 28: Newton e Pepys, pelo menos k seis em 6k dados
for k in range(1, 4):
    print(f"Pelo menos {k} seis em {6 * k:2d} dados: {1 - binom.cdf(k - 1, 6 * k, 1 / 6):.4f}")

# Seção 29: espera média por 6-6 e por 6-5; E₀ e E₁ são as esperas a partir dos estados
# "o último lançamento não foi 6" e "o último foi 6"; cada linha é uma equação da seção
seis_seis = np.linalg.solve([[1 / 6, -1 / 6], [-5 / 6, 1]], [1, 1])
seis_cinco = np.linalg.solve([[1 / 6, -1 / 6], [-4 / 6, 5 / 6]], [1, 1])
print(f"\nEspera média por 6-6: {seis_seis[0]:.2f} lançamentos")
print(f"Espera média por 6-5: {seis_cinco[0]:.2f} lançamentos")
# corrida: x e y são as chances de o 6-5 sair antes do 6-6, a partir de cada estado
corrida = np.linalg.solve([[1 / 6, -1 / 6], [-4 / 6, 1]], [0, 1 / 6])
print(f"Chance de o 6-5 sair antes do 6-6: {corrida[0]:.4f}")

# Seção 30: priori uniforme e 18 seis em 100 lançamentos dão a posteriori Beta(19, 83)
posteriori = beta(19, 83)
print(f"\nMédia a posteriori: {posteriori.mean():.4f}")
print(f"Intervalo de credibilidade de 95%: [{posteriori.ppf(0.025):.4f}, {posteriori.ppf(0.975):.4f}]")
print(f"P(p &gt; 1/6 | dados): {posteriori.sf(1 / 6):.4f}")

# Seção 31: valor do jogo com até k lançamentos; relança quando a face fica abaixo
# do valor de continuar
print("\nlançamentos   valor do jogo")
valor = 3.5                                       # um lançamento só: a média de um dado
print(f"{1:11d}   {valor:.4f}")
for k in range(2, 6):
    valor = np.maximum(np.arange(1, 7), valor).mean()
    print(f"{k:11d}   {valor:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Pelo menos 1 seis em  6 dados: 0.6651
Pelo menos 2 seis em 12 dados: 0.6187
Pelo menos 3 seis em 18 dados: 0.5973

Espera média por 6-6: 42.00 lançamentos
Espera média por 6-5: 36.00 lançamentos
Chance de o 6-5 sair antes do 6-6: 0.5000

Média a posteriori: 0.1863
Intervalo de credibilidade de 95%: [0.1172, 0.2670]
P(p &gt; 1/6 | dados): 0.6803

lançamentos   valor do jogo
          1   3.5000
          2   4.2500
          3   4.6667
          4   4.9444
          5   5.1296</pre>
</div>
  </div>
</div>

---

## O que estas contas não dizem

- **Dados reais podem não ser honestos.** Todas as contas, menos as das seções 14 e 30, supõem faces com chance $\dfrac{1}{6}$. Dados baratos podem ter faces um pouco mais prováveis que outras; o teste da seção 11 ajuda a investigar, mas precisa de muitos lançamentos para enxergar vieses pequenos.
- **Média não é previsão.** "Em média 6 lançamentos até o primeiro 6" não garante o 6 no sexto lançamento, e "16,67 seis em 100 dados" não é um resultado possível.
- **O dado não tem memória.** Depois de cinco lançamentos sem 6, a chance de sair 6 no próximo continua $\dfrac{1}{6}$: os lançamentos são independentes, e um 6 "atrasado" não fica mais provável (a falácia do jogador).
- **As aproximações têm limites.** A normal funcionou bem para a soma de 100 dados, mas foi conferida contra a conta exata; com poucos dados, ou para valores muito longe da média, ela pode errar mais.

## Resumo

| Seção | Pergunta | Resultado |
|---:|---|---:|
| 1 | Média e desvio padrão de um dado | 3,5 e 1,7078 |
| 2 | Chance de soma 7 com dois dados | $\dfrac{1}{6}$ = 16,67% |
| 3 | Pelo menos um 6 em 4 lançamentos | 51,77% |
| 4 | Pelo menos um duplo 6 em 24 jogadas | 49,14% |
| 5 | Seis dados com seis faces diferentes | 1,54% |
| 6 | Exatamente 18 seis em 100 dados | 9,71% |
| 7 | Média de lançamentos até o primeiro 6 | 6 |
| 8 | Média de lançamentos para ver as seis faces | 14,7 |
| 9 | Soma de 100 dados de 380 ou mais | 4,20% |
| 10 | Intervalo de 95% para a média (lançamento simulado) | [3,3253; 3,9947] |
| 11 | Qui-quadrado do lançamento simulado | 2,72 (p-valor 0,7431) |
| 12 | Meia-vida tirando os 6 | 3,80 rodadas |
| 13 | Dois 6 seguidos em 100 lançamentos | 91,29% |
| 14 | Chance de ser o dado viciado (1 em 100) após três 6 | 21,43% |
| 15 | Soma 10 ou mais com dois dados, sabendo que o 1º deu 6 | 50% |
| 16 | O maior de três dados é 6 | 42,13% |
| 17 | Média de lançamentos até o 3º 6 | 18 |
| 18 | Ao menos um viciado em 5 dados tirados de 100 (10 viciados) | 41,62% |
| 19 | Doze dados com cada face exatamente 2 vezes | 0,34% |
| 20 | Nenhum triplo 6 em 216 jogadas de três dados | 36,70% (Poisson: 36,79%) |
| 21 | Média de 1.000 dados entre 3,4 e 3,6 | 93,73% |
| 22 | Três 6 seguidos em 100 lançamentos | 31,89% |
| 23 | Dobrar 10 fichas antes de zerar, com $p$ = 49,14% | 41,49% |
| 24 | Dois dados com a mesma face | $\dfrac{1}{6}$ = 16,67% |
| 25 | Dois 6 em dois dados | $\dfrac{1}{36}$ = 2,78% |
| 26 | Exatamente dois 6 em quatro dados | $\dfrac{25}{216}$ = 11,57% |
| 27 | Média de rodadas dos quatro dados até sair exatamente dois 6 | 8,64 |
| 28 | Pelo menos um 6 em 6 dados, dois em 12, três em 18 | 66,51%, 61,87% e 59,73% |
| 29 | Espera média por 6-6 e por 6-5 | 42 e 36 lançamentos |
| 30 | Média a posteriori da chance de 6, após 18 seis em 100 (priori uniforme) | 0,1863 |
| 31 | Valor do jogo de parar ou jogar de novo, com até 3 lançamentos | 4,67 |

## Provas formais

As afirmações deste post que valem sempre estão provadas em Lean 4 com Mathlib, no repositório do site:

- em `provas/Provas/Dados.lean`: as contagens da soma de dois dados, a média 7 e a variância $\dfrac{35}{6}$ da soma, as contas das seções 3 a 5 (incluindo que $1 - \left(\dfrac{35}{36}\right)^{24}$ fica abaixo de $\dfrac{1}{2}$ e $1 - \left(\dfrac{5}{6}\right)^4$ acima), a cauda $\left(\dfrac{5}{6}\right)^k$ e as médias da distribuição geométrica ($6$ e, em geral, $\dfrac{1}{p}$), os 14,7 lançamentos para ver as seis faces, a variância de uma soma de variáveis independentes, os atalhos da soma dos quadrados e do qui-quadrado, a meia-vida $\dfrac{\ln 2}{\ln\left(\dfrac{6}{5}\right)}$ e, na seção 13, a recorrência, a fórmula direta, a passagem de 50% no 30º lançamento e a espera média de 42; na seção 14, a fórmula $\dfrac{3^k}{3^k + 99}$ e a passagem de 50% no quinto 6; nas seções 15 a 23, as contagens e as contas exatas, a aproximação da binomial pela Poisson, a lei dos grandes números, os quatro passos da cadeia de Markov, as esperas 6, 42 e 258 e a fórmula da ruína do jogador; nas seções 24 a 31, a chance $\dfrac{1}{n}$ de faces iguais com dados de $n$ faces, as contas dos dois 6, a contagem dos 1.296 resultados de quatro dados, as esperas $\dfrac{216}{25}$ e $\dfrac{144}{19}$ e o número de rodadas para 50%, 90%, 95% e 99%, os valores exatos de Newton e Pepys, as esperas 42 e 36 e a corrida empatada entre 6-6 e 6-5, a média a posteriori $\dfrac{k + 1}{n + 2}$ (pela integração por partes) e os valores 4,25 e 4,67 do jogo de parar ou jogar de novo;
- em `provas/Provas/Condicional.lean`: o Teorema de Bayes;
- em `provas/Provas/VariaveisAleatorias.lean`: a média 3,5 e a variância $\dfrac{35}{12}$ de um dado;
- em `provas/Provas/Distribuicoes.lean`: a média $np$ e a variância $np(1-p)$ da binomial;
- em `provas/Provas/Aniversario.lean`: o princípio da casa dos pombos.

## Referências

As contas deste post foram feitas e conferidas aqui, sem depender de uma fonte externa. A exceção é a história da seção 28, conferida em:

- Stigler, S. M. (2006). Isaac Newton as a Probabilist. *Statistical Science*, 21(3), 400–403. [DOI: 10.1214/088342306000000312](https://doi.org/10.1214/088342306000000312).

Para aprofundar cada tema no próprio site:

- [Distribuição Binomial](/formulas/distribuicao-binomial.html) e [Distribuição Geométrica](/formulas/distribuicao-geometrica.html) (calculadoras com passo a passo);
- [Problema das Figurinhas](/formulas/problema-figurinhas.html) (seção 8);
- [Teorema do Limite Central](/pt/probabilidade/teorema-limite-central) (seção 9);
- [Teste Qui-Quadrado](/formulas/qui-quadrado.html) (seção 11);
- [Crescimento Exponencial](/matematica-basica/exponencial.html) (seção 12);
- [Teorema de Bayes](/formulas/teorema-bayes.html) (seção 14);
- [Probabilidade Condicional](/formulas/probabilidade-condicional.html) (seção 15);
- [Distribuição Binomial Negativa](/formulas/distribuicao-binomial-negativa.html) (seção 17) e [Distribuição Hipergeométrica](/formulas/distribuicao-hipergeometrica.html) (seção 18);
- [Distribuição de Poisson](/formulas/distribuicao-poisson.html) (seção 20) e [Lei dos Grandes Números](/formulas/lei-grandes-numeros.html) (seção 21);
- [Ruína do Jogador](/formulas/ruina-jogador.html) (seção 23);
- [Coeficiente Binomial](/formulas/coeficiente-binomial.html) (seção 26) e [Distribuição Beta](/formulas/distribuicao-beta.html) (seção 30).
