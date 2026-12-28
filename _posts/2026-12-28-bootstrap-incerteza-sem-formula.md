---
layout: post
image: /assets/images/capa-bootstrap.avif
title: "Bootstrap: como medir a incerteza quando não existe fórmula"
categories: [ESTATÍSTICA, INFERÊNCIA, JULIA]
tags: [Estatística, Inferência, Simulação, Julia, R, Python, Lean]
lang: pt
ref: bootstrap-incerteza
author: dante-bertuzzi
description: "Sem fórmula para o erro padrão da mediana ou de uma razão? O bootstrap reamostra seus dados. A conta exata de 256 reamostras, o 1/e e quando falha."
mathjax: true
slug: bootstrap-incerteza-sem-formula
---

Se você quer medir a incerteza da **média** de uma amostra, existe uma fórmula pronta que todo curso de estatística ensina: o erro padrão é $\frac{s}{\sqrt{n}}$ (visto em [Desvio padrão x Erro padrão](/desvio-padrao-x-erro-padrao-qual-a-diferenca/) e em [Mil pessoas, cem mil eleitores](/margem-de-erro-pesquisa-eleitoral-amostragem/)). E se você precisar do erro padrão da **mediana** de tempos de entrega muito assimétricos? Ou do erro padrão do consumo médio de um carro, calculado como a **razão** entre o total de quilômetros e o total de litros? Aí a fórmula simples some.

Em 1979, Bradley Efron publicou uma ideia que, à primeira vista, parece trapaça: se a amostra é o melhor retrato que temos da população, **trate a amostra como se fosse a população** e sorteie novas amostras dela, **com reposição**, do mesmo tamanho $n$. Ele chamou o método de **bootstrap** — uma referência à expressão inglesa *pull oneself up by one's bootstraps* (puxar a si mesmo pelas alças da bota), porque a amostra usa a si mesma para estimar a própria incerteza (Efron, 1979).

Neste post você vai ver como o bootstrap funciona em quatro passos, a **conta exata à mão** com todas as $4^4 = 256$ reamostras de uma amostra de 4 números (sem aleatoriedade nenhuma), o parentesco inesperado com [o problema da secretária](/problema-da-secretaria/) — por que cerca de $\frac{1}{e} \approx 36{,}8\%$ dos dados ficam de fora de cada reamostra —, dois exemplos práticos (mediana e razão) em Julia, R e Python, e a parte mais importante: **quando o bootstrap falha**.

---

## 1) A ideia em quatro passos

Você tem uma amostra $x_1, x_2, \dots, x_n$ de tamanho $n$, coletada de uma população desconhecida, e calcula nela a estatística de interesse $\hat{\theta}$ (pode ser a média, a mediana, um percentil, uma razão, uma correlação).

Se pudéssemos voltar à população e coletar milhares de novas amostras de tamanho $n$, veríamos o quanto $\hat{\theta}$ varia de amostra para amostra. Como normalmente só temos **uma** amostra, o bootstrap imita esse processo trocando a população desconhecida pela **distribuição empírica** $\hat{F}$ — a distribuição que dá probabilidade $\frac{1}{n}$ a cada um dos $n$ valores observados:

1. **Sorteie com reposição** $n$ valores da sua própria amostra. Como há reposição, alguns valores aparecem duas ou três vezes e outros não aparecem. O resultado é uma **reamostra** $x^*_1, x^*_2, \dots, x^*_n$.
2. **Calcule a mesma estatística** nessa reamostra: chame o número obtido de $\hat{\theta}^*_1$.
3. **Repita $B$ vezes** (na prática, $B = 10{.}000$ costuma bastar), obtendo $\hat{\theta}^*_1, \hat{\theta}^*_2, \dots, \hat{\theta}^*_B$.
4. **Meça a dispersão:** o desvio padrão desses $B$ números é o **erro padrão bootstrap**; e o trecho entre o percentil 2,5% e o percentil 97,5% deles é o **intervalo de confiança percentil** de 95% (Efron & Tibshirani, 1993).

Duas coisas que o bootstrap **não** faz: ele não cria dados novos e não conserta uma amostra pequena ou mal coletada. Ele só extrai da amostra existente uma medida da variação que vem do sorteio.

## 2) O bootstrap exato, à mão: 4 números e todas as 256 reamostras

Quase sempre o bootstrap é apresentado como uma simulação aleatória. Mas, para uma amostra pequena, **não existe aleatoriedade nenhuma**: dá para listar todas as reamostras possíveis e fazer a conta exata.

Considere uma amostra **ilustrativa** de $n = 4$ tempos de atendimento, em minutos:

$$x = (2,\; 4,\; 6,\; 20)$$

Ela foi escolhida com um valor alto (20) para que a média e a mediana contem histórias bem diferentes:

- **Média:** $\bar{x} = \frac{2 + 4 + 6 + 20}{4} = \frac{32}{4} = 8\text{ min}$.
- **Mediana:** média dos dois valores centrais, $M = \frac{4 + 6}{2} = 5\text{ min}$.

Quantas reamostras ordenadas de tamanho 4 existem, sorteando com reposição? Cada uma das 4 posições pode receber qualquer um dos 4 números da amostra:

$$4 \times 4 \times 4 \times 4 = 4^4 = 256\text{ reamostras}$$

Como os sorteios são independentes e cada valor tem chance $\frac{1}{4}$, todas as 256 reamostras têm a mesma probabilidade: $\frac{1}{256}$.

### 2.1) Primeiro, um teste de sanidade: a média

Para a média, já sabemos calcular a variância da amostra de duas maneiras. Os desvios de $x = (2,\; 4,\; 6,\; 20)$ em relação a $\bar{x} = 8$ são $-6,\; -4,\; -2$ e $+12$. Os quadrados desses desvios são:

$$(-6)^2 + (-4)^2 + (-2)^2 + 12^2 = 36 + 16 + 4 + 144 = 200\text{ min}^2$$

- **Variância amostral** (divisor $n - 1 = 3$): $s^2 = \frac{200}{3} \approx 66{,}6667\text{ min}^2$. Pela fórmula clássica, o erro padrão estimado da média é:

$$EP_{\text{clássico}}(\bar{X}) = \sqrt{\frac{s^2}{n}} = \sqrt{\frac{200}{3 \cdot 4}} = \sqrt{\frac{50}{3}} \approx 4{,}0825\text{ min}$$

- **Variância da distribuição empírica** $\hat{F}$ (divisor $n = 4$): $\hat{\sigma}^2 = \frac{200}{4} = 50\text{ min}^2$.

O que acontece quando calculamos a média de **cada uma das 256 reamostras**? Como cada sorteio é independente de $\hat{F}$, a média das 256 médias bootstrap é exatamente $E[\bar{X}^*] = \bar{x} = 8\text{ min}$, e a variância exata sobre as 256 reamostras é exatamente $\frac{\hat{\sigma}^2}{n}$:

$$\text{Var}^*(\bar{X}^*) = \frac{\hat{\sigma}^2}{n} = \frac{50}{4} = \frac{25}{2} = 12{,}5\text{ min}^2$$

$$EP_{\text{boot}}(\bar{X}) = \sqrt{12{,}5} \approx 3{,}5355\text{ min}$$

Repare no detalhe que aparece quando fazemos a conta exata: $3{,}5355\text{ min}$ é um pouco menor que o clássico $4{,}0825\text{ min}$. Não é erro de conta. Para qualquer amostra de tamanho $n \ge 2$ com soma de quadrados $S$, o bootstrap reamostra de $\hat{F}$ (que divide por $n$), enquanto o estimador clássico usa $s^2$ (que divide por $n - 1$):

$$\frac{S}{n^2} = \frac{n - 1}{n} \cdot \frac{S}{n(n - 1)}$$

Com $n = 4$, o fator é $\sqrt{\frac{3}{4}} \approx 0{,}8660$, uma redução de 13,4%. Com $n = 100$, $\sqrt{\frac{99}{100}} \approx 0{,}9950$: a diferença praticamente some.

### 2.2) Agora, onde não existe fórmula simples: a mediana

Em uma reamostra de 4 números escolhidos de $\{2,\; 4,\; 6,\; 20\}$, a mediana é a média dos dois valores do meio depois de ordenar. Como todos os quatro números da amostra são pares, toda mediana possível é um número inteiro — e há só **9 valores possíveis** ($2, 3, 4, 5, 6, 11, 12, 13$ e $20$).

Por exemplo, a mediana dá **2** exatamente quando o 2 aparece pelo menos 3 vezes: há 1 reamostra com quatro 2s (`2, 2, 2, 2`) e $4 \times 3 = 12$ reamostras com três 2s e um dos outros três valores (4 posições para o intruso $\times$ 3 escolhas para ele), num total de $1 + 12 = 13$ reamostras. Pela mesma simetria, a mediana dá **20** em 13 reamostras.

Enumerando todas as 256 reamostras (como o código da seção 4 e a prova em Lean conferem), obtemos a distribuição exata da mediana bootstrap:

| Mediana $m$ (min) | Contagem $c$ (de 256) | Probabilidade $c / 256$ | $c \cdot m$ | $m^2$ | $c \cdot m^2$ |
|---:|---:|---:|---:|---:|---:|
| 2 | 13 | 0,0508 | 26 | 4 | 52 |
| 3 | 30 | 0,1172 | 90 | 9 | 270 |
| 4 | 55 | 0,2148 | 220 | 16 | 880 |
| 5 | 54 | 0,2109 | 270 | 25 | 1.350 |
| 6 | 37 | 0,1445 | 222 | 36 | 1.332 |
| 11 | 6 | 0,0234 | 66 | 121 | 726 |
| 12 | 18 | 0,0703 | 216 | 144 | 2.592 |
| 13 | 30 | 0,1172 | 390 | 169 | 5.070 |
| 20 | 13 | 0,0508 | 260 | 400 | 5.200 |
| **Total** | **256** | **1,0000** | **1.760** | — | **17.472** |

Agora calculamos a média e o erro padrão exatos da mediana bootstrap, um passo por linha.

**1. Esperança da mediana bootstrap ($E[M^*]$):**

$$E[M^*] = \frac{\sum c \cdot m}{256} = \frac{1{.}760}{256} = \frac{55}{8} = 6{,}875\text{ min}$$

(dividindo numerador e denominador por 32).

**2. Segundo momento ($E[(M^*)^2]$):**

$$E[(M^*)^2] = \frac{\sum c \cdot m^2}{256} = \frac{17{.}472}{256} = \frac{273}{4} = 68{,}25\text{ min}^2$$

(dividindo numerador e denominador por 64).

**3. Variância exata ($\text{Var}^*(M^*) = E[(M^*)^2] - (E[M^*])^2$):**

$$
\begin{aligned}
\text{Var}^*(M^*) &= \frac{273}{4} - \left(\frac{55}{8}\right)^2 \\
&= \frac{273}{4} - \frac{3{.}025}{64} \\
&= \frac{4{.}368}{64} - \frac{3{.}025}{64} \\
&= \frac{1{.}343}{64} = 20{,}984375\text{ min}^2
\end{aligned}
$$

**4. Erro padrão bootstrap exato da mediana:**

$$EP_{\text{boot}}(M) = \sqrt{\frac{1{.}343}{64}} = \frac{\sqrt{1{.}343}}{8} \approx 4{,}5809\text{ min}$$

**Interpretação.** Dois achados saltam aos olhos nessa conta. Primeiro, o erro padrão bootstrap da mediana ($4{,}58\text{ min}$) é **maior** que o da média ($3{,}54\text{ min}$) — não porque a mediana seja pior em geral, mas porque, com $n = 4$ e um salto enorme de 6 para 20, sempre que o 20 é sorteado duas ou mais vezes (o que acontece em $6 + 18 + 30 + 13 = 67$ das 256 reamostras, ou 26,2% das vezes), a mediana pula de 6 direto para 11, 12, 13 ou 20. Segundo, a média das medianas bootstrap ($6{,}875\text{ min}$) fica bem acima da mediana original ($5\text{ min}$), refletindo essa assimetria extrema em amostra minúscula.

## 3) O parentesco com o problema da secretária: por que 36,8% ficam de fora

Em uma reamostra de tamanho $n$, você faz $n$ sorteios independentes **com reposição** entre os $n$ dados originais. Qual é a chance de uma observação específica — digamos, a primeira observação $x_1$ — **nunca ser sorteada**?

**Condições:** $n \ge 1$ observações; cada um dos $n$ sorteios escolhe cada observação com probabilidade $\frac{1}{n}$, de forma independente.

1. Em **um** sorteio, a chance de **não** escolher $x_1$ é $1 - \frac{1}{n}$ (pela regra do complemento).
2. Como os $n$ sorteios são independentes, a chance de não escolher $x_1$ em **nenhum** dos $n$ sorteios é o produto das chances (pela regra da multiplicação):

$$P(x_1 \text{ fica de fora}) = \left(1 - \frac{1}{n}\right)^n$$

**Conferindo com $n = 4$:**

$$P(x_1 \text{ fica de fora}) = \left(1 - \frac{1}{4}\right)^4 = \left(\frac{3}{4}\right)^4 = \frac{3^4}{4^4} = \frac{81}{256} = 0{,}31640625$$

Exatamente **81 das 256 reamostras** (31,64%) deixam o número 2 de fora. Pela linearidade da esperança, o número médio de observações omitidas em uma reamostra de tamanho 4 é $4 \cdot \frac{81}{256} = \frac{81}{64} = 1{,}265625$.

E quando $n$ cresce? Veja a tabela calculada diretamente pela fórmula:

| Tamanho da amostra ($n$) | Chance de ficar de fora: $(1 - 1/n)^n$ | Chance de aparecer ao menos 1 vez |
|---:|---:|---:|
| 4 | 0,3164 | 0,6836 |
| 10 | 0,3487 | 0,6513 |
| 20 | 0,3585 | 0,6415 |
| 50 | 0,3642 | 0,6358 |
| 100 | 0,3660 | 0,6340 |
| 1.000 | 0,3677 | 0,6323 |
| **Limite ($n \to \infty$)** | **$1/e \approx 0{,}3679$** | **$1 - 1/e \approx 0{,}6321$** |

Quando $n$ fica grande, $\left(1 - \frac{1}{n}\right)^n$ converge para $\frac{1}{e} = 0{,}367879\ldots$, e para todo $n \ge 1$ é sempre menor ou igual a $\frac{1}{e}$ (ambos provados em Lean no fim do post).

**O parentesco com a secretária.** É o mesmo $\frac{1}{e} \approx 36{,}8\%$ que apareceu no [problema da secretária](/problema-da-secretaria/)! Lá, era a fração ótima de candidatos a observar antes de escolher; aqui, é a fração de observações que ficam **fora** de cada reamostra bootstrap grande (conhecidas como observações *out-of-bag* em métodos como *bagging* e florestas aleatórias). Logo, cada reamostra grande contém cerca de $1 - \frac{1}{e} \approx 63{,}2\%$ dos dados distintos originais, com o restante dos $n$ espaços preenchidos por repetições.

Guarde esse número **63,2%**: ele vai voltar na seção 5 para explicar uma das falhas mais famosas do bootstrap.

## 4) Conferindo a conta exata e aplicando em dois casos práticos

Quando $n$ passa de 10, listar todas as $n^n$ reamostras fica impossível ($20^{20}$ passa de $10^{26}$). Aí entra o sorteio de $B$ reamostras (por exemplo, $B = 10{.}000$). Primeiro, vamos conferir no código que o sorteio de $B = 10{.}000$ reamostras bate com a nossa conta exata das 256 reamostras para $n = 4$.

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
    <pre><code>using Statistics, Random, Printf

# Bootstrap exato (todas as 4^4 = 256 reamostras) vs. simulado (B = 10_000)
amostra = [2.0, 4.0, 6.0, 20.0]
n = length(amostra)

medias_exatas = Float64[]
medianas_exatas = Float64[]
for a in amostra, b in amostra, c in amostra, d in amostra
    reamostra = [a, b, c, d]
    push!(medias_exatas, mean(reamostra))
    push!(medianas_exatas, median(reamostra))
end

# Desvio padrão sobre toda a distribuição exata (divisor N = 256, corrected = false)
ep_media_exato = std(medias_exatas; corrected = false)
ep_mediana_exato = std(medianas_exatas; corrected = false)

Random.seed!(123)
B = 10_000
medias_sim = Vector{Float64}(undef, B)
medianas_sim = Vector{Float64}(undef, B)
for b in 1:B
    reamostra = rand(amostra, n)
    medias_sim[b] = mean(reamostra)
    medianas_sim[b] = median(reamostra)
end

@printf("Média   — exato (256): EP = %.4f | simulado (%d): EP = %.4f\n",
        ep_media_exato, B, std(medias_sim))
@printf("Mediana — exato (256): EP = %.4f | simulado (%d): EP = %.4f\n",
        ep_mediana_exato, B, std(medianas_sim))
@printf("Fórmula clássica s/sqrt(n) para a média: %.4f\n", std(amostra) / sqrt(n))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Média   — exato (256): EP = 3.5355 | simulado (10000): EP = 3.5717
Mediana — exato (256): EP = 4.5809 | simulado (10000): EP = 4.6311
Fórmula clássica s/sqrt(n) para a média: 4.0825</pre>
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
    <pre><code># Bootstrap exato (todas as 4^4 = 256 reamostras) vs. simulado (B = 10000)
amostra &lt;- c(2, 4, 6, 20)
n &lt;- length(amostra)

grade &lt;- expand.grid(amostra, amostra, amostra, amostra)
medias_exatas &lt;- rowMeans(grade)
medianas_exatas &lt;- apply(grade, 1, median)

# Desvio padrão sobre toda a distribuição exata (divisor N = 256)
dp_pop &lt;- function(v) sqrt(mean((v - mean(v))^2))
ep_media_exato &lt;- dp_pop(medias_exatas)
ep_mediana_exato &lt;- dp_pop(medianas_exatas)

set.seed(123)
B &lt;- 10000
medias_sim &lt;- numeric(B)
medianas_sim &lt;- numeric(B)
for (b in seq_len(B)) {
  reamostra &lt;- sample(amostra, n, replace = TRUE)
  medias_sim[b] &lt;- mean(reamostra)
  medianas_sim[b] &lt;- median(reamostra)
}

cat(sprintf("Média   — exato (256): EP = %.4f | simulado (%d): EP = %.4f\n",
            ep_media_exato, B, sd(medias_sim)))
cat(sprintf("Mediana — exato (256): EP = %.4f | simulado (%d): EP = %.4f\n",
            ep_mediana_exato, B, sd(medianas_sim)))
cat(sprintf("Fórmula clássica s/sqrt(n) para a média: %.4f\n", sd(amostra) / sqrt(n)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Média   — exato (256): EP = 3.5355 | simulado (10000): EP = 3.5604
Mediana — exato (256): EP = 4.5809 | simulado (10000): EP = 4.5980
Fórmula clássica s/sqrt(n) para a média: 4.0825</pre>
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
    <pre><code>import itertools
import numpy as np

# Bootstrap exato (todas as 4^4 = 256 reamostras) vs. simulado (B = 10_000)
amostra = np.array([2.0, 4.0, 6.0, 20.0])
n = len(amostra)

todas = np.array(list(itertools.product(amostra, repeat=n)))
medias_exatas = todas.mean(axis=1)
medianas_exatas = np.median(todas, axis=1)

# Desvio padrão sobre toda a distribuição exata (divisor N = 256, ddof = 0)
ep_media_exato = np.std(medias_exatas, ddof=0)
ep_mediana_exato = np.std(medianas_exatas, ddof=0)

rng = np.random.default_rng(123)
B = 10_000
reamostras = rng.choice(amostra, size=(B, n), replace=True)
medias_sim = reamostras.mean(axis=1)
medianas_sim = np.median(reamostras, axis=1)

print(f"Média   — exato (256): EP = {ep_media_exato:.4f} | simulado ({B}): EP = {np.std(medias_sim, ddof=1):.4f}")
print(f"Mediana — exato (256): EP = {ep_mediana_exato:.4f} | simulado ({B}): EP = {np.std(medianas_sim, ddof=1):.4f}")
print(f"Fórmula clássica s/sqrt(n) para a média: {np.std(amostra, ddof=1) / np.sqrt(n):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Média   — exato (256): EP = 3.5355 | simulado (10000): EP = 3.5233
Mediana — exato (256): EP = 4.5809 | simulado (10000): EP = 4.5335
Fórmula clássica s/sqrt(n) para a média: 4.0825</pre>
</div>
  </div>
</div>

Nas três linguagens, o valor exato é idêntico ao da conta à mão (`3,5355`, `4,5809` e `4,0825`). Os valores simulados variam levemente na segunda casa (porque Julia, R e Python usam geradores de números aleatórios diferentes) e ficam em volta do valor exato.

Agora vamos a **dois casos em que o bootstrap brilha**, usando amostras **ilustrativas** de $n = 20$ observações:

1. **Mediana de tempos de entrega (em minutos):** a amostra é assimétrica à direita, com alguns atrasos longos (62 e 96 min). A média é 28,50 min, mas a mediana é 21,50 min. Qual é o erro padrão e o intervalo de confiança percentil de 95% dessa mediana?
2. **Razão de médias (consumo global em km/L):** temos 20 abastecimentos ilustrativos com os litros colocados ($x_i$) e os quilômetros rodados ($y_i$). O consumo total do período é a razão $\hat{R} = \frac{\sum y_i}{\sum x_i} = \frac{8{.}818}{744} \approx 11{,}852\text{ km/L}$. Atenção a um ponto crucial: **reamostramos os pares $(x_i, y_i)$ juntos** (pelo mesmo índice sorteado), preservando a ligação entre litros e quilômetros de cada abastecimento.

Os quantis abaixo usam o padrão tipo 7 (interpolação linear), que coincide por padrão em Julia, R e NumPy.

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
    <pre><code>using Statistics, Random, Printf

# 1) Mediana de 20 tempos de entrega ilustrativos (em minutos)
tempos = [11, 14, 15, 16, 17, 18, 18, 19, 20, 21,
          22, 24, 25, 27, 29, 33, 38, 45, 62, 96]

# 2) Razão de médias: consumo global (km/L) em 20 abastecimentos ilustrativos
litros = [32.0, 41.5, 28.0, 45.0, 38.5, 30.0, 44.0, 36.0, 40.0, 25.5,
          47.0, 35.0, 39.0, 42.5, 31.0, 46.0, 33.5, 37.0, 43.0, 29.5]
km     = [384.0, 481.0, 350.0, 513.0, 458.0, 369.0, 502.0, 428.0, 468.0, 321.0,
          536.0, 424.0, 460.0, 497.0, 381.0, 524.0, 409.0, 440.0, 507.0, 366.0]

Random.seed!(123)
B = 10_000
n_t = length(tempos)
n_a = length(litros)

med_boot = [median(rand(tempos, n_t)) for _ in 1:B]
# Reamostra os pares (litros, km) juntos pelo mesmo vetor de índices
raz_boot = Float64[]
for _ in 1:B
    idx = rand(1:n_a, n_a)
    push!(raz_boot, sum(km[idx]) / sum(litros[idx]))
end

ic_med = quantile(med_boot, [0.025, 0.975])
ic_raz = quantile(raz_boot, [0.025, 0.975])

@printf("Tempos (n = %d): média = %.2f min, mediana = %.2f min\n",
        n_t, mean(tempos), median(tempos))
@printf("  Mediana — EP bootstrap = %.2f min | IC 95%% percentil = [%.2f; %.2f] min\n",
        std(med_boot), ic_med[1], ic_med[2])

razao_obs = sum(km) / sum(litros)
@printf("Consumo (n = %d): razão observada = %.3f km/L\n", n_a, razao_obs)
@printf("  Razão   — EP bootstrap = %.3f km/L | IC 95%% percentil = [%.3f; %.3f] km/L\n",
        std(raz_boot), ic_raz[1], ic_raz[2])</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Tempos (n = 20): média = 28.50 min, mediana = 21.50 min
  Mediana — EP bootstrap = 2.76 min | IC 95% percentil = [18.00; 28.00] min
Consumo (n = 20): razão observada = 11.852 km/L
  Razão   — EP bootstrap = 0.080 km/L | IC 95% percentil = [11.707; 12.018] km/L</pre>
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
    <pre><code># 1) Mediana de 20 tempos de entrega ilustrativos (em minutos)
tempos &lt;- c(11, 14, 15, 16, 17, 18, 18, 19, 20, 21,
            22, 24, 25, 27, 29, 33, 38, 45, 62, 96)

# 2) Razão de médias: consumo global (km/L) em 20 abastecimentos ilustrativos
litros &lt;- c(32.0, 41.5, 28.0, 45.0, 38.5, 30.0, 44.0, 36.0, 40.0, 25.5,
            47.0, 35.0, 39.0, 42.5, 31.0, 46.0, 33.5, 37.0, 43.0, 29.5)
km     &lt;- c(384.0, 481.0, 350.0, 513.0, 458.0, 369.0, 502.0, 428.0, 468.0, 321.0,
            536.0, 424.0, 460.0, 497.0, 381.0, 524.0, 409.0, 440.0, 507.0, 366.0)

set.seed(123)
B &lt;- 10000
n_t &lt;- length(tempos)
n_a &lt;- length(litros)

med_boot &lt;- replicate(B, median(sample(tempos, n_t, replace = TRUE)))
# Reamostra os pares (litros, km) juntos pelo mesmo vetor de índices
raz_boot &lt;- replicate(B, {
  idx &lt;- sample.int(n_a, n_a, replace = TRUE)
  sum(km[idx]) / sum(litros[idx])
})

ic_med &lt;- quantile(med_boot, c(0.025, 0.975))
ic_raz &lt;- quantile(raz_boot, c(0.025, 0.975))

cat(sprintf("Tempos (n = %d): média = %.2f min, mediana = %.2f min\n",
            n_t, mean(tempos), median(tempos)))
cat(sprintf("  Mediana — EP bootstrap = %.2f min | IC 95%% percentil = [%.2f; %.2f] min\n",
            sd(med_boot), ic_med[1], ic_med[2]))

razao_obs &lt;- sum(km) / sum(litros)
cat(sprintf("Consumo (n = %d): razão observada = %.3f km/L\n", n_a, razao_obs))
cat(sprintf("  Razão   — EP bootstrap = %.3f km/L | IC 95%% percentil = [%.3f; %.3f] km/L\n",
            sd(raz_boot), ic_raz[1], ic_raz[2]))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Tempos (n = 20): média = 28.50 min, mediana = 21.50 min
  Mediana — EP bootstrap = 2.76 min | IC 95% percentil = [18.00; 28.00] min
Consumo (n = 20): razão observada = 11.852 km/L
  Razão   — EP bootstrap = 0.079 km/L | IC 95% percentil = [11.708; 12.016] km/L</pre>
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

# 1) Mediana de 20 tempos de entrega ilustrativos (em minutos)
tempos = np.array([11, 14, 15, 16, 17, 18, 18, 19, 20, 21,
                   22, 24, 25, 27, 29, 33, 38, 45, 62, 96], dtype=float)

# 2) Razão de médias: consumo global (km/L) em 20 abastecimentos ilustrativos
litros = np.array([32.0, 41.5, 28.0, 45.0, 38.5, 30.0, 44.0, 36.0, 40.0, 25.5,
                   47.0, 35.0, 39.0, 42.5, 31.0, 46.0, 33.5, 37.0, 43.0, 29.5])
km     = np.array([384.0, 481.0, 350.0, 513.0, 458.0, 369.0, 502.0, 428.0, 468.0, 321.0,
                   536.0, 424.0, 460.0, 497.0, 381.0, 524.0, 409.0, 440.0, 507.0, 366.0])

rng = np.random.default_rng(123)
B = 10_000
n_t = len(tempos)
n_a = len(litros)

med_boot = np.median(rng.choice(tempos, size=(B, n_t), replace=True), axis=1)
# Reamostra os pares (litros, km) juntos pelo mesmo vetor de índices
idx = rng.integers(0, n_a, size=(B, n_a))
raz_boot = km[idx].sum(axis=1) / litros[idx].sum(axis=1)

ic_med = np.quantile(med_boot, [0.025, 0.975])
ic_raz = np.quantile(raz_boot, [0.025, 0.975])

print(f"Tempos (n = {n_t}): média = {tempos.mean():.2f} min, mediana = {np.median(tempos):.2f} min")
print(f"  Mediana — EP bootstrap = {np.std(med_boot, ddof=1):.2f} min | IC 95% percentil = [{ic_med[0]:.2f}; {ic_med[1]:.2f}] min")

razao_obs = km.sum() / litros.sum()
print(f"Consumo (n = {n_a}): razão observada = {razao_obs:.3f} km/L")
print(f"  Razão   — EP bootstrap = {np.std(raz_boot, ddof=1):.3f} km/L | IC 95% percentil = [{ic_raz[0]:.3f}; {ic_raz[1]:.3f}] km/L")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Tempos (n = 20): média = 28.50 min, mediana = 21.50 min
  Mediana — EP bootstrap = 2.73 min | IC 95% percentil = [18.00; 28.00] min
Consumo (n = 20): razão observada = 11.852 km/L
  Razão   — EP bootstrap = 0.080 km/L | IC 95% percentil = [11.704; 12.019] km/L</pre>
</div>
  </div>
</div>

<figure>
  <img src="/assets/images/bootstrap-mediana-pt.png" alt="Dois gráficos de barras lado a lado: à esquerda, a distribuição bootstrap exata da mediana para n = 4 (256 reamostras) com barras nos 9 valores possíveis e linhas verticais na mediana original 5 e na média bootstrap 6,88; à direita, a distribuição bootstrap da mediana de 20 tempos de entrega com 10.000 reamostras, destacando em azul os valores dentro do intervalo de confiança percentil de 95% entre 18 e 28 minutos.">
  <figcaption>Figura 1: À esquerda, a distribuição exata da mediana nas 256 reamostras de (2, 4, 6, 20), onde o salto até o 20 puxa a média bootstrap (6,88 min) bem acima da mediana original (5 min). À direita, a distribuição bootstrap da mediana para os 20 tempos ilustrativos (B = 10.000): repare na assimetria do intervalo de confiança percentil de 95%, [18; 28] min (3,5 min à esquerda de 21,5, mas 6,5 min à direita).</figcaption>
</figure>

**Interpretação.** Nos 20 tempos de entrega, a mediana estimada é 21,50 min, com erro padrão bootstrap de cerca de 2,76 min e intervalo de confiança percentil de 95% igual a `[18,00; 28,00]` min — repare que ele é **assimétrico**, refletindo a cauda longa de entregas atrasadas, algo que um intervalo simétrico $\hat{\theta} \pm 1{,}96 \cdot EP$ não capturaria. No consumo, a razão global é 11,852 km/L, com erro padrão de 0,080 km/L e intervalo `[11,71; 12,02]` km/L.

**O que o intervalo não diz.** Mesmo sendo calculado por reamostragem, o intervalo de 95% continua sendo uma afirmação sobre o **método**, não uma probabilidade de 95% de o parâmetro verdadeiro estar dentro deste intervalo específico. O sentido correto é: se repetíssemos a coleta da amostra e o cálculo do intervalo muitas vezes, em torno de 95% desses intervalos conteriam o valor real da população (de forma aproximada — em amostras pequenas ou muito assimétricas, o método percentil pode cobrir menos que 95%; variantes como o intervalo BCa reduzem esse problema, ver Efron & Tibshirani, 1993). Se quiser testar os seus próprios números sem instalar nada, a [calculadora interativa de Bootstrap](/formulas/bootstrap.html) do site faz a reamostragem direto no navegador.

## 5) Quando o bootstrap falha

O bootstrap é versátil, mas não é mágico. Há situações bem conhecidas em que ele falha — e, em algumas delas, nem aumentar $n$ para dez mil resolve.

### 5.1) O máximo (e o mínimo) de uma distribuição limitada

Imagine coletar $n = 50$ números de uma distribuição $\text{Uniforme}(0, 1)$ e querer estimar a incerteza do **máximo** da amostra (por exemplo, para estimar o limite superior desconhecido $\theta$ de $\text{Uniforme}(0, \theta)$). Esse é o contraexemplo clássico analisado por Bickel e Freedman (1981).

O motivo da falha é o **mesmo $1 - 1/e$ da seção 3**. Se os $n$ dados são distintos, o maior valor observado $x_{(n)}$ aparece pelo menos uma vez na reamostra com probabilidade exata:

$$P(\max^* = x_{(n)}) = 1 - \left(1 - \frac{1}{n}\right)^n$$

Para $n = 50$, isso dá $1 - (49/50)^{50} \approx 63{,}58\%$; quando $n \to \infty$, converge para $1 - \frac{1}{e} \approx 63{,}21\%$. Além disso, nenhuma reamostra pode produzir um valor **acima** de $x_{(n)}$, porque todos os sorteios vêm da própria amostra. O resultado é uma distribuição bootstrap que concentra ~63% da massa em um único ponto e dá probabilidade **zero** a qualquer valor acima de $x_{(n)}$, enquanto o máximo verdadeiro é contínuo e frequentemente supera o máximo observado.

<figure>
  <img src="/assets/images/bootstrap-falha-maximo-pt.png" alt="Dois gráficos lado a lado comparando o máximo de 50 observações de uma Uniforme(0, 1): à esquerda, a densidade verdadeira contínua 50x^49 com 35,1% da área acima do máximo observado 0,9914; à direita, a distribuição bootstrap discreta com 64,1% das reamostras presas exatamente em 0,9914 e zero acima dele.">
  <figcaption>Figura 2: Onde o bootstrap falha. Para n = 50 de Uniforme(0, 1), o máximo observado na amostra simulada (semente 123 em Julia) foi 0,9914. Na distribuição real (esquerda), 35,1% das novas amostras teriam máximo acima de 0,9914. Na distribuição bootstrap (direita, B = 10.000), 64,1% das reamostras ficam travadas exatamente em 0,9914 e nenhuma passa dele.</figcaption>
</figure>

### 5.2) Amostra muito pequena

Com $n = 4$ ou $n = 5$, o bootstrap só consegue recombinar esses poucos números. Se a população tem valores extremos que não apareceram na sua amostra pequena, nenhuma reamostra vai inventá-los. Mesmo quando um valor extremo aparece (como o 20 na seção 2), a distribuição bootstrap fica toda em degraus largos e o intervalo percentil tende a ser estreito demais.

### 5.3) Caudas pesadas demais (a média da distribuição de Cauchy)

O bootstrap da média precisa que a variância da população seja finita. Na distribuição de Cauchy — cuja cauda é tão pesada que nem a média nem a variância existem —, a média amostral não estabiliza com $n$. Testando 5 amostras independentes de $n = 50$ da $\text{Cauchy}(0, 1)$ em Julia (`Random.seed!(123)`, $B = 10{.}000$), o erro padrão bootstrap da média saltou entre 0,55 e 2,01 de uma amostra para outra, sem convergir para valor fixo nenhum. (Para a **mediana** da Cauchy, o bootstrap funciona bem; o problema ali é a média.)

### 5.4) Dados dependentes (séries temporais e grupos)

Sortear observações individuais com reposição assume que os dados são independentes. Em uma série temporal (temperatura diária, vendas mensais), misturar os dias destrói a dependência entre um dia e o seguinte, e o erro padrão bootstrap costuma sair artificialmente pequeno. O mesmo vale para dados agrupados (alunos na mesma turma, pacientes no mesmo hospital). Nesses casos, é preciso adaptar a unidade de reamostragem — por exemplo, reamostrando **blocos** de tempo (*block bootstrap*) ou **grupos** inteiros (Davison & Hinkley, 1997).

## Resumo

- O **bootstrap** estima a incerteza de uma estatística reamostrando os próprios dados **com reposição**, $B$ vezes, do mesmo tamanho $n$.
- Para $n$ pequeno, não há aleatoriedade: com $n = 4$ em $(2,\; 4,\; 6,\; 20)$, todas as $4^4 = 256$ reamostras dão $EP_{\text{boot}}(\bar{X}) = \sqrt{12{,}5} \approx 3{,}5355\text{ min}$ (menor que o clássico $s/\sqrt{n} \approx 4{,}0825\text{ min}$ pelo fator $\sqrt{(n-1)/n}$) e $EP_{\text{boot}}(M) = \sqrt{1{.}343/64} \approx 4{,}5809\text{ min}$.
- Em cada reamostra, a chance de uma observação ficar de fora é $(1 - 1/n)^n \to 1/e \approx 36{,}8\%$ — o mesmo $1/e$ do problema da secretária — e cerca de $63{,}2\%$ dos dados aparecem ao menos uma vez.
- Para estatísticas de pares (como uma razão $\sum y_i / \sum x_i$), reamostre os **pares** juntos.
- O bootstrap **falha** em estatísticas de fronteira (como o máximo, preso em ~63,2% no maior valor observado), em amostras minúsculas, em médias de distribuições sem variância finita (Cauchy) e quando se reamostram pontos individuais de dados dependentes.

## Provas formais

As afirmações deste post que valem sempre foram verificadas em Lean 4 com Mathlib, no arquivo `provas/Provas/Bootstrap.lean` do repositório do site. Foram provados: a contagem das $4^4 = 256$ reamostras de $(2,\; 4,\; 6,\; 20)$, as contagens exatas dos 9 valores da mediana, a esperança e a variância exatas da média ($8$ e $25/2$) e da mediana ($55/8$ e $1{.}343/64$), a relação geral $\frac{S}{n^2} = \frac{n-1}{n} \cdot \frac{S}{n(n-1)}$ para todo $n \ge 2$, a desigualdade $(1 - 1/n)^n \le 1/e$ para todo $n \ge 1$, o limite $\lim_{n \to \infty} (1 - 1/n)^n = 1/e$, e a contagem exata de reamostras que omitem um elemento ($(n-1)^n$) ou atingem o máximo observado ($1 - (1 - 1/n)^n$) para todo $n \ge 1$. A página [Provas verificadas](/pt/provas-verificadas) reúne todas as provas do site, e o post [Lean: a linguagem em que o computador confere a sua prova](/lean-linguagem-computador-confere-prova/) explica como o verificador funciona.

## Referências

- Bickel, P. J., & Freedman, D. A. (1981). Some Asymptotic Theory for the Bootstrap. *The Annals of Statistics*, 9(6), 1196–1217. DOI: <https://doi.org/10.1214/aos/1176345637>.
- Davison, A. C., & Hinkley, D. V. (1997). *Bootstrap Methods and Their Application*. Cambridge University Press.
- Efron, B. (1979). Bootstrap Methods: Another Look at the Jackknife. *The Annals of Statistics*, 7(1), 1–26. DOI: <https://doi.org/10.1214/aos/1176344552>.
- Efron, B., & Tibshirani, R. J. (1993). *An Introduction to the Bootstrap*. Chapman & Hall/CRC.
