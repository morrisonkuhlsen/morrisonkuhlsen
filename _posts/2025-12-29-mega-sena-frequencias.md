---
layout: post
image: /assets/images/sorteio.avif
title: "Mega-Sena: o que dá para concluir (e o que não dá) só com frequências"
categories: [PROBABILIDADE, ESTATÍSTICA]
lang: pt
tags: [Probabilidade]
ref: mega-sena-frequencias
author: dante-bertuzzi
description: "Por que algumas dezenas da Mega-Sena saem mais que outras, o que o histórico real de 2.955 concursos mostra, se números quentes dão vantagem e quanto valem apostas de 20 dezenas e bolões."
mathjax: true
---

<img src="/assets/images/mega-sena.jpg" alt="Ilustração de uma mão marcando números num volante da Mega-Sena, sobre uma mesa com um telefone antigo, ao pôr do sol." style="max-width: 500px; width: 100%; height: auto; display: block; margin: 1em auto; border-radius: 8px;">

Toda lista de "dezenas mais sorteadas da Mega-Sena" mostra números que saíram dezenas de vezes a mais que outros. Este post responde, com contas e com o histórico oficial, às perguntas que essa lista provoca: por que as frequências não são iguais, se o histórico real é compatível com um sorteio justo, se vale a pena escolher as dezenas "quentes" o que muda quando se marcam 20 dezenas, se uma aposta com mais dezenas vale mais que várias apostas simples e o que acontece num bolão de 57 apostas.

Os dados são os 2.955 concursos da Mega-Sena, do concurso 1 (11/03/1996) à Mega da Virada de 2025 (concurso 2955), baixados da API do Portal de Loterias da Caixa. Todos os blocos de código têm versão em Julia e em Python.

---

## 1. Por que algumas dezenas saem mais que outras?

Porque um sorteio justo produz flutuações. Mesmo com todas as dezenas igualmente prováveis, as contagens num número finito de sorteios não ficam iguais; elas só se aproximam umas das outras, em termos relativos, à medida que os sorteios se acumulam (a lei dos grandes números). E quem olha 60 dezenas ao mesmo tempo sempre vai encontrar algumas bem acima e outras bem abaixo da média.

### O modelo

Em cada sorteio saem 6 dezenas distintas entre 60. Fixe uma dezena $$k\in\{1,\dots,60\}$$ e defina a variável indicadora

$$
I_{n,k}=
\begin{cases}
1, & \text{se a dezena }k\text{ saiu no sorteio }n\\
0, & \text{caso contrário.}
\end{cases}
$$

O número de aparições de $$k$$ em $$N$$ sorteios é

$$
X_k=\sum_{n=1}^{N} I_{n,k}.
$$

Num sorteio, a chance de $$k$$ estar entre as 6 é

$$
P(I_{n,k}=1)=\frac{6}{60}=\frac{1}{10}=0{,}1.
$$

Com sorteios independentes, cada contagem segue uma distribuição binomial:

$$
X_k \sim \text{Binomial}(N,\ p),\qquad p=0{,}1.
$$

As 60 contagens, porém, não são independentes entre si: elas sempre somam $$6N$$, e uma dezena que sai ocupa uma das 6 vagas do sorteio. Essa dependência é fraca e quase não pesa nas contas desta seção, mas vai importar no teste qui-quadrado da seção 4.

### Esperado e desvio padrão

A esperança de cada contagem é

$$
\mathbb{E}[X_k]=Np=\frac{N}{10},
$$

e a variância e o desvio padrão são

$$
\mathrm{Var}(X_k)=Np(1-p),\qquad \sigma=\sqrt{Np(1-p)}=\sqrt{0{,}09N}.
$$

Duas consequências:
- o desvio **absoluto** típico cresce como $$\sqrt{N}$$: quanto mais sorteios, maiores as diferenças em número de aparições;
- o desvio **relativo** cai como $$1/\sqrt{N}$$: as frequências, em porcentagem, ficam cada vez mais parecidas.

### Um exemplo com 2.500 sorteios

Com $$N=2500$$:

$$
E=\frac{2500}{10}=250,\qquad \sigma=\sqrt{2500\cdot0{,}1\cdot0{,}9}=\sqrt{225}=15.
$$

Desvios de 15 aparições ($$1\sigma$$) para cima ou para baixo são comuns, e desvios de 30 ($$2\sigma$$) ainda são plausíveis. Uma dezena com 220 ou 280 aparições não tem nada de estranho.

### Uma dezena com 290 aparições é suspeita?

Pela aproximação normal com correção de continuidade,

$$
z=\frac{289{,}5-250}{15}=\frac{39{,}5}{15}\approx 2{,}633,\qquad P(Z\ge 2{,}633)\approx 0{,}0042.
$$

A tabela Z, de centésimo em centésimo, dá $$P(Z\ge 2{,}63)=0{,}0043$$; com $$z=2{,}633$$, o software dá $$0{,}0042$$. A conta exata com a binomial soma as probabilidades de 290, 291, …, 2.500 aparições, mais de 2.200 parcelas, e por isso fica para o computador: dá $$P(X_k\ge 290)\approx 0{,}0049$$, um pouco mais. A diferença vem da cauda: a binomial com $$p=0{,}1$$ é levemente assimétrica à direita, e a normal subestima a cauda superior. Para **uma dezena escolhida antes**, 290 aparições seriam raras, cerca de 1 chance em 200.

### Mas são 60 dezenas

Ninguém escolhe a dezena antes: a lista mostra a mais frequente de todas. Pela regra do complemento, a chance de **pelo menos uma** das 60 chegar a 290 é 1 menos a chance de nenhuma chegar. Cada dezena fica abaixo de 290 com chance $$1-0{,}0049=0{,}9951$$. Tratando as 60 dezenas como independentes (uma aproximação, conferida por simulação logo abaixo), a chance de todas ficarem abaixo é o produto das 60 chances, e

$$
P\Big(\max_k X_k\ge 290\Big)\approx 1-(1-0{,}0049)^{60}=1-0{,}9951^{60}.
$$

Para calcular $$0{,}9951^{60}$$ com uma calculadora científica, passe pelo logaritmo natural:

$$
\begin{aligned}
\ln 0{,}9951&=-0{,}004912\\
60\times(-0{,}004912)&=-0{,}2947\\
0{,}9951^{60}=e^{-0{,}2947}&=0{,}7447\\
1-0{,}7447&=0{,}2553\approx 0{,}25.
\end{aligned}
$$

Com o valor sem arredondar, $$0{,}00488$$, o resultado é $$0{,}254$$, o da saída do código abaixo.

Um em cada quatro históricos justos de 2.500 sorteios teria alguma dezena com 290 aparições ou mais. É por isso que sempre existe um "top 10 das mais sorteadas".

No outro extremo, $$P(X_k\le 220)\approx 0{,}023$$ pela binomial. Pela normal, com a correção de continuidade,

$$
z=\frac{220{,}5-250}{15}=\frac{-29{,}5}{15}\approx -1{,}967,\qquad P(Z\le -1{,}967)\approx 0{,}0246,
$$

ou $$0{,}025$$ (a tabela Z dá $$0{,}0244$$ para $$-1{,}97$$). A chance de pelo menos uma das 60 ficar em 220 ou menos sai pelo mesmo caminho:

$$
\begin{aligned}
1-(1-0{,}023)^{60}&=1-0{,}977^{60}\\
\ln 0{,}977&=-0{,}023269\\
60\times(-0{,}023269)&=-1{,}3961\\
0{,}977^{60}=e^{-1{,}3961}&=0{,}2476\\
1-0{,}2476&=0{,}7524\approx 0{,}75.
\end{aligned}
$$

Três em cada quatro históricos justos teriam uma dezena "fria" assim.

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

# Um número fixo em N sorteios: X ~ Binomial(N, 6/60)
N, p = 2500, 6 / 60
X = Binomial(N, p)
μ, σ = mean(X), std(X)
@printf("Esperado: %.0f aparições   desvio padrão: %.0f\n\n", μ, σ)

acima  = ccdf(X, 289)                     # P(X ≥ 290)
abaixo = cdf(X, 220)                      # P(X ≤ 220)
println("              Binomial exata   Normal com correção")
@printf("P(X ≥ 290)   %15.5f   %19.5f\n", acima,  ccdf(Normal(μ, σ), 289.5))
@printf("P(X ≤ 220)   %15.5f   %19.5f\n", abaixo, cdf(Normal(μ, σ), 220.5))

# Pelo menos um dos 60 números passa do limite (tratando os 60 como independentes)
@printf("\nAlgum dos 60 com 290 ou mais: %.3f\n", 1 - (1 - acima)^60)
@printf("Algum dos 60 com 220 ou menos: %.3f\n", 1 - (1 - abaixo)^60)

# Dois sorteios seguidos sem nenhuma dezena em comum
sem = binomial(54, 6) / binomial(60, 6)
@printf("\nP(nenhuma repetida) = %.4f   P(ao menos uma repetida) = %.4f\n", sem, 1 - sem)
@printf("Pares seguidos com repetição esperados em %d: %.0f\n", N - 1, (N - 1) * (1 - sem))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Esperado: 250 aparições   desvio padrão: 15
              Binomial exata   Normal com correção
P(X ≥ 290)           0.00488               0.00423
P(X ≤ 220)           0.02309               0.02461
Algum dos 60 com 290 ou mais: 0.254
Algum dos 60 com 220 ou menos: 0.754
P(nenhuma repetida) = 0.5159   P(ao menos uma repetida) = 0.4841
Pares seguidos com repetição esperados em 2499: 1210</pre>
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
    <pre><code>from math import comb
from scipy.stats import binom, norm

# Um número fixo em N sorteios: X ~ Binomial(N, 6/60)
N, p = 2500, 6 / 60
mu, sigma = binom.mean(N, p), binom.std(N, p)
print(f"Esperado: {mu:.0f} aparições   desvio padrão: {sigma:.0f}\n")

acima  = binom.sf(289, N, p)              # P(X ≥ 290)
abaixo = binom.cdf(220, N, p)             # P(X ≤ 220)
print("              Binomial exata   Normal com correção")
print(f"P(X ≥ 290)   {acima:15.5f}   {norm.sf(289.5, mu, sigma):19.5f}")
print(f"P(X ≤ 220)   {abaixo:15.5f}   {norm.cdf(220.5, mu, sigma):19.5f}")

# Pelo menos um dos 60 números passa do limite (tratando os 60 como independentes)
print(f"\nAlgum dos 60 com 290 ou mais: {1 - (1 - acima)**60:.3f}")
print(f"Algum dos 60 com 220 ou menos: {1 - (1 - abaixo)**60:.3f}")

# Dois sorteios seguidos sem nenhuma dezena em comum
sem = comb(54, 6) / comb(60, 6)
print(f"\nP(nenhuma repetida) = {sem:.4f}   P(ao menos uma repetida) = {1 - sem:.4f}")
print(f"Pares seguidos com repetição esperados em {N - 1}: {(N - 1) * (1 - sem):.0f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Esperado: 250 aparições   desvio padrão: 15
              Binomial exata   Normal com correção
P(X ≥ 290)           0.00488               0.00423
P(X ≤ 220)           0.02309               0.02461
Algum dos 60 com 290 ou mais: 0.254
Algum dos 60 com 220 ou menos: 0.754
P(nenhuma repetida) = 0.5159   P(ao menos uma repetida) = 0.4841
Pares seguidos com repetição esperados em 2499: 1210</pre>
</div>
  </div>
</div>

A aproximação "60 dezenas independentes" ignora a dependência entre as contagens. Uma simulação de Monte Carlo com 2.000 históricos de 2.500 sorteios, cada sorteio com 6 dezenas distintas, confirma que ela funciona bem aqui. A simulação usa números aleatórios, e por isso o resultado muda um pouco entre Julia e Python:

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
    <pre><code>using Random

# R históricos de N sorteios, cada sorteio com 6 dezenas distintas de 60
function extremos(rng, N, R)
    maior, menor = zeros(Int, R), zeros(Int, R)
    freq = zeros(Int, 60)
    for r in 1:R
        fill!(freq, 0)
        for _ in 1:N, k in randperm(rng, 60)[1:6]
            freq[k] += 1
        end
        maior[r], menor[r] = maximum(freq), minimum(freq)
    end
    maior, menor
end

maior, menor = extremos(Xoshiro(2025), N, 2000)
@printf("Simulação, algum dos 60 com 290 ou mais: %.3f\n", mean(maior .&gt;= 290))
@printf("Simulação, algum dos 60 com 220 ou menos: %.3f\n", mean(menor .&lt;= 220))
@printf("Mediana do mais frequente: %.0f   do menos frequente: %.0f\n", median(maior), median(menor))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Simulação, algum dos 60 com 290 ou mais: 0.268
Simulação, algum dos 60 com 220 ou menos: 0.765
Mediana do mais frequente: 285   do menos frequente: 217</pre>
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

# R históricos de N sorteios, cada sorteio com 6 dezenas distintas de 60
def extremos(rng, N, R):
    maior, menor = np.empty(R, int), np.empty(R, int)
    for r in range(R):
        # as posições das 6 menores de 60 chaves aleatórias formam um sorteio
        dezenas = rng.random((N, 60)).argpartition(6, axis=1)[:, :6]
        freq = np.bincount(dezenas.ravel(), minlength=60)
        maior[r], menor[r] = freq.max(), freq.min()
    return maior, menor

maior, menor = extremos(np.random.default_rng(2025), N, 2000)
print(f"Simulação, algum dos 60 com 290 ou mais: {np.mean(maior &gt;= 290):.3f}")
print(f"Simulação, algum dos 60 com 220 ou menos: {np.mean(menor &lt;= 220):.3f}")
print(f"Mediana do mais frequente: {np.median(maior):.0f}   do menos frequente: {np.median(menor):.0f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Simulação, algum dos 60 com 290 ou mais: 0.248
Simulação, algum dos 60 com 220 ou menos: 0.777
Mediana do mais frequente: 285   do menos frequente: 216</pre>
</div>
  </div>
</div>

### Repetição de dezenas entre sorteios seguidos

Muita gente estranha quando uma dezena do sorteio anterior volta a sair. Mas isso acontece em quase metade das vezes. Fixado um sorteio, o seguinte não repete nenhuma dezena só se as 6 dezenas novas vierem das 54 que ficaram de fora:

$$
P(\text{nenhuma repetida})=\frac{\binom{54}{6}}{\binom{60}{6}}.
$$

O denominador, $$\binom{60}{6}=50.063.860$$, está calculado passo a passo na seção 5, que também explica por que contar combinações dá uma probabilidade. O numerador sai do mesmo jeito, cancelando cada fator de baixo com um de cima:

$$
\begin{aligned}
\binom{54}{6}
&=\frac{54\cdot53\cdot52\cdot51\cdot50\cdot49}{6\cdot5\cdot4\cdot3\cdot2\cdot1} \\
&=\frac{54}{6}\cdot53\cdot\frac{52}{4}\cdot\frac{51}{3}\cdot\frac{50}{5\cdot2}\cdot49 \\
&=9\cdot53\cdot13\cdot17\cdot5\cdot49=25.827.165.
\end{aligned}
$$

Então

$$
P(\text{nenhuma repetida})=\frac{25.827.165}{50.063.860}\approx 0{,}516.
$$

A mesma probabilidade sai por outro caminho, sorteando as 6 dezenas novas uma a uma. Pela regra da multiplicação, a primeira tem de vir das 54 dezenas de fora, entre 60; a segunda, das 53 que sobraram, entre 59; e assim por diante:

| Bola | Chance de vir de fora | Produto acumulado |
|---|---|---|
| 1ª | $$\dfrac{54}{60}=0{,}900000$$ | 0,900000 |
| 2ª | $$\dfrac{53}{59}=0{,}898305$$ | 0,808475 |
| 3ª | $$\dfrac{52}{58}=0{,}896552$$ | 0,724839 |
| 4ª | $$\dfrac{51}{57}=0{,}894737$$ | 0,648540 |
| 5ª | $$\dfrac{50}{56}=0{,}892857$$ | 0,579054 |
| 6ª | $$\dfrac{49}{55}=0{,}890909$$ | 0,515884 |

Os dois caminhos dão 0,516. Logo

$$
P(\text{ao menos uma repetida})\approx 1-0{,}516=0{,}484.
$$

Em 2.500 sorteios há 2.499 pares de sorteios seguidos, e o número esperado de pares com repetição é $$2499\times 0{,}48412\approx 1209{,}8$$, ou cerca de 1.210.

---

## 2. O que o histórico real mostra

A Caixa publica o resultado de cada concurso numa API pública, um concurso por endereço. O bloco abaixo lê o concurso 2955, a Mega da Virada de 2025:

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
    <pre><code>using Downloads, JSON3

# Um concurso lido direto da API do Portal de Loterias da Caixa
url = "https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/2955"
c = JSON3.read(String(take!(Downloads.download(url, IOBuffer()))))
println("Concurso ", c.numero, " (", c.dataApuracao, "): ", join(c.listaDezenas, " "))
for f in c.listaRateioPremio
    @printf("%-10s %8d ganhadores   R\$ %15.2f cada\n", f.descricaoFaixa, f.numeroDeGanhadores, f.valorPremio)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Concurso 2955 (01/01/2026): 09 13 21 32 33 59
6 acertos         6 ganhadores   R$    181892881.09 cada
5 acertos      3921 ganhadores   R$        11931.42 cada
4 acertos    308315 ganhadores   R$          216.76 cada</pre>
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
    <pre><code>import json, urllib.request

# Um concurso lido direto da API do Portal de Loterias da Caixa
url = "https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/2955"
c = json.load(urllib.request.urlopen(url))
print(f"Concurso {c['numero']} ({c['dataApuracao']}): {' '.join(c['listaDezenas'])}")
for f in c["listaRateioPremio"]:
    print(f"{f['descricaoFaixa']:&lt;10s} {f['numeroDeGanhadores']:8d} ganhadores   R$ {f['valorPremio']:15.2f} cada")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Concurso 2955 (01/01/2026): 09 13 21 32 33 59
6 acertos         6 ganhadores   R$    181892881.09 cada
5 acertos      3921 ganhadores   R$        11931.42 cada
4 acertos    308315 ganhadores   R$          216.76 cada</pre>
</div>
  </div>
</div>

Para não repetir 2.955 consultas, juntei os concursos 1 a 2955 num arquivo CSV, [`mega-sena.csv`](/assets/data/mega-sena.csv), com uma linha por concurso: o número do concurso, a data e as 6 dezenas em ordem crescente. Na montagem, cada concurso foi conferido: 6 dezenas distintas, todas entre 1 e 60, e as mesmas dezenas na lista em ordem crescente e na lista em ordem de sorteio.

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
    <pre><code>using DelimitedFiles

# Concursos 1 (11/03/1996) a 2955 (Mega da Virada de 2025), um por linha
arq = Downloads.download("https://morrisonkuhlsen.com/assets/data/mega-sena.csv")
tab, cabecalho = readdlm(arq, ',', header = true)
dezenas = Int.(tab[:, 3:8])
N = size(dezenas, 1)
freq = [count(==(k), dezenas) for k in 1:60]
E, σ = N * p, sqrt(N * p * (1 - p))
z = (freq .- E) ./ σ
@printf("%d sorteios: esperado %.1f aparições por dezena, desvio padrão %.2f\n\n", N, E, σ)

ordem = sortperm(freq, rev = true)
mostra(ks) = join([@sprintf("%02d: %d (z = %+.2f)", k, freq[k], z[k]) for k in ks], "   ")
println("Mais frequentes:  ", mostra(ordem[1:5]))
println("Menos frequentes: ", mostra(reverse(ordem)[1:5]))
@printf("Dezenas com |z| &gt; 2: %d (esperado em 60 dezenas: %.1f)\n", count(abs.(z) .&gt; 2), 60 * 2 * ccdf(Normal(), 2))

# Quão raro seria um extremo assim entre 60 dezenas, com sorteios justos?
X = Binomial(N, p)
@printf("\nP(alguma dezena com %d ou mais) ≈ %.3f\n", maximum(freq), 1 - (1 - ccdf(X, maximum(freq) - 1))^60)
@printf("P(alguma dezena com %d ou menos) ≈ %.3f\n", minimum(freq), 1 - (1 - cdf(X, minimum(freq)))^60)

# Repetições entre sorteios seguidos: com sorteios independentes, Binomial(N - 1, 1 - sem)
rep = sum(!isempty(intersect(dezenas[i, :], dezenas[i + 1, :])) for i in 1:N-1)
Rep = Binomial(N - 1, 1 - sem)
@printf("\nPares seguidos com repetição: %d de %d (esperado %.0f, desvio padrão %.1f)\n",
        rep, N - 1, mean(Rep), std(Rep))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">2955 sorteios: esperado 295.5 aparições por dezena, desvio padrão 16.31
Mais frequentes:  10: 345 (z = +3.04)   53: 336 (z = +2.48)   05: 322 (z = +1.62)   37: 321 (z = +1.56)   34: 320 (z = +1.50)
Menos frequentes: 26: 243 (z = -3.22)   21: 247 (z = -2.97)   55: 255 (z = -2.48)   22: 263 (z = -1.99)   15: 264 (z = -1.93)
Dezenas com |z| &gt; 2: 5 (esperado em 60 dezenas: 2.7)
P(alguma dezena com 345 ou mais) ≈ 0.093
P(alguma dezena com 243 ou menos) ≈ 0.032
Pares seguidos com repetição: 1414 de 2954 (esperado 1430, desvio padrão 27.2)</pre>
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
    <pre><code>import csv, io

# Concursos 1 (11/03/1996) a 2955 (Mega da Virada de 2025), um por linha
url = "https://morrisonkuhlsen.com/assets/data/mega-sena.csv"
linhas = list(csv.reader(io.TextIOWrapper(urllib.request.urlopen(url), encoding="utf-8")))[1:]
dezenas = np.array([[int(x) for x in l[2:8]] for l in linhas])
N = len(dezenas)
freq = np.bincount(dezenas.ravel(), minlength=61)[1:]
E, sigma = N * p, np.sqrt(N * p * (1 - p))
z = (freq - E) / sigma
print(f"{N} sorteios: esperado {E:.1f} aparições por dezena, desvio padrão {sigma:.2f}\n")

ordem = np.argsort(-freq, kind="stable") + 1
mostra = lambda ks: "   ".join(f"{k:02d}: {freq[k - 1]} (z = {z[k - 1]:+.2f})" for k in ks)
print("Mais frequentes: ", mostra(ordem[:5]))
print("Menos frequentes:", mostra(ordem[::-1][:5]))
print(f"Dezenas com |z| &gt; 2: {np.sum(np.abs(z) &gt; 2)} (esperado em 60 dezenas: {60 * 2 * norm.sf(2):.1f})")

# Quão raro seria um extremo assim entre 60 dezenas, com sorteios justos?
print(f"\nP(alguma dezena com {freq.max()} ou mais) ≈ {1 - (1 - binom.sf(freq.max() - 1, N, p))**60:.3f}")
print(f"P(alguma dezena com {freq.min()} ou menos) ≈ {1 - (1 - binom.cdf(freq.min(), N, p))**60:.3f}")

# Repetições entre sorteios seguidos: com sorteios independentes, Binomial(N - 1, 1 - sem)
rep = sum(len(set(a) &amp; set(b)) &gt; 0 for a, b in zip(dezenas[:-1], dezenas[1:]))
print(f"\nPares seguidos com repetição: {rep} de {N - 1} "
      f"(esperado {binom.mean(N - 1, 1 - sem):.0f}, desvio padrão {binom.std(N - 1, 1 - sem):.1f})")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">2955 sorteios: esperado 295.5 aparições por dezena, desvio padrão 16.31
Mais frequentes:  10: 345 (z = +3.04)   53: 336 (z = +2.48)   05: 322 (z = +1.62)   37: 321 (z = +1.56)   34: 320 (z = +1.50)
Menos frequentes: 26: 243 (z = -3.22)   21: 247 (z = -2.97)   55: 255 (z = -2.48)   22: 263 (z = -1.99)   15: 264 (z = -1.93)
Dezenas com |z| &gt; 2: 5 (esperado em 60 dezenas: 2.7)
P(alguma dezena com 345 ou mais) ≈ 0.093
P(alguma dezena com 243 ou menos) ≈ 0.032
Pares seguidos com repetição: 1414 de 2954 (esperado 1430, desvio padrão 27.2)</pre>
</div>
  </div>
</div>

Com $$N=2955$$, o esperado é $$295{,}5$$ aparições por dezena, com desvio padrão $$16{,}31$$. O que os dados mostram:

- **As extremas.** A dezena 10 saiu 345 vezes ($$z=+3{,}04$$) e a 26 saiu 243 ($$z=-3{,}22$$). Pela mesma conta da seção anterior, a chance de alguma das 60 chegar a 345 é de cerca de 9%, e a de alguma ficar em 243 ou menos, de cerca de 3%. Para uma dezena escolhida antes, desvios assim seriam raros. Mas a lista olha as 60 dezenas e as duas pontas ao mesmo tempo, e a chance de aparecer pelo menos um desses dois extremos chega a cerca de $$9\%+3\%=12\%$$ (a soma é um teto). Levando isso em conta, nenhuma das duas é alarmante.
- **As que saem da faixa.** Cinco dezenas ficaram a mais de 2 desvios padrão do esperado (10, 53, 55, 21 e 26). Com 60 dezenas, o esperado seria cerca de 2,7 pela aproximação normal (2,6 pela binomial exata). É um pouco mais do que o esperado, e o teste conjunto da seção 4 diz se esse excesso é grande demais.
- **As repetições.** Houve 1.414 pares de sorteios seguidos com ao menos uma dezena repetida, contra 1.430 esperados, com desvio padrão de 27. A diferença é de 0,6 desvio padrão: nada indica memória de um sorteio para o seguinte.

A contagem de pares com repetição segue mesmo uma binomial: dado o sorteio do meio, a repetição em relação ao anterior e a repetição em relação ao seguinte são independentes, e cada uma tem chance de 0,484 qualquer que seja o sorteio do meio.

### As contas da lista, passo a passo

**Esperado e desvio padrão.** Com $$N=2955$$ e $$p=0{,}1$$:

$$
\begin{aligned}
E&=2955\times 0{,}1=295{,}5,\\
\sigma^2&=2955\times 0{,}1\times 0{,}9=265{,}95,\\
\sigma&=\sqrt{265{,}95}\approx 16{,}308.
\end{aligned}
$$

**Os escores Z das pontas.**

$$
z_{10}=\frac{345-295{,}5}{16{,}308}=\frac{49{,}5}{16{,}308}\approx +3{,}04,\qquad
z_{26}=\frac{243-295{,}5}{16{,}308}=\frac{-52{,}5}{16{,}308}\approx -3{,}22.
$$

**A chance de alguma dezena chegar a 345.** Pela normal, com a correção de continuidade,

$$
z=\frac{344{,}5-295{,}5}{16{,}308}=\frac{49}{16{,}308}\approx 3{,}005,\qquad P(Z\ge 3{,}005)\approx 0{,}001329
$$

para uma dezena. Para as 60, pela mesma conta da seção 1:

$$
\begin{aligned}
60\times\ln(1-0{,}001329)&=60\times(-0{,}0013303)=-0{,}0798\\
e^{-0{,}0798}&=0{,}9233\\
1-0{,}9233&=0{,}0767.
\end{aligned}
$$

A binomial exata, calculada pelo software, dá $$0{,}001622$$ por dezena, e a mesma conta dá

$$
\begin{aligned}
60\times\ln(1-0{,}001622)&=60\times(-0{,}0016233)=-0{,}0974\\
e^{-0{,}0974}&=0{,}9072\\
1-0{,}9072&=0{,}0928,
\end{aligned}
$$

os 9% da lista. A diferença entre 7,7% e 9,3% vem da cauda direita da binomial, mais pesada que a da normal, como na seção 1.

**Quantas dezenas fora da faixa de 2 desvios padrão.** Pela tabela Z, $$P(Z>2)=0{,}02275$$; somando as duas pontas, $$2\times 0{,}02275=0{,}0455$$. Entre 60 dezenas, o esperado é $$60\times 0{,}0455=2{,}73$$.

**As repetições.** São 2.954 pares de sorteios seguidos, cada um com chance $$q=0{,}48412$$ de repetição:

$$
\begin{aligned}
\text{esperado}&=2954\times 0{,}48412=1430{,}1,\\
\text{variância}&=2954\times 0{,}48412\times 0{,}51588=737{,}8,\\
\text{desvio padrão}&=\sqrt{737{,}8}=27{,}16,\\
z&=\frac{1414-1430{,}1}{27{,}16}=\frac{-16{,}1}{27{,}16}\approx -0{,}59.
\end{aligned}
$$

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
    <pre><code>using Plots

virgula(x) = replace(@sprintf("%.1f", x), "." =&gt; ",")
tons = [abs(zk) &gt; 2 ? :firebrick : :steelblue for zk in z]
plot(xlabel = "Dezena", ylabel = "Aparições", xticks = 0:5:60, ylims = (230, 360), xlims = (0, 61),
     title = "Mega-Sena, concursos 1 a $N: aparições de cada dezena", titlefontsize = 11,
     size = (900, 450), legend = :topright, left_margin = 4Plots.mm, bottom_margin = 4Plots.mm)
hspan!([E - 2σ, E + 2σ], color = :gray, alpha = 0.15, lw = 0, label = "Esperado ± 2 desvios padrão")
hline!([E], color = :black, lw = 1.5, label = "Esperado: $(virgula(E))")
scatter!(1:60, freq, color = tons, markersize = 5, markerstrokewidth = 0, label = "")
savefig("mega-sena-frequencias.png")</code></pre>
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
    <pre><code>import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(9, 4.5))
ax.axhspan(E - 2 * sigma, E + 2 * sigma, color="gray", alpha=0.15, lw=0, label="Esperado ± 2 desvios padrão")
ax.axhline(E, color="black", lw=1.5, label=f"Esperado: {E:.1f}".replace(".", ","))
ax.scatter(range(1, 61), freq, s=25, color=np.where(np.abs(z) &gt; 2, "firebrick", "steelblue"))
ax.set(xlabel="Dezena", ylabel="Aparições", xticks=range(0, 61, 5), xlim=(0, 61), ylim=(230, 360),
       title=f"Mega-Sena, concursos 1 a {N}: aparições de cada dezena")
ax.legend(loc="upper right")
fig.tight_layout()
fig.savefig("mega-sena-frequencias-py.png", dpi=120)</code></pre>
  </div>
</div>
  </div>
</div>

<img src="/assets/images/mega-sena-frequencias.png" alt="Gráfico de pontos com o número de aparições de cada uma das 60 dezenas nos concursos 1 a 2955. Uma linha horizontal marca o esperado, 295,5, e uma faixa cinza vai de cerca de 263 a 328, dois desvios padrão para cada lado. Quase todos os pontos ficam dentro da faixa. Cinco ficam fora, em vermelho: acima, a dezena 10, com 345, e a 53, com 336; abaixo, a 55, com 255, a 21, com 247, e a 26, com 243." style="max-width: 100%;">
<div class="image-caption" style="text-align: center;">Figura 1 – Aparições de cada dezena nos concursos 1 a 2955. Em vermelho, as cinco dezenas a mais de 2 desvios padrão do esperado (código em Julia acima).</div>

### Por que os padrões enganam

A intuição espera que a aleatoriedade pareça "bem distribuída". Por isso tendemos a ler extremos e sequências curtas como sinais ("essa dezena está viciada", "essa está atrasada") e a esquecer que, entre 60 dezenas, alguma sempre vai estar na ponta. As contas acima são a correção para isso: antes de achar estranho, pergunte qual é a chance de aparecer **algum** caso tão extremo quanto esse, e não a chance daquele caso específico.

---

## 3. Escolher as dezenas mais sorteadas dá vantagem?

Não, se os sorteios são independentes. A chance de uma dezena sair no próximo sorteio não depende do histórico.

Para uma dezena fixa $$k$$, seja $$A_n$$ o evento "$$k$$ sai no sorteio $$n$$". Independência significa

$$
P(A_{n+1}\mid A_1,\dots,A_n)=P(A_{n+1})=\frac{6}{60}=\frac{1}{10}.
$$

Com os dados reais: a dezena 10 saiu 345 vezes e a 26 saiu 243, mas

$$
P(10\ \text{no próximo sorteio})=P(26\ \text{no próximo sorteio})=\frac{1}{10}.
$$

Os dados também permitem testar isso diretamente. Se as dezenas mais frequentes numa parte do histórico tivessem alguma vantagem real, elas continuariam mais frequentes na outra. O bloco abaixo divide os 2.955 concursos em duas metades e compara as frequências:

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
    <pre><code>using Statistics

# As dezenas "quentes" de uma metade do histórico continuam quentes na outra?
metade = N ÷ 2
f1 = [count(==(k), dezenas[1:metade, :]) for k in 1:60]
f2 = [count(==(k), dezenas[metade+1:end, :]) for k in 1:60]
r = cor(f1, f2)
t = r * sqrt(58 / (1 - r^2))
@printf("Concursos 1 a %d contra %d a %d\n", metade, metade + 1, N)
@printf("Correlação entre as frequências: r = %.3f (p = %.2f)\n", r, 2 * ccdf(TDist(58), abs(t)))

quentes = sortperm(f1, rev = true)[1:10]
@printf("As 10 mais frequentes da 1ª metade saíram, em média, %.1f vezes na 2ª (média de todas: %.1f)\n",
        mean(f2[quentes]), mean(f2))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Concursos 1 a 1477 contra 1478 a 2955
Correlação entre as frequências: r = 0.072 (p = 0.58)
As 10 mais frequentes da 1ª metade saíram, em média, 146.5 vezes na 2ª (média de todas: 147.8)</pre>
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
    <pre><code>from scipy.stats import pearsonr

# As dezenas "quentes" de uma metade do histórico continuam quentes na outra?
metade = N // 2
f1 = np.bincount(dezenas[:metade].ravel(), minlength=61)[1:]
f2 = np.bincount(dezenas[metade:].ravel(), minlength=61)[1:]
r, pval = pearsonr(f1, f2)
print(f"Concursos 1 a {metade} contra {metade + 1} a {N}")
print(f"Correlação entre as frequências: r = {r:.3f} (p = {pval:.2f})")

quentes = np.argsort(-f1, kind="stable")[:10]
print(f"As 10 mais frequentes da 1ª metade saíram, em média, {f2[quentes].mean():.1f} vezes na 2ª "
      f"(média de todas: {f2.mean():.1f})")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Concursos 1 a 1477 contra 1478 a 2955
Correlação entre as frequências: r = 0.072 (p = 0.58)
As 10 mais frequentes da 1ª metade saíram, em média, 146.5 vezes na 2ª (média de todas: 147.8)</pre>
</div>
  </div>
</div>

A correlação entre as frequências das duas metades é de 0,07 (p = 0,58), compatível com zero. As 10 dezenas mais frequentes dos concursos 1 a 1477 saíram, em média, 146,5 vezes nos concursos 1478 a 2955, abaixo da média de todas as dezenas, 147,8. (Há um empate no 10º lugar da primeira metade: as dezenas 13, 29 e 50 saíram 159 vezes cada. O código fica com a de menor número, a 13; com a 29 ou a 50, a média seria 145,4 ou 145,0, e a conclusão não muda.) Ser "quente" numa metade não trouxe vantagem na outra.

As contas, passo a passo. As 10 dezenas mais frequentes da primeira metade e as aparições de cada uma na segunda:

| Dezena | Concursos 1 a 1477 | Concursos 1478 a 2955 |
|---|---|---|
| 05 | 178 | 144 |
| 33 | 167 | 150 |
| 04 | 165 | 149 |
| 51 | 165 | 136 |
| 54 | 165 | 145 |
| 53 | 162 | 174 |
| 43 | 161 | 147 |
| 24 | 160 | 136 |
| 52 | 160 | 138 |
| 13 | 159 | 146 |
| **Soma** | | **1.465** |

A média das 10 é $$1465/10=146{,}5$$. A média das 60 dezenas na segunda metade é o total de dezenas sorteadas dividido por 60: $$1478\times 6=8868$$, e $$8868/60=147{,}8$$.

Para o p-valor da correlação, usa-se a estatística t com $$60-2=58$$ graus de liberdade, com $$r=0{,}07246$$:

$$
\begin{aligned}
r^2&=0{,}07246^2=0{,}00525,\\
1-r^2&=0{,}99475,\\
\frac{58}{1-r^2}&=\frac{58}{0{,}99475}=58{,}306,\\
\sqrt{58{,}306}&=7{,}636,\\
t=r\sqrt{\frac{58}{1-r^2}}&=0{,}07246\times 7{,}636=0{,}553.
\end{aligned}
$$

Na tabela t com 58 graus de liberdade, o valor que deixa 25% em cada cauda é 0,679. Como $$0{,}553<0{,}679$$, o p-valor bilateral passa de 0,50; o software dá 0,58.

### A falácia do jogador

"Essa dezena está atrasada" e "essa dezena está quente" são duas versões do mesmo erro, a falácia do jogador: supor que o globo se lembra do que já saiu. Se os sorteios são independentes, o passado não altera a chance do próximo.

### O que pode mudar: a divisão do prêmio

A chance de acertar é a mesma para qualquer combinação, mas o **valor** recebido por quem acerta depende de quantas outras pessoas marcaram a mesma combinação, porque o prêmio de cada faixa é dividido entre os ganhadores.

Sejam $$p$$ a chance de acertar, $$J$$ o prêmio da faixa e $$W$$ o número de ganhadores, contando você. Se você ganha, recebe $$J/W$$, e o retorno esperado é

$$
\mathbb{E}[\text{retorno}]=p\cdot J\cdot\mathbb{E}\!\left[\frac{1}{W}\right].
$$

Atenção: $$\mathbb{E}[1/W]$$ não é igual a $$1/\mathbb{E}[W]$$. Por exemplo, se o número de outros ganhadores $$O$$ segue uma distribuição de Poisson de média $$\lambda>0$$ e $$W=1+O$$, então

$$
\begin{aligned}
\mathbb{E}\!\left[\frac{1}{1+O}\right]
&=\sum_{j=0}^{\infty}\frac{1}{j+1}\cdot\frac{e^{-\lambda}\lambda^j}{j!}
=\sum_{j=0}^{\infty}\frac{e^{-\lambda}\lambda^j}{(j+1)!}\\
&=\frac{e^{-\lambda}}{\lambda}\sum_{j=0}^{\infty}\frac{\lambda^{j+1}}{(j+1)!}
=\frac{e^{-\lambda}}{\lambda}\left(e^{\lambda}-1\right)
=\frac{1-e^{-\lambda}}{\lambda}.
\end{aligned}
$$

No primeiro passo, $$(j+1)\cdot j!=(j+1)!$$. No segundo, multiplica-se e divide-se por $$\lambda$$. No terceiro, a soma é a série $$e^{\lambda}=\sum_{m=0}^{\infty}\lambda^m/m!$$ sem o primeiro termo ($$m=0$$, que vale 1).

Esse valor é sempre maior que $$1/(1+\lambda)$$ quando $$\lambda>0$$. Como $$\lambda>0$$ e $$1+\lambda>0$$, dá para multiplicar os dois lados por $$\lambda(1+\lambda)$$ sem mudar o sentido da desigualdade, e no último passo, multiplicar por $$e^{\lambda}>0$$:

$$
\begin{aligned}
\frac{1-e^{-\lambda}}{\lambda}>\frac{1}{1+\lambda}
&\iff (1+\lambda)(1-e^{-\lambda})>\lambda\\
&\iff 1+\lambda-(1+\lambda)e^{-\lambda}>\lambda\\
&\iff 1>(1+\lambda)e^{-\lambda}\\
&\iff e^{\lambda}>1+\lambda.
\end{aligned}
$$

A última desigualdade vale para todo $$\lambda>0$$, porque $$e^{\lambda}=1+\lambda+\lambda^2/2!+\lambda^3/3!+\dots$$ e os termos a partir de $$\lambda^2/2!$$ são positivos. O código compara os dois valores para alguns $$\lambda$$:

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
    <pre><code># Os outros ganhadores O seguem uma Poisson de média λ; a sua parte do prêmio é 1/(1 + O)
# E[1/(1 + O)] = (1 - e^(-λ))/λ, que não é igual a 1/E[1 + O] = 1/(1 + λ)
println("λ (outros ganhadores)   E[1/W]   1/E[W]")
for λ in (0.5, 1, 2, 4, 5)
    @printf("%21.1f   %6.3f   %6.3f\n", λ, (1 - exp(-λ)) / λ, 1 / (1 + λ))
end
parte(λ) = (1 - exp(-λ)) / λ
@printf("\nCom E[W] = 2 contra E[W] = 5: a razão das partes esperadas é %.2f (não 2,5)\n", parte(1) / parte(4))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">λ (outros ganhadores)   E[1/W]   1/E[W]
                  0.5    0.787    0.667
                  1.0    0.632    0.500
                  2.0    0.432    0.333
                  4.0    0.245    0.200
                  5.0    0.199    0.167
Com E[W] = 2 contra E[W] = 5: a razão das partes esperadas é 2.58 (não 2,5)</pre>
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
    <pre><code>import math

# Os outros ganhadores O seguem uma Poisson de média λ; a sua parte do prêmio é 1/(1 + O)
# E[1/(1 + O)] = (1 - e^(-λ))/λ, que não é igual a 1/E[1 + O] = 1/(1 + λ)
print("λ (outros ganhadores)   E[1/W]   1/E[W]")
for lam in (0.5, 1, 2, 4, 5):
    print(f"{lam:21.1f}   {(1 - math.exp(-lam)) / lam:6.3f}   {1 / (1 + lam):6.3f}")
parte = lambda lam: (1 - math.exp(-lam)) / lam
print(f"\nCom E[W] = 2 contra E[W] = 5: a razão das partes esperadas é {parte(1) / parte(4):.2f} (não 2,5)")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">λ (outros ganhadores)   E[1/W]   1/E[W]
                  0.5    0.787    0.667
                  1.0    0.632    0.500
                  2.0    0.432    0.333
                  4.0    0.245    0.200
                  5.0    0.199    0.167
Com E[W] = 2 contra E[W] = 5: a razão das partes esperadas é 2.58 (não 2,5)</pre>
</div>
  </div>
</div>

Se as combinações populares costumam ter $$\mathbb{E}[W]=5$$ e as pouco escolhidas $$\mathbb{E}[W]=2$$ (números ilustrativos), a parte esperada de quem acerta uma combinação pouco escolhida é cerca de 2,6 vezes maior, e não exatamente 2,5. Com $$\mathbb{E}[W]=2$$, $$\lambda=1$$, e com $$\mathbb{E}[W]=5$$, $$\lambda=4$$:

$$
\begin{aligned}
\frac{1-e^{-1}}{1}&=1-0{,}3679=0{,}6321,\\
\frac{1-e^{-4}}{4}&=\frac{1-0{,}0183}{4}=\frac{0{,}9817}{4}=0{,}2454,\\
\frac{0{,}6321}{0{,}2454}&\approx 2{,}58.
\end{aligned}
$$

A probabilidade de ganhar continua a mesma. Só muda quanto se leva quando se ganha.

Na Mega da Virada de 2025 (concurso 2955), o prêmio principal foi dividido entre 6 apostas, com R\\$ 181.892.881,09 para cada uma, R\\$ 1.091.357.286,54 no total ($$6\times 181.892.881{,}09=1.091.357.286{,}54$$). As dezenas sorteadas foram 09, 13, 21, 32, 33 e 59.

Daí vêm as recomendações comuns para quem quer reduzir a chance de dividir: evitar combinações que muita gente marca, como datas de aniversário (dezenas até 31) e desenhos no volante (sequências, colunas, diagonais). Os dados usados aqui trazem os resultados, não as apostas feitas, então não permitem medir quais combinações são populares; essas recomendações valem só na medida em que esses hábitos dos apostadores sejam reais.

---

## 4. Dá para detectar viés ou manipulação só com as frequências?

Dá para testar se os dados são **compatíveis** com um sorteio justo e para detectar desvios grandes. Não dá para provar que o sorteio é justo, nem, quando os dados destoam, dizer por quê.

A hipótese nula é

$$
H_0:\ \text{sorteios independentes, com as 60 dezenas igualmente prováveis.}
$$

Se os dados contradizem fortemente $$H_0$$, há evidência contra esse modelo. Se não contradizem, há compatibilidade com ele, o que não é uma prova de que ele vale.

### Quão grande precisa ser um viés para aparecer?

Com $$N=2500$$, cada contagem tem $$\mu=250$$ e $$\sigma=15$$ sob $$H_0$$. Suponha que uma dezena tenha chance $$0{,}11$$ por sorteio, em vez de $$0{,}10$$. A média dela passaria a

$$
\mu_1=2500\cdot 0{,}11=275,
$$

ou seja, $$\Delta=275-250=25$$ aparições acima, o que em desvios padrão é

$$
z=\frac{25}{15}\approx 1{,}67.
$$

Isso não chama atenção, ainda mais com 60 dezenas olhadas ao mesmo tempo.

Quantos sorteios seriam precisos para esse viés de 1 ponto percentual virar uma diferença de 3 desvios padrão? É preciso que

$$
N(0{,}11-0{,}10)=3\sqrt{0{,}09N}
\ \Rightarrow\ 0{,}01N=0{,}9\sqrt{N}
\ \Rightarrow\ \sqrt{N}=90
\ \Rightarrow\ N=8100.
$$

Mais que o dobro do histórico inteiro da Mega-Sena. E 8.100 sorteios ainda não garantiriam a detecção. Sob $$H_0$$, com $$N=8100$$,

$$
\mu_0=8100\times 0{,}1=810,\qquad \sigma=\sqrt{8100\times 0{,}1\times 0{,}9}=\sqrt{729}=27,
$$

e o limite de 3 desvios padrão fica em $$810+3\times 27=891$$. Com o viés, a média passa a $$\mu_1=8100\times 0{,}11=891$$, exatamente o limite: o desvio **esperado** é de 3 desvios padrão, e a contagem da dezena viciada fica acima ou abaixo do limite quase com a mesma chance. A binomial, calculada pelo software, dá $$P(X_k\ge 891)\approx 0{,}505$$ com $$p=0{,}11$$: o viés apareceria em só cerca de metade dos históricos. Olhando as 60 dezenas ao mesmo tempo, o limite teria de ser mais alto (por causa das comparações múltiplas), e o número de sorteios, maior ainda.

### O teste qui-quadrado, e um ajuste necessário

O teste qui-quadrado de aderência compara as contagens observadas $$O_i$$ com as esperadas $$E_i$$:

$$
X^2=\sum_i\frac{(O_i-E_i)^2}{E_i}.
$$

Como exemplo didático, agrupe as dezenas em 6 classes de 10 (1–10, 11–20, …, 51–60). Em $$N=2500$$ sorteios saem $$6N=15.000$$ dezenas, e o esperado por classe é $$15.000/6=2500$$. Com as contagens hipotéticas 2600, 2450, 2520, 2400, 2520 e 2510:

$$
X^2=\frac{100^2}{2500}+\frac{50^2}{2500}+\frac{20^2}{2500}+\frac{100^2}{2500}+\frac{20^2}{2500}+\frac{10^2}{2500}
=4+1+0{,}16+4+0{,}16+0{,}04=9{,}36.
$$

Aqui entra um detalhe que costuma passar despercebido. A tabela usual do qui-quadrado, com $$k-1$$ graus de liberdade, supõe que cada dezena sorteada é independente das outras, como se as bolas voltassem ao globo. Na Mega-Sena, as 6 dezenas de um sorteio são distintas, e isso deixa as contagens um pouco menos variáveis: quando uma dezena sai, as outras perdem uma vaga. As contas, passo a passo:

**1. A covariância entre duas dezenas num sorteio.** Sejam $$j$$ e $$k$$ duas dezenas diferentes. Pela regra da multiplicação, a chance de as duas saírem no mesmo sorteio é a chance de $$j$$ sair, $$6/60$$, vezes a chance de $$k$$ estar entre as outras 5 dezenas sorteadas, escolhidas entre as 59 que sobraram, $$5/59$$:

$$
P(j\text{ e }k)=\frac{6}{60}\cdot\frac{5}{59}=\frac{30}{3.540}=\frac{1}{118}.
$$

A covariância das variáveis indicadoras é

$$
\begin{aligned}
\mathrm{Cov}(I_{n,j},I_{n,k})&=P(j\text{ e }k)-P(j)\,P(k)=\frac{1}{118}-\frac{1}{100}\\
&=\frac{100-118}{11.800}=\frac{-18}{11.800}=-\frac{9}{5.900}\approx-0{,}001525,
\end{aligned}
$$

que é o mesmo que $$-p(1-p)/59=-0{,}09/59$$. Em $$N$$ sorteios independentes, as covariâncias se somam, e duas contagens diferentes têm covariância $$-Np(1-p)/59$$.

**2. A média de $$X^2$$.** Cada parcela de $$X^2$$ tem esperança

$$
\mathbb{E}\!\left[\frac{(X_k-Np)^2}{Np}\right]=\frac{\mathrm{Var}(X_k)}{Np}=\frac{Np(1-p)}{Np}=1-p=0{,}9.
$$

Pela linearidade da esperança, as 60 parcelas somam $$\mathbb{E}[X^2]=60\times 0{,}9=54$$. A distribuição $$\chi^2_{59}$$ da tabela tem média 59.

**3. O fator 54/59.** Se as bolas voltassem ao globo, as $$6N$$ dezenas sairiam uma a uma, independentes, e as contagens seguiriam uma distribuição multinomial. Por sorteio, a variância de uma contagem e a covariância entre duas seriam

$$
6\cdot\frac{1}{60}\cdot\frac{59}{60}=\frac{59}{600}
\qquad\text{e}\qquad
-6\cdot\frac{1}{60}\cdot\frac{1}{60}=-\frac{1}{600}.
$$

Sem reposição, como na Mega-Sena, elas são $$0{,}09=\tfrac{54}{600}$$ e $$-\tfrac{9}{5.900}$$. As duas razões são iguais:

$$
\frac{54}{600}\div\frac{59}{600}=\frac{54}{59},\qquad
\frac{9}{5.900}\div\frac{1}{600}=\frac{9\cdot 600}{5.900}=\frac{5.400}{5.900}=\frac{54}{59}.
$$

Toda a matriz de covariâncias é a da multinomial multiplicada por $$54/59$$. Por isso $$X^2$$ se comporta como $$\tfrac{54}{59}\chi^2_{59}$$, cuja média é $$\tfrac{54}{59}\times 59=54$$, de acordo com o passo 2. O fator é a correção de população finita de uma amostra de 6 bolas tiradas de 60, $$(60-6)/(60-1)=54/59$$, e por isso vale também para as 6 classes: com reposição, a contagem de uma classe num sorteio teria variância $$6\cdot\tfrac{1}{6}\cdot\tfrac{5}{6}=\tfrac{5}{6}$$; sem reposição, tem $$\tfrac{5}{6}\cdot\tfrac{54}{59}$$.

O teste correto divide $$X^2$$ por $$54/59$$, isto é, multiplica por $$59/54$$, antes de consultar a tabela. No exemplo,

$$
9{,}36\times\frac{59}{54}=\frac{552{,}24}{54}\approx 10{,}23.
$$

Na tabela do qui-quadrado com 5 graus de liberdade, os valores críticos são 9,236 (p = 0,10) e 11,070 (p = 0,05). Como 10,23 fica entre eles, o p-valor fica entre 0,05 e 0,10; o software dá p ≈ 0,069. Sem o ajuste, 9,36 também fica entre os dois valores críticos, e o software dá p ≈ 0,096. Em nenhum dos dois casos há evidência forte contra $$H_0$$, mas o ajuste conta.

### O teste com os dados reais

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
    <pre><code># Qui-quadrado de aderência com as 60 dezenas
function qui2(d)
    n = size(d, 1)
    f = [count(==(k), d) for k in 1:60]
    sum((f .- n * p) .^ 2 ./ (n * p))
end

# As 6 dezenas de um sorteio são distintas: o qui-quadrado usual sai multiplicado por 54/59
fator = 54 / 59
partes = [("Concursos 1 a $N", dezenas), ("1 a $metade", dezenas[1:metade, :]),
          ("$(metade + 1) a $N", dezenas[metade+1:end, :]), ("1 a 1000", dezenas[1:1000, :]),
          ("1001 a 2000", dezenas[1001:2000, :]), ("2001 a $N", dezenas[2001:end, :])]
println("Período               X²    X²/fator     p   p sem a correção")
for (nome, d) in partes
    x = qui2(d)
    @printf("%-17s %6.2f %10.2f %7.4f %9.4f\n", nome, x, x / fator, ccdf(Chisq(59), x / fator), ccdf(Chisq(59), x))
end

# Conferência por simulação: 2000 históricos justos de N sorteios
function sorteia(rng, N)
    d = zeros(Int, N, 6)
    for i in 1:N
        d[i, :] = randperm(rng, 60)[1:6]
    end
    d
end
rng = Xoshiro(59)
sim = [qui2(sorteia(rng, N)) for _ in 1:2000]
@printf("\nSimulação: média de X² = %.1f (teoria: 54)   fração com X² ≥ %.2f: %.4f\n",
        mean(sim), qui2(dezenas), mean(sim .&gt;= qui2(dezenas)))

# O exemplo didático com 6 classes de 10 dezenas
O = [2600, 2450, 2520, 2400, 2520, 2510]
x = sum((O .- 2500) .^ 2 ./ 2500)
@printf("\nExemplo com 6 classes: X² = %.2f   corrigido = %.2f   p = %.3f\n", x, x / fator, ccdf(Chisq(5), x / fator))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Período               X²    X²/fator     p   p sem a correção
Concursos 1 a 2955  79.06      86.38  0.0116    0.0417
1 a 1477           55.66      60.81  0.4105    0.5995
1478 a 2955        92.08     100.61  0.0006    0.0038
1 a 1000           64.20      70.14  0.1519    0.2993
1001 a 2000        58.48      63.89  0.3086    0.4946
2001 a 2955        87.70      95.82  0.0017    0.0090
Simulação: média de X² = 54.1 (teoria: 54)   fração com X² ≥ 79.06: 0.0135
Exemplo com 6 classes: X² = 9.36   corrigido = 10.23   p = 0.069</pre>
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
    <pre><code>from scipy.stats import chi2

# Qui-quadrado de aderência com as 60 dezenas
def qui2(d):
    n = len(d)
    f = np.bincount(np.ravel(d), minlength=61)[1:]
    return np.sum((f - n * p) ** 2 / (n * p))

# As 6 dezenas de um sorteio são distintas: o qui-quadrado usual sai multiplicado por 54/59
fator = 54 / 59
partes = [(f"Concursos 1 a {N}", dezenas), (f"1 a {metade}", dezenas[:metade]),
          (f"{metade + 1} a {N}", dezenas[metade:]), ("1 a 1000", dezenas[:1000]),
          ("1001 a 2000", dezenas[1000:2000]), (f"2001 a {N}", dezenas[2000:])]
print("Período               X²    X²/fator     p   p sem a correção")
for nome, d in partes:
    x = qui2(d)
    print(f"{nome:&lt;17s} {x:6.2f} {x / fator:10.2f} {chi2.sf(x / fator, 59):7.4f} {chi2.sf(x, 59):9.4f}")

# Conferência por simulação: 2000 históricos justos de N sorteios
rng = np.random.default_rng(59)
sim = np.array([qui2(rng.random((N, 60)).argpartition(6, axis=1)[:, :6] + 1) for _ in range(2000)])
print(f"\nSimulação: média de X² = {sim.mean():.1f} (teoria: 54)   "
      f"fração com X² ≥ {qui2(dezenas):.2f}: {np.mean(sim &gt;= qui2(dezenas)):.4f}")

# O exemplo didático com 6 classes de 10 dezenas
O = np.array([2600, 2450, 2520, 2400, 2520, 2510])
x = np.sum((O - 2500) ** 2 / 2500)
print(f"\nExemplo com 6 classes: X² = {x:.2f}   corrigido = {x / fator:.2f}   p = {chi2.sf(x / fator, 5):.3f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Período               X²    X²/fator     p   p sem a correção
Concursos 1 a 2955  79.06      86.38  0.0116    0.0417
1 a 1477           55.66      60.81  0.4105    0.5995
1478 a 2955        92.08     100.61  0.0006    0.0038
1 a 1000           64.20      70.14  0.1519    0.2993
1001 a 2000        58.48      63.89  0.3086    0.4946
2001 a 2955        87.70      95.82  0.0017    0.0090
Simulação: média de X² = 54.0 (teoria: 54)   fração com X² ≥ 79.06: 0.0095
Exemplo com 6 classes: X² = 9.36   corrigido = 10.23   p = 0.069</pre>
</div>
  </div>
</div>

Com as 60 dezenas e os 2.955 concursos, a soma dos 60 quadrados $$(X_k-295{,}5)^2$$ dá 23.363, e

$$
X^2=\frac{23.363}{295{,}5}=79{,}06,\qquad 79{,}06\times\frac{59}{54}=\frac{4.664{,}5}{54}=86{,}38.
$$

Com 59 graus de liberdade, os valores críticos são 77,93 (p = 0,05) e 87,17 (p = 0,01). Como 86,38 fica entre eles, o p-valor fica entre 0,01 e 0,05; o software dá **p ≈ 0,012**. A simulação de 2.000 históricos justos, que não depende do ajuste, concorda: só cerca de 1% deles chega a um $$X^2$$ tão alto.

Esse é o teste natural para a pergunta do post, e ele diz que o histórico é **pouco compatível** com 60 dezenas exatamente equiprováveis e sorteios independentes. Um p de 0,012 acontece por acaso em cerca de 1 a cada 86 históricos justos ($$1/0{,}0116\approx 86$$). É raro, mas não impossível.

Dividindo o histórico, o desvio aparece concentrado nos concursos mais recentes: a primeira metade (concursos 1 a 1477, de 1996 a março de 2013) tem p ≈ 0,41, e a segunda (1478 a 2955, de março de 2013 a 2026) tem p ≈ 0,0006. Em blocos de 1.000 concursos, o quadro é o mesmo: p ≈ 0,15 e 0,31 nos dois primeiros e p ≈ 0,002 nos concursos 2001 a 2955 (de 2018 em diante).

Três cuidados ao ler esses números:

- **Os cortes vieram depois de olhar os dados.** Testar vários pedaços do histórico é uma forma de comparações múltiplas: entre muitos cortes possíveis, algum sempre parece mais estranho. O p do histórico completo é o que vale como teste; os cortes servem para descrever onde está o desvio.
- **O teste não diz a causa.** Diferenças físicas mínimas entre as bolas, mudanças de equipamento ou de procedimento ao longo de 30 anos e o puro acaso são todas compatíveis com o mesmo $$X^2$$. Nada nos dados aponta para manipulação, e distinguir entre essas explicações exige informação que as frequências não têm, como auditorias e registros do procedimento.
- **O jeito certo de confirmar é com dados novos.** Uma hipótese tirada destes dados (por exemplo, "as dezenas mais frequentes desde 2013 continuarão mais frequentes") precisa ser testada em concursos posteriores ao 2955, e não nos mesmos que a sugeriram.

E mesmo que exista um viés real, ele é pequeno demais para ser aproveitado. Se a dezena 10 tivesse de fato chance de 11,7% por sorteio (a frequência observada, $$345/2955$$), uma aposta com ela acertaria a sena algo como 17% mais vezes que as outras ($$0{,}1168/0{,}1\approx 1{,}17$$). Só 43,79% da arrecadação da Mega-Sena vira prêmio. Mesmo aplicando esse ganho de 17% a todas as faixas, e não só à sena, o retorno esperado passaria a cerca de $$43{,}79\%\times 1{,}17\approx 51\%$$ do valor apostado: continuaria bem abaixo do que se aposta.

### Limitações

Mesmo quando os testes não acusam nada:
- pode haver um viés pequeno demais para o tamanho do histórico, como o de 1 ponto percentual acima;
- um desvio que muda com o tempo é difícil de flagrar só com frequências totais;
- quem faz muitos testes encontra resultados "significativos" por acaso, a menos que corrija para comparações múltiplas (com Bonferroni ou controlando a [taxa de falsas descobertas](/bh-fdr-contraexemplo/), por exemplo).

Sinais realmente fortes seriam desvios grandes que se repetem em períodos diferentes, p-valores minúsculos que resistem a essas correções e padrões que se confirmam em dados novos.

---

## 5. Quanto vale uma aposta de 20 dezenas?

A Mega-Sena aceita apostas de 6 a 20 dezenas. Antes das contas, vale entender por que elas são contas de **contagem**, e onde a probabilidade entra.

### Contar resultados: onde entra a probabilidade

Um sorteio da Mega-Sena tem um número finito de resultados possíveis. Se todos são igualmente prováveis, a probabilidade de um evento é a fração dos resultados em que ele acontece:

$$
P(\text{evento})=\frac{\text{número de resultados favoráveis}}{\text{número de resultados possíveis}}.
$$

Essa é a definição clássica de probabilidade, e ela divide o trabalho em duas partes. A **contagem** é combinatória: quantos resultados existem e quantos são favoráveis. A **probabilidade** entra pela hipótese de que todos os resultados têm a mesma chance. Essa hipótese não vem da matemática, e sim do sorteio: bolas iguais, globo bem misturado, procedimento honesto. É justamente o que o teste qui-quadrado da seção 4 põe à prova com os dados. Se ela falhasse, as contagens desta seção continuariam certas, mas deixariam de ser probabilidades.

**Por que combinações, e não sequências.** As bolas saem uma de cada vez. Contando a ordem, a primeira pode ser qualquer uma das 60, a segunda qualquer uma das 59 restantes, e assim por diante:

$$
\begin{aligned}
60\cdot 59&=3.540\\
3.540\cdot 58&=205.320\\
205.320\cdot 57&=11.703.240\\
11.703.240\cdot 56&=655.381.440\\
655.381.440\cdot 55&=36.045.979.200.
\end{aligned}
$$

São 36.045.979.200 sequências. Mas o prêmio depende só de **quais** dezenas saíram, e não da ordem. Cada conjunto de 6 dezenas aparece em $$6!=6\cdot5\cdot4\cdot3\cdot2\cdot1=720$$ sequências: 6 escolhas para a dezena que sai primeiro, 5 para a segunda, e assim por diante. Então o número de resultados que importam é

$$
\frac{36.045.979.200}{720}=50.063.860=\binom{60}{6},
$$

o número de combinações de 6 dezenas entre 60. Se todas as sequências têm a mesma chance, todas as combinações também têm, porque cada uma corresponde ao mesmo número de sequências, 720. A chance de cada combinação é $$1/50.063.860$$.

### A sena com 20 dezenas

Uma aposta de 20 dezenas cobre todas as $$\binom{20}{6}$$ combinações de 6 dentro delas. A chance de acertar a sena com ela é

$$
p_{20}=\frac{\binom{20}{6}}{\binom{60}{6}}.
$$

**O numerador:**

$$
\begin{aligned}
\binom{20}{6}
&=\frac{20\cdot19\cdot18\cdot17\cdot16\cdot15}{6\cdot5\cdot4\cdot3\cdot2\cdot1} \\
&=\frac{20}{5}\cdot19\cdot\frac{18}{6}\cdot17\cdot\frac{16}{4}\cdot\frac{15}{3}\cdot\frac{1}{2\cdot1} \\
&=\frac{4\cdot19\cdot3\cdot17\cdot4\cdot5}{2}=\frac{77.520}{2}=38.760.
\end{aligned}
$$

**O denominador:**

$$
\begin{aligned}
\binom{60}{6}
&=\frac{60\cdot59\cdot58\cdot57\cdot56\cdot55}{6\cdot5\cdot4\cdot3\cdot2\cdot1} \\
&=\frac{60}{6}\cdot59\cdot\frac{58}{2}\cdot\frac{57}{3}\cdot\frac{56}{4}\cdot\frac{55}{5}
=10\cdot59\cdot29\cdot19\cdot14\cdot11=50.063.860.
\end{aligned}
$$

**A probabilidade:**

$$
p_{20}=\frac{38.760}{50.063.860}=\frac{102}{131.747}\approx 0{,}000774\ (0{,}0774\%),
\qquad \frac{1}{p_{20}}=\frac{131.747}{102}\approx 1291{,}6.
$$

É **1 chance em cerca de 1.292**. O preço acompanha o número de combinações: a aposta simples, de 6 dezenas, custa R\\$ 6,00, e a de 20 dezenas custa $$38.760\times 6=$$ R\\$ 232.560,00.

**Outro caminho: a regra da multiplicação.** Para acertar a sena com 20 dezenas, as 6 bolas sorteadas têm de cair todas entre as 20 marcadas. A primeira cai entre elas com chance $$20/60$$. Dado isso, a segunda tem de cair entre as 19 marcadas que sobraram, entre 59 bolas, com chance $$19/59$$, e assim por diante. Pela regra da multiplicação,

$$
p_{20}=\frac{20}{60}\cdot\frac{19}{59}\cdot\frac{18}{58}\cdot\frac{17}{57}\cdot\frac{16}{56}\cdot\frac{15}{55}
=\frac{20\cdot19\cdot18\cdot17\cdot16\cdot15}{60\cdot59\cdot58\cdot57\cdot56\cdot55}.
$$

O denominador é o número de sequências, 36.045.979.200, e o numerador sai do mesmo jeito:

$$
\begin{aligned}
20\cdot 19&=380\\
380\cdot 18&=6.840\\
6.840\cdot 17&=116.280\\
116.280\cdot 16&=1.860.480\\
1.860.480\cdot 15&=27.907.200.
\end{aligned}
$$

Dividindo em cima e embaixo por $$6!=720$$,

$$
p_{20}=\frac{27.907.200}{36.045.979.200}=\frac{38.760}{50.063.860},
$$

a mesma fração da contagem: o numerador conta as sequências favoráveis, e o denominador, todas. Com uma aposta simples, de 6 dezenas, o mesmo raciocínio dá

$$
p_6=\frac{6}{60}\cdot\frac{5}{59}\cdot\frac{4}{58}\cdot\frac{3}{57}\cdot\frac{2}{56}\cdot\frac{1}{55}=\frac{720}{36.045.979.200}=\frac{1}{50.063.860}.
$$

### Quina e quadra

Para a quina e a quadra, a conta usa a distribuição hipergeométrica. Seja $$X$$ o número de dezenas sorteadas que caem entre as $$n$$ marcadas. Então

$$
X\sim\text{Hipergeométrica}(60,\ 6,\ n),\qquad
P(X=j)=\frac{\binom{6}{j}\binom{54}{n-j}}{\binom{60}{n}}.
$$

A fórmula é, de novo, uma contagem dividida por outra. Olhando do lado da aposta: entre as $$\binom{60}{n}$$ maneiras de marcar $$n$$ dezenas, as que têm exatamente $$j$$ das 6 sorteadas escolhem essas $$j$$ entre as 6, de $$\binom{6}{j}$$ maneiras, e as outras $$n-j$$ entre as 54 não sorteadas, de $$\binom{54}{n-j}$$ maneiras; cada escolha de um lado combina com cada escolha do outro, e por isso os dois números se multiplicam. Olhando do lado do sorteio, com a aposta fixa: entre os $$\binom{60}{6}$$ resultados, os que acertam $$j$$ têm $$j$$ dezenas entre as $$n$$ marcadas e $$6-j$$ entre as $$60-n$$ não marcadas:

$$
P(X=j)=\frac{\binom{n}{j}\binom{60-n}{6-j}}{\binom{60}{6}}.
$$

As duas formas dão sempre o mesmo número, para todo número de acertos $$j$$ de 0 até o menor entre 6 e $$n$$, e a segunda deixa as contas à mão menores.

O bloco abaixo calcula, para cada tamanho de aposta, o preço e as chances de sena ($$X=6$$), quina ($$X=5$$) e quadra ($$X=4$$). A tabela coincide com a que a Caixa publica na página da Mega-Sena.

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
    <pre><code># X = quantas das 6 sorteadas caem entre as n dezenas marcadas: Hipergeométrica(6, 54, n)
println("Dezenas   Preço (R\$)   Sena: 1 em   Quina: 1 em   Quadra: 1 em")
for n in 6:20
    H = Hypergeometric(6, 54, n)
    @printf("%7d %12d %12.0f %13.0f %14.0f\n", n, 6 * binomial(n, 6), 1 / pdf(H, 6), 1 / pdf(H, 5), 1 / pdf(H, 4))
end

# Probabilidades exatas da aposta de 20 dezenas
P(k) = binomial(6, k) * binomial(54, 20 - k) // binomial(60, 20)
println("\nk   P(X = k) com 20 dezenas")
for k in 0:6
    @printf("%d   %-14s = %.8f\n", k, string(numerator(P(k)), "/", denominator(P(k))), float(P(k)))
end

# Quantas combinações de 6 premiadas há dentro da aposta, para cada X
println("\nX   senas   quinas   quadras")
for j in 4:6
    @printf("%d %7d %8d %9d\n", j, binomial(j, 6) * binomial(20 - j, 0),
            binomial(j, 5) * binomial(20 - j, 1), binomial(j, 4) * binomial(20 - j, 2))
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Dezenas   Preço (R$)   Sena: 1 em   Quina: 1 em   Quadra: 1 em
      6            6     50063860        154518           2332
      7           42      7151980         44981           1038
      8          168      1787995         17192            539
      9          504       595998          7791            312
     10         1260       238399          3973            195
     11         2772       108363          2211            129
     12         5544        54182          1317             90
     13        10296        29175           828             65
     14        18018        16671           544             48
     15        30030        10003           370             37
     16        48048         6252           260             29
     17        74256         4045           188             23
     18       111384         2697           139             19
     19       162792         1845           105             16
     20       232560         1292            81             13
k   P(X = k) com 20 dezenas
0   1443/18821     = 0.07666968
1   34632/131747   = 0.26286747
2   45695/131747   = 0.34683902
3   29640/131747   = 0.22497666
4   9945/131747    = 0.07548559
5   1632/131747    = 0.01238738
6   102/131747     = 0.00077421
X   senas   quinas   quadras
4       0        0       120
5       0       15       525
6       1       84      1365</pre>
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
from scipy.stats import hypergeom

# X = quantas das 6 sorteadas caem entre as n dezenas marcadas: Hipergeométrica(60, 6, n)
print("Dezenas   Preço (R$)   Sena: 1 em   Quina: 1 em   Quadra: 1 em")
for n in range(6, 21):
    H = hypergeom(60, 6, n)
    print(f"{n:7d} {6 * comb(n, 6):12d} {1 / H.pmf(6):12.0f} {1 / H.pmf(5):13.0f} {1 / H.pmf(4):14.0f}")

# Probabilidades exatas da aposta de 20 dezenas
P = lambda k: Fraction(comb(6, k) * comb(54, 20 - k), comb(60, 20))
print("\nk   P(X = k) com 20 dezenas")
for k in range(7):
    print(f"{k}   {str(P(k)):&lt;14s} = {float(P(k)):.8f}")

# Quantas combinações de 6 premiadas há dentro da aposta, para cada X
print("\nX   senas   quinas   quadras")
for j in range(4, 7):
    print(f"{j} {comb(j, 6) * comb(20 - j, 0):7d} {comb(j, 5) * comb(20 - j, 1):8d} {comb(j, 4) * comb(20 - j, 2):9d}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Dezenas   Preço (R$)   Sena: 1 em   Quina: 1 em   Quadra: 1 em
      6            6     50063860        154518           2332
      7           42      7151980         44981           1038
      8          168      1787995         17192            539
      9          504       595998          7791            312
     10         1260       238399          3973            195
     11         2772       108363          2211            129
     12         5544        54182          1317             90
     13        10296        29175           828             65
     14        18018        16671           544             48
     15        30030        10003           370             37
     16        48048         6252           260             29
     17        74256         4045           188             23
     18       111384         2697           139             19
     19       162792         1845           105             16
     20       232560         1292            81             13
k   P(X = k) com 20 dezenas
0   1443/18821     = 0.07666968
1   34632/131747   = 0.26286747
2   45695/131747   = 0.34683902
3   29640/131747   = 0.22497666
4   9945/131747    = 0.07548559
5   1632/131747    = 0.01238738
6   102/131747     = 0.00077421
X   senas   quinas   quadras
4       0        0       120
5       0       15       525
6       1       84      1365</pre>
</div>
  </div>
</div>

As contas à mão, pela forma do lado do sorteio. Com uma aposta simples, de 6 dezenas, usando $$\binom{54}{2}=\frac{54\cdot53}{2}=1431$$ e $$\binom{6}{4}=\binom{6}{2}=\frac{6\cdot5}{2}=15$$:

$$
\begin{aligned}
P(\text{quina})&=\frac{\binom{6}{5}\binom{54}{1}}{\binom{60}{6}}=\frac{6\cdot 54}{50.063.860}=\frac{324}{50.063.860}\approx\frac{1}{154.518},\\
P(\text{quadra})&=\frac{\binom{6}{4}\binom{54}{2}}{\binom{60}{6}}=\frac{15\cdot 1431}{50.063.860}=\frac{21.465}{50.063.860}\approx\frac{1}{2332}.
\end{aligned}
$$

Com 20 dezenas, as 40 não marcadas fazem o papel das 54:

$$
\begin{aligned}
\binom{20}{5}&=\frac{20\cdot19\cdot18\cdot17\cdot16}{5\cdot4\cdot3\cdot2\cdot1}=\frac{1.860.480}{120}=15.504,\\
\binom{20}{4}&=\frac{20\cdot19\cdot18\cdot17}{4\cdot3\cdot2\cdot1}=\frac{116.280}{24}=4845,\\
\binom{40}{2}&=\frac{40\cdot39}{2}=780,
\end{aligned}
$$

e então

$$
\begin{aligned}
P(X=5)&=\frac{15.504\cdot 40}{50.063.860}=\frac{620.160}{50.063.860}=\frac{1632}{131.747}\approx 0{,}0124\ (1{,}24\%),\\
P(X=4)&=\frac{4845\cdot 780}{50.063.860}=\frac{3.779.100}{50.063.860}=\frac{9945}{131.747}\approx 0{,}0755\ (7{,}55\%).
\end{aligned}
$$

As frações foram simplificadas dividindo em cima e embaixo por 380, e são as mesmas da saída do código, que usou a forma do lado da aposta. Elas dão 1 em $$131.747/1632\approx 80{,}7$$ para a quina e 1 em $$131.747/9945\approx 13{,}2$$ para a quadra; a tabela arredonda para 81 e 13. Para a sena, $$P(X=6)=102/131.747\approx 0{,}077\%$$.

Quantos prêmios uma aposta de 20 dezenas contém também é uma contagem. Se ela acerta 5 dezenas, uma combinação de 6 dentro dela é quina quando tem as 5 sorteadas e mais uma das 15 marcadas que não saíram, e é quadra quando tem 4 das 5 sorteadas e 2 das 15:

$$
\text{quinas}=\binom{5}{5}\binom{15}{1}=1\cdot 15=15,\qquad
\text{quadras}=\binom{5}{4}\binom{15}{2}=5\cdot 105=525.
$$

Se acerta as 6, as marcadas que não saíram são 14:

$$
\text{sena}=\binom{6}{6}=1,\qquad
\text{quinas}=\binom{6}{5}\binom{14}{1}=6\cdot 14=84,\qquad
\text{quadras}=\binom{6}{4}\binom{14}{2}=15\cdot 91=1365.
$$

Se acerta 4, são $$\binom{4}{4}\binom{16}{2}=1\cdot 120=120$$ quadras.

### Várias apostas simples ou uma aposta com mais dezenas?

Uma dúvida comum: com o mesmo dinheiro, dá mais chance fazer várias apostas simples, de 6 dezenas, ou uma aposta só, com mais dezenas? Por exemplo, com R\\$ 42,00 dá para fazer 7 apostas simples ($$7\times 6=42$$) ou uma aposta de 7 dezenas, que custa $$6\times\binom{7}{6}=6\times 7=$$ R\\$ 42,00 pela tabela acima.

**A sena.** Uma aposta de $$n$$ dezenas equivale às $$\binom{n}{6}$$ apostas simples que dá para formar com as suas dezenas. Ela acerta a sena quando as 6 dezenas sorteadas estão entre as $$n$$ marcadas, isto é, quando o resultado é uma dessas combinações. Por isso a chance é $$\binom{n}{6}/\binom{60}{6}$$, e o preço, $$\binom{n}{6}\times$$ R\\$ 6,00.

Agora, $$x$$ apostas simples **diferentes** no mesmo concurso. Os eventos "a aposta $$i$$ acerta a sena" são mutuamente exclusivos: o sorteio dá um único resultado, e ele coincide com no máximo uma das apostas. Então as chances se somam, sem nada a descontar:

$$
P(\text{sena com } x \text{ apostas simples diferentes})=\underbrace{\frac{1}{\binom{60}{6}}+\cdots+\frac{1}{\binom{60}{6}}}_{x\ \text{parcelas}}=\frac{x}{\binom{60}{6}}.
$$

Nos dois casos, a chance da sena é o número de combinações diferentes de 6 dezenas que você pagou, dividido por 50.063.860, e cada combinação custa R\\$ 6,00. Com o mesmo dinheiro, a chance é **a mesma**. No exemplo de R\\$ 42,00, tanto as 7 apostas simples quanto a aposta de 7 dezenas dão

$$
\frac{7}{50.063.860}=\frac{1}{7.151.980},
$$

o mesmo valor da tabela. A pergunta "$$x$$ apostas de 6 dezenas dão mais chance que uma aposta de $$n$$ dezenas?" se resume a comparar $$x$$ com $$\binom{n}{6}$$. Quem compra mais combinações tem mais chance, e paga mais na mesma proporção. Uma aposta de 8 dezenas, por exemplo, contém $$\binom{8}{6}=\frac{8\cdot 7}{2}=28$$ combinações e custa $$28\times 6=$$ R\\$ 168,00, o mesmo que 28 apostas simples diferentes, com a mesma chance de sena. A única forma de perder chance é repetir uma aposta simples: duas apostas iguais contam como uma combinação só (seção 6).

**Quina e quadra: a média é a mesma, a distribuição não.** Nas faixas menores, a forma de apostar faz diferença. Para ver qual, compare as duas maneiras de gastar R\\$ 42,00, com as 7 apostas simples escolhidas sem nenhuma dezena em comum (elas ocupam 42 das 60 dezenas).

*Aposta de 7 dezenas.* Pela forma do lado do sorteio, com $$n=7$$ dezenas marcadas e $$60-7=53$$ não marcadas, e usando $$\binom{7}{5}=\binom{7}{2}=\frac{7\cdot 6}{2}=21$$, $$\binom{7}{4}=\binom{7}{3}=\frac{7\cdot 6\cdot 5}{3\cdot 2\cdot 1}=35$$ e $$\binom{53}{2}=\frac{53\cdot 52}{2}=1378$$:

$$
\begin{aligned}
P(X=6)&=\frac{\binom{7}{6}\binom{53}{0}}{\binom{60}{6}}=\frac{7\cdot 1}{50.063.860}=\frac{7}{50.063.860},\\
P(X=5)&=\frac{\binom{7}{5}\binom{53}{1}}{\binom{60}{6}}=\frac{21\cdot 53}{50.063.860}=\frac{1113}{50.063.860},\\
P(X=4)&=\frac{\binom{7}{4}\binom{53}{2}}{\binom{60}{6}}=\frac{35\cdot 1378}{50.063.860}=\frac{48.230}{50.063.860}.
\end{aligned}
$$

Os prêmios dentro da aposta se contam como na de 20 dezenas. Com 6 acertos, sobra 1 dezena marcada que não saiu: são 1 sena, $$\binom{6}{5}\binom{1}{1}=6$$ quinas e nenhuma quadra, porque uma quadra precisaria de 2 dezenas não sorteadas. Com 5 acertos, sobram 2: $$\binom{5}{5}\binom{2}{1}=2$$ quinas e $$\binom{5}{4}\binom{2}{2}=5$$ quadras. Com 4 acertos, sobram 3: $$\binom{4}{4}\binom{3}{2}=3$$ quadras. Então

$$
\begin{aligned}
P(\text{pelo menos uma quina})&=P(X=5)+P(X=6)=\frac{1113+7}{50.063.860}=\frac{1120}{50.063.860},\\
P(\text{pelo menos uma quadra})&=P(X=4)+P(X=5)=\frac{48.230+1113}{50.063.860}=\frac{49.343}{50.063.860},\\
\mathbb{E}[\text{quinas}]&=2\cdot\frac{1113}{50.063.860}+6\cdot\frac{7}{50.063.860}=\frac{2226+42}{50.063.860}=\frac{2268}{50.063.860},\\
\mathbb{E}[\text{quadras}]&=3\cdot\frac{48.230}{50.063.860}+5\cdot\frac{1113}{50.063.860}=\frac{144.690+5565}{50.063.860}=\frac{150.255}{50.063.860}.
\end{aligned}
$$

*Sete apostas simples sem dezenas em comum.* Duas dessas apostas não podem fazer quina no mesmo sorteio: cada uma precisaria de 5 dezenas sorteadas só suas, 10 ao todo, e o sorteio tem 6. Pelo mesmo motivo, não podem fazer duas quadras ($$4+4=8$$), nem uma quina e uma sena. Os eventos "a aposta $$i$$ faz quina" são mutuamente exclusivos, e as chances se somam, como na sena. Com $$P(\text{quina})=324/50.063.860$$ e $$P(\text{quadra})=21.465/50.063.860$$ para cada aposta simples:

$$
\begin{aligned}
P(\text{pelo menos uma quina})&=7\cdot\frac{324}{50.063.860}=\frac{2268}{50.063.860},\\
P(\text{pelo menos uma quadra})&=7\cdot\frac{21.465}{50.063.860}=\frac{150.255}{50.063.860}.
\end{aligned}
$$

Como no máximo uma aposta faz quina em cada sorteio, o número de quinas é 0 ou 1, e a média é igual à chance: $$2268/50.063.860$$. O mesmo vale para as quadras.

| R\\$ 42,00 em… | 7 apostas simples sem dezenas em comum | 1 aposta de 7 dezenas |
|---|---|---|
| Chance da sena | 1 em 7.151.980 | 1 em 7.151.980 |
| Chance de pelo menos uma quina | 2.268 em 50.063.860 (1 em 22.074) | 1.120 em 50.063.860 (1 em 44.700) |
| Média de quinas por sorteio | 2.268/50.063.860 | 2.268/50.063.860 |
| Chance de pelo menos uma quadra | 150.255 em 50.063.860 (1 em 333) | 49.343 em 50.063.860 (1 em 1.015) |
| Média de quadras por sorteio | 150.255/50.063.860 | 150.255/50.063.860 |

As médias coincidem pela linearidade da esperança: cada uma das 7 combinações pagas é quina com chance $$324/50.063.860$$, estejam elas espalhadas ou juntas numa aposta só, e $$7\times 324=2268$$. O que muda é como os prêmios chegam. A aposta de 7 dezenas só faz quina quando acerta 5 ou 6 dezenas, e aí leva 2 ou 6 quinas de uma vez. As apostas espalhadas fazem quina com frequência cerca de duas vezes maior ($$2268/1120\approx 2{,}03$$) e quadra com frequência cerca de três vezes maior ($$150.255/49.343\approx 3{,}05$$), mas um prêmio de cada vez. É o mesmo fenômeno do bolão da seção 7: concentrar as dezenas não muda o número médio de prêmios, só os junta em menos sorteios. Para a quina, nem é preciso que as apostas simples não tenham dezenas em comum: se cada par divide no máximo 3 dezenas, duas delas também não fazem quina juntas, porque para isso as 5 dezenas sorteadas de uma e as 5 da outra teriam de coincidir em pelo menos $$5+5-6=4$$. A aposta de $$n$$ dezenas fica no extremo oposto: as suas combinações se sobrepõem ao máximo.

Por isso nenhuma das duas formas muda o valor esperado da aposta. O prêmio médio por real apostado é o mesmo nas duas, e continua abaixo do valor apostado, porque só 43,79% da arrecadação vira prêmio (seção 4). A escolha muda só o formato do risco: prêmios menores com mais frequência, ou mais raros e em grupo.

### As chances de várias apostas simples se somam?

Somam, e a chance final aumenta. Mas a soma só é exata num dos dois casos possíveis.

**No mesmo concurso**, a soma é exata, desde que as apostas sejam diferentes. Como na subseção anterior, o sorteio dá uma única combinação, e duas apostas diferentes nunca acertam a sena juntas. Por isso

$$
P(\text{sena com } x \text{ apostas simples diferentes})=\frac{x}{50.063.860}.
$$

A chance cresce na mesma proporção que o gasto. Cada linha da tabela divide 50.063.860 pelo número de apostas: $$50.063.860/10=5.006.386$$, $$50.063.860/100=500.638{,}6$$, $$50.063.860/1000=50.063{,}86$$ e $$50.063.860/10.000=5006{,}386$$.

| Apostas simples diferentes | Custo | Chance da sena | Em porcentagem (aprox.) |
|---|---|---|---|
| 1 | R\\$ 6,00 | 1 em 50.063.860 | 0,000002% |
| 10 | R\\$ 60,00 | 1 em 5.006.386 | 0,00002% |
| 100 | R\\$ 600,00 | 1 em 500.639 | 0,0002% |
| 1.000 | R\\$ 6.000,00 | 1 em 50.064 | 0,002% |
| 10.000 | R\\$ 60.000,00 | 1 em 5.006 | 0,02% |

Para chegar a meia chance, seriam necessárias $$50.063.860/2=25.031.930$$ apostas diferentes, ao custo de $$25.031.930\times 6=$$ R\\$ 150.191.580,00. A certeza exigiria todas as 50.063.860 combinações, ao custo de $$50.063.860\times 6=$$ R\\$ 300.383.160,00. A aposta de 20 dezenas é um caso dessa mesma conta: ela vale 38.760 apostas simples, e $$50.063.860/38.760\approx 1292$$.

**Em concursos diferentes**, a soma não é exata. Duas apostas em concursos diferentes podem ganhar as duas, e a soma conta esse caso duas vezes. O certo é usar a regra do complemento, como na seção 6. Com $$p=1/50.063.860$$ e uma aposta simples em cada um de $$x$$ concursos,

$$
P(\text{pelo menos uma sena})=1-(1-p)^{x}.
$$

Para $$x=1000$$ concursos, a conta passa pelo logaritmo natural:

$$
\begin{aligned}
p&=\frac{1}{50.063.860}=0{,}00000001997449,\\
\ln(1-p)&=\ln(0{,}99999998002551)=-0{,}00000001997449,\\
1000\times(-0{,}00000001997449)&=-0{,}00001997449,\\
(1-p)^{1000}=e^{-0{,}00001997449}&=0{,}99998002571,\\
1-0{,}99998002571&=0{,}00001997429.
\end{aligned}
$$

A soma daria $$1000\times p=0{,}00001997449$$. A diferença, de cerca de 0,0000000002, é praticamente a chance de ganhar a sena duas vezes, caso que a soma contou em dobro. Os dois caminhos dão 1 em cerca de 50.064. Quando $$p$$ é tão pequeno, a soma é uma aproximação excelente, mas continua sendo uma aproximação.

**A chance aumenta, a vantagem não.** Cada aposta nova acrescenta a mesma chance e o mesmo custo, e por isso o prêmio médio por real apostado é o mesmo com 1 aposta ou com 1.000. Como só 43,79% da arrecadação vira prêmio (seção 4), esse prêmio médio fica abaixo de um real: quem aposta mais aumenta a chance e o prejuízo médio na mesma proporção. Mil apostas simples no mesmo concurso custam R\\$ 6.000,00 e acertam a sena 1 vez a cada 50.064 concursos, em média.

### "1 em 1.292" não é garantia

"1 em 1.292" quer dizer que, em média, uma aposta assim acerta a sena uma vez a cada 1.292 concursos. Não quer dizer que 1.292 tentativas garantem o prêmio. Com uma aposta de 20 dezenas em cada um de $$x$$ concursos diferentes, a chance de acertar pelo menos uma vez é

$$
1-(1-p_{20})^{x}.
$$

Tomemos $$x=1292$$ concursos: é o valor de $$1/p_{20}=131.747/102\approx 1291{,}6$$ (seção 5), arredondado. Uma potência com expoente grande se calcula pelo logaritmo natural, porque $$a^{x}=e^{x\ln a}$$:

$$
(1-p_{20})^{1292}=e^{1292\,\ln(1-p_{20})}.
$$

A conta tem três passos.

**Passo 1: o logaritmo.** Para $$0\le p<1$$, o logaritmo natural de $$1-p$$ é a soma da série

$$
\ln(1-p)=-p-\frac{p^{2}}{2}-\frac{p^{3}}{3}-\cdots
$$

Com $$p_{20}=102/131.747\approx 0{,}000774211$$ (seção 5), cada termo é milhares de vezes menor que o anterior, e dois bastam:

$$
\begin{aligned}
p_{20}^{2}&=0{,}000774211^{2}=0{,}0000005994\\
\frac{p_{20}^{2}}{2}&=\frac{0{,}0000005994}{2}=0{,}0000002997\\
\ln(1-p_{20})&=-(0{,}000774211+0{,}0000002997)\\
&=-0{,}0007745107\approx -0{,}000774511.
\end{aligned}
$$

O termo seguinte, $$p_{20}^{3}/3\approx 0{,}00000000015$$, não muda a 9ª casa.

**Passo 2: multiplicar por 1292.** Separando $$1292=1000+292$$:

$$
\begin{aligned}
1000\times 0{,}000774511&=0{,}774511\\
292\times 0{,}000774511&=0{,}226157212\\
1292\times 0{,}000774511&=0{,}774511+0{,}226157212=1{,}000668212\\
1292\times\ln(1-p_{20})&\approx -1{,}000668.
\end{aligned}
$$

**Passo 3: a exponencial.** Como $$e^{a+b}=e^{a}\cdot e^{b}$$, o expoente se divide em $$-1$$ e $$-0{,}000668$$:

$$
(1-p_{20})^{1292}=e^{-1{,}000668}=e^{-1}\cdot e^{-0{,}000668}.
$$

Os dois fatores saem da série da exponencial, que vale para todo $$y$$:

$$
e^{y}=1+y+\frac{y^{2}}{2!}+\frac{y^{3}}{3!}+\frac{y^{4}}{4!}+\cdots
$$

Com $$y=-1$$, os termos alternam de sinal; os dois primeiros se cancelam ($$1-1=0$$), e somando até $$1/11!$$, com 8 casas:

$$
\begin{aligned}
e^{-1}&=\frac{1}{2!}-\frac{1}{3!}+\frac{1}{4!}-\frac{1}{5!}+\frac{1}{6!}-\frac{1}{7!}+\frac{1}{8!}-\frac{1}{9!}+\frac{1}{10!}-\frac{1}{11!}+\cdots\\
&=\frac{1}{2}-\frac{1}{6}+\frac{1}{24}-\frac{1}{120}+\frac{1}{720}\\
&\quad-\frac{1}{5040}+\frac{1}{40.320}-\frac{1}{362.880}+\frac{1}{3.628.800}-\frac{1}{39.916.800}+\cdots\\
&=0{,}5-0{,}16666667+0{,}04166667-0{,}00833333+0{,}00138889\\
&\quad-0{,}00019841+0{,}00002480-0{,}00000276+0{,}00000028-0{,}00000003\\
&=0{,}36787944\approx 0{,}3678794.
\end{aligned}
$$

Com $$y=-0{,}000668$$, o termo $$y^{2}/2$$ já é minúsculo, e o seguinte, $$y^{3}/6$$, nem aparece na 9ª casa:

$$
\begin{aligned}
0{,}000668^{2}&=0{,}000000446\\
\frac{0{,}000000446}{2}&=0{,}000000223\\
e^{-0{,}000668}&=1-0{,}000668+0{,}000000223=0{,}999332223.
\end{aligned}
$$

Multiplicar por $$0{,}999332223=1-0{,}000667777$$ é o mesmo que tirar $$0{,}000667777$$ vezes o número:

$$
\begin{aligned}
(1-p_{20})^{1292}&=0{,}3678794\times 0{,}999332223\\
&=0{,}3678794-0{,}3678794\times 0{,}000667777\\
&=0{,}3678794-0{,}0002457\\
&=0{,}3676337\\
1-(1-p_{20})^{1292}&=1-0{,}3676337=0{,}6323663\approx 0{,}6324.
\end{aligned}
$$

Cerca de **63%**, não 100%. O resultado fica perto de $$1-e^{-1}\approx 0{,}632$$ por um motivo geral: para $$p$$ pequeno, $$\ln(1-p)\approx -p$$, e então $$(1-p)^{1/p}=e^{\ln(1-p)/p}\approx e^{-1}\approx 0{,}368$$.

### Um exemplo: 10.003 concursos com 15 dezenas garantem a sena?

A tabela diz que uma aposta de 15 dezenas acerta a sena com chance de 1 em 10.003. Se eu fizer essa aposta em 10.003 concursos, a chance chega a 100%? E quanto tempo eu levaria para acertar?

**Os dados.** Uma aposta de 15 dezenas contém

$$
\binom{15}{6}=\frac{15\cdot 14\cdot 13\cdot 12\cdot 11\cdot 10}{6\cdot 5\cdot 4\cdot 3\cdot 2\cdot 1}=\frac{3.603.600}{720}=5005
$$

combinações de 6 dezenas e custa $$5005\times 6=$$ R\\$ 30.030,00. A chance de acertar a sena num concurso é

$$
p=\frac{5005}{50.063.860}=\frac{13}{130.036}\approx 0{,}00009997232,
$$

depois de dividir em cima e embaixo por 385. Isso dá 1 em $$130.036/13\approx 10.002{,}8$$, que a tabela arredonda para 10.003.

**10.003 concursos não dão 100%.** Os concursos são independentes, e a chance de não acertar em um deles é $$1-p$$. Pela regra da multiplicação, a chance de não acertar em nenhum de 10.003 concursos é $$(1-p)^{10.003}$$. Pela regra do complemento, a de acertar pelo menos uma vez é $$1-(1-p)^{10.003}$$:

$$
1-(1-p)^{10.003}=1-e^{10.003\,\ln(1-p)}.
$$

A conta segue os mesmos três passos do exemplo de 20 dezenas. Como $$p$$ é muito pequeno, os valores levam 13 casas decimais.

**Passo 1: o logaritmo**, pela série $$\ln(1-p)=-p-p^{2}/2-p^{3}/3-\cdots$$, com $$p\approx 0{,}0000999723154$$:

$$
\begin{aligned}
p^{2}&=0{,}0000999723154^{2}=0{,}0000000099945\\
\frac{p^{2}}{2}&=\frac{0{,}0000000099945}{2}=0{,}0000000049972\\
\frac{p^{3}}{3}&=0{,}0000000000003\\
\ln(1-p)=\ln(0{,}99990002768)&=-(0{,}0000999723154+0{,}0000000049972+0{,}0000000000003)\\
&=-0{,}0000999773129\approx -0{,}00009997731.
\end{aligned}
$$

**Passo 2: multiplicar por 10.003**, separando $$10.003=10.000+3$$:

$$
\begin{aligned}
10.000\times 0{,}0000999773129&=0{,}999773129\\
3\times 0{,}0000999773129&=0{,}0002999319387\\
10.003\times 0{,}0000999773129&=0{,}999773129+0{,}0002999319387=1{,}0000730609387\\
10.003\times\ln(1-p)&\approx -1{,}000073061.
\end{aligned}
$$

**Passo 3: a exponencial.** O expoente se divide em $$-1$$ e $$-0{,}000073061$$. O fator $$e^{-1}=0{,}3678794$$ é o do exemplo anterior, e o outro sai da série $$e^{y}=1+y+y^{2}/2!+\cdots$$:

$$
\begin{aligned}
0{,}000073061^{2}&=0{,}0000000053379\\
\frac{0{,}0000000053379}{2}&=0{,}0000000026690\\
e^{-0{,}000073061}&=1-0{,}000073061+0{,}0000000027=0{,}9999269417\\
(1-p)^{10.003}=e^{-1}\cdot e^{-0{,}000073061}&=0{,}3678794\times 0{,}9999269417\\
&=0{,}3678794-0{,}3678794\times 0{,}0000730583\\
&=0{,}3678794-0{,}0000268766\\
&=0{,}3678525\approx 0{,}36785\\
1-(1-p)^{10.003}&=1-0{,}36785=0{,}63215.
\end{aligned}
$$

São cerca de **63%**, e não 100%. Em cerca de 37% dos casos, quem jogasse 10.003 concursos seguidos ainda não teria acertado a sena. Somar $$10.003\times p\approx 1$$ não funciona, porque a soma conta mais de uma vez os casos em que a sena sai duas ou mais vezes (seção 6). "1 em 10.003" é uma média de longo prazo, e não uma contagem regressiva: o sorteio não sabe quantas vezes você já jogou (a falácia do jogador, seção 3).

Também não adianta fazer as 10.003 apostas no mesmo concurso. Elas custariam R\\$ 300 milhões e, como $$10.003\times 5005=50.065.015$$ passa das 50.063.860 combinações, teriam de repetir combinações entre si.

**Em quanto tempo?** Seja $$T$$ o número de concursos até a primeira sena, contando o concurso em que ela sai ($$T=1, 2, 3, \dots$$). $$T$$ segue uma distribuição geométrica, e a chance de já ter acertado depois de $$x$$ concursos é a mesma conta de cima:

$$
P(T\le x)=1-(1-p)^{x},\qquad \mathbb{E}[T]=\frac{1}{p}=\frac{130.036}{13}\approx 10.002{,}8\ \text{concursos}.
$$

Para saber quantos concursos são necessários para uma chance $$q$$, resolve-se $$1-(1-p)^x\ge q$$, ou seja, $$(1-p)^x\le 1-q$$. Tomando o logaritmo dos dois lados, $$x\cdot\ln(1-p)\le\ln(1-q)$$. Como $$\ln(1-p)$$ é negativo, dividir por ele inverte a desigualdade:

$$
x\ \ge\ \frac{\ln(1-q)}{\ln(1-p)}.
$$

Com $$\ln(1-p)=-0{,}00009997731$$:

$$
\begin{aligned}
q=50\%:&\quad \frac{\ln 0{,}5}{\ln(1-p)}=\frac{-0{,}693147}{-0{,}00009997731}=6.933{,}04\ \Rightarrow\ 6.934\ \text{concursos},\\
q=90\%:&\quad \frac{\ln 0{,}1}{\ln(1-p)}=\frac{-2{,}302585}{-0{,}00009997731}=23.031{,}08\ \Rightarrow\ 23.032\ \text{concursos},\\
q=99\%:&\quad \frac{\ln 0{,}01}{\ln(1-p)}=\frac{-4{,}605170}{-0{,}00009997731}=46.062{,}15\ \Rightarrow\ 46.063\ \text{concursos}.
\end{aligned}
$$

Para passar de concursos a anos, é preciso saber quantos sorteios há por ano. Em 2026, a Mega-Sena teve sorteios às terças, quintas e sábados, e foram 145 concursos de 1º de janeiro (concurso 2955) a 15 de dezembro (concurso 3099), segundo a API do Portal de Loterias da Caixa (acesso em 18/12/2026). Com 145 concursos por ano e uma aposta de 15 dezenas, a R\\$ 30.030,00, em cada concurso:

| Chance de já ter acertado a sena | Concursos | Anos (145 por ano) | Gasto total |
|---|---|---|---|
| 50% | 6.934 | 47,8 | R\\$ 208.228.020,00 |
| 63% | 10.003 | 69,0 | R\\$ 300.390.090,00 |
| 90% | 23.032 | 158,8 | R\\$ 691.650.960,00 |
| 99% | 46.063 | 317,7 | R\\$ 1.383.271.890,00 |

Os anos saem de dividir os concursos por 145 ($$6.934/145=47{,}82$$; $$10.003/145=68{,}99$$; $$23.032/145=158{,}84$$; $$46.063/145=317{,}68$$), e o gasto, de multiplicá-los por 30.030 ($$6.934\times 30.030=208.228.020$$, e assim por diante). A espera média, $$\mathbb{E}[T]\approx 10.002{,}8$$ concursos, também dá cerca de 69 anos.

A resposta, então: com uma aposta de 15 dezenas por concurso, metade das pessoas ainda estaria esperando a sena depois de quase 48 anos, e uma em cada dez continuaria esperando depois de mais de um século e meio. Os 10.003 concursos custariam R\\$ 300.390.090,00, praticamente o preço de comprar as 50.063.860 combinações num único concurso (R\\$ 300.383.160,00). Jogar por mais tempo aumenta a chance, mas mais devagar que o gasto. Dobrar de 10.003 para 20.006 concursos dobra o gasto, para R\\$ 600.780.180,00, e leva a chance só de 63% para $$1-e^{-2{,}00015}=1-0{,}13532\approx 86\%$$, porque cada concurso a mais só conta quando nenhum dos anteriores deu certo. Também não muda o prêmio médio por real apostado, que continua abaixo de um real (seção 4).

### Onde só contar não basta

A contagem resolve um sorteio de cada vez, quando todos os resultados têm a mesma chance. O resto do post precisa de outras ferramentas da probabilidade:

- **Vários concursos.** A binomial das seções 1 a 3 supõe que os sorteios são independentes entre si. Essa é outra hipótese, que não sai de contar os resultados de um sorteio.
- **Duas apostas no mesmo concurso** (seção 6). A chance de alguma ganhar vem do princípio da inclusão-exclusão: a chance de uma, mais a da outra, menos a das duas juntas. A contagem entra só nesse último termo.
- **Quinas esperadas no bolão** (seção 7). A média de 14,3 quinas sai da linearidade da esperança, que soma as médias das apostas sem precisar saber como elas se sobrepõem.
- **Pelo menos uma quina entre 57 apostas sobrepostas** (seção 7). A inclusão-exclusão teria um termo para cada grupo de apostas, $$2^{57}-1\approx 1{,}4\times 10^{17}$$ termos. Por isso o post usa uma simulação de Monte Carlo.

---

## 6. Duas apostas de 20 dezenas: é só somar?

Depende de as apostas estarem no **mesmo concurso** ou em **concursos diferentes**.

**No mesmo concurso**, há um único sorteio, e as duas apostas $$A$$ e $$B$$ ganham juntas só se as 6 dezenas sorteadas estiverem na interseção $$A\cap B$$. Então, pelo princípio da inclusão-exclusão,

$$
P(\text{alguma ganha})=2p_{20}-P(\text{as duas ganham})=2p_{20}-\frac{\binom{\lvert A\cap B\rvert }{6}}{\binom{60}{6}}.
$$

Se as duas apostas têm no máximo 5 dezenas em comum, $$\binom{\lvert A\cap B\rvert }{6}=0$$ e a soma é **exata**:

$$
2p_{20}=2\cdot\frac{102}{131.747}=\frac{204}{131.747}\approx 0{,}0015484,\qquad \frac{131.747}{204}\approx 645{,}8,
$$

ou 1 em 645,8. Se as duas apostas são iguais, a chance é a de uma só, $$p_{20}$$. Repetir a aposta não aumenta a chance de acertar. Se ela sair, você recebe duas partes do prêmio, como quem fez duas apostas iguais: leva mais quando há outros ganhadores, e as quinas e quadras vêm em dobro. Mas tudo isso acontece no mesmo resultado, que continua com chance $$p_{20}$$.

**Em concursos diferentes**, os sorteios são independentes, e o certo é o complemento:

$$
\begin{aligned}
1-(1-p_{20})^2&=1-(1-2p_{20}+p_{20}^2)=2p_{20}-p_{20}^2,\\
p_{20}^2&=0{,}00077421^2\approx 0{,}0000005994,\\
2p_{20}-p_{20}^2&=0{,}0015484-0{,}0000006=0{,}0015478,
\end{aligned}
$$

ou 1 em $$1/0{,}0015478\approx 646{,}1$$. Como $$p_{20}^2$$ é minúsculo, somar dá quase o mesmo resultado, mas aqui a soma é só uma aproximação.

---

## 7. O bolão de 57 apostas de 20 dezenas

Em 29/12/2025, o jornal Correio noticiou que um grupo de Cachoeira Dourada (GO) tinha registrado 57 jogos de 20 números para a Mega da Virada, num total de cerca de R\\$ 13 milhões. Pela tabela da Caixa, 57 apostas de 20 dezenas custam $$57\times 232.560=$$ R\\$ 13.255.920,00, o que bate com o valor noticiado.

As 57 apostas estavam no **mesmo** concurso. Então as contas da seção anterior se aplicam: elas não são 57 tentativas independentes.

**A sena.** Pela mesma conta da seção 6, a chance de alguma aposta acertar a sena é, no máximo, a soma das 57 chances:

$$
P(\text{sena})\le 57\,p_{20}=57\cdot\frac{102}{131.747}=\frac{5814}{131.747}\approx 0{,}0441\ (4{,}41\%).
$$

A igualdade só valeria se nenhum par de apostas tivesse 6 dezenas em comum, e isso é impossível com 57 apostas de 20 dezenas. Para ver por quê, conte as dezenas em comum de todos os pares de apostas. Se cada par tivesse no máximo 5, o total seria no máximo $$5\binom{57}{2}=5\cdot\frac{57\cdot 56}{2}=5\cdot 1596=7980$$. Mas o mesmo total pode ser contado dezena por dezena: uma dezena marcada em $$r$$ apostas aparece em $$\binom{r}{2}$$ pares. As 57 apostas somam $$57\cdot 20=1140$$ marcações, uma média de 19 por dezena, e o total fica no mínimo quando todas as dezenas estão em 19 apostas: $$60\binom{19}{2}=60\cdot\frac{19\cdot 18}{2}=60\cdot 171=10.260$$, mais que 7980.

Por que esse é o mínimo? Se uma dezena está em $$r$$ apostas e outra em $$s$$, com $$s\le r-2$$, passar uma marcação da primeira para a segunda muda o total em

$$
\binom{r-1}{2}+\binom{s+1}{2}-\binom{r}{2}-\binom{s}{2}=-(r-1)+s<0,
$$

porque $$\binom{r}{2}-\binom{r-1}{2}=r-1$$ e $$\binom{s+1}{2}-\binom{s}{2}=s$$. Enquanto duas dezenas diferirem em 2 apostas ou mais, dá para baixar o total. Ele só para de cair quando todas diferem em no máximo 1, e como a média é exatamente 19, isso quer dizer todas em 19.

A conta $$1-(1-p_{20})^{57}\approx 4{,}32\%$$ é outra coisa: a chance de quem joga uma aposta de 20 dezenas em cada um de 57 concursos **diferentes**. Ela sai como na seção 5, com $$(1-p_{20})^{57}=e^{57\,\ln(1-p_{20})}$$ e $$\ln(1-p_{20})\approx -0{,}000774511$$ (passo 1 de lá). Primeiro o expoente, separando $$57=50+7$$:

$$
\begin{aligned}
50\times 0{,}000774511&=0{,}03872555\\
7\times 0{,}000774511&=0{,}005421577\\
57\times 0{,}000774511&=0{,}03872555+0{,}005421577=0{,}044147127\\
57\times\ln(1-p_{20})&\approx -0{,}044147127.
\end{aligned}
$$

Agora a exponencial. Com $$y=-0{,}044147127$$, somo quatro termos da série $$e^{y}=1+y+y^{2}/2!+y^{3}/3!+y^{4}/4!+\cdots$$ depois do 1, com 10 casas:

$$
\begin{aligned}
0{,}044147127^{2}&=0{,}0019489688\\
\frac{0{,}0019489688}{2}&=0{,}0009744844\\
0{,}044147127^{3}&=0{,}0000860414\\
\frac{0{,}0000860414}{6}&=0{,}0000143402\\
0{,}044147127^{4}&=0{,}0000037985\\
\frac{0{,}0000037985}{24}&=0{,}0000001583\\
(1-p_{20})^{57}=e^{-0{,}044147127}&=1-0{,}044147127+0{,}0009744844-0{,}0000143402+0{,}0000001583\\
&=0{,}9568131755\approx 0{,}9568\\
1-(1-p_{20})^{57}&=1-0{,}9568=0{,}0432\ (4{,}32\%).
\end{aligned}
$$

Os sinais alternam porque $$y$$ é negativo: as potências ímpares de $$y$$ são negativas e as pares, positivas. O termo seguinte, $$y^{5}/5!\approx 0{,}0000000014$$, só mexe na 9ª casa.

**A quina.** O número esperado de quinas não depende de como as apostas foram escolhidas. As 57 apostas cobrem $$57\times 38.760$$ combinações de 6 dezenas, e cada combinação é uma quina com chance $$6\cdot 54/\binom{60}{6}$$, porque há 6 maneiras de escolher as 5 dezenas sorteadas e 54 para a sexta dezena, não sorteada. Logo

$$
\begin{aligned}
\mathbb{E}[\text{quinas}]&=57\cdot 38.760\cdot\frac{6\cdot 54}{50.063.860}\\
&=2.209.320\cdot\frac{324}{50.063.860}\\
&=\frac{715.819.680}{50.063.860}\approx 14{,}30.
\end{aligned}
$$

Por outro caminho, aposta por aposta: uma aposta de 20 dezenas contém 15 quinas quando acerta 5 e 84 quando acerta 6. Com as probabilidades da seção 5,

$$
\begin{aligned}
\mathbb{E}[\text{quinas de uma aposta}]&=15\cdot\frac{1632}{131.747}+84\cdot\frac{102}{131.747}\\
&=\frac{24.480+8568}{131.747}=\frac{33.048}{131.747}\approx 0{,}2508,
\end{aligned}
$$

e, pela linearidade da esperança, as 57 apostas somam $$57\times 33.048/131.747\approx 14{,}30$$ quinas, qualquer que seja a sobreposição entre elas.

Já a chance de sair **pelo menos uma** quina depende muito da escolha. Apostas que repetem muitas dezenas entre si ganham juntas ou perdem juntas. O bloco abaixo faz uma simulação de Monte Carlo com 200 mil sorteios contra dois conjuntos de 57 apostas: um escolhido ao acaso e outro com 14 dezenas comuns a todas as apostas:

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
    <pre><code>p20 = binomial(20, 6) / binomial(60, 6)
@printf("Uma aposta de 20 dezenas: p = %.6f (1 em %.0f)\n\n", p20, 1 / p20)
println("Sena com 57 apostas de 20 dezenas")
@printf("  no mesmo concurso, teto dado pela soma das 57 chances:        %.5f\n", 57 * p20)
@printf("  em 57 concursos diferentes, uma aposta em cada:               %.5f\n", 1 - (1 - p20)^57)

# Quinas esperadas: 57 × 38.760 combinações, cada uma com chance 6 × 54 / C(60, 6) de ser quina
@printf("\nQuinas esperadas nas 57 apostas, qualquer que seja a escolha: %.2f\n",
        57 * binomial(20, 6) * 6 * 54 / binomial(60, 6))

# Monte Carlo: duas maneiras de escolher as 57 apostas, contra os mesmos 200 mil sorteios
rng = Xoshiro(57)
sorteios = [randperm(rng, 60)[1:6] for _ in 1:200_000]
ao_acaso = [randperm(rng, 60)[1:20] for _ in 1:57]
nucleo = randperm(rng, 60)[1:14]                     # 14 dezenas fixas em todas as apostas
resto = setdiff(1:60, nucleo)
concentradas = [vcat(nucleo, shuffle(rng, resto)[1:6]) for _ in 1:57]
println("\nEscolha das apostas        P(sena)   P(ao menos uma quina)   quinas por sorteio")
for (nome, apostas) in [("ao acaso", ao_acaso), ("14 dezenas em comum", concentradas)]
    marca = [falses(60) for _ in apostas]
    for (m, a) in zip(marca, apostas); m[a] .= true; end
    sena = quina = 0; quinas = 0
    for s in sorteios
        acertos = [count(m[s]) for m in marca]
        sena += any(==(6), acertos)
        quina += any(&gt;=(5), acertos)
        quinas += sum(binomial(a, 5) * (20 - a) for a in acertos if a &gt;= 5; init = 0)
    end
    S = length(sorteios)
    @printf("%-24s %9.4f %23.4f %20.2f\n", nome, sena / S, quina / S, quinas / S)
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Uma aposta de 20 dezenas: p = 0.000774 (1 em 1292)
Sena com 57 apostas de 20 dezenas
  no mesmo concurso, teto dado pela soma das 57 chances:        0.04413
  em 57 concursos diferentes, uma aposta em cada:               0.04319
Quinas esperadas nas 57 apostas, qualquer que seja a escolha: 14.30
Escolha das apostas        P(sena)   P(ao menos uma quina)   quinas por sorteio
ao acaso                    0.0433                  0.5341                14.29
14 dezenas em comum         0.0239                  0.2078                14.57</pre>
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
    <pre><code>p20 = comb(20, 6) / comb(60, 6)
print(f"Uma aposta de 20 dezenas: p = {p20:.6f} (1 em {1 / p20:.0f})\n")
print("Sena com 57 apostas de 20 dezenas")
print(f"  no mesmo concurso, teto dado pela soma das 57 chances:        {57 * p20:.5f}")
print(f"  em 57 concursos diferentes, uma aposta em cada:               {1 - (1 - p20)**57:.5f}")

# Quinas esperadas: 57 × 38.760 combinações, cada uma com chance 6 × 54 / C(60, 6) de ser quina
print(f"\nQuinas esperadas nas 57 apostas, qualquer que seja a escolha: "
      f"{57 * comb(20, 6) * 6 * 54 / comb(60, 6):.2f}")

# Monte Carlo: duas maneiras de escolher as 57 apostas, contra os mesmos 200 mil sorteios
rng = np.random.default_rng(57)
S = 200_000
sorteios = rng.random((S, 60)).argpartition(6, axis=1)[:, :6]
ao_acaso = [rng.permutation(60)[:20] for _ in range(57)]
nucleo = rng.permutation(60)[:14]                    # 14 dezenas fixas em todas as apostas
resto = np.setdiff1d(np.arange(60), nucleo)
concentradas = [np.concatenate([nucleo, rng.permutation(resto)[:6]]) for _ in range(57)]
print("\nEscolha das apostas        P(sena)   P(ao menos uma quina)   quinas por sorteio")
for nome, apostas in [("ao acaso", ao_acaso), ("14 dezenas em comum", concentradas)]:
    marca = np.zeros((57, 60), dtype=np.int8)
    for m, a in zip(marca, apostas):
        m[a] = 1
    acertos = marca[:, sorteios].sum(axis=2)         # acertos de cada aposta em cada sorteio
    quinas = np.array([comb(a, 5) * (20 - a) for a in range(7)])[acertos].sum(axis=0)
    print(f"{nome:&lt;24s} {np.mean((acertos == 6).any(axis=0)):9.4f} {np.mean((acertos &gt;= 5).any(axis=0)):23.4f} "
          f"{quinas.mean():20.2f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Uma aposta de 20 dezenas: p = 0.000774 (1 em 1292)
Sena com 57 apostas de 20 dezenas
  no mesmo concurso, teto dado pela soma das 57 chances:        0.04413
  em 57 concursos diferentes, uma aposta em cada:               0.04319
Quinas esperadas nas 57 apostas, qualquer que seja a escolha: 14.30
Escolha das apostas        P(sena)   P(ao menos uma quina)   quinas por sorteio
ao acaso                    0.0434                  0.5314                14.30
14 dezenas em comum         0.0229                  0.2059                14.22</pre>
</div>
  </div>
</div>

Com as apostas escolhidas ao acaso, a chance da sena fica em cerca de 4,3%, um pouco abaixo do teto, e a de pelo menos uma quina, em cerca de 53%, perto do que daria a conta com 57 tentativas independentes, 53,0%. Nessa conta, a chance de uma aposta acertar 5 ou 6 dezenas é $$(1632+102)/131.747=1734/131.747\approx 0{,}013162$$, e

$$
\begin{aligned}
57\times\ln(1-0{,}013162)&=57\times(-0{,}013249)=-0{,}7552\\
e^{-0{,}7552}&=0{,}4699\\
1-0{,}4699&=0{,}5301\approx 53{,}0\%.
\end{aligned}
$$

Com 14 dezenas em comum, a chance de pelo menos uma quina cai para cerca de 21%, e a da sena, para pouco mais de 2%. Nos dois casos, a média continua em cerca de 14,3 quinas por sorteio. Concentrar as dezenas não muda o número médio de prêmios, só os junta em menos sorteios.

### O que aconteceu

O sorteio foi na manhã de 1º de janeiro de 2026, com as dezenas 09, 13, 21, 32, 33 e 59. Segundo o Correio, em reportagem de 02/01/2026, o grupo não acertou a sena, "contabilizou 45 quinas" e deve receber "cerca de R\\$ 433 mil pelas quadras e pouco mais de R\\$ 536 mil pelas quinas". No concurso 2955, cada quina pagou R\\$ 11.931,42, e $$45\times 11.931{,}42=536.913{,}90$$: os valores fecham com 45 quinas.

A mesma reportagem diz que, dos 57 jogos de 20 números, "45 acertaram cinco das seis dezenas". Isso não fecha com as contas da seção 5: uma aposta de 20 dezenas com 5 acertos contém 15 quinas, e 45 apostas assim dariam $$45\times 15=675$$ quinas, mais de R\\$ 8 milhões só nessa faixa. Os "45 jogos" do título são combinações de 6 dezenas, e não apostas. Se todas as apostas eram de 20 dezenas, 45 quinas correspondem a 3 apostas com 5 acertos cada.

O valor das quadras não fecha com a mesma exatidão. As 3 apostas com 5 acertos contêm $$3\times 525=1575$$ quadras, e cada aposta com 4 acertos contém mais 120. O total de quadras tem de ser 1.575 mais um múltiplo de 120: 1.935 quadras dariam R\\$ 419.430,60, e 2.055 dariam R\\$ 445.441,80. Os R\\$ 433 mil da reportagem correspondem a cerca de 2.000 quadras de R\\$ 216,76 ($$2000\times 216{,}76=433.520$$), o que sugere um valor arredondado pelo jornal.

São 45 quinas contra 14,3 esperadas, acima da média. Mas, como cada aposta que acerta 5 dezenas traz 15 quinas de uma vez, o número de quinas varia muito de um sorteio para outro. Mesmo com esse resultado acima da média, o grupo recebeu cerca de R\\$ 970 mil em prêmios (usando o valor das quadras dado pelo jornal), contra cerca de R\\$ 13,26 milhões apostados.

---

## Resumo

- Contar combinações dá a probabilidade só porque todos os resultados de um sorteio são igualmente prováveis; é essa hipótese que o qui-quadrado põe à prova.
- Chance de uma dezena específica sair num sorteio: $$6/60=1/10$$.
- Aparições de uma dezena em $$N$$ sorteios: $$X_k\sim\text{Binomial}(N;\ 0{,}1)$$, com média $$N/10$$ e desvio padrão $$\sqrt{0{,}09N}$$.
- Entre 60 dezenas, extremos de 2 a 3 desvios padrão são esperados; a pergunta certa é a chance de **algum** caso tão extremo.
- Chance de pelo menos uma dezena repetida entre dois sorteios seguidos: $$1-\binom{54}{6}/\binom{60}{6}\approx 0{,}484$$. No histórico, foram 1.414 pares com repetição, contra 1.430 esperados.
- No qui-quadrado com as dezenas de um sorteio, divida $$X^2$$ por $$54/59$$. Com os concursos 1 a 2955, o resultado é p ≈ 0,012, com o desvio concentrado nos concursos mais recentes; a causa não pode ser determinada pelas frequências.
- Dezenas "quentes" numa metade do histórico não foram mais frequentes na outra (correlação de 0,07).
- Sena com uma aposta de 20 dezenas: $$\binom{20}{6}/\binom{60}{6}=102/131.747$$, 1 em cerca de 1.292, por R\\$ 232.560,00.
- Com o mesmo dinheiro, várias apostas simples diferentes e uma aposta com mais dezenas dão a mesma chance de sena e a mesma média de prêmios. As apostas simples sem dezenas em comum ganham quina e quadra com mais frequência; a aposta com mais dezenas ganha menos vezes, mas vários prêmios de uma vez.
- As chances de $$x$$ apostas simples diferentes no mesmo concurso se somam exatamente ($$x/50.063.860$$); em concursos diferentes, a conta certa é $$1-(1-p)^x$$, quase igual à soma. A chance sobe junto com o gasto, e o prêmio médio por real apostado não muda.
- "1 em N" é média, não garantia: uma aposta de 15 dezenas (1 em 10.003) jogada em 10.003 concursos acerta a sena com chance de 63%. Com 145 concursos por ano (2026), metade das pessoas ainda estaria esperando depois de 6.934 concursos, quase 48 anos.
- Apostas no mesmo concurso não são tentativas independentes: a soma das chances é um teto para a sena, e a chance de pelo menos uma quina depende de quantas dezenas as apostas têm em comum.

## Referências

1. CAIXA. **Mega-Sena** (regras, preços e probabilidades). Disponível em: <https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx>. Acesso em: 25 nov. 2026.
2. CAIXA. **API do Portal de Loterias**, resultados dos concursos 1 a 2955 da Mega-Sena. Exemplo de endereço: <https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/2955>. Acesso em: 25 nov. 2026.
3. LOBO, Monique. Bolão milionário: grupo aposta R\\$ 13 milhões para tentar levar a Mega da Virada. **Correio**, 29 dez. 2025. Disponível em: <https://www.correio24horas.com.br/brasil/bolao-milionario-grupo-aposta-r-13-milhoes-para-tentar-levar-a-mega-da-virada-1225>.
4. Grupo que apostou R\\$ 13 milhões na Mega da Virada ficou a uma dezena de levar o prêmio em 45 jogos. **Correio**, 2 jan. 2026. Disponível em: <https://www.correio24horas.com.br/brasil/grupo-que-apostou-r-13-milhoes-na-mega-da-virada-ficou-a-uma-dezena-de-levar-o-premio-em-45-jogos-0126>.
