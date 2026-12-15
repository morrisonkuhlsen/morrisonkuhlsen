---
layout: post
image: /assets/images/capa-mini-llm.avif
title: "As contas dentro de um LLM: um modelo de 30 mil parâmetros aberto, conta por conta"
categories: [INTELIGÊNCIA ARTIFICIAL, PROBABILIDADE, JULIA]
tags: [LLM, Transformer, Julia, R, Python]
lang: pt
ref: contas-dentro-de-um-llm
author: dante-bertuzzi
description: "Um mini-LLM de 30 mil parâmetros treinado no texto deste site e aberto no navegador: tokens, vetores, atenção, softmax e temperatura, com as contas à mão."
mathjax: true
slug: as-contas-dentro-de-um-llm
---

Quando você escreve para um assistente de IA, a resposta aparece aos pedaços, como se alguém estivesse digitando. E de certa forma está: o modelo escolhe um pedaço de texto, acrescenta à frase e escolhe o próximo. Cada escolha é um **sorteio**, feito com probabilidades que saem de uma longa sequência de contas: multiplicações de matrizes, somas, médias, desvios padrão e exponenciais.

Eu queria mostrar essas contas de verdade, sem caixa-preta. Os modelos grandes não cabem numa página: o GPT-3, por exemplo, tem 175 bilhões de números ajustáveis, os **parâmetros** (Brown et al., 2020). Então treinei um modelo minúsculo, com o mesmo tipo de arquitetura (um *transformer*), no texto em português deste site. Ele tem 30.396 parâmetros, lê um caractere por vez e roda inteiro no seu navegador. Ele está aberto numa página interativa, em que todo número é uma conta real desse modelo e mostra a própria conta quando você clica nele.

Ele escreve mal, e isso faz parte da lição: as contas são as mesmas dos modelos grandes, mas com poucos números e pouco texto de treino o resultado é um português aproximado. Neste post você vai ver o que entra, o que sai e cada etapa no meio, com uma conta de atenção feita à mão com os números do modelo, o código em Julia, R e Python, e o que essas probabilidades **não** dizem.

<figure>
  <a href="/formulas/mini-llm.html"><img src="/assets/images/painel-mini-llm.avif" alt="Painel escuro do mini-LLM: o texto “a média aritmética é a soma dos”, o controle de temperatura, os vetores de cada caractere como faixas de quadradinhos azuis e amarelos, os fios da atenção e as probabilidades do próximo caractere, com o espaço em 99,4%." width="1200" height="630" loading="lazy"></a>
  <figcaption>O painel da página <a href="/formulas/mini-llm.html">Mini-LLM, conta por conta</a>. Lá você troca o texto, escolhe a camada e a cabeça de atenção, mexe na temperatura, pede para o modelo escrever e clica em qualquer número para ver a conta completa.</figcaption>
</figure>

Abra a página ao lado deste texto: cada seção abaixo diz onde, no painel, está a conta de que ela fala.

## 1) O que o modelo faz

Um **modelo de linguagem** faz uma coisa só: recebe um texto e devolve uma **distribuição de probabilidade** para o próximo pedaço. Em notação de probabilidade condicional (a [página de probabilidade condicional](/pt/probabilidade/probabilidade-condicional) explica a barra):

$$P(\text{próximo caractere} \mid \text{caracteres anteriores})$$

Para escrever, ele sorteia um caractere dessa distribuição, acrescenta ao texto e repete. Um modelo que trabalha assim, um passo de cada vez e usando a própria saída como nova entrada, é chamado de **autorregressivo**; o GPT-3 é descrito assim no artigo que o apresentou (Brown et al., 2020).

Com o texto inicial da página interativa ("a média aritmética é a soma dos") e temperatura 1, o botão "40 letras" escreveu, logo depois de carregar a página:

> claramos dão clínia volto da protupos h

São palavras com cara de português, espaços no lugar certo, acentos onde costumam aparecer, mas quase nada existe. É o que se espera de um modelo de 30 mil parâmetros que viu 1,2 milhão de caracteres.

## 2) Tokens

O pedaço que o modelo lê e prevê se chama **token**. Neste modelo, cada token é um caractere: as 26 letras, as letras acentuadas e o ç, os algarismos, o espaço e alguma pontuação, **60 símbolos** ao todo. Para ficar com só 60, passei o texto para minúsculas e troquei por espaço todo caractere fora dessa lista.

Os modelos grandes usam pedaços de palavras: "estatística" pode virar "esta" + "tística", por exemplo (a divisão exata depende do modelo). Uma técnica comum para escolher esses pedaços é a codificação por pares de bytes (BPE), adaptada para texto por Sennrich, Haddow e Birch (2016). A conta que vem depois é a mesma; muda o tamanho da lista.

## 3) Do caractere ao vetor

O modelo não faz conta com letras. Cada um dos 60 símbolos tem uma linha numa matriz $E$ de 60 linhas e 32 colunas: um vetor de 32 números, o **embedding** do símbolo. Cada posição da janela (o modelo lê até 32 caracteres) tem outra linha, numa matriz $P$ de 32 × 32. O vetor de entrada da posição $t$ é a soma das duas linhas:

$$x_t = E[\text{caractere}_t] + P[t]$$

Esses números não foram escolhidos por ninguém: começaram aleatórios e foram ajustados no treino. Na primeira coluna do painel da página interativa, cada faixa de 32 quadradinhos é um $x_t$; azul é positivo, amarelo é negativo e cinza é perto de zero.

Daí para a frente, quase tudo é **multiplicação de matriz**, a mesma da lição de [matrizes](/matematica-basica/matrizes.html): um vetor de 32 números vezes uma matriz 32 × 32 dá outro vetor de 32, e cada número do resultado é uma linha vezes uma coluna. A tabela abaixo mostra onde estão os 30.396 parâmetros.

| Peça | Tamanho | Parâmetros |
|---|---|---:|
| Embeddings dos caracteres, $E$ | 60 × 32 | 1.920 |
| Embeddings das posições, $P$ | 32 × 32 | 1.024 |
| Atenção, por camada: $W_q, W_k, W_v, W_o$ e os vetores somados | 4 × (32 × 32 + 32) | 4.224 |
| Rede de cada posição, por camada: $W_1$ e $W_2$ com os vetores somados | (32 × 128 + 128) + (128 × 32 + 32) | 8.352 |
| Normalizações, por camada (duas, com escala e deslocamento) | 2 × (32 + 32) | 128 |
| Normalização final | 32 + 32 | 64 |
| Saída, $W_s$ e o vetor somado | 32 × 60 + 60 | 1.980 |
| **Total** (com as 2 camadas) | | **30.396** |

As contas: cada camada tem 4.224 + 8.352 + 128 = 12.704 parâmetros, e as duas somam 25.408. Com o resto, 1.920 + 1.024 + 25.408 + 64 + 1.980 = 30.396.

## 4) Normalização: o escore z de novo

Antes de cada etapa, cada vetor passa por uma **normalização de camada** (Ba, Kiros e Hinton, 2016). É o velho [escore z](/formulas/z-score.html): tira-se a média dos 32 números e divide-se pelo desvio padrão.

$$\mu = \frac{1}{32}\sum_{i=1}^{32} x_i \qquad \sigma^2 = \frac{1}{32}\sum_{i=1}^{32} (x_i - \mu)^2 \qquad \hat{x}_i = \frac{x_i - \mu}{\sqrt{\sigma^2 + 0{,}00001}}$$

Dois detalhes para quem vem da estatística. O divisor é **32**, o da população, e não 31: aqui não se estima nada de uma amostra, só se põe cada vetor na mesma escala. E o 0,00001 dentro da raiz só existe para nunca dividir por zero. Depois, cada coordenada ganha uma escala $g_i$ e um deslocamento $b_i$ aprendidos: $y_i = g_i \hat{x}_i + b_i$. No painel, clique no quadro "Normalização" para ver essa conta com os 32 números de um vetor.

## 5) Atenção, conta à mão

A **atenção** é a única etapa em que uma posição usa as outras (Vaswani et al., 2017). Cada posição calcula três vetores a partir do seu $x$ normalizado, multiplicando por três matrizes: $q$ (de *query*, a pergunta), $k$ (de *key*, a chave) e $v$ (de *value*, o conteúdo). O peso que a posição $i$ dá à posição $j$ sai do produto escalar $q_i \cdot k_j$:

$$s_{ij} = \frac{q_i \cdot k_j}{\sqrt{d}} \qquad w_{ij} = \frac{e^{s_{ij}}}{\sum_{m \le i} e^{s_{im}}} \qquad \text{saída}_i = \sum_{j \le i} w_{ij}\, v_j$$

Aqui $d$ é o tamanho de $q$ e $k$ em cada cabeça. Cada posição só olha para si mesma e para trás ($j \le i$): o modelo é treinado para prever o futuro, então não pode vê-lo. Na conta, as posições futuras recebem $-\infty$ antes do softmax e peso zero depois. O modelo tem 4 **cabeças** por camada, cada uma com o seu pedaço de 8 números de $q$, $k$ e $v$; as 4 saídas são juntadas num vetor de 32 e multiplicadas por $W_o$.

**O exemplo.** O texto é "a soma" (6 caracteres), e a conta é a da camada 1, cabeça 2, na última posição (o segundo "a"). Escolhi essa cabeça porque ela aprendeu uma regra fácil de ver: em 300 trechos sorteados da parte do texto separada para validação, ela pôs em média 53% do peso no caractere imediatamente anterior.

**Dados** (calculados pelo modelo e arredondados a 4 casas; com todas as casas, os pesos do fim mudam menos de 0,00001): o vetor $q$ da posição 6,

$$q_6 = (2{,}3814;\ -0{,}512;\ -2{,}324;\ -1{,}4993;\ 4{,}7307;\ 3{,}9062;\ -0{,}9706;\ 2{,}8003)$$

e o vetor $k$ da posição 5, o "m":

$$k_5 = (-3{,}9329;\ 0{,}5227;\ 1{,}9759;\ 3{,}9364;\ -3{,}2094;\ -2{,}7387;\ 3{,}961;\ -2{,}7198)$$

Os $k$ das outras cinco posições estão no código mais abaixo.

**Passo 1, o produto escalar** $q_6 \cdot k_5$: multiplique coordenada com coordenada e some.

| Coordenada | $q_6$ | $k_5$ | Produto |
|---:|---:|---:|---:|
| 1 | 2,3814 | −3,9329 | −9,36580806 |
| 2 | −0,512 | 0,5227 | −0,2676224 |
| 3 | −2,324 | 1,9759 | −4,5919916 |
| 4 | −1,4993 | 3,9364 | −5,90184452 |
| 5 | 4,7307 | −3,2094 | −15,18270858 |
| 6 | 3,9062 | −2,7387 | −10,69790994 |
| 7 | −0,9706 | 3,961 | −3,8445466 |
| 8 | 2,8003 | −2,7198 | −7,61625594 |
| **Soma** | | | **−57,46868764** |

**Passo 2, os outros produtos**, da mesma forma: $q_6 \cdot k_1 = -93{,}18707372$ ("a"), $q_6 \cdot k_2 = -76{,}17953115$ (espaço), $q_6 \cdot k_3 = -68{,}77547831$ ("s"), $q_6 \cdot k_4 = -75{,}83093498$ ("o") e $q_6 \cdot k_6 = -63{,}72397305$ (o próprio "a").

**Passo 3, dividir por** $\sqrt{8} = 2{,}82842712$. Para o "m": $s_{65} = -57{,}46868764 \div 2{,}82842712 = -20{,}3182$. As seis notas ficam:

| Posição | Caractere | $s_{6j}$ | $s_{6j} - (-20{,}3182)$ | $e^{s_{6j} + 20{,}3182}$ | Peso $w_{6j}$ |
|---:|:---:|---:|---:|---:|---:|
| 1 | a | −32,9466 | −12,6284 | 0,0000033 | 0,0000029 |
| 2 | (espaço) | −26,9335 | −6,6153 | 0,0013397 | 0,0011848 |
| 3 | s | −24,3158 | −3,9976 | 0,0183605 | 0,0162375 |
| 4 | o | −26,8103 | −6,4920 | 0,0015155 | 0,0013402 |
| 5 | m | −20,3182 | 0 | 1 | **0,8843714** |
| 6 | a | −22,5298 | −2,2116 | 0,1095277 | 0,0968632 |
| | | | | **1,1307467** | **1** |

**Passo 4, o softmax.** Subtraia de todas as notas a maior delas, −20,3182 (isso não muda o resultado, porque o mesmo fator $e^{20{,}3182}$ aparece em cima e embaixo, e evita exponenciais enormes), calcule a exponencial de cada uma e divida pela soma, 1,1307467. Para o "m": $1 \div 1{,}1307467 = 0{,}8843714$.

**Resultado:** a posição 6 dá **88,4%** do peso ao "m" que vem logo antes, 9,7% a si mesma e quase nada ao resto.

**Interpretação.** Nessa cabeça, a saída da posição 6 é quase só o vetor $v$ do "m": a cabeça leva para a posição atual a informação de qual é a letra anterior. Isso ajuda a prever a próxima, porque "ma" seguido de espaço (fim de "soma") é bem diferente de "na" ou "ra". Ninguém programou essa regra; ela saiu do treino. O que o número **não** diz: que a cabeça "sabe" o que é uma sílaba. Ela só aprendeu a regra de pesos que mais ajudou a acertar o próximo caractere nos textos do treino.

Na [página interativa](/formulas/mini-llm.html), escolha a camada 1 e a cabeça 2, digite "a soma", clique no último "a" e depois na linha do "m" no quadro "Atenção": o quadro "Conta à mão" refaz esta mesma conta, com todas as casas. Lá o produto escalar dá −57,4689 e a nota, −20,3183, porque a página usa os vetores sem arredondar; os pesos batem com os daqui.

### No código

As três versões fazem a mesma conta, com os números arredondados do exemplo.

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

# Atenção da cabeça 2 da camada 1, na última posição de "a soma"
# (números do mini-LLM, arredondados a 4 casas)
q = [2.3814, -0.512, -2.324, -1.4993, 4.7307, 3.9062, -0.9706, 2.8003]
K = [-3.9718  0.0327  5.1326  4.0793  -6.118  -4.5029  4.8431  -5.1549;   # 'a'
     -3.8762  -0.7952  4.4356  4.6312  -4.648  -3.8475  4.4015  -3.1477;   # ' '
     -3.0965  1.2692  4.5308  4.6495  -3.9617  -1.9901  6.8617  -3.5981;   # 's'
     -3.6315  0.6262  3.6964  2.4765  -4.3254  -4.5263  4.6287  -4.2579;   # 'o'
     -3.9329  0.5227  1.9759  3.9364  -3.2094  -2.7387  3.961  -2.7198;   # 'm'
     -2.3343  0.5798  3.5964  1.8819  -4.6057  -2.9843  3.328  -3.5757]   # 'a'

s = K * q ./ sqrt(8)              # produto escalar de q com cada k, dividido por √8
e = exp.(s .- maximum(s))         # subtrair o máximo não muda o softmax
w = e ./ sum(e)                   # pesos: positivos e com soma 1

for (ch, sj, wj) in zip(["a", "␣", "s", "o", "m", "a"], s, w)
    @printf("%s  s = %9.4f  peso = %.4f\n", ch, sj, wj)
end
@printf("soma dos pesos = %.4f\n", sum(w))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">a  s =  -32.9466  peso = 0.0000
␣  s =  -26.9335  peso = 0.0012
s  s =  -24.3158  peso = 0.0162
o  s =  -26.8103  peso = 0.0013
m  s =  -20.3182  peso = 0.8844
a  s =  -22.5298  peso = 0.0969
soma dos pesos = 1.0000</pre>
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
    <pre><code># Atenção da cabeça 2 da camada 1, na última posição de "a soma"
# (números do mini-LLM, arredondados a 4 casas)
q &lt;- c(2.3814, -0.512, -2.324, -1.4993, 4.7307, 3.9062, -0.9706, 2.8003)
K &lt;- rbind(
  c(-3.9718, 0.0327, 5.1326, 4.0793, -6.118, -4.5029, 4.8431, -5.1549),  # 'a'
  c(-3.8762, -0.7952, 4.4356, 4.6312, -4.648, -3.8475, 4.4015, -3.1477),  # ' '
  c(-3.0965, 1.2692, 4.5308, 4.6495, -3.9617, -1.9901, 6.8617, -3.5981),  # 's'
  c(-3.6315, 0.6262, 3.6964, 2.4765, -4.3254, -4.5263, 4.6287, -4.2579),  # 'o'
  c(-3.9329, 0.5227, 1.9759, 3.9364, -3.2094, -2.7387, 3.961, -2.7198),  # 'm'
  c(-2.3343, 0.5798, 3.5964, 1.8819, -4.6057, -2.9843, 3.328, -3.5757)   # 'a'
)
rownames(K) &lt;- c("a", "␣", "s", "o", "m", "a")

s &lt;- as.vector(K %*% q) / sqrt(8)  # produto escalar de q com cada k, dividido por √8
e &lt;- exp(s - max(s))               # subtrair o máximo não muda o softmax
w &lt;- e / sum(e)                    # pesos: positivos e com soma 1

for (j in seq_along(w)) {
  cat(sprintf("%s  s = %9.4f  peso = %.4f\n", rownames(K)[j], s[j], w[j]))
}
cat(sprintf("soma dos pesos = %.4f\n", sum(w)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">a  s =  -32.9466  peso = 0.0000
␣  s =  -26.9335  peso = 0.0012
s  s =  -24.3158  peso = 0.0162
o  s =  -26.8103  peso = 0.0013
m  s =  -20.3182  peso = 0.8844
a  s =  -22.5298  peso = 0.0969
soma dos pesos = 1.0000</pre>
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

# Atenção da cabeça 2 da camada 1, na última posição de "a soma"
# (números do mini-LLM, arredondados a 4 casas)
q = np.array([2.3814, -0.512, -2.324, -1.4993, 4.7307, 3.9062, -0.9706, 2.8003])
K = np.array([
    [-3.9718, 0.0327, 5.1326, 4.0793, -6.118, -4.5029, 4.8431, -5.1549],  # 'a',
    [-3.8762, -0.7952, 4.4356, 4.6312, -4.648, -3.8475, 4.4015, -3.1477],  # ' ',
    [-3.0965, 1.2692, 4.5308, 4.6495, -3.9617, -1.9901, 6.8617, -3.5981],  # 's',
    [-3.6315, 0.6262, 3.6964, 2.4765, -4.3254, -4.5263, 4.6287, -4.2579],  # 'o',
    [-3.9329, 0.5227, 1.9759, 3.9364, -3.2094, -2.7387, 3.961, -2.7198],  # 'm',
    [-2.3343, 0.5798, 3.5964, 1.8819, -4.6057, -2.9843, 3.328, -3.5757],  # 'a'
])

s = K @ q / np.sqrt(8)    # produto escalar de q com cada k, dividido por √8
e = np.exp(s - s.max())   # subtrair o máximo não muda o softmax
w = e / e.sum()           # pesos: positivos e com soma 1

for ch, sj, wj in zip(["a", "␣", "s", "o", "m", "a"], s, w):
    print(f"{ch}  s = {sj:9.4f}  peso = {wj:.4f}")
print(f"soma dos pesos = {w.sum():.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">a  s =  -32.9466  peso = 0.0000
␣  s =  -26.9335  peso = 0.0012
s  s =  -24.3158  peso = 0.0162
o  s =  -26.8103  peso = 0.0013
m  s =  -20.3182  peso = 0.8844
a  s =  -22.5298  peso = 0.0969
soma dos pesos = 1.0000</pre>
</div>
  </div>
</div>

## 6) A rede de cada posição e as somas residuais

Depois da atenção, cada posição passa sozinha por uma rede pequena: multiplica por $W_1$ (32 × 128), aplica a função **GELU** em cada um dos 128 números e multiplica por $W_2$ (128 × 32). A GELU é uma curva suave que deixa os positivos quase iguais e apaga quase todos os negativos; este modelo usa a aproximação de Hendrycks e Gimpel (2016):

$$\text{GELU}(u) \approx 0{,}5\,u\left(1 + \tanh\!\left[\sqrt{\frac{2}{\pi}}\,\left(u + 0{,}044715\,u^3\right)\right]\right)$$

A largura de 128, quatro vezes a do vetor, segue a proporção do artigo original do transformer, que usou 512 e 2048 (Vaswani et al., 2017).

As duas etapas, atenção e rede, não substituem o vetor: **somam** ao que já havia. Com a normalização antes de cada uma (a ordem chamada de Pre-LN; Xiong et al., 2020), cada camada faz:

$$x \leftarrow x + \text{Atenção}(\text{LN}_1(x)) \qquad x \leftarrow x + \text{Rede}(\text{LN}_2(x))$$

No painel, as colunas "depois da camada 1" e "depois da camada 2" mostram o vetor de cada posição depois dessas somas; clicar numa casa mostra as duas contribuições, linha × coluna, termo a termo.

## 7) Da nota à probabilidade: softmax e temperatura

No fim, o vetor da última posição passa por uma última normalização e é multiplicado por $W_s$ (32 × 60). Saem 60 números, um por símbolo, chamados de **logits**: notas sem escala, que podem ser negativas. (A palavra é a mesma do logit da regressão logística, mas aqui é só o nome dessas notas antes do softmax.) O **softmax** com **temperatura** $T$ transforma as notas em probabilidades:

$$p_c = \frac{e^{\frac{z_c}{T}}}{\sum_{c'} e^{\frac{z_{c'}}{T}}}$$

**Exemplo**, com o texto "a soma" e $T = 1$. As quatro maiores notas são as do espaço (6,1016), do "t" (3,9096), do "r" (3,7498) e do "n" (3,5825). Subtraindo a maior, 6,1016, e tirando a exponencial: 1 para o espaço, $e^{-2{,}192} = 0{,}1117$ para o "t", 0,0952 para o "r" e 0,0805 para o "n". A soma das 60 exponenciais (as 56 restantes somam bem menos) é 1,6306. Então:

$$p_{\text{espaço}} = \frac{1}{1{,}6306} = 0{,}6133 \qquad p_{\text{t}} = \frac{0{,}1117}{1{,}6306} = 0{,}0685$$

O modelo dá **61%** de chance ao espaço. Faz sentido: "soma" é uma palavra completa, e depois de uma palavra completa costuma vir espaço.

A temperatura divide as notas antes do softmax. Com $T = 0{,}5$, as diferenças dobram, e o espaço vai a 96%; com $T = 1{,}5$, elas encolhem, e o espaço cai para 36%, com o resto espalhado entre as outras letras. Temperatura baixa deixa o texto repetitivo e previsível; alta, mais variado e mais cheio de erros. O código confere os três casos.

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

# As 60 notas (logits) que o mini-LLM dá ao caractere que vem depois de "a soma",
# na ordem do alfabeto do modelo (arredondadas a 4 casas)
alfabeto = collect(" !%(),-.0123456789:;?abcdefghijklmnopqrstuvwxyzàáâãçéêíóôõúü")
logits = [6.1016, -3.6536, -4.0412, -0.7365, 0.8181, 2.627, -0.1106, 3.057, -5.198, -5.7159, -5.5683, -6.9708, -6.1833, -7.8318, -6.6059, -7.4008, -7.2291, -7.9182, 2.8656, 0.9408, 1.02, -2.4174, 0.2667, -0.9674, 3.3197, -3.4485, -3.1457, -0.2272, -2.1832, -0.2113, -3.7173, -0.9621, 0.3509, 3.1621, 3.5825, -5.9547, -1.113, -4.2624, 3.7498, 3.1056, 3.9096, -1.2579, -1.1903, -1.9823, -1.4748, -1.2614, -0.4555, -7.574, -4.4187, -4.9541, -6.8121, 2.3033, -3.974, -1.6357, -2.2915, -3.7151, -10.9239, -9.6603, -6.2926, -6.3822]

softmax(z) = (e = exp.(z .- maximum(z)); e ./ sum(e))

for T in (0.5, 1.0, 1.5)
    p = softmax(logits ./ T)
    top = sortperm(p, rev = true)[1:4]
    @printf("T = %.1f: ", T)
    println(join([@sprintf("'%c' %.4f", alfabeto[i], p[i]) for i in top], "  "))
end</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">T = 0.5: ' ' 0.9592  't' 0.0120  'r' 0.0087  'n' 0.0062
T = 1.0: ' ' 0.6133  't' 0.0685  'r' 0.0584  'n' 0.0494
T = 1.5: ' ' 0.3592  't' 0.0833  'r' 0.0749  'n' 0.0670</pre>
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
    <pre><code># As 60 notas (logits) que o mini-LLM dá ao caractere que vem depois de "a soma",
# na ordem do alfabeto do modelo (arredondadas a 4 casas)
alfabeto &lt;- strsplit(" !%(),-.0123456789:;?abcdefghijklmnopqrstuvwxyzàáâãçéêíóôõúü", "")[[1]]
logits &lt;- c(6.1016, -3.6536, -4.0412, -0.7365, 0.8181, 2.627, -0.1106, 3.057, -5.198, -5.7159, -5.5683, -6.9708, -6.1833, -7.8318, -6.6059, -7.4008, -7.2291, -7.9182, 2.8656, 0.9408, 1.02, -2.4174, 0.2667, -0.9674, 3.3197, -3.4485, -3.1457, -0.2272, -2.1832, -0.2113, -3.7173, -0.9621, 0.3509, 3.1621, 3.5825, -5.9547, -1.113, -4.2624, 3.7498, 3.1056, 3.9096, -1.2579, -1.1903, -1.9823, -1.4748, -1.2614, -0.4555, -7.574, -4.4187, -4.9541, -6.8121, 2.3033, -3.974, -1.6357, -2.2915, -3.7151, -10.9239, -9.6603, -6.2926, -6.3822)

softmax &lt;- function(z) { e &lt;- exp(z - max(z)); e / sum(e) }

for (T in c(0.5, 1.0, 1.5)) {
  p &lt;- softmax(logits / T)
  top &lt;- order(p, decreasing = TRUE)[1:4]
  cat(sprintf("T = %.1f: ", T), paste(sprintf("'%s' %.4f", alfabeto[top], p[top]), collapse = "  "), "\n", sep = "")
}</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">T = 0.5: ' ' 0.9592  't' 0.0120  'r' 0.0087  'n' 0.0062
T = 1.0: ' ' 0.6133  't' 0.0685  'r' 0.0584  'n' 0.0494
T = 1.5: ' ' 0.3592  't' 0.0833  'r' 0.0749  'n' 0.0670</pre>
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

# As 60 notas (logits) que o mini-LLM dá ao caractere que vem depois de "a soma",
# na ordem do alfabeto do modelo (arredondadas a 4 casas)
alfabeto = list(" !%(),-.0123456789:;?abcdefghijklmnopqrstuvwxyzàáâãçéêíóôõúü")
logits = np.array([6.1016, -3.6536, -4.0412, -0.7365, 0.8181, 2.627, -0.1106, 3.057, -5.198, -5.7159, -5.5683, -6.9708, -6.1833, -7.8318, -6.6059, -7.4008, -7.2291, -7.9182, 2.8656, 0.9408, 1.02, -2.4174, 0.2667, -0.9674, 3.3197, -3.4485, -3.1457, -0.2272, -2.1832, -0.2113, -3.7173, -0.9621, 0.3509, 3.1621, 3.5825, -5.9547, -1.113, -4.2624, 3.7498, 3.1056, 3.9096, -1.2579, -1.1903, -1.9823, -1.4748, -1.2614, -0.4555, -7.574, -4.4187, -4.9541, -6.8121, 2.3033, -3.974, -1.6357, -2.2915, -3.7151, -10.9239, -9.6603, -6.2926, -6.3822])

def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()

for T in (0.5, 1.0, 1.5):
    p = softmax(logits / T)
    top = np.argsort(-p)[:4]
    print(f"T = {T:.1f}: " + "  ".join(f"'{alfabeto[i]}' {p[i]:.4f}" for i in top))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">T = 0.5: ' ' 0.9592  't' 0.0120  'r' 0.0087  'n' 0.0062
T = 1.0: ' ' 0.6133  't' 0.0685  'r' 0.0584  'n' 0.0494
T = 1.5: ' ' 0.3592  't' 0.0833  'r' 0.0749  'n' 0.0670</pre>
</div>
  </div>
</div>

## 8) O treino: errar menos, em média

De onde vieram os 30.396 números? Do treino. O texto do site foi dividido em duas partes: os primeiros 90% (1.200.969 caracteres) para treinar e os 10% finais (133.441 caracteres) para avaliar, sem nunca serem usados no ajuste.

O treino mede o erro pela **entropia cruzada**: para cada posição, $-\ln p$, em que $p$ é a probabilidade que o modelo deu ao caractere que de fato veio depois, e tira a média. Se o modelo desse 1 ao caractere certo, o erro seria 0; se desse 0,01, seria 4,6. Um modelo que chutasse os 60 símbolos com a mesma probabilidade teria erro $\ln 60 = 4{,}094$, e é aí que o modelo começa, com os pesos aleatórios.

Em cada passo, o treino pega 48 trechos de 32 caracteres, calcula o erro e a **derivada** do erro em relação a cada um dos 30.396 pesos (pela regra da cadeia, da saída para a entrada: a **retropropagação**), e move cada peso um pouco no sentido que diminui o erro, com o método Adam (Kingma e Ba, 2015). Escrevi essas derivadas à mão em NumPy e conferi a conta contra diferenças finitas, numa versão menor do modelo, em seis pesos sorteados de cada um dos 38 blocos de pesos: o pior erro relativo foi 8 × 10⁻⁷.

| Passo | Erro no lote de treino | Erro na validação |
|---:|---:|---:|
| 1 | 4,0978 | 4,1014 |
| 500 | 2,1511 | 2,2006 |
| 1.000 | 1,9828 | 1,9309 |
| 2.000 | 1,8502 | 1,7627 |
| 4.000 | 1,7626 | 1,6484 |
| 8.000 | 1,6005 | 1,5628 |
| 12.000 | 1,5427 | 1,5281 |

O erro no lote de treino oscila porque cada passo usa só 48 trechos; o da validação usa sempre os mesmos 200 trechos e é o número para olhar. No fim, **1,5281** nats por caractere. Em média geométrica, a probabilidade dada ao caractere certo é $e^{-1{,}5281} = 0{,}217$: é como se, em cada posição, o modelo hesitasse entre cerca de $e^{1{,}5281} = 4{,}6$ opções igualmente prováveis (essa conta tem nome, **perplexidade**). Bem melhor que 60, bem pior que um leitor humano de português.

O mesmo erro em bits, a unidade da [entropia de Shannon](/formulas/entropia-shannon.html), é $1{,}5281 \div \ln 2 = 2{,}20$ bits por caractere.

**Reprodutibilidade.** O código está no repositório do site, em `scripts/dados/mini-llm/`: `corpus.py` monta o texto a partir do commit `c18d9a4` do site, `modelo.py` tem o modelo com as derivadas, `checa_gradiente.py` faz a conferência das derivadas e `treina.py` treina com semente fixa e exporta os pesos. Rodei o treino duas vezes na mesma máquina e os pesos saíram idênticos byte a byte. Em outra máquina, as últimas casas podem mudar.

## 9) O que essas probabilidades não dizem

- **Probabilidade alta não é verdade.** O modelo estima qual caractere costuma vir depois, nos textos que viu. Uma continuação provável pode ser falsa; o modelo não tem como conferir nada.
- **É uma estimativa, com erro.** As probabilidades vêm de 1,2 milhão de caracteres de um site só, de estatística. Em outro tipo de texto, o modelo erraria bem mais.
- **Sortear muda a resposta.** Com temperatura acima de zero, o mesmo texto pode gerar continuações diferentes. Rodar de novo e obter outra resposta não quer dizer que o modelo mudou de ideia: é outro sorteio da mesma distribuição.
- **Pesos não são regras.** A cabeça 2 da camada 1 olha para a letra anterior em média, não sempre. Ler "o que o modelo pensa" a partir de um peso isolado é arriscado.
- **O tamanho muda muito.** Modelos como o GPT-3 usam o mesmo tipo de conta, mas com bilhões de parâmetros, pedaços de palavras em vez de caracteres e muito mais texto. Este modelo serve para ver as contas, não para medir o que um modelo grande consegue fazer.

## Resumo

- Um modelo de linguagem dá uma distribuição de probabilidade para o próximo token; escrever é sortear dessa distribuição, acrescentar e repetir.
- No meio há só contas: embeddings (linhas de uma matriz), normalizações (escore z com divisor $n$), atenção (produtos escalares, softmax e médias ponderadas), uma rede pequena por posição e somas.
- A atenção da posição $i$ é uma média ponderada das posições até $i$, com pesos dados pelo softmax de $\frac{q_i \cdot k_j}{\sqrt{d}}$.
- O softmax com temperatura transforma as notas finais em probabilidades: $T < 1$ concentra, $T > 1$ espalha.
- O treino ajusta os pesos para diminuir a entropia cruzada média; este modelo foi de 4,10 a 1,53 nats por caractere na validação.

## Referências

- Ba, J. L., Kiros, J. R. e Hinton, G. E. (2016). Layer Normalization. *arXiv*:1607.06450. <https://arxiv.org/abs/1607.06450>
- Brown, T. B. et al. (2020). Language Models are Few-Shot Learners. *arXiv*:2005.14165. <https://arxiv.org/abs/2005.14165>
- Hendrycks, D. e Gimpel, K. (2016). Gaussian Error Linear Units (GELUs). *arXiv*:1606.08415. <https://arxiv.org/abs/1606.08415>
- Kingma, D. P. e Ba, J. (2015). Adam: A Method for Stochastic Optimization. *3rd International Conference on Learning Representations* (ICLR 2015). *arXiv*:1412.6980. <https://arxiv.org/abs/1412.6980>
- Sennrich, R., Haddow, B. e Birch, A. (2016). Neural Machine Translation of Rare Words with Subword Units. *Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics* (ACL 2016). *arXiv*:1508.07909. <https://arxiv.org/abs/1508.07909>
- Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł. e Polosukhin, I. (2017). Attention Is All You Need. *arXiv*:1706.03762. <https://arxiv.org/abs/1706.03762>
- Xiong, R. et al. (2020). On Layer Normalization in the Transformer Architecture. *Proceedings of the 37th International Conference on Machine Learning* (ICML 2020). *arXiv*:2002.04745. <https://arxiv.org/abs/2002.04745>
