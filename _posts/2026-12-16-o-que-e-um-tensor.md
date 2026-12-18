---
layout: post
image: /assets/images/capa-tensor.avif
title: "O que é um tensor: três pessoas, um bit e o perímetro de um triângulo"
categories: [MATEMÁTICA, PROBABILIDADE]
tags: [Tensor, Probabilidade, Simulação, Julia, R, Python]
lang: pt
ref: o-que-e-um-tensor
author: dante-bertuzzi
description: "Tensor explicado do zero: uma tabela com três entradas, o corte que mede informação, a sombra que revela o perímetro e a régua em que 64 é pequeno."
mathjax: true
slug: o-que-e-um-tensor
---

Ana, Bruno e Carla guardam o mesmo segredo: um 0 ou um 1. Os três sabem a mesma coisa. Faz diferença **onde** cada um está?

A pergunta parece de engenharia de cabos, mas leva a um assunto de manuscritos de matemática publicados em dezembro de 2026: a **geometria aritmética dos tensores**. O nome assusta. As ideias de partida, não: uma tabela com três entradas, um corte, a sombra de um triângulo e um jeito diferente de dizer que um número é pequeno. Neste post você vai entender essas quatro ideias, com as contas feitas passo a passo.

Cheguei ao tema por um [guia interativo em japonês](https://tensor-geometry-ja-lab.tkbase.chatgpt.site/) sobre o livro *Arithmetic Tensor Geometry Done Right*, assinado pelo pseudônimo @perelman020306 (2026). O livro apresenta, para quem está na graduação, manuscritos que a OpenAI publicou em novembro e dezembro de 2026. Aqui eu fico na parte elementar, que dá para conferir. O que **não** está conferido, incluindo o que se diz sobre a hipótese de Riemann, fica para a seção 7.

---

## 1) Um tensor é uma tabela com mais entradas

Uma lista de números tem uma entrada: "o 3º número". Uma tabela comum tem duas: "linha 2, coluna 5". Nada impede uma tabela com três: "linha 2, coluna 5, folha 1". Um **tensor**, no sentido usado aqui, é isso: uma tabela de números com uma quantidade qualquer de entradas (Kolda e Bader, 2009, definem o termo assim, como um arranjo multidimensional). A lista e a tabela comum, chamada de **matriz**, são os casos com uma e duas entradas.

Em física e em álgebra, a palavra traz também uma regra sobre como os números mudam quando se troca o sistema de coordenadas. Não vamos precisar dela.

**O segredo dos três, em forma de tabela.** Um **bit** é uma informação com dois valores possíveis, 0 ou 1. Vamos dar uma entrada da tabela a cada pessoa: $a$ é o que Ana tem, $b$ o que Bruno tem e $c$ o que Carla tem. Cada entrada vale 0 ou 1, então a tabela tem $2\times 2\times 2 = 8$ casas. Pomos 1 na casa se a combinação pode acontecer e 0 se não pode:

$$
T[a,b,c]=\begin{cases}1, & \text{se } a=b=c,\\ 0, & \text{nos outros casos.}\end{cases}
$$

Só 2 das 8 casas têm o número 1: a casa (0, 0, 0) e a casa (1, 1, 1). As outras seis, como (0, 1, 0), são combinações em que alguém teria um segredo diferente.

**A ligação com probabilidade.** Se o segredo for sorteado com uma moeda honesta, cada uma das duas combinações possíveis tem chance $\frac{1}{2}$. Trocando os números 1 por $\frac{1}{2}$, a tabela passa a ser a **distribuição conjunta** das três pessoas: ela diz a chance de cada combinação. Toda distribuição conjunta de três variáveis com finitos valores é um tensor desse tipo. O contrário não vale: um tensor pode ter números negativos, e uma tabela de probabilidades não pode.

## 2) Cortar a tabela para medir o que é compartilhado

Como medir **quanto** uma pessoa compartilha com as outras? A ideia é separar o grupo em dois lados, pôr as possibilidades de um lado nas linhas e as do outro nas colunas, e olhar para a matriz que aparece.

**Começando com duas variáveis.** Considere duas tabelas de probabilidades, com números inventados para a conta ficar simples. Na primeira, $X$ e $Y$ são independentes: cada casa é o total da linha vezes o total da coluna.

| Independentes | $Y=0$ | $Y=1$ | Total |
|---|---:|---:|---:|
| $X=0$ | 0,42 | 0,18 | 0,60 |
| $X=1$ | 0,28 | 0,12 | 0,40 |
| **Total** | 0,70 | 0,30 | 1,00 |

| Mesmo bit | $Y=0$ | $Y=1$ | Total |
|---|---:|---:|---:|
| $X=0$ | 0,50 | 0,00 | 0,50 |
| $X=1$ | 0,00 | 0,50 | 0,50 |
| **Total** | 0,50 | 0,50 | 1,00 |

Na primeira, a linha de baixo é a de cima multiplicada por $\frac{2}{3}$: saber $X$ não muda as proporções de $Y$. Há **uma** linha de verdade; a outra é cópia em escala. Na segunda, nenhuma linha é múltiplo da outra: são **duas** linhas de verdade.

Esse número de linhas de verdade é o **posto** da matriz: a quantidade máxima de linhas tais que nenhuma se obtém somando múltiplos das outras. Numa tabela 2 × 2, o [determinante](/matematica-basica/matrizes.html) decide. Com linhas $(p \;\; q)$ e $(r \;\; s)$, ele vale $ps-qr$. Se não for zero, o posto é 2; se for zero e a tabela não for toda nula, o posto é 1.

Na tabela das independentes, o posto é 1:

$$
\begin{aligned}
&0{,}42\times 0{,}12-0{,}18\times 0{,}28\\
&= 0{,}0504-0{,}0504\\
&= 0.
\end{aligned}
$$

Na tabela do mesmo bit, o posto é 2:

$$
\begin{aligned}
&0{,}50\times 0{,}50-0{,}00\times 0{,}00\\
&= 0{,}2500-0\\
&= 0{,}25.
\end{aligned}
$$

Não é coincidência: numa tabela 2 × 2 de probabilidades, o determinante é zero **exatamente** quando as variáveis são [independentes](/pt/probabilidade/eventos-independentes).

**Agora com três pessoas.** Vamos comparar duas situações:

1. **Um bit para os três.** Ana, Bruno e Carla guardam o mesmo bit. É a tabela da seção 1.
2. **Dois bits separados.** Ana e Bruno dividem um bit $x$; Bruno e Carla dividem outro, $y$, sem relação com o primeiro. Bruno guarda os dois.

Separe Bruno de um lado e Ana e Carla do outro. Na situação 1, as linhas são o que Bruno tem, e as colunas são os pares (Ana, Carla):

| Bruno | (0, 0) | (0, 1) | (1, 0) | (1, 1) |
|---|---:|---:|---:|---:|
| 0 | 1 | 0 | 0 | 0 |
| 1 | 0 | 0 | 0 | 1 |

Duas linhas, nenhuma múltiplo da outra: posto 2. Na situação 2, Bruno tem quatro possibilidades, os pares $(x, y)$. Ana tem $x$ e Carla tem $y$, então cada linha tem um único 1, na coluna do mesmo par:

| Bruno | (0, 0) | (0, 1) | (1, 0) | (1, 1) |
|---|---:|---:|---:|---:|
| (0, 0) | 1 | 0 | 0 | 0 |
| (0, 1) | 0 | 1 | 0 | 0 |
| (1, 0) | 0 | 0 | 1 | 0 |
| (1, 1) | 0 | 0 | 0 | 1 |

Quatro linhas, nenhuma combinação das outras: posto 4. O logaritmo de base 2 traduz o posto em bits: $\log_2 2=1$ e $\log_2 4=2$. Bruno compartilha 1 bit com os outros na situação 1 e 2 bits na situação 2. Esse número é o **posto do corte**.

**O que o corte proíbe.** Imagine que cada pessoa possa transformar só a própria parte da tabela, com somas e multiplicações por constantes, sem ver a das outras. Nesse caso, o posto de um corte **nunca aumenta**. Portanto, é impossível sair da situação 1 (posto 2 no corte de Bruno) e chegar à situação 2 (posto 4). Copiar um bit muitas vezes não cria um segundo bit.

**O que o corte não garante.** Se os postos permitem uma transformação, isso não prova que ela exista. Aqui o caminho contrário existe: Bruno transforma 00 em 0 e 11 em 1, descarta 01 e 10, e a tabela que sobra é a da situação 1. Esse "descarta" é uma operação sobre a tabela, não um protocolo de comunicação: na vida real, ele equivale a ficar só com os casos em que os dois bits deram iguais.

O código abaixo monta as duas tabelas, calcula os postos dos três cortes e confere essa última transformação.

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
    <pre><code>using LinearAlgebra

# Situação 1: A, B e C guardam o mesmo bit (tabela 2 × 2 × 2)
mesmo_bit = zeros(Int, 2, 2, 2)
for s in 0:1
    mesmo_bit[s+1, s+1, s+1] = 1    # em Julia, os índices começam em 1
end

# Situação 2: A e B dividem o bit x; B e C dividem o bit y. B guarda os dois (2x + y)
dois_bits = zeros(Int, 2, 4, 2)
for x in 0:1, y in 0:1
    dois_bits[x+1, 2x+y+1, y+1] = 1
end

# Posto do corte que separa uma pessoa (dimensão d) das outras duas
posto_do_corte(T, d) = rank(reshape(permutedims(T, [d; setdiff(1:3, d)]), size(T, d), :))

mostra(nome, T) = println(nome, join(["$p: $(posto_do_corte(T, d))" for (d, p) in enumerate("ABC")], "   "))
mostra("Um bit para os três    ", mesmo_bit)
mostra("Dois bits separados    ", dois_bits)

# B age sozinho: 00 vira 0, 11 vira 1, e 01 e 10 são descartados
L = [1 0 0 0
     0 0 0 1]
resultado = [sum(L[b, k] * dois_bits[a, k, c] for k in 1:4) for a in 1:2, b in 1:2, c in 1:2]
println("Dois bits viram um bit para os três? ", resultado == mesmo_bit ? "sim" : "não")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Um bit para os três    A: 2   B: 2   C: 2
Dois bits separados    A: 2   B: 4   C: 2
Dois bits viram um bit para os três? sim</pre>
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
    <pre><code># Situação 1: A, B e C guardam o mesmo bit (tabela 2 × 2 × 2)
mesmo_bit &lt;- array(0, dim = c(2, 2, 2))
for (s in 0:1) mesmo_bit[s + 1, s + 1, s + 1] &lt;- 1    # em R, os índices começam em 1

# Situação 2: A e B dividem o bit x; B e C dividem o bit y. B guarda os dois (2x + y)
dois_bits &lt;- array(0, dim = c(2, 4, 2))
for (x in 0:1) for (y in 0:1) dois_bits[x + 1, 2 * x + y + 1, y + 1] &lt;- 1

# Posto do corte que separa uma pessoa (dimensão d) das outras duas
posto_do_corte &lt;- function(tabela, d) {
  achatada &lt;- matrix(aperm(tabela, c(d, setdiff(1:3, d))), nrow = dim(tabela)[d])
  qr(achatada)$rank
}

mostra &lt;- function(nome, tabela) {
  postos &lt;- sapply(1:3, function(d) posto_do_corte(tabela, d))
  cat(nome, paste0(c("A", "B", "C"), ": ", postos, collapse = "   "), "\n", sep = "")
}
mostra("Um bit para os três    ", mesmo_bit)
mostra("Dois bits separados    ", dois_bits)

# B age sozinho: 00 vira 0, 11 vira 1, e 01 e 10 são descartados
L &lt;- rbind(c(1, 0, 0, 0),
           c(0, 0, 0, 1))
resultado &lt;- array(0, dim = c(2, 2, 2))
for (pessoa_c in 1:2) resultado[, , pessoa_c] &lt;- dois_bits[, , pessoa_c] %*% t(L)
cat("Dois bits viram um bit para os três? ", if (all(resultado == mesmo_bit)) "sim" else "não", "\n", sep = "")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Um bit para os três    A: 2   B: 2   C: 2
Dois bits separados    A: 2   B: 4   C: 2
Dois bits viram um bit para os três? sim</pre>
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

# Situação 1: A, B e C guardam o mesmo bit (tabela 2 × 2 × 2)
mesmo_bit = np.zeros((2, 2, 2), dtype=int)
for s in range(2):
    mesmo_bit[s, s, s] = 1

# Situação 2: A e B dividem o bit x; B e C dividem o bit y. B guarda os dois (2x + y)
dois_bits = np.zeros((2, 4, 2), dtype=int)
for x in range(2):
    for y in range(2):
        dois_bits[x, 2 * x + y, y] = 1

# Posto do corte que separa uma pessoa (dimensão d) das outras duas
def posto_do_corte(tabela, d):
    achatada = np.moveaxis(tabela, d, 0).reshape(tabela.shape[d], -1)
    return np.linalg.matrix_rank(achatada)

def mostra(nome, tabela):
    print(nome + "   ".join(f"{p}: {posto_do_corte(tabela, d)}" for d, p in enumerate("ABC")))

mostra("Um bit para os três    ", mesmo_bit)
mostra("Dois bits separados    ", dois_bits)

# B age sozinho: 00 vira 0, 11 vira 1, e 01 e 10 são descartados
L = np.array([[1, 0, 0, 0],
              [0, 0, 0, 1]])
resultado = np.einsum("bk,akc-&gt;abc", L, dois_bits)
print("Dois bits viram um bit para os três?", "sim" if np.array_equal(resultado, mesmo_bit) else "não")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Um bit para os três    A: 2   B: 2   C: 2
Dois bits separados    A: 2   B: 4   C: 2
Dois bits viram um bit para os três? sim</pre>
</div>
  </div>
</div>

Os cortes de Ana e de Carla dão 2 nas duas situações. É só o corte de Bruno que separa uma da outra.

## 3) Onde cada um está: o custo de um bit para três

Agora as posições. Ponha Ana (A), Bruno (B) e Carla (C) nos cantos de um triângulo equilátero de lado 1 e suponha que só se possam comprar fios entre duas pessoas, pagando 1 por bit em cada fio de comprimento 1. Queremos que os três compartilhem $n$ bits. Sejam $x$, $y$ e $z$ as quantidades de bits nos fios AB, BC e CA.

<figure>
  <svg viewBox="0 0 420 300" role="img" aria-label="Triângulo com Ana no canto inferior esquerdo, Bruno no inferior direito e Carla no topo. Os lados têm as letras x, entre Ana e Bruno, y, entre Bruno e Carla, e z, entre Carla e Ana. Um círculo tracejado em volta de Ana corta os fios x e z." style="display:block;width:100%;max-width:420px;margin:0 auto;font-family:inherit" fill="none" stroke="currentColor">
    <path d="M90 235 L330 235 L210 45 Z" stroke-width="2.5"/>
    <circle cx="90" cy="235" r="52" stroke="#d9631e" stroke-width="2.5" stroke-dasharray="7 6"/>
    <g fill="currentColor" stroke="none">
      <circle cx="90" cy="235" r="7"/><circle cx="330" cy="235" r="7"/><circle cx="210" cy="45" r="7"/>
      <g font-size="19" text-anchor="middle"><text x="72" y="262">A</text><text x="350" y="262">B</text><text x="210" y="29">C</text></g>
      <g font-size="20" font-style="italic" text-anchor="middle"><text x="222" y="260">x</text><text x="288" y="138">y</text><text x="132" y="138">z</text></g>
    </g>
  </svg>
  <figcaption>Figura 1: o círculo tracejado separa Ana dos outros dois. Só os fios x e z o atravessam; por eles precisa passar tudo o que ela compartilha.</figcaption>
</figure>

Isole Ana. Tudo o que ela compartilha passa pelos fios que chegam nela, $x$ e $z$. Pelo posto do corte, esses fios precisam levar pelo menos $n$ bits. O mesmo vale para Bruno e para Carla:

$$
\begin{aligned}
\text{em Ana:}\quad & x+z\ge n\\
\text{em Bruno:}\quad & x+y\ge n\\
\text{em Carla:}\quad & y+z\ge n
\end{aligned}
$$

Somando as três linhas, cada letra aparece duas vezes:

$$
\begin{aligned}
2x+2y+2z &\ge 3n\\
x+y+z &\ge \frac{3n}{2}.
\end{aligned}
$$

**Com números.** Para $n=100$ bits, o gasto é de pelo menos $\frac{3\times 100}{2}=150$. O plano mais óbvio, 100 bits no fio AB e 100 no BC, gasta 200. A conta mostra que nenhuma rede de fios gasta menos de 150. Ela **não** mostra como gastar 150: é um piso, não uma receita.

**Um triângulo qualquer.** Se o preço de um fio for o seu comprimento, o piso por bit é **metade do perímetro**. Vejamos no triângulo de lados $AB=5$, $BC=4$ e $CA=3$. O gasto é $5x+4y+3z$. Dá para escrevê-lo usando só as três somas dos cortes, com pesos 2, 3 e 1:

$$
\begin{aligned}
5x+4y+3z &= 2(x+z)+3(x+y)\\
&\quad +1(y+z)\\
&\ge 2n+3n+1n\\
&= 6n.
\end{aligned}
$$

E metade do perímetro é $\frac{5+4+3}{2}=\frac{12}{2}=6$. Os pesos nunca são negativos por causa da [desigualdade triangular](/matematica-basica/modulo.html): nenhum lado é maior que a soma dos outros dois.

**O custo de incluir a Carla.** Só Ana e Bruno, a distância 5, custam 5 por bit. Com Carla no canto, o piso sobe para 6: o desvio custa 1 por bit. Se Carla estiver no meio do caminho, a 2,5 de cada um, o piso é $\frac{5+2{,}5+2{,}5}{2}=\frac{10}{2}=5$, o mesmo de antes. Quem está no caminho não aumenta o piso. Quem sai do caminho, aumenta.

O plano do triângulo é um instrumento de medida, não um mapa. Os preços são uma convenção, e trocar as posições dá outro piso, igualmente válido.

## 4) A sombra média revela o perímetro

Por que metade do perímetro? Há um jeito bonito de enxergar, e ele é uma média.

Ilumine o triângulo com raios paralelos e meça o comprimento da sombra sobre uma reta. Gire a direção: a sombra cresce e encolhe. A pergunta de estatística é: qual é a **sombra média**, se a direção for sorteada ao acaso, com todos os ângulos de 0° a 180° igualmente prováveis?

**Um lado só.** Um segmento de comprimento $\ell$, que faz ângulo $\theta$ com a reta, tem sombra $\ell\,\lvert\cos\theta\rvert$. A média num intervalo é a integral dividida pelo tamanho do intervalo, que aqui é $\pi$ (180° em radianos). De 0 a $\frac{\pi}{2}$ o cosseno é positivo e a área é 1; de $\frac{\pi}{2}$ a $\pi$ ele é negativo, e o valor absoluto dá mais 1:

$$
\begin{aligned}
&\text{sombra média do lado}\\
&= \frac{1}{\pi}\int_0^{\pi}\ell\,|\cos\theta|\,d\theta\\
&= \frac{\ell}{\pi}\,(1+1)\\
&= \frac{2\ell}{\pi}.
\end{aligned}
$$

**O triângulo inteiro.** Dê uma volta pelo contorno do triângulo e olhe a sombra do ponto que anda: ela vai de uma ponta à outra da sombra e volta. O contorno cobre a sombra duas vezes. Por isso, em qualquer direção, a sombra do triângulo é **metade da soma** das sombras dos três lados.

Juntando as duas coisas no triângulo de lados 5, 4 e 3:

$$
\begin{aligned}
\text{sombra média} &= \frac{1}{2}\left(\frac{2\times 5}{\pi}+\frac{2\times 4}{\pi}\right.\\
&\qquad \left.+\frac{2\times 3}{\pi}\right)\\
&= \frac{1}{2}\times\frac{10+8+6}{\pi}\\
&= \frac{1}{2}\times\frac{24}{\pi}\\
&= \frac{12}{\pi}\\
&\approx 3{,}8197.
\end{aligned}
$$

A sombra média é o **perímetro dividido por $\pi$**. O resultado vale para qualquer figura convexa e limitada do plano (sem reentrâncias) e é conhecido como fórmula do perímetro de Cauchy (Weisstein, s.d.). O piso da seção 3 é a mesma média em outra escala:

$$
\frac{\pi}{2}\times\frac{12}{\pi}=\frac{12}{2}=6.
$$

Cada direção de luz corresponde a uma família de cortes retos: deslizando uma reta pelo plano, o comprimento da sombra mede por quanto tempo ela separa as pessoas. O meio perímetro é o resultado de juntar todos esses cortes.

**Conferindo por sorteio.** O código sorteia 1 milhão de direções e mede a sombra em cada uma, com os vértices em A = (0; 0), B = (5; 0) e C = (1,8; 2,4). É o [método de Monte Carlo](/pt/glossario#metodo-de-monte-carlo).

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
    <pre><code>using Random, Statistics, Printf

# Triângulo de lados 5 (AB), 4 (BC) e 3 (CA)
vertices = [0.0 0.0; 5.0 0.0; 1.8 2.4]

# Comprimento da sombra do triângulo na direção do ângulo θ
function sombra(θ)
    projecao = vertices * [cos(θ), sin(θ)]
    return maximum(projecao) - minimum(projecao)
end

Random.seed!(123)
n = 1_000_000
sombras = [sombra(π * rand()) for _ in 1:n]    # direções uniformes entre 0 e π

@printf("Sombra a 0 grau: %.4f   a 90 graus: %.4f\n", sombra(0), sombra(π / 2))
@printf("Sombra média simulada: %.4f (erro padrão %.4f)\n", mean(sombras), std(sombras) / sqrt(n))
@printf("Sombra média exata, 12/π: %.4f\n", 12 / π)
@printf("Meio perímetro estimado, π/2 × média: %.4f\n", π / 2 * mean(sombras))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Sombra a 0 grau: 5.0000   a 90 graus: 2.4000
Sombra média simulada: 3.8201 (erro padrão 0.0008)
Sombra média exata, 12/π: 3.8197
Meio perímetro estimado, π/2 × média: 6.0005</pre>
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
    <pre><code># Triângulo de lados 5 (AB), 4 (BC) e 3 (CA)
vertices &lt;- rbind(c(0, 0), c(5, 0), c(1.8, 2.4))

# Comprimento da sombra do triângulo na direção de cada ângulo θ
sombra &lt;- function(theta) {
  projecoes &lt;- vertices %*% rbind(cos(theta), sin(theta))    # uma coluna por ângulo
  maior &lt;- pmax(projecoes[1, ], projecoes[2, ], projecoes[3, ])
  menor &lt;- pmin(projecoes[1, ], projecoes[2, ], projecoes[3, ])
  maior - menor
}

set.seed(123)
n &lt;- 1000000
sombras &lt;- sombra(runif(n, 0, pi))    # direções uniformes entre 0 e π

cat(sprintf("Sombra a 0 grau: %.4f   a 90 graus: %.4f\n", sombra(0), sombra(pi / 2)))
cat(sprintf("Sombra média simulada: %.4f (erro padrão %.4f)\n", mean(sombras), sd(sombras) / sqrt(n)))
cat(sprintf("Sombra média exata, 12/π: %.4f\n", 12 / pi))
cat(sprintf("Meio perímetro estimado, π/2 × média: %.4f\n", pi / 2 * mean(sombras)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Sombra a 0 grau: 5.0000   a 90 graus: 2.4000
Sombra média simulada: 3.8206 (erro padrão 0.0008)
Sombra média exata, 12/π: 3.8197
Meio perímetro estimado, π/2 × média: 6.0014</pre>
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

# Triângulo de lados 5 (AB), 4 (BC) e 3 (CA)
vertices = np.array([[0, 0], [5, 0], [1.8, 2.4]])

# Comprimento da sombra do triângulo na direção de cada ângulo θ
def sombra(theta):
    projecoes = vertices @ np.array([np.cos(theta), np.sin(theta)])
    return projecoes.max(axis=0) - projecoes.min(axis=0)

rng = np.random.default_rng(123)
n = 1_000_000
sombras = sombra(rng.uniform(0, np.pi, n))    # direções uniformes entre 0 e π
media = sombras.mean()
erro_padrao = sombras.std(ddof=1) / np.sqrt(n)

print(f"Sombra a 0 grau: {sombra(0):.4f}   a 90 graus: {sombra(np.pi / 2):.4f}")
print(f"Sombra média simulada: {media:.4f} (erro padrão {erro_padrao:.4f})")
print(f"Sombra média exata, 12/π: {12 / np.pi:.4f}")
print(f"Meio perímetro estimado, π/2 × média: {np.pi / 2 * media:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Sombra a 0 grau: 5.0000   a 90 graus: 2.4000
Sombra média simulada: 3.8182 (erro padrão 0.0008)
Sombra média exata, 12/π: 3.8197
Meio perímetro estimado, π/2 × média: 5.9976</pre>
</div>
  </div>
</div>

As três linguagens sorteiam números diferentes, e por isso as médias simuladas diferem um pouco. Todas ficam a menos de dois erros padrão do valor exato, 3,8197.

<figure>
  <img src="/assets/images/grafico-tensor-sombras.avif" alt="Gráfico do comprimento da sombra do triângulo de lados 3, 4 e 5 conforme a direção, de 0 a 180 graus. A curva azul começa em 5, cai até 3 perto de 53 graus, chega ao mínimo de 2,4 em 90 graus, sobe até 4 perto de 143 graus e volta a 5 em 180 graus. Uma linha laranja tracejada marca a média, 3,82." width="1500" height="930" loading="lazy">
  <figcaption>Figura 2: a sombra do triângulo 3-4-5 em cada direção. Ela vai de 2,4 a 5; a média, 12/π ≈ 3,82, depende só do perímetro.</figcaption>
</figure>

O código da figura (a publicada foi gerada pela versão em Julia):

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

vertices = [0.0 0.0; 5.0 0.0; 1.8 2.4]
sombra(θ) = (p = vertices * [cos(θ), sin(θ)]; maximum(p) - minimum(p))

graus = 0:0.5:180
plot(graus, sombra.(deg2rad.(graus)), lw = 2.5, color = "#2540d8", label = "Sombra do triângulo 3-4-5",
     xlabel = "Direção (graus)", ylabel = "Comprimento da sombra",
     title = "A sombra muda com a direção; a média guarda o perímetro",
     xticks = 0:30:180, xlims = (0, 180), ylims = (0, 5.5), legend = :bottomright,
     size = (1000, 620), dpi = 150, left_margin = 6Plots.mm, bottom_margin = 4Plots.mm,
     right_margin = 5Plots.mm, top_margin = 6Plots.mm, titlefontsize = 13)
hline!([12 / π], lw = 2, ls = :dash, color = "#d9631e", label = "Sombra média = 12/π ≈ 3,82")
savefig("sombras.png")</code></pre>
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

vertices &lt;- rbind(c(0, 0), c(5, 0), c(1.8, 2.4))
sombra &lt;- function(theta) {
  p &lt;- vertices %*% c(cos(theta), sin(theta))
  max(p) - min(p)
}

graus &lt;- seq(0, 180, by = 0.5)
dados &lt;- data.frame(graus = graus, sombra = sapply(graus * pi / 180, sombra))
nomes &lt;- c("Sombra do triângulo 3-4-5", "Sombra média = 12/π ≈ 3,82")
grafico &lt;- ggplot(dados, aes(graus, sombra)) +
  geom_line(aes(colour = nomes[1], linetype = nomes[1]), linewidth = 1.1) +
  geom_hline(aes(yintercept = 12 / pi, colour = nomes[2], linetype = nomes[2]), linewidth = 0.9) +
  scale_colour_manual(values = setNames(c("#2540d8", "#d9631e"), nomes), breaks = nomes) +
  scale_linetype_manual(values = setNames(c("solid", "dashed"), nomes), breaks = nomes) +
  scale_x_continuous(breaks = seq(0, 180, 30)) +
  coord_cartesian(ylim = c(0, 5.5)) +
  labs(x = "Direção (graus)", y = "Comprimento da sombra", colour = NULL, linetype = NULL,
       title = "A sombra muda com a direção; a média guarda o perímetro") +
  theme_minimal() + theme(legend.position = "bottom")
ggsave("sombras.png", grafico, width = 8, height = 5, dpi = 150)</code></pre>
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

vertices = np.array([[0, 0], [5, 0], [1.8, 2.4]])

def sombra(theta):
    p = vertices @ np.array([np.cos(theta), np.sin(theta)])
    return p.max(axis=0) - p.min(axis=0)

graus = np.arange(0, 180.5, 0.5)
fig, ax = plt.subplots(figsize=(10, 6.2))
ax.plot(graus, sombra(np.deg2rad(graus)), lw=2.5, color="#2540d8", label="Sombra do triângulo 3-4-5")
ax.axhline(12 / np.pi, lw=2, ls="--", color="#d9631e", label="Sombra média = 12/π ≈ 3,82")
ax.set(xlabel="Direção (graus)", ylabel="Comprimento da sombra",
       title="A sombra muda com a direção; a média guarda o perímetro",
       xlim=(0, 180), ylim=(0, 5.5), xticks=range(0, 181, 30))
ax.legend(loc="lower right")
fig.savefig("sombras.png", dpi=150)</code></pre>
  </div>
</div>
  </div>
</div>

**O que a média não diz.** Ela não identifica a figura: um quadrado de lado 3 também tem perímetro 12 e a mesma sombra média. E a conta depende de sortear a direção de forma uniforme. Com a luz quase sempre vindo de um lado, a média seria outra.

## 5) Outra régua: quando 64 é menor que 3

Até aqui, a parte "geometria dos tensores". A parte "aritmética" começa trocando a régua dos números.

Na régua comum, um número é pequeno se está perto de zero na reta. Na **régua 2-ádica**, um número é pequeno se pode ser dividido por 2 muitas vezes. Escreva a fração $u\neq 0$ separando os fatores 2:

$$
u=2^{k}\times\frac{r}{s},\qquad r \text{ e } s \text{ ímpares}.
$$

O tamanho 2-ádico de $u$ é, por definição,

$$
|u|_2=\frac{1}{2^{k}},\qquad\text{e}\qquad |0|_2=0.
$$

| Número | Escrito com fatores 2 | $k$ | Tamanho comum | Tamanho 2-ádico |
|---:|---|---:|---:|---:|
| $3$ | $2^0\times 3$ | 0 | $3$ | $1$ |
| $12$ | $2^2\times 3$ | 2 | $12$ | $\dfrac{1}{4}$ |
| $64$ | $2^6\times 1$ | 6 | $64$ | $\dfrac{1}{64}$ |
| $\dfrac{1}{8}$ | $2^{-3}\times 1$ | −3 | $\dfrac{1}{8}$ | $8$ |

Nessa régua, 64 é bem menor que 3, e $\frac{1}{8}$ é o maior da lista. A distância entre dois números é o tamanho da diferença. Entre 1 e 65, a diferença é 64, e a distância 2-ádica é só $\frac{1}{64}$.

Parece um jogo, mas a régua é coerente: o tamanho de um produto é o produto dos tamanhos, e o tamanho de uma soma nunca passa do maior dos dois tamanhos. Esta última regra é mais forte que a da régua comum, em que $3+4=7$ passa de 4.

**Uma régua para cada primo.** O mesmo vale com 3, 5, 7 ou qualquer [número primo](/matematica-basica/primos.html) no lugar do 2. E as réguas se equilibram. Para $72=2^3\times 3^2$:

$$
\begin{aligned}
|72|_2 &= \frac{1}{2^3}=\frac{1}{8}\\
|72|_3 &= \frac{1}{3^2}=\frac{1}{9}\\
72\times\frac{1}{8}\times\frac{1}{9} &= \frac{72}{72}=1.
\end{aligned}
$$

Nos outros primos, 72 tem tamanho 1 e não muda o produto. Isso vale para toda fração diferente de zero: o tamanho comum vezes os tamanhos em todos os primos dá sempre 1, a **fórmula do produto** (Conrad, s.d., Teorema 2). Um número não pode ser pequeno em todas as réguas ao mesmo tempo; ser pequeno numa cobra o preço em outra.

## 6) Uma imitação quase perfeita, e o seu preço

Agora as duas partes se encontram. A matriz identidade 2 × 2,

$$
I=\begin{pmatrix}1&0\\0&1\end{pmatrix},
$$

é a tabela de um bit compartilhado, e tem posto 2. Dá para **imitá-la** com uma matriz de posto 1, que não compartilha nada? Tente esta:

$$
Z=\begin{pmatrix}1&\frac{1}{8}\\[4pt]8&1\end{pmatrix}.
$$

O determinante confirma que o posto é 1:

$$
1\times 1-\frac{1}{8}\times 8=1-1=0.
$$

A diagonal está certa. As duas outras casas deveriam ser 0, e cada uma erra de um jeito:

- no canto de cima, o erro é $\frac{1}{8}$: pequeno na régua comum;
- no canto de baixo, o erro é 8: enorme na régua comum, mas $\lvert 8\rvert_2=\frac{1}{8}$, pequeno na régua 2-ádica.

Quem aceita os dois tipos de erro acha que $Z$ está perto de $I$. Trocando 8 por $2^{20}$, os dois erros ficam menores que um milionésimo, e o posto continua 1: a imitação parece quase perfeita.

**O preço.** Está escondido na fração. Para escrever $\frac{1}{8}$ é preciso um denominador $2^3$, com o mesmo expoente 3 que tornou o outro erro pequeno. Quanto melhor a imitação, maior o denominador. E sem frações ela é **impossível**: se todas as casas forem inteiras, a diagonal for 1 e o erro de cima for menor que 1 em tamanho, esse erro só pode ser 0, porque não há inteiro entre 0 e 1. O determinante fica $1\times 1-0=1$, e o posto volta a ser 2.

Esse é o espírito da "geometria aritmética dos tensores", como o livro a apresenta: se os denominadores são controlados, misturar os dois tipos de erro não deveria baratear uma tabela cara. No caso 2 × 2 dá para provar em uma linha, como acima. O caso geral é outra história.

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
    <pre><code>using LinearAlgebra

# Quantas vezes o primo p divide o inteiro n (n ≠ 0)
function expoente(n, p)
    k = 0
    while n % p == 0
        n = n ÷ p
        k += 1
    end
    return k
end

# Tamanho p-ádico da fração x ≠ 0: p^(-k), com k = expoente em cima - expoente embaixo
tamanho(x, p) = (1 // p)^(expoente(numerator(x), p) - expoente(denominator(x), p))
texto(x) = isinteger(x) ? "$(numerator(x))" : "$(numerator(x))/$(denominator(x))"

for x in (1 // 1, 3 // 1, 12 // 1, 64 // 1, 1 // 8)
    println("x = ", rpad(texto(x), 4), " tamanho 2-ádico = ", texto(tamanho(x, 2)))
end
println("Distância 2-ádica entre 1 e 65: ", texto(tamanho((65 - 1) // 1, 2)))
println("Fórmula do produto para 72: ", texto(72 * tamanho(72 // 1, 2) * tamanho(72 // 1, 3)))

# A imitação da matriz identidade, com M = 8
M = 8
Z = [1 1//M; M 1]
println("Determinante de Z: ", texto(Z[1, 1] * Z[2, 2] - Z[1, 2] * Z[2, 1]))
println("Posto de Z: ", rank(Z), "   posto da identidade: ", rank([1 0; 0 1]))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">x = 1    tamanho 2-ádico = 1
x = 3    tamanho 2-ádico = 1
x = 12   tamanho 2-ádico = 1/4
x = 64   tamanho 2-ádico = 1/64
x = 1/8  tamanho 2-ádico = 8
Distância 2-ádica entre 1 e 65: 1/64
Fórmula do produto para 72: 1
Determinante de Z: 0
Posto de Z: 1   posto da identidade: 2</pre>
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
    <pre><code># Quantas vezes o primo p divide o inteiro n (n ≠ 0)
expoente &lt;- function(n, p) {
  k &lt;- 0
  while (n %% p == 0) {
    n &lt;- n / p
    k &lt;- k + 1
  }
  k
}

# Tamanho p-ádico da fração a/b, com a e b inteiros diferentes de zero
tamanho &lt;- function(a, p, b = 1) p^(expoente(b, p) - expoente(a, p))
texto &lt;- function(x) as.character(MASS::fractions(x))    # escreve 0.25 como 1/4

for (x in list(c(1, 1), c(3, 1), c(12, 1), c(64, 1), c(1, 8))) {
  cat(sprintf("x = %-4s tamanho 2-ádico = %s\n", texto(x[1] / x[2]), texto(tamanho(x[1], 2, x[2]))))
}
cat("Distância 2-ádica entre 1 e 65: ", texto(tamanho(65 - 1, 2)), "\n", sep = "")
cat("Fórmula do produto para 72: ", texto(72 * tamanho(72, 2) * tamanho(72, 3)), "\n", sep = "")

# A imitação da matriz identidade, com M = 8
M &lt;- 8
Z &lt;- rbind(c(1, 1 / M),
           c(M, 1))
cat("Determinante de Z: ", Z[1, 1] * Z[2, 2] - Z[1, 2] * Z[2, 1], "\n", sep = "")
cat("Posto de Z: ", qr(Z)$rank, "   posto da identidade: ", qr(diag(2))$rank, "\n", sep = "")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">x = 1    tamanho 2-ádico = 1
x = 3    tamanho 2-ádico = 1
x = 12   tamanho 2-ádico = 1/4
x = 64   tamanho 2-ádico = 1/64
x = 1/8  tamanho 2-ádico = 8
Distância 2-ádica entre 1 e 65: 1/64
Fórmula do produto para 72: 1
Determinante de Z: 0
Posto de Z: 1   posto da identidade: 2</pre>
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
import numpy as np

# Quantas vezes o primo p divide o inteiro n (n ≠ 0)
def expoente(n, p):
    k = 0
    while n % p == 0:
        n //= p
        k += 1
    return k

# Tamanho p-ádico da fração x ≠ 0: p^(-k), com k = expoente em cima - expoente embaixo
def tamanho(x, p):
    x = Fraction(x)
    return Fraction(1, p) ** (expoente(x.numerator, p) - expoente(x.denominator, p))

for x in (1, 3, 12, 64, Fraction(1, 8)):
    print(f"x = {str(x):&lt;4} tamanho 2-ádico = {tamanho(x, 2)}")
print("Distância 2-ádica entre 1 e 65:", tamanho(65 - 1, 2))
print("Fórmula do produto para 72:", 72 * tamanho(72, 2) * tamanho(72, 3))

# A imitação da matriz identidade, com M = 8
M = 8
Z = [[1, Fraction(1, M)], [M, 1]]
print("Determinante de Z:", Z[0][0] * Z[1][1] - Z[0][1] * Z[1][0])
print("Posto de Z:", np.linalg.matrix_rank(np.array(Z, dtype=float)), "  posto da identidade:", np.linalg.matrix_rank(np.eye(2)))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">x = 1    tamanho 2-ádico = 1
x = 3    tamanho 2-ádico = 1
x = 12   tamanho 2-ádico = 1/4
x = 64   tamanho 2-ádico = 1/64
x = 1/8  tamanho 2-ádico = 8
Distância 2-ádica entre 1 e 65: 1/64
Fórmula do produto para 72: 1
Determinante de Z: 0
Posto de Z: 1   posto da identidade: 2</pre>
</div>
  </div>
</div>

## 7) O que está provado e o que não está

Aqui é preciso separar três níveis.

**Elementar e conferido.** Tudo o que está nas seções 1 a 6: refiz as contas, rodei os códigos e provei em Lean as afirmações gerais listadas no fim do post.

**Afirmado em manuscritos que não conferi.** A teoria completa, e o seu uso em problemas como a conjectura abc e a [hipótese de Riemann](/hipotese-de-riemann-zeros-primos-julia/), está em manuscritos que a OpenAI publicou no repositório [openai/math](https://github.com/openai/math). Segundo o próprio repositório, foram produzidos por um modelo interno da empresa, estão em diferentes estágios de verificação, e nem todos têm formalização em Lean. O texto avisa, em inglês: "Some of the unformalized results could have issues", isto é, em tradução livre, alguns dos resultados não formalizados podem ter problemas (OpenAI, 2026, consultado em 18 de dezembro de 2026). Não li as demonstrações e não tenho como dizer se estão certas.

**O livro e o guia.** Os dois são material de apoio. O livro declara que as suas notas são independentes e não garantem as afirmações dos manuscritos (@perelman020306, 2026, p. 5). Usei dele as ideias do meio perímetro, da sombra e da imitação da matriz identidade; os textos, os exemplos numéricos e os códigos daqui são meus.

Um resultado de matemática passa a ser aceito quando outras pessoas conferem a demonstração, e isso leva tempo. Por enquanto, a frase correta é "a OpenAI publicou manuscritos que afirmam ter provado", e não "está provado".

## 8) Cuidados ao usar essas ideias

- **Posto não é correlação nem tamanho de efeito.** Numa tabela 2 × 2, posto 2 diz que há dependência, não que ela é forte.
- **Com dados reais, o posto quase sempre é cheio.** As frequências de uma amostra variam por acaso, e o determinante raramente dá zero exato, mesmo com variáveis independentes. Para decidir com amostra, use um teste, como o [qui-quadrado de independência](/testes-estatisticos/qui-quadrado-independencia/).
- **Piso não é receita.** O meio perímetro diz quanto se gasta no mínimo, não como gastar só isso.
- **A conta da seção 3 vale para redes de fios.** Somas de redes diferentes escapam dela: os cortes de uma pessoa por vez podem não notar a troca (@perelman020306, 2026, p. 9). É para esse caso que a teoria completa foi criada.

---

## Resumo

- Um tensor, aqui, é uma tabela de números com qualquer quantidade de entradas. A distribuição conjunta de três variáveis é um exemplo.
- Cortar a tabela em dois lados dá uma matriz, e o posto dela mede o que os lados compartilham: posto 2 é 1 bit, posto 4 são 2 bits. Agindo cada um na sua parte, o posto não aumenta.
- Para três pessoas num triângulo compartilharem um bit, o gasto em fios é de pelo menos metade do perímetro: $\frac{3}{2}$ no equilátero de lado 1 e 6 no triângulo 3-4-5.
- A sombra média de um triângulo é o perímetro dividido por $\pi$. No 3-4-5, $\frac{12}{\pi}\approx 3{,}82$.
- Na régua 2-ádica, 64 tem tamanho $\frac{1}{64}$: pequeno é o que se divide muitas vezes por 2.
- Uma matriz de posto 1 pode imitar a identidade se aceitarmos erros pequenos nas duas réguas, mas precisa de frações com denominador grande.
- As aplicações a grandes conjecturas são afirmações de manuscritos recentes, que este post não confere.

## Provas formais

Estas afirmações do post estão provadas em Lean 4 com Mathlib, no arquivo `provas/Provas/Tensores.lean` do repositório do site: o determinante zero como sinal exato de independência em tabelas 2 × 2, o posto que não aumenta, os pisos do triângulo e o custo do desvio, a sombra como metade da soma dos lados, a sombra média, o tamanho p-ádico de uma soma, a conta do 72 e a imitação da identidade, com e sem frações. A fórmula do produto para toda fração e a fórmula de Cauchy para toda figura convexa não estão no arquivo: para elas, valem as referências. O post [Lean: a linguagem em que o computador confere a sua prova](/lean-linguagem-computador-confere-prova/) explica o que isso quer dizer.

## Referências

- @perelman020306 (2026). *Arithmetic Tensor Geometry Done Right*. Publicado pelo autor, sob pseudônimo. <https://perelmanai.github.io/atg/> (Versão de 17 de dezembro de 2026, conferida em 18 de dezembro de 2026: alcance das notas, p. 5; três cabos e meio perímetro, p. 7–8; limite dos cortes, p. 9; imitação 2 × 2, p. 11; sombra, p. 28–29.)
- Conrad, K. (s.d.). *Ostrowski's theorem for Q*. University of Connecticut. <https://kconrad.math.uconn.edu/blurbs/gradnumthy/ostrowskiQ.pdf> (Fórmula do produto: Teorema 2.)
- Kolda, T. G., & Bader, B. W. (2009). Tensor decompositions and applications. *SIAM Review*, 51(3), 455–500. DOI: [10.1137/07070111X](https://doi.org/10.1137/07070111X).
- OpenAI (2026). *openai/math* (repositório de manuscritos, arquivo README). <https://github.com/openai/math> (Acesso em 18 de dezembro de 2026.)
- Weisstein, E. W. (s.d.). Cauchy's perimeter formula. *MathWorld*. <https://mathworld.wolfram.com/CauchysPerimeterFormula.html>
- O guia interativo, em japonês, que deu origem a este post: <https://tensor-geometry-ja-lab.tkbase.chatgpt.site/> (Acesso em 18 de dezembro de 2026.)
