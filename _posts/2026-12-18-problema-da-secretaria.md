---
layout: post
image: /assets/images/capa-secretaria.avif
title: "O problema da secretária: quando parar de procurar e a regra dos 37%"
categories: [PROBABILIDADE, JULIA]
tags: [Probabilidade, Simulação, Julia, R, Python]
lang: pt
ref: problema-da-secretaria
author: dante-bertuzzi
description: "Candidatos chegam um por vez e cada decisão é na hora: quantos observar antes de escolher? A conta exata, a simulação e de onde vem a regra dos 37%."
mathjax: true
slug: problema-da-secretaria
---

Imagine que você vai contratar uma pessoa e há 10 candidatos. Eles chegam um por vez, em ordem aleatória. Depois de cada entrevista você precisa decidir na hora: contrata e encerra a busca, ou dispensa e chama o próximo. Quem foi dispensado não volta. Você só ganha se contratar **o melhor dos 10**. O que fazer?

Se contratar logo o primeiro, a chance de acertar é 1 em 10. Esperar até o fim também não ajuda: o último só é o melhor 1 vez em 10. Existe um meio-termo muito melhor: **observar os 3 primeiros sem contratar ninguém e depois ficar com o primeiro que for melhor que todos eles**. Essa regra acerta em **39,87%** dos casos, quase 4 vezes mais que escolher ao acaso.

Esse é o **problema da secretária**, o exemplo mais conhecido de **parada ótima** (decidir a hora de parar). Neste post você vai ver as regras do problema, o caso de 3 candidatos contado à mão, a fórmula da chance de acerto, a conta completa para 10 candidatos, uma simulação em três linguagens e de onde sai a famosa **regra dos 37%**. No fim vem a parte mais importante: por que quase nenhuma decisão real segue essas regras.

---

## 1) As regras do jogo

O problema clássico, na forma descrita por Thomas Ferguson nas notas *Optimal Stopping and Applications* (cap. 2, §2.1), tem estas condições:

1. Há **uma** vaga.
2. O número de candidatos, $n$, é **conhecido** desde o início.
3. Os candidatos podem ser ordenados do melhor para o pior, **sem empates**.
4. Eles chegam em **ordem aleatória**: as $n!$ ordens possíveis têm a mesma chance.
5. Depois de cada entrevista, é preciso **aceitar ou dispensar na hora**.
6. A decisão só pode usar a **posição relativa**: se o candidato atual é melhor ou pior que cada um dos anteriores. Não há uma nota absoluta.
7. Quem foi dispensado **não pode ser chamado de volta**.
8. Só vale acertar **o melhor de todos**: ganha-se 1 se ele for escolhido e 0 em qualquer outro caso (o segundo melhor vale tanto quanto o pior).

Guarde a condição 6: você sabe se o candidato atual é o melhor **até agora**, mas não sabe se ele é bom em termos absolutos. Por isso não dá para fixar um padrão do tipo "contrato quem tiver nota acima de 8".

## 2) Três candidatos, contados à mão

Com 3 candidatos dá para olhar todas as ordens. Vamos chamar os candidatos pela qualidade: **1** é o pior, **3** é o melhor. As ordens possíveis são $3! = 3 \times 2 \times 1 = 6$, todas com a mesma chance (condição 4).

Compare três estratégias:

- **Observar 0**: contratar o primeiro que chegar.
- **Observar 1**: dispensar o primeiro e contratar o primeiro que for melhor que ele.
- **Observar 2**: dispensar os dois primeiros e contratar o terceiro, se ele for melhor que ambos.

| Ordem de chegada | Observar 0 | Observar 1 | Observar 2 |
|:---:|:---:|:---:|:---:|
| 1, 2, 3 | escolhe 1 ✗ | escolhe 2 ✗ | escolhe 3 ✓ |
| 1, 3, 2 | escolhe 1 ✗ | escolhe 3 ✓ | ninguém ✗ |
| 2, 1, 3 | escolhe 2 ✗ | escolhe 3 ✓ | escolhe 3 ✓ |
| 2, 3, 1 | escolhe 2 ✗ | escolhe 3 ✓ | ninguém ✗ |
| 3, 1, 2 | escolhe 3 ✓ | ninguém ✗ | ninguém ✗ |
| 3, 2, 1 | escolhe 3 ✓ | ninguém ✗ | ninguém ✗ |
| **Acertos** | **2 de 6** | **3 de 6** | **2 de 6** |

Linha a linha, na coluna "observar 1": na ordem 1, 2, 3, o primeiro (1) serve de referência; o 2 é melhor que 1, então é contratado, e não era o melhor. Na ordem 3, 1, 2, a referência já é o 3; ninguém depois o supera, então ninguém é contratado.

**Resultado:** observar 1 acerta em $\frac{3}{6} = \frac{1}{2}$ das ordens; as outras duas estratégias acertam em $\frac{2}{6} = \frac{1}{3}$.

**Interpretação.** Com 3 candidatos, dispensar o primeiro só para "calibrar" sobe a chance de acertar de 1 em 3 para 1 em 2. O custo aparece nas duas últimas linhas: quando o melhor chega primeiro, ele é dispensado e ninguém é contratado.

## 3) A regra: observar e depois saltar

A estratégia do caso de 3 candidatos se generaliza assim, com um número $r$ de candidatos observados:

> **Regra com $r$ observados:** dispense os $r$ primeiros, sem contratar nenhum, e depois contrate o primeiro candidato que for melhor que **todos** os anteriores. Se nenhum aparecer, ninguém é contratado.

Ferguson mostra que, nas condições da seção 1, a melhor estratégia possível é uma regra desse tipo, para algum $r$ (notas citadas, §2.1). A pergunta passa a ser só: **quantos observar?** Atenção a uma diferença de notação: Ferguson numera a regra pelo **limiar** (o primeiro candidato que pode ser contratado), que é $r + 1$ na notação deste post.

## 4) A fórmula da chance de acerto

**Condições:** ordem aleatória, com as $n!$ ordens igualmente prováveis (condição 4), e $1 \le r \le n - 1$. (Com $r = 0$, a regra contrata o primeiro, e a chance é $\frac{1}{n}$.)

O raciocínio separa os casos pela posição $i$ em que o melhor de todos chega.

1. **O melhor chega na posição $i$.** Como a ordem é aleatória, cada posição tem a mesma chance: $\frac{1}{n}$.
2. **Se $i \le r$**, o melhor está entre os observados e é dispensado. Ninguém depois o supera, então ninguém é contratado. Esses casos não contam.
3. **Se $i > r$**, o melhor é contratado se, e só se, ninguém entre as posições $r + 1$ e $i - 1$ for contratado antes dele. Isso acontece exatamente quando **o melhor dos $i - 1$ primeiros está entre os $r$ observados**: aí ninguém antes da posição $i$ supera a referência. Como o melhor dos $i - 1$ primeiros pode estar em qualquer uma dessas $i - 1$ posições com a mesma chance, essa probabilidade é $\frac{r}{i-1}$.
4. **Somando os casos** (eles são mutuamente exclusivos: o melhor está numa posição só):

$$
\begin{aligned}
P(r) &= \sum_{i=r+1}^{n} \frac{1}{n} \cdot \frac{r}{i-1} \\
&= \frac{r}{n} \sum_{i=r+1}^{n} \frac{1}{i-1}
\end{aligned}
$$

em que $P(r)$ é a chance de contratar o melhor observando $r$ candidatos, $n$ é o número de candidatos e $i$ percorre as posições depois dos observados.

O passo 2 dá também uma conta de brinde: **ninguém é contratado** exatamente quando o melhor está entre os $r$ primeiros, o que acontece com chance $\frac{r}{n}$.

**Conferindo com o caso de 3.** Com $n = 3$ e $r = 1$: $P(1) = \frac{1}{3} \left( \frac{1}{1} + \frac{1}{2} \right) = \frac{1}{3} \cdot \frac{3}{2} = \frac{1}{2}$, como na tabela. A chance de ninguém ser contratado é $\frac{1}{3}$: as 2 últimas linhas das 6.

## 5) Com 10 candidatos: a conta completa

**Dados** (do enunciado): $n = 10$ candidatos; vamos calcular a chance para $r = 3$ observados.

**Fórmula:**

$$P(r) = \frac{r}{n} \sum_{i=r+1}^{n} \frac{1}{i-1}$$

**Substituição:** com $r = 3$ e $n = 10$, o índice $i$ vai de 4 a 10, e $i - 1$ vai de 3 a 9:

$$
\begin{aligned}
P(3) = \frac{3}{10} \Big( &\frac{1}{3} + \frac{1}{4} + \frac{1}{5} + \frac{1}{6} \\
&+ \frac{1}{7} + \frac{1}{8} + \frac{1}{9} \Big)
\end{aligned}
$$

**Conta.** Cada termo da soma, com o mesmo denominador 2.520 (o menor múltiplo comum de 3, 4, …, 9):

| Termo | Fração com denominador 2.520 | Decimal |
|:---:|:---:|:---:|
| $\frac{1}{3}$ | $\frac{840}{2{.}520}$ | 0,333333 |
| $\frac{1}{4}$ | $\frac{630}{2{.}520}$ | 0,250000 |
| $\frac{1}{5}$ | $\frac{504}{2{.}520}$ | 0,200000 |
| $\frac{1}{6}$ | $\frac{420}{2{.}520}$ | 0,166667 |
| $\frac{1}{7}$ | $\frac{360}{2{.}520}$ | 0,142857 |
| $\frac{1}{8}$ | $\frac{315}{2{.}520}$ | 0,125000 |
| $\frac{1}{9}$ | $\frac{280}{2{.}520}$ | 0,111111 |
| **Soma** | $\frac{3{.}349}{2{.}520}$ | 1,328968 |

Os numeradores somados: $840 + 630 + 504 + 420 + 360 + 315 + 280 = 3{.}349$.

Multiplicando pela fração da frente:

$$
\begin{aligned}
P(3) &= \frac{3}{10} \cdot \frac{3{.}349}{2{.}520} \\
&= \frac{3 \cdot 3{.}349}{10 \cdot 2{.}520} \\
&= \frac{10{.}047}{25{.}200} \\
&= \frac{3{.}349}{8{.}400}
\end{aligned}
$$

(o último passo divide numerador e denominador por 3).

$$P(3) = \frac{3{.}349}{8{.}400} = 0{,}398690\ldots$$

**Resultado:** arredondando a duas casas na forma de porcentagem, a chance de contratar o melhor é de **39,87%**.

**A tabela inteira.** A mesma conta para cada $r$ de 0 a 9 (valores com 4 casas; as frações exatas estão nas provas em Lean citadas no fim):

| $r$ (observados) | 0 | 1 | 2 | **3** | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| $P(r)$ | 0,1000 | 0,2829 | 0,3658 | **0,3987** | 0,3983 | 0,3728 | 0,3274 | 0,2653 | 0,1889 | 0,1000 |

**Interpretação.** Com 10 candidatos, observar 3 e depois contratar o primeiro que superar todos dá a maior chance de ficar com o melhor: um pouco menos de 2 em cada 5 processos seletivos. Observar 4 dá quase o mesmo (39,83%). Observar poucos é arriscado porque a referência é fraca e você contrata cedo demais; observar muitos é arriscado porque o melhor tende a estar entre os dispensados.

O resultado **não** diz que você vai acertar: em 60% dos processos a regra falha. E em **30%** deles ($\frac{r}{n} = \frac{3}{10}$) ninguém é contratado, porque o melhor estava entre os 3 primeiros. Se a vaga precisa ser preenchida de qualquer jeito, o natural é ficar com o último candidato nesses casos; isso não muda a chance de acertar o melhor, porque o melhor já foi dispensado.

## 6) Conferindo por simulação

O código abaixo calcula a tabela da seção 5 pela fórmula e depois simula 100.000 processos seletivos com 10 candidatos e $r = 3$. Em cada rodada, os candidatos recebem notas de 1 a 10 (10 é o melhor) numa ordem sorteada.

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

# Chance exata de escolher o melhor: observa os r primeiros sem escolher
# e depois fica com o primeiro que for melhor que todos os anteriores.
function chance_exata(n, r)
    r == 0 &amp;&amp; return 1 / n                     # sem observar: fica com o 1º
    return r / n * sum(1 / (i - 1) for i in r+1:n)
end

# Uma rodada: candidatos chegam em ordem aleatória (n = o melhor).
function rodada(n, r, rng)
    ordem = randperm(rng, n)
    referencia = r == 0 ? 0 : maximum(ordem[1:r])   # o melhor dos observados
    for i in r+1:n
        ordem[i] &gt; referencia &amp;&amp; return ordem[i] == n ? :melhor : :outro
    end
    return :ninguem                              # o melhor estava entre os r
end

n = 10
println(" r   exata")
for r in 0:n-1
    @printf("%2d   %.4f\n", r, chance_exata(n, r))
end

Random.seed!(123)
rng = Random.default_rng()
repeticoes = 100_000
resultados = [rodada(n, 3, rng) for _ in 1:repeticoes]
@printf("\nSimulação com n = %d, r = 3, %d rodadas:\n", n, repeticoes)
@printf("escolheu o melhor: %.4f\n", count(==(:melhor), resultados) / repeticoes)
@printf("ninguém escolhido: %.4f\n", count(==(:ninguem), resultados) / repeticoes)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> r   exata
 0   0.1000
 1   0.2829
 2   0.3658
 3   0.3987
 4   0.3983
 5   0.3728
 6   0.3274
 7   0.2653
 8   0.1889
 9   0.1000

Simulação com n = 10, r = 3, 100000 rodadas:
escolheu o melhor: 0.3994
ninguém escolhido: 0.3015</pre>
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
    <pre><code># Chance exata de escolher o melhor: observa os r primeiros sem escolher
# e depois fica com o primeiro que for melhor que todos os anteriores.
chance_exata &lt;- function(n, r) {
  if (r == 0) return(1 / n)                  # sem observar: fica com o 1º
  r / n * sum(1 / ((r + 1):n - 1))
}

# Uma rodada: candidatos chegam em ordem aleatória (n = o melhor).
rodada &lt;- function(n, r) {
  ordem &lt;- sample(n)
  referencia &lt;- if (r == 0) 0 else max(ordem[1:r])   # o melhor dos observados
  for (i in (r + 1):n) {
    if (ordem[i] &gt; referencia) return(if (ordem[i] == n) "melhor" else "outro")
  }
  "ninguem"                                  # o melhor estava entre os r
}

n &lt;- 10
tabela &lt;- data.frame(r = 0:(n - 1), exata = sapply(0:(n - 1), function(r) chance_exata(n, r)))
print(format(tabela, nsmall = 4, digits = 4), row.names = FALSE)

set.seed(123)
repeticoes &lt;- 100000
resultados &lt;- replicate(repeticoes, rodada(n, 3))
cat(sprintf("\nSimulação com n = %d, r = 3, %d rodadas:\n", n, repeticoes))
cat(sprintf("escolheu o melhor: %.4f\n", mean(resultados == "melhor")))
cat(sprintf("ninguém escolhido: %.4f\n", mean(resultados == "ninguem")))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> r  exata
 0 0.1000
 1 0.2829
 2 0.3658
 3 0.3987
 4 0.3983
 5 0.3728
 6 0.3274
 7 0.2653
 8 0.1889
 9 0.1000

Simulação com n = 10, r = 3, 100000 rodadas:
escolheu o melhor: 0.3994
ninguém escolhido: 0.3010</pre>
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

# Chance exata de escolher o melhor: observa os r primeiros sem escolher
# e depois fica com o primeiro que for melhor que todos os anteriores.
def chance_exata(n, r):
    if r == 0:
        return 1 / n                           # sem observar: fica com o 1º
    i = np.arange(r + 1, n + 1)
    return r / n * np.sum(1 / (i - 1))

# Uma rodada: candidatos chegam em ordem aleatória (n = o melhor).
def rodada(n, r, rng):
    ordem = rng.permutation(n) + 1
    referencia = ordem[:r].max() if r &gt; 0 else 0   # o melhor dos observados
    for valor in ordem[r:]:
        if valor &gt; referencia:
            return "melhor" if valor == n else "outro"
    return "ninguem"                           # o melhor estava entre os r

n = 10
print(" r   exata")
for r in range(n):
    print(f"{r:2d}   {chance_exata(n, r):.4f}")

rng = np.random.default_rng(123)
repeticoes = 100_000
resultados = np.array([rodada(n, 3, rng) for _ in range(repeticoes)])
print(f"\nSimulação com n = {n}, r = 3, {repeticoes} rodadas:")
print(f"escolheu o melhor: {np.mean(resultados == 'melhor'):.4f}")
print(f"ninguém escolhido: {np.mean(resultados == 'ninguem'):.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;"> r   exata
 0   0.1000
 1   0.2829
 2   0.3658
 3   0.3987
 4   0.3983
 5   0.3728
 6   0.3274
 7   0.2653
 8   0.1889
 9   0.1000

Simulação com n = 10, r = 3, 100000 rodadas:
escolheu o melhor: 0.3977
ninguém escolhido: 0.3012</pre>
</div>
  </div>
</div>

As três linguagens dão a mesma tabela exata. Na simulação, a proporção de acertos fica perto de 0,3987 e a de "ninguém contratado" perto de 0,30, como a fórmula prevê. Os números sorteados diferem entre Julia, R e Python (cada uma tem o seu gerador), por isso as proporções simuladas variam na terceira casa: 0,3994, 0,3994 e 0,3977.

## 7) Muitos candidatos: a regra dos 37%

Quando $n$ cresce, a melhor proporção de observados se aproxima de um número fixo. A tabela foi calculada pela fórmula exata da seção 4, procurando o $r$ de maior chance para cada $n$:

| Candidatos ($n$) | Melhor $r$ | Proporção $r/n$ | Chance de acertar |
|---:|---:|---:|---:|
| 5 | 2 | 0,400 | 0,4333 |
| 10 | 3 | 0,300 | 0,3987 |
| 20 | 7 | 0,350 | 0,3842 |
| 50 | 18 | 0,360 | 0,3743 |
| 100 | 37 | 0,370 | 0,3710 |
| 1.000 | 368 | 0,368 | 0,3682 |

Tanto a proporção quanto a chance se aproximam de $\frac{1}{e} = 0{,}367879\ldots$, cerca de **37%**. De onde vem o $e$?

Para $n$ grande, a soma $\sum_{i=r+1}^{n} \frac{1}{i-1}$ fica perto de $\ln \frac{n}{r}$ (o logaritmo natural). Escrevendo $x = \frac{r}{n}$ para a proporção observada, a chance fica perto de

$$P \approx x \ln \frac{1}{x} = -x \ln x$$

Essa curva vale zero em $x = 0$ e em $x = 1$, e o maior valor dela fica no meio. Derivando, $\frac{d}{dx}(-x \ln x) = -\ln x - 1$, que é zero quando $\ln x = -1$, isto é, $x = \frac{1}{e}$. Nesse ponto, a chance é $-\frac{1}{e} \ln \frac{1}{e} = \frac{1}{e}$. Ferguson chega ao mesmo limite: para $n$ grande, observar cerca de 36,8% dos candidatos e contratar o próximo que superar todos dá chance de acerto perto de $\frac{1}{e}$ (notas citadas, §2.1).

**Interpretação.** É daí que vem a **regra dos 37%**: deixe passar cerca de 37% dos candidatos, só para conhecer o nível, e depois fique com o primeiro que for melhor que todos. Com muitos candidatos, a chance de ficar com o melhor fica perto de 37%, **não importa quantos sejam**: com mil ou com um milhão de candidatos, a chance continua perto de 1 em 3. Escolher ao acaso daria 1 em mil ou 1 em um milhão.

Para $n$ pequeno, use a tabela exata, não os 37%: com 10 candidatos, 37% daria 3,7, e o melhor é observar 3; com 5 candidatos, o melhor é observar 2 (40%).

## 8) O que dá errado e quando não usar

As regras da seção 1 são bem mais estritas do que parecem, e a resposta muda quando qualquer uma delas cai:

- **Você vê o valor de cada candidato.** Se cada um vem com uma nota numa escala conhecida (por exemplo, um valor tirado de uma distribuição que você conhece), dá para fazer muito melhor que 37%. Ferguson relata que, nesse caso, a chance limite de escolher o melhor sobe para cerca de 58%, resultado de Gilbert e Mosteller (1966) (notas citadas, §2.3).
- **Dá para voltar atrás.** Se o dispensado pode ser chamado de novo, basta ver todos e escolher o melhor.
- **O número de candidatos não é conhecido.** A fórmula usa $n$; sem ele, a regra precisa ser outra.
- **O segundo melhor também serve.** A condição 8 é extrema: o segundo melhor vale tanto quanto o pior. Se o objetivo muda (ficar com um dos dois melhores, ou com a melhor posição média), a regra ótima e a chance mudam também; Ferguson trata essas variantes no §2.2.
- **A ordem não é aleatória.** Se os melhores tendem a chegar no começo (ou no fim), a conta da seção 4 não vale.

Por isso, o problema da secretária é um **modelo**, não um conselho de vida. Ele é muito citado para decisões como escolher um apartamento ou um parceiro, mas nessas situações quase sempre há valores observáveis, a chance de voltar atrás ou a satisfação com uma opção "boa o bastante". O que fica de útil é a ideia: **reservar uma parte da busca para conhecer o terreno antes de decidir**.

**Um pouco de história.** Segundo Ferguson, a primeira descrição publicada do problema saiu na coluna de Martin Gardner na *Scientific American* de fevereiro de 1960, numa versão em forma de jogo chamada "Googol": números escritos em papéis tirados de um chapéu, um por vez, e o jogador ganha se parar no maior (notas citadas, §2.3).

## Resumo

- No problema da secretária, $n$ candidatos chegam em ordem aleatória, a decisão é na hora, sem volta, e só vale acertar o melhor.
- A melhor regra é observar $r$ candidatos e depois contratar o primeiro que superar todos.
- A chance de acerto é $P(r) = \frac{r}{n} \sum_{i=r+1}^{n} \frac{1}{i-1}$; ninguém é contratado com chance $\frac{r}{n}$.
- Com 10 candidatos, o melhor é observar 3: a chance de acertar é $\frac{3{.}349}{8{.}400} \approx 39{,}87\%$.
- Com muitos candidatos, observe cerca de 37% ($\frac{1}{e}$) e a chance de acerto fica perto de 37%.
- A resposta depende de todas as condições; se você vê valores, pode voltar atrás ou aceita o segundo melhor, a regra muda.

## Provas formais

As afirmações deste post que valem sempre foram conferidas em Lean 4 com Mathlib, no arquivo `provas/Provas/Secretaria.lean` do repositório do site. A fórmula da seção 4 foi comparada com a contagem de **todas** as ordens de chegada para 3, 4 e 5 candidatos, e a chance de ninguém ser contratado ($\frac{r}{n}$) também. As frações exatas da tabela de 10 candidatos foram calculadas, junto com o fato de que $r = 3$ é o melhor valor. A desigualdade $-x \ln x \le \frac{1}{e}$, com igualdade em $x = \frac{1}{e}$, foi provada para todo $x > 0$. A fórmula geral, para todo $n$, foi testada por força bruta até 8 candidatos, mas não foi formalizada. A página [Provas verificadas](/pt/provas-verificadas) lista todas as provas do site, e o post [Lean: a linguagem em que o computador confere a sua prova](/lean-linguagem-computador-confere-prova/) explica o que isso quer dizer.

## Referências

- Ferguson, T. S. (s.d.). *Optimal Stopping and Applications*. Notas de curso on-line, Departamento de Matemática da UCLA. Cap. 2, "Finite Horizon Problems", §2.1 (o problema clássico, a regra ótima e o limite $\frac{1}{e}$) e §2.3 (a versão com valores conhecidos e a coluna de Gardner). <https://www.math.ucla.edu/~tom/Stopping/Contents.html>. Acesso em 18/12/2026.
