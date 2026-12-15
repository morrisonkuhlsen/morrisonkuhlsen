---
layout: post
image: /assets/images/capa-paradoxo-aniversario.avif
title: "Paradoxo do aniversário: por que 23 pessoas bastam para passar de 50%"
categories: [PROBABILIDADE, JULIA]
tags: [Probabilidade, Simulação, Julia, R, Python]
lang: pt
ref: paradoxo-do-aniversario
author: dante-bertuzzi
description: "Por que, num grupo de 23 pessoas, a chance de dois aniversários iguais passa de 50%: a conta exata, uma conta de cabeça, simulação e colisões de hash."
mathjax: true
slug: paradoxo-do-aniversario
---

Numa sala com 23 pessoas, você apostaria que duas delas fazem aniversário no mesmo dia? O ano tem 365 dias e 23 é bem menos que isso, então a intuição diz que a chance é pequena. A conta diz outra coisa: a chance é de **50,73%**, um pouco mais que a de dar cara numa moeda.

Esse resultado é conhecido como **paradoxo do aniversário**. Não é um paradoxo no sentido lógico (não há contradição nenhuma), só uma conta que surpreende. Neste post você vai ver de onde vem o 50,73%, conta por conta; uma aproximação que dá para fazer de cabeça; uma simulação que confere o resultado; o que muda quando a pergunta é sobre o **seu** aniversário; e por que a mesma conta decide quantos bits precisa ter um código de verificação de arquivos.

A página [Problema do Aniversário](/formulas/problema-aniversario.html) tem uma calculadora em que você troca o tamanho do grupo e vê o passo a passo.

---

## 1) O que a pergunta pede

A pergunta é: qual a chance de **pelo menos duas** pessoas do grupo, quaisquer que sejam, fazerem aniversário no mesmo dia? Pode ser a Ana e o Bruno, ou o Bruno e a Carla, ou três pessoas no mesmo dia: qualquer repetição conta.

Ela **não** pergunta se alguém faz aniversário no mesmo dia que **você**. Essa é outra pergunta, com outra resposta (seção 7), e é ela que a intuição costuma responder no lugar da primeira.

Para fazer a conta, vamos usar um modelo simples, com três hipóteses:

1. o ano tem 365 dias (o 29 de fevereiro fica de fora);
2. cada pessoa tem a mesma chance de ter nascido em qualquer um dos 365 dias;
3. os aniversários são independentes: saber o dia de uma pessoa não muda nada sobre o dia de outra.

A seção 8 discute o que acontece quando essas hipóteses não valem.

## 2) Por que a intuição falha: a conta é sobre pares

Com 23 pessoas, cada uma tem 22 outras com quem pode coincidir. Mas o que importa é o número de **pares** de pessoas, porque cada par é uma chance de coincidência. O número de pares de um grupo de $n$ pessoas é

$$
\binom{n}{2}=\frac{n\,(n-1)}{2}.
$$

O numerador $n(n-1)$ conta as escolhas de uma primeira pessoa ($n$ opções) e de uma segunda ($n-1$ opções); a divisão por 2 tira a contagem dobrada, porque o par (Ana, Bruno) é o mesmo que o par (Bruno, Ana). Para $n=23$:

$$
\frac{23\times 22}{2}=\frac{506}{2}=253 \text{ pares}.
$$

Cada par isolado coincide com chance de só $\frac{1}{365}$, mas são 253 pares. É o número de pares, e não o de pessoas, que cresce depressa: dobrar o grupo multiplica os pares por cerca de 4 (46 pessoas formam 1.035 pares, 4,1 vezes os 253 de 23 pessoas).

Isso não quer dizer que a chance seja $\frac{253}{365}$: os pares não são eventos separados (o par Ana–Bruno e o par Ana–Carla têm a Ana em comum), e somar as chances contaria algumas situações duas vezes. A conta certa vem a seguir.

## 3) A conta exata, passo a passo

**Dados** (do enunciado e das hipóteses da seção 1):

- $n = 23$: número de pessoas no grupo;
- $d = 365$: número de dias possíveis para um aniversário.

**Ideia: calcular o contrário.** Contar diretamente todas as formas de haver repetição é trabalhoso: um par repetido, dois pares, um trio, um par e um trio... É muito mais simples calcular a chance do evento complementar, **todos os aniversários diferentes**, e subtrair de 1. Pela regra do complemento:

$$
P(\text{pelo menos uma repetição}) = 1 - P(\text{todos diferentes}).
$$

**Fórmula.** Imagine as pessoas chegando uma a uma.

- A 1ª pessoa pode fazer aniversário em qualquer dia: a chance de não repetir ninguém é $\dfrac{365}{365} = 1$.
- A 2ª precisa cair num dos 364 dias que sobraram: chance $\dfrac{364}{365}$.
- A 3ª, num dos 363 dias livres: chance $\dfrac{363}{365}$.
- E assim por diante, até a 23ª, que precisa cair num dos $365 - 22 = 343$ dias livres: chance $\dfrac{343}{365}$.

Como os aniversários são independentes (hipótese 3), a chance de todas as etapas darem certo é o produto das chances:

$$
P(\text{todos diferentes}) = \frac{d}{d}\cdot\frac{d-1}{d}\cdot\frac{d-2}{d}\cdots\frac{d-n+1}{d}
= \frac{d\,(d-1)\cdots(d-n+1)}{d^{\,n}}.
$$

O numerador, $d(d-1)\cdots(d-n+1)$, conta as listas de $n$ aniversários todos diferentes; o denominador, $d^{\,n}$, conta todas as listas possíveis de $n$ aniversários. Com fatoriais, o numerador é $\frac{d!}{(d-n)!}$.

**Substituição** ($d = 365$, $n = 23$):

$$
P(\text{todos diferentes}) = \frac{365}{365}\cdot\frac{364}{365}\cdot\frac{363}{365}\cdots\frac{343}{365}.
$$

**Conta.** A tabela mostra cada fator e o produto acumulado até ele. Os valores estão arredondados a 6 casas para caber na tabela, mas cada produto foi feito com os fatores completos (o cálculo foi refeito em frações exatas, com o `Rational` do Julia, e deu o mesmo resultado).

| Pessoa | Fator | Fator (decimal) | Produto acumulado |
|---:|---:|---:|---:|
| 1 | $\dfrac{365}{365}$ | 1,000000 | 1,000000 |
| 2 | $\dfrac{364}{365}$ | 0,997260 | 0,997260 |
| 3 | $\dfrac{363}{365}$ | 0,994521 | 0,991796 |
| 4 | $\dfrac{362}{365}$ | 0,991781 | 0,983644 |
| 5 | $\dfrac{361}{365}$ | 0,989041 | 0,972864 |
| 6 | $\dfrac{360}{365}$ | 0,986301 | 0,959538 |
| 7 | $\dfrac{359}{365}$ | 0,983562 | 0,943764 |
| 8 | $\dfrac{358}{365}$ | 0,980822 | 0,925665 |
| 9 | $\dfrac{357}{365}$ | 0,978082 | 0,905376 |
| 10 | $\dfrac{356}{365}$ | 0,975342 | 0,883052 |
| 11 | $\dfrac{355}{365}$ | 0,972603 | 0,858859 |
| 12 | $\dfrac{354}{365}$ | 0,969863 | 0,832975 |
| 13 | $\dfrac{353}{365}$ | 0,967123 | 0,805590 |
| 14 | $\dfrac{352}{365}$ | 0,964384 | 0,776897 |
| 15 | $\dfrac{351}{365}$ | 0,961644 | 0,747099 |
| 16 | $\dfrac{350}{365}$ | 0,958904 | 0,716396 |
| 17 | $\dfrac{349}{365}$ | 0,956164 | 0,684992 |
| 18 | $\dfrac{348}{365}$ | 0,953425 | 0,653089 |
| 19 | $\dfrac{347}{365}$ | 0,950685 | 0,620881 |
| 20 | $\dfrac{346}{365}$ | 0,947945 | 0,588562 |
| 21 | $\dfrac{345}{365}$ | 0,945205 | 0,556312 |
| 22 | $\dfrac{344}{365}$ | 0,942466 | 0,524305 |
| 23 | $\dfrac{343}{365}$ | 0,939726 | 0,492703 |

Então

$$
P(\text{todos diferentes}) = 0{,}492703
$$

e, pela regra do complemento,

$$
P(\text{pelo menos uma repetição}) = 1 - 0{,}492703 = 0{,}507297.
$$

**Resultado:** arredondando a duas casas na forma de porcentagem, a chance é de **50,73%**.

**Interpretação.** Se você juntasse muitos grupos de 23 pessoas escolhidas ao acaso, em cerca de metade deles (um pouco mais) haveria pelo menos dois aniversários no mesmo dia. Na tabela dá para ver o momento da virada: com 22 pessoas, a chance de todos diferentes ainda é 0,524305 (repetição em 47,57% dos grupos); a 23ª pessoa derruba esse valor para menos da metade.

O resultado **não** diz que, num grupo de 23, a repetição vai acontecer: em quase metade dos grupos ela não acontece. E não diz nada sobre quem são as duas pessoas nem sobre qual é o dia.

**Um caso sem conta nenhuma.** Com 366 pessoas, a repetição é certa: há mais pessoas que dias, e pelo menos dois aniversários precisam cair no mesmo dia. Esse raciocínio tem nome, **princípio da casa dos pombos**: se há mais pombos que casas, alguma casa fica com dois. A fórmula concorda: o fator da 366ª pessoa seria $\frac{0}{365} = 0$, e o produto inteiro vira zero.

## 4) Para outros tamanhos de grupo

O código abaixo faz a mesma conta para vários tamanhos de grupo e procura o menor grupo em que a chance passa de 50%. A coluna "aproximação" vem da seção 5. As probabilidades aparecem como decimais com 4 casas (0,5073 é o mesmo que 50,73%).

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

# Chance de pelo menos dois aniversários iguais num grupo de n pessoas,
# supondo 365 dias igualmente prováveis e aniversários independentes
function prob_coincidencia(n; dias = 365)
    n &gt; dias &amp;&amp; return 1.0    # mais pessoas que dias: a repetição é certa
    todos_diferentes = prod(((dias - k) / dias for k in 0:n-1); init = 1.0)
    return 1 - todos_diferentes    # regra do complemento
end

# Aproximação 1 - exp(-pares/dias), com pares = n(n - 1)/2
aproximacao(n; dias = 365) = 1 - exp(-n * (n - 1) / (2 * dias))

println(" n   pares   exata    aproximação")
for n in (10, 20, 22, 23, 30, 40, 50, 57, 70)
    @printf("%2d  %5d   %.4f   %.4f\n", n, binomial(n, 2), prob_coincidencia(n), aproximacao(n))
end

# Menor grupo em que a chance passa de 50%
n50 = findfirst(n -&gt; prob_coincidencia(n) &gt; 0.5, 1:366)
@printf("\nMenor grupo com chance acima de 50%%: %d pessoas (%.4f)\n", n50, prob_coincidencia(n50))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> n   pares   exata    aproximação
10     45   0.1169   0.1160
20    190   0.4114   0.4058
22    231   0.4757   0.4689
23    253   0.5073   0.5000
30    435   0.7063   0.6963
40    780   0.8912   0.8820
50   1225   0.9704   0.9651
57   1596   0.9901   0.9874
70   2415   0.9992   0.9987

Menor grupo com chance acima de 50%: 23 pessoas (0.5073)</pre>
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
    <pre><code># Chance de pelo menos dois aniversários iguais num grupo de n pessoas,
# supondo 365 dias igualmente prováveis e aniversários independentes
prob_coincidencia &lt;- function(n, dias = 365) {
  if (n &gt; dias) return(1)    # mais pessoas que dias: a repetição é certa
  todos_diferentes &lt;- prod((dias - 0:(n - 1)) / dias)
  1 - todos_diferentes       # regra do complemento
}

# Aproximação 1 - exp(-pares/dias), com pares = n(n - 1)/2
aproximacao &lt;- function(n, dias = 365) 1 - exp(-n * (n - 1) / (2 * dias))

tamanhos &lt;- c(10, 20, 22, 23, 30, 40, 50, 57, 70)
tabela &lt;- data.frame(
  n           = tamanhos,
  pares       = choose(tamanhos, 2),
  exata       = sprintf("%.4f", sapply(tamanhos, prob_coincidencia)),
  aproximacao = sprintf("%.4f", aproximacao(tamanhos))
)
print(tabela, row.names = FALSE)

# Menor grupo em que a chance passa de 50%
n50 &lt;- which(sapply(1:366, prob_coincidencia) &gt; 0.5)[1]
cat(sprintf("\nMenor grupo com chance acima de 50%%: %d pessoas (%.4f)\n",
            n50, prob_coincidencia(n50)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">  n pares  exata aproximacao
 10    45 0.1169      0.1160
 20   190 0.4114      0.4058
 22   231 0.4757      0.4689
 23   253 0.5073      0.5000
 30   435 0.7063      0.6963
 40   780 0.8912      0.8820
 50  1225 0.9704      0.9651
 57  1596 0.9901      0.9874
 70  2415 0.9992      0.9987

Menor grupo com chance acima de 50%: 23 pessoas (0.5073)</pre>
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
import numpy as np

# Chance de pelo menos dois aniversários iguais num grupo de n pessoas,
# supondo 365 dias igualmente prováveis e aniversários independentes
def prob_coincidencia(n, dias=365):
    if n &gt; dias:
        return 1.0    # mais pessoas que dias: a repetição é certa
    todos_diferentes = np.prod((dias - np.arange(n)) / dias)
    return 1 - todos_diferentes    # regra do complemento

# Aproximação 1 - exp(-pares/dias), com pares = n(n - 1)/2
def aproximacao(n, dias=365):
    return 1 - math.exp(-n * (n - 1) / (2 * dias))

print(" n   pares   exata    aproximação")
for n in (10, 20, 22, 23, 30, 40, 50, 57, 70):
    print(f"{n:2d}  {math.comb(n, 2):5d}   {prob_coincidencia(n):.4f}   {aproximacao(n):.4f}")

# Menor grupo em que a chance passa de 50%
n50 = next(n for n in range(1, 367) if prob_coincidencia(n) &gt; 0.5)
print(f"\nMenor grupo com chance acima de 50%: {n50} pessoas ({prob_coincidencia(n50):.4f})")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> n   pares   exata    aproximação
10     45   0.1169   0.1160
20    190   0.4114   0.4058
22    231   0.4757   0.4689
23    253   0.5073   0.5000
30    435   0.7063   0.6963
40    780   0.8912   0.8820
50   1225   0.9704   0.9651
57   1596   0.9901   0.9874
70   2415   0.9992   0.9987

Menor grupo com chance acima de 50%: 23 pessoas (0.5073)</pre>
</div>
  </div>
</div>

Algumas leituras da tabela:

- com 10 pessoas, a chance já é de 11,69%;
- com 23, passa de 50% pela primeira vez;
- com 57, chega a 99,01%: em 99 de cada 100 grupos de 57 pessoas há uma repetição;
- com 70, é de 99,92%.

<figure>
  <img src="/assets/images/grafico-aniversario.avif" alt="Gráfico da chance de pelo menos dois aniversários iguais em função do número de pessoas, de 1 a 80. A curva azul da conta exata sobe em forma de S, cruza a linha pontilhada de 50% em n = 23, marcado por uma linha vertical, e fica perto de 100% a partir de 60 pessoas. A curva laranja tracejada da aproximação fica logo abaixo da azul em todo o gráfico." width="1500" height="930" loading="lazy">
  <figcaption>Figura 1: a chance de pelo menos dois aniversários iguais para grupos de 1 a 80 pessoas. A curva cruza 50% entre 22 e 23 pessoas; a aproximação da seção 5 (tracejada) fica sempre um pouco abaixo da conta exata.</figcaption>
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
    <pre><code>using Plots

prob_coincidencia(n; dias = 365) =
    n &gt; dias ? 1.0 : 1 - prod(((dias - k) / dias for k in 0:n-1); init = 1.0)
aproximacao(n; dias = 365) = 1 - exp(-n * (n - 1) / (2 * dias))

tamanhos = 1:80
plot(tamanhos, prob_coincidencia.(tamanhos), label = "Conta exata", lw = 2.5, color = "#2540d8",
     xlabel = "Pessoas no grupo (n)", ylabel = "Chance de pelo menos dois aniversários iguais",
     title = "Problema do aniversário (365 dias)", legend = :bottomright,
     size = (1000, 620), dpi = 150, ylims = (0, 1), xlims = (0, 80),
     yticks = (0:0.2:1, ["$(round(Int, 100p))%" for p in 0:0.2:1]),
     left_margin = 6Plots.mm, bottom_margin = 4Plots.mm)
plot!(tamanhos, aproximacao.(tamanhos), label = "Aproximação 1 − exp(−n(n − 1)/730)",
      ls = :dash, lw = 2, color = "#d9631e")
hline!([0.5], color = "#8b91a0", ls = :dot, label = "50%")
vline!([23], color = :black, ls = :dashdot, label = "n = 23")
savefig("aniversario.png")</code></pre>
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

prob_coincidencia &lt;- function(n, dias = 365) {
  if (n &gt; dias) return(1)
  1 - prod((dias - 0:(n - 1)) / dias)
}
aproximacao &lt;- function(n, dias = 365) 1 - exp(-n * (n - 1) / (2 * dias))

tamanhos &lt;- 1:80
curvas &lt;- rbind(
  data.frame(n = tamanhos, chance = sapply(tamanhos, prob_coincidencia),
             curva = "Conta exata"),
  data.frame(n = tamanhos, chance = aproximacao(tamanhos),
             curva = "Aproximação 1 − exp(−n(n − 1)/730)")
)
# Ordem fixa: a conta exata em linha cheia, a aproximação tracejada
curvas$curva &lt;- factor(curvas$curva, levels = unique(curvas$curva))
grafico &lt;- ggplot(curvas, aes(n, chance, linetype = curva, colour = curva)) +
  geom_line(linewidth = 1.1) +
  geom_hline(yintercept = 0.5, colour = "#8b91a0", linetype = "dotted") +
  geom_vline(xintercept = 23, colour = "black", linetype = "dotdash") +
  labs(x = "Pessoas no grupo (n)", y = "Chance de pelo menos dois aniversários iguais",
       title = "Problema do aniversário (365 dias)", colour = NULL, linetype = NULL) +
  scale_colour_manual(values = c("#2540d8", "#d9631e")) +
  scale_y_continuous(labels = function(y) paste0(100 * y, "%"), limits = c(0, 1)) +
  theme_minimal() + theme(legend.position = "bottom")
ggsave("aniversario.png", grafico, width = 8, height = 5, dpi = 150)</code></pre>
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

def prob_coincidencia(n, dias=365):
    if n &gt; dias:
        return 1.0
    return 1 - np.prod((dias - np.arange(n)) / dias)

def aproximacao(n, dias=365):
    return 1 - np.exp(-n * (n - 1) / (2 * dias))

tamanhos = np.arange(1, 81)
fig, ax = plt.subplots(figsize=(8, 5))
ax.plot(tamanhos, [prob_coincidencia(n) for n in tamanhos], lw=2.5, color="#2540d8", label="Conta exata")
ax.plot(tamanhos, aproximacao(tamanhos), "--", lw=2, color="#d9631e",
        label="Aproximação 1 − exp(−n(n − 1)/730)")
ax.axhline(0.5, color="#8b91a0", ls=":", label="50%")
ax.axvline(23, color="black", ls="-.", label="n = 23")
ax.set(xlabel="Pessoas no grupo (n)", ylabel="Chance de pelo menos dois aniversários iguais",
       title="Problema do aniversário (365 dias)", xlim=(0, 80), ylim=(0, 1))
ax.yaxis.set_major_formatter(lambda y, _: f"{100 * y:.0f}%")
ax.legend(loc="lower right")
fig.savefig("aniversario.png", dpi=150, bbox_inches="tight")</code></pre>
  </div>
</div>
  </div>
</div>

## 5) Uma conta de cabeça

O produto da seção 3 tem 23 fatores, e não dá para fazer de cabeça. Mas existe uma aproximação que dá.

Cada fator tem a forma $1 - \frac{k}{d}$, com $k = 0, 1, \dots, n-1$. Quando um número $x$ é pequeno, $1 - x$ fica muito perto de $e^{-x}$ (o número $e \approx 2{,}71828$ é a base do logaritmo natural). Por exemplo, para $x = 0{,}01$: $1 - x = 0{,}99$ e $e^{-0{,}01} = 0{,}990050$. Trocando cada fator:

$$
P(\text{todos diferentes}) \approx e^{-\frac{0}{d}}\cdot e^{-\frac{1}{d}}\cdots e^{-\frac{n-1}{d}}
= e^{-\frac{0+1+\cdots+(n-1)}{d}}
= e^{-\frac{n(n-1)}{2d}}.
$$

O segundo passo usa a regra das potências de mesma base (multiplicar é somar os expoentes), e o terceiro usa a soma $0+1+\cdots+(n-1) = \frac{n(n-1)}{2}$, que é justamente o número de pares da seção 2. A aproximação fica:

$$
P(\text{pelo menos uma repetição}) \approx 1 - e^{-\frac{\text{pares}}{d}}.
$$

**Para $n = 23$:**

- pares: $23 \times \dfrac{22}{2} = 253$;
- expoente: $\dfrac{253}{365} = 0{,}693151$;
- $e^{-0{,}693151} = 0{,}499998$;
- aproximação: $1 - 0{,}499998 = 0{,}500002$, ou seja, 50,00%.

A conta exata deu 50,73%; a aproximação errou por 0,73 ponto percentual.

**Por que o 50% cai perto de 23.** A chance passa de 50% quando $e^{-\frac{\text{pares}}{d}}$ fica abaixo de $\frac{1}{2}$, ou seja, quando $\frac{\text{pares}}{d}$ passa de $\ln 2 = 0{,}693147$. Isso exige

$$
\text{pares} > 365 \times 0{,}693147 = 252{,}9987,
$$

isto é, 253 pares, que é o que 23 pessoas formam. Resolvendo $\frac{n(n-1)}{2} = 252{,}9987$ pela fórmula quadrática, $n = 22{,}9999$.

**A aproximação sempre fica abaixo da conta exata.** Para qualquer número real $x$, vale $1 - x \le e^{-x}$. Como todos os fatores são positivos ou zero (enquanto $n \le d$), o produto dos $1 - \frac{k}{d}$ nunca passa do produto dos $e^{-\frac{k}{d}}$. Então a chance de todos diferentes nunca passa de $e^{-\frac{n(n-1)}{2d}}$, e a chance de repetição é **sempre pelo menos** $1 - e^{-\frac{n(n-1)}{2d}}$. Na Figura 1, a curva tracejada nunca passa da azul. Essa desigualdade está provada em Lean (ver "Provas formais", no fim).

## 6) Conferindo por simulação

Uma segunda forma de chegar ao mesmo número é o método de Monte Carlo: sortear no computador muitos grupos de 23 aniversários e contar em quantos há repetição. O código abaixo sorteia 100.000 grupos.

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
n_pessoas = 23
n_grupos  = 100_000

# Cada grupo: 23 aniversários sorteados entre os dias 1 a 365.
# allunique devolve true quando não há nenhuma repetição.
com_repeticao = count(1:n_grupos) do _
    aniversarios = rand(1:365, n_pessoas)
    !allunique(aniversarios)
end

estimativa = com_repeticao / n_grupos
exata = 1 - prod((365 - k) / 365 for k in 0:n_pessoas-1)
@printf("Grupos com aniversário repetido: %d de %d\n", com_repeticao, n_grupos)
@printf("Estimativa por simulação: %.4f\n", estimativa)
@printf("Valor exato:              %.4f\n", exata)
@printf("Erro padrão da estimativa: %.4f\n", sqrt(estimativa * (1 - estimativa) / n_grupos))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Grupos com aniversário repetido: 50661 de 100000
Estimativa por simulação: 0.5066
Valor exato:              0.5073
Erro padrão da estimativa: 0.0016</pre>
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
n_pessoas &lt;- 23
n_grupos  &lt;- 100000

# Uma linha por grupo: 23 aniversários sorteados entre os dias 1 a 365.
# anyDuplicated devolve 0 quando não há nenhuma repetição.
aniversarios &lt;- matrix(sample.int(365, n_pessoas * n_grupos, replace = TRUE),
                       nrow = n_grupos)
com_repeticao &lt;- sum(apply(aniversarios, 1, anyDuplicated) &gt; 0)

estimativa &lt;- com_repeticao / n_grupos
exata &lt;- 1 - prod((365 - 0:(n_pessoas - 1)) / 365)
cat(sprintf("Grupos com aniversário repetido: %d de %d\n", com_repeticao, n_grupos))
cat(sprintf("Estimativa por simulação: %.4f\n", estimativa))
cat(sprintf("Valor exato:              %.4f\n", exata))
cat(sprintf("Erro padrão da estimativa: %.4f\n", sqrt(estimativa * (1 - estimativa) / n_grupos)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Grupos com aniversário repetido: 50852 de 100000
Estimativa por simulação: 0.5085
Valor exato:              0.5073
Erro padrão da estimativa: 0.0016</pre>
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
n_pessoas = 23
n_grupos = 100_000

# Uma linha por grupo: 23 aniversários sorteados entre os dias 1 a 365.
# Depois de ordenar cada linha, dois dias iguais ficam vizinhos.
aniversarios = np.sort(rng.integers(1, 366, size=(n_grupos, n_pessoas)), axis=1)
com_repeticao = int(np.any(np.diff(aniversarios, axis=1) == 0, axis=1).sum())

estimativa = com_repeticao / n_grupos
exata = 1 - np.prod((365 - np.arange(n_pessoas)) / 365)
print(f"Grupos com aniversário repetido: {com_repeticao} de {n_grupos}")
print(f"Estimativa por simulação: {estimativa:.4f}")
print(f"Valor exato:              {exata:.4f}")
print(f"Erro padrão da estimativa: {np.sqrt(estimativa * (1 - estimativa) / n_grupos):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Grupos com aniversário repetido: 50631 de 100000
Estimativa por simulação: 0.5063
Valor exato:              0.5073
Erro padrão da estimativa: 0.0016</pre>
</div>
  </div>
</div>

As três linguagens usam a semente 123, mas cada uma tem o seu próprio gerador de números aleatórios, e por isso os grupos sorteados são diferentes: as estimativas foram 0,5066 (Julia), 0,5085 (R) e 0,5063 (Python). O valor exato, 0,5073, fica a menos de um erro padrão (0,0016) de cada uma delas. A simulação não prova nada sozinha, mas confere que a conta da seção 3 não tem erro grosseiro: se tivesse, a diferença seria muito maior que o erro padrão.

## 7) E o meu aniversário?

Agora a pergunta que a intuição costuma responder: num grupo com você e mais 22 pessoas, qual a chance de **alguém fazer aniversário no mesmo dia que você**?

**Dados:** 22 outras pessoas; cada uma tem chance $\frac{364}{365}$ de **não** fazer aniversário no seu dia.

**Fórmula** (regra do complemento e independência):

$$
P(\text{alguém no seu dia}) = 1 - \left(\frac{364}{365}\right)^{22}.
$$

**Conta:**

- $\dfrac{364}{365} = 0{,}997260$;
- $\left(\dfrac{364}{365}\right)^{22} = 0{,}941429$;
- $1 - 0{,}941429 = 0{,}058571$.

**Resultado:** 5,86%. Agora são só 22 pares que interessam (você com cada um dos outros), e não 253.

Para essa chance passar de 50%, é preciso que $\left(\frac{364}{365}\right)^m$ fique abaixo de $\frac{1}{2}$, sendo $m$ o número de outras pessoas:

- com $m = 252$: $\left(\dfrac{364}{365}\right)^{252} = 0{,}500895$, e a chance é de 49,91%;
- com $m = 253$: $\left(\dfrac{364}{365}\right)^{253} = 0{,}499523$, e a chance é de 50,05%.

São precisas **253 outras pessoas**. O número é o mesmo da seção 2 porque, nos dois casos, a chance passa de 50% quando há cerca de 253 oportunidades de coincidência: são os 253 pares do grupo de 23 e, aqui, os 253 pares formados por você e cada uma das outras pessoas.

## 8) Quando o modelo não vale

As hipóteses da seção 1 são uma simplificação. O que acontece com o resultado quando cada uma falha:

- **29 de fevereiro.** Quem nasceu nesse dia não cabe no modelo de 365 dias. Num modelo que inclui o 29 de fevereiro com um quarto da chance de cada um dos outros dias, a chance de repetição para 23 pessoas cai de 50,73% para 50,69%: muda pouco.
- **Gêmeos e grupos não aleatórios.** Uma turma com gêmeos, ou uma festa de pessoas nascidas no mesmo mês, viola a independência ou a escolha ao acaso. A conta da seção 3 não vale para esses grupos.
- **Dias com chances diferentes.** Quando alguns dias são mais prováveis que outros, os aniversários se concentram nesses dias. Para duas pessoas, isso nunca diminui a chance de repetição: se o dia $i$ tem probabilidade $p_i$, a chance de as duas nascerem no mesmo dia é $p_1^2 + p_2^2 + \cdots + p_{365}^2$, e essa soma nunca é menor que $\dfrac{1}{365}$, o valor com dias igualmente prováveis (provado em Lean; ver "Provas formais"). Um exemplo com números inventados para mostrar o efeito: se 182 dias do ano tivessem peso 1,1 e os outros 183 tivessem peso 0,9, a chance de repetição num grupo de 23 subiria de 50,73% para 51,07% (conta feita somando todas as formas de 23 dias diferentes, com esses pesos, e conferida por simulação).

Em resumo, o 50,73% é a conta para o modelo com 365 dias igualmente prováveis e pessoas independentes. Grupos reais podem se afastar desse número; os casos acima mostram em que direção, para as situações que foram calculadas.

## 9) Da sala de aula ao computador: colisões de hash

A mesma conta aparece num lugar que parece não ter nada a ver com aniversários.

Uma **função hash** transforma um texto (ou um arquivo inteiro) num código de tamanho fixo. O SHA-256, por exemplo, produz sempre um código de 256 bits, que costuma ser escrito como 64 caracteres hexadecimais (NIST, 2015, Figura 1). Esses códigos servem, por exemplo, para conferir se um arquivo baixado chegou inteiro e para identificar arquivos repetidos. Quando dois textos diferentes produzem o mesmo código, há uma **colisão**.

O paralelo com os aniversários é direto:

- os textos fazem o papel das pessoas;
- os códigos possíveis fazem o papel dos dias: um código de $b$ bits tem $d = 2^b$ valores possíveis;
- uma colisão é um "aniversário repetido".

Se os códigos se comportam como sorteios uniformes e independentes (o que se espera de uma boa função hash), vale a mesma conta da seção 3, e a mesma aproximação da seção 5. A conclusão importante é que a chance de colisão chega a 50% com cerca de $\sqrt{2\ln 2 \cdot d}$ textos, isto é, mais ou menos a **raiz quadrada** do número de códigos possíveis, e não perto do próprio número de códigos.

**Um experimento.** Um código de 256 bits é grande demais para ver uma colisão. Por isso, o código abaixo usa só os primeiros 24 bits do SHA-256 (6 caracteres hexadecimais), o que dá $d = 2^{24} = 16.777.216$ códigos possíveis. Ele calcula o código dos textos "id-1", "id-2", "id-3"... até encontrar dois textos com o mesmo código curto. Depois repete o experimento 500 vezes, com outros textos ("r1-id-1", "r1-id-2"... na primeira rodada, "r2-id-1"... na segunda), para ver quantos textos são precisos em média.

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
    <pre><code>using SHA, Statistics, Printf

# Os primeiros bits/4 caracteres hexadecimais do SHA-256: um "hash" de 24 bits,
# com 2^24 = 16.777.216 valores possíveis
hash_curto(texto; bits = 24) = bytes2hex(sha256(texto))[1:bits÷4]

# Gera os textos prefixo1, prefixo2, ... até o hash curto repetir
function primeira_colisao(prefixo; bits = 24)
    vistos = Dict{String,Int}()
    i = 0
    while true
        i += 1
        h = hash_curto(string(prefixo, i); bits)
        haskey(vistos, h) &amp;&amp; return (i, vistos[h], h)
        vistos[h] = i
    end
end

i, j, h = primeira_colisao("id-")
println("\"id-$i\" e \"id-$j\" têm o mesmo hash curto: $h")

# O experimento repetido com 500 prefixos diferentes
rodadas = [primeira_colisao("r$(r)-id-")[1] for r in 1:500]
@printf("Média de textos até a primeira colisão (500 rodadas): %.1f\n", mean(rodadas))
@printf("Menor: %d   Maior: %d\n", minimum(rodadas), maximum(rodadas))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">"id-1561" e "id-1363" têm o mesmo hash curto: 9a8dab
Média de textos até a primeira colisão (500 rodadas): 5242.0
Menor: 341   Maior: 14221</pre>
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
    <pre><code># Os primeiros bits/4 caracteres hexadecimais do SHA-256: um "hash" de 24 bits,
# com 2^24 = 16.777.216 valores possíveis (tools::sha256sum existe desde o R 4.5)
hash_curto &lt;- function(texto, bits = 24) {
  substr(tools::sha256sum(bytes = charToRaw(texto)), 1, bits / 4)
}

# Gera os textos prefixo1, prefixo2, ... até o hash curto repetir
primeira_colisao &lt;- function(prefixo, bits = 24) {
  vistos &lt;- new.env(hash = TRUE)
  i &lt;- 0
  repeat {
    i &lt;- i + 1
    h &lt;- hash_curto(paste0(prefixo, i), bits)
    if (exists(h, envir = vistos, inherits = FALSE)) {
      return(list(i = i, j = get(h, envir = vistos), h = h))
    }
    assign(h, i, envir = vistos)
  }
}

r1 &lt;- primeira_colisao("id-")
cat(sprintf("\"id-%d\" e \"id-%d\" têm o mesmo hash curto: %s\n", r1$i, r1$j, r1$h))

# O experimento repetido com 500 prefixos diferentes
rodadas &lt;- sapply(1:500, function(r) primeira_colisao(paste0("r", r, "-id-"))$i)
cat(sprintf("Média de textos até a primeira colisão (500 rodadas): %.1f\n", mean(rodadas)))
cat(sprintf("Menor: %d   Maior: %d\n", min(rodadas), max(rodadas)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">"id-1561" e "id-1363" têm o mesmo hash curto: 9a8dab
Média de textos até a primeira colisão (500 rodadas): 5242.0
Menor: 341   Maior: 14221</pre>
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
    <pre><code>import hashlib
import statistics

# Os primeiros bits/4 caracteres hexadecimais do SHA-256: um "hash" de 24 bits,
# com 2^24 = 16.777.216 valores possíveis
def hash_curto(texto, bits=24):
    return hashlib.sha256(texto.encode()).hexdigest()[: bits // 4]

# Gera os textos prefixo1, prefixo2, ... até o hash curto repetir
def primeira_colisao(prefixo, bits=24):
    vistos = {}
    i = 0
    while True:
        i += 1
        h = hash_curto(f"{prefixo}{i}", bits)
        if h in vistos:
            return i, vistos[h], h
        vistos[h] = i

i, j, h = primeira_colisao("id-")
print(f'"id-{i}" e "id-{j}" têm o mesmo hash curto: {h}')

# O experimento repetido com 500 prefixos diferentes
rodadas = [primeira_colisao(f"r{r}-id-")[0] for r in range(1, 501)]
print(f"Média de textos até a primeira colisão (500 rodadas): {statistics.mean(rodadas):.1f}")
print(f"Menor: {min(rodadas)}   Maior: {max(rodadas)}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">"id-1561" e "id-1363" têm o mesmo hash curto: 9a8dab
Média de textos até a primeira colisão (500 rodadas): 5242.0
Menor: 341   Maior: 14221</pre>
</div>
  </div>
</div>

Aqui não há sorteio: o SHA-256 dá o mesmo código para o mesmo texto em qualquer linguagem, e por isso as três saídas são idênticas.

Como ler o resultado:

- **A primeira colisão** apareceu no texto "id-1561", que tem o mesmo código curto (9a8dab) que "id-1363". Isso foi cedo: pela conta exata, a chance de a primeira colisão vir em 1.561 textos ou menos é de 7%.
- **A média das 500 rodadas** foi de 5.242,0 textos. O valor esperado exato, calculado a partir das chances de "todos diferentes" da seção 3 com $d = 2^{24}$, é de 5.134,2 textos. Com desvio padrão de 2.683,1 textos por rodada, a média de 500 rodadas tem erro padrão de $\dfrac{2.683{,}1}{\sqrt{500}} = 120{,}0$, e a diferença observada (107,8) é menor que um erro padrão.
- **A variação é grande:** a rodada mais curta colidiu em 341 textos, e a mais longa, em 14.221.
- **A escala da raiz quadrada:** com $d = 16.777.216$ códigos, a chance de colisão passa de 50% com 4.823 textos, que é menos de 0,03% do número de códigos.

**O que isso significa para códigos de verdade.** A tabela mostra quantos textos são precisos para a chance de colisão chegar a 50%, pela aproximação da seção 5, para alguns tamanhos de código:

| Bits do código | Códigos possíveis | Textos para 50% de chance de colisão |
|---:|---:|---:|
| 24 | 16.777.216 | 4.823 |
| 32 | 4,29 × 10⁹ | 77.163 |
| 64 | 1,84 × 10¹⁹ | 5,06 × 10⁹ |
| 128 | 3,40 × 10³⁸ | 2,17 × 10¹⁹ |
| 256 | 1,16 × 10⁷⁷ | 4,01 × 10³⁸ |

Um código de 32 bits tem mais de 4 bilhões de valores, mas 77 mil textos já bastam para uma chance de 50% de colisão. É por isso que um código de $b$ bits protege, contra colisões, mais ou menos como $\frac{b}{2}$ bits: para o código não ter colisões por acaso, é preciso que a raiz quadrada do número de códigos, e não só o número de códigos, seja muito maior que a quantidade de textos.

Essa conta supõe códigos que se comportam como sorteios uniformes. Ela não diz nada sobre falhas específicas de uma função hash, que são assunto da criptografia.

## 10) O que o resultado não diz

- **50,73% não é garantia.** Em quase metade dos grupos de 23 pessoas não há repetição. A chance é uma afirmação sobre muitos grupos, não sobre um grupo específico.
- **A chance não é sobre um par específico.** Para duas pessoas escolhidas antes, a chance de coincidência continua sendo $\dfrac{1}{365}$, ou 0,27%. O que cresce é o número de pares.
- **Não é sobre o seu aniversário.** Para alguém coincidir com você, são precisas 253 outras pessoas (seção 7).
- **O número vale para o modelo.** Com gêmeos, grupos escolhidos por data de nascimento ou outras dependências, a conta muda (seção 8).

---

## Resumo

- Num grupo de 23 pessoas, com 365 dias igualmente prováveis e aniversários independentes, a chance de pelo menos dois aniversários iguais é de 50,73%.
- A conta mais simples é pelo complemento: $1 - \dfrac{365}{365}\cdot\dfrac{364}{365}\cdots\dfrac{343}{365}$.
- O que cresce depressa é o número de pares, $\dfrac{n(n-1)}{2}$: 23 pessoas formam 253 pares.
- A aproximação $1 - e^{-\frac{n(n-1)}{2d}}$ dá 50,00% para 23 pessoas e fica sempre um pouco abaixo da conta exata.
- Para alguém coincidir com **você** com chance acima de 50%, são precisas 253 outras pessoas.
- Com 366 pessoas, a repetição é certa (princípio da casa dos pombos).
- Em funções hash, a colisão chega a 50% de chance com cerca da raiz quadrada do número de códigos possíveis: com 24 bits, a primeira colisão vem em média depois de 5.134 textos.

## Provas formais

As afirmações deste post que valem sempre estão provadas em Lean 4 com Mathlib, no arquivo `provas/Provas/Aniversario.lean` do repositório do site: o número de pares, a contagem das listas (todas e as sem repetição), a regra do complemento aplicada à contagem, o princípio da casa dos pombos, a escrita da fração como produto, a cota $1 - e^{-\frac{n(n-1)}{2d}}$ e o caso de duas pessoas com dias de chances diferentes. O post [Lean: a linguagem em que o computador confere a sua prova](/lean-linguagem-computador-confere-prova/) explica o que isso quer dizer.

## Referências

- Julia (s.d.). SHA. *Documentação da biblioteca padrão do Julia*. <https://docs.julialang.org/en/v1/stdlib/SHA/>
- National Institute of Standards and Technology (2015). *Secure Hash Standard (SHS)*. FIPS PUB 180-4. NIST. DOI: [10.6028/NIST.FIPS.180-4](https://doi.org/10.6028/NIST.FIPS.180-4). (Tamanho do código de cada algoritmo: Figura 1, p. 3.)
- Python Software Foundation (s.d.). hashlib: Secure hashes and message digests. *Documentação do Python 3*. <https://docs.python.org/3/library/hashlib.html>
- R Core Team (s.d.). R News, seção "Changes in R 4.5.0" (função `tools::sha256sum()` e argumento `bytes` de `md5sum()`). <https://cran.r-project.org/doc/manuals/r-release/NEWS.html>
