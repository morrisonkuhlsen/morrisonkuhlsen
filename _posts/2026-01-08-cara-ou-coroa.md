---
layout: post
image: /assets/images/coin-toss.avif
title: "Mistérios do cara ou coroa"
categories: [PROBABILIDADE, ESTATÍSTICA, GUIA]
tags: [Probabilidade, Estatística, Julia, R, Python, Lean]
lang: pt
ref: cara-ou-coroa
author: dante-bertuzzi
description: "Da variável de Bernoulli à lei do arco-seno: Binomial, Lei dos Grandes Números, sequências longas e tempo de espera no cara ou coroa."
mathjax: true
---

Lançar uma moeda parece o exemplo mais simples da probabilidade — e ainda assim derruba a intuição de quase todo mundo. Se a moeda é justa, por que 100 lançamentos quase nunca dão exatamente 50 caras? Por que aparecem sequências de 8 ou 10 caras seguidas sem que a moeda esteja viciada? Por que o tempo médio de espera até ver 10 caras seguidas é 2.046 lançamentos, e não 1.024? E por que, num jogo longo de cara ou coroa, um dos lados costuma ficar na frente quase o tempo inteiro?

Neste guia, partimos de um único lançamento (uma variável de Bernoulli) e percorremos a distribuição Binomial, a Lei dos Grandes Números, a desigualdade de Chebyshev, sequências longas, tempos de espera e a lei do arco-seno — com contas passo a passo, simulações em Julia, R e Python e provas formais em Lean (`provas/Provas/CaraOuCoroa.lean`).

---

## 1. Modelo probabilístico de uma moeda justa

Em um único lançamento, o [espaço amostral](/pt/probabilidade/eventos-espaco-amostral) tem dois resultados possíveis:

$$
\Omega = \{C, K\}
$$

em que $C$ representa **cara** e $K$ representa **coroa**.

Dizer que a moeda é **justa** significa atribuir a mesma probabilidade às duas faces:

$$
P(C) = P(K) = \frac{1}{2} = 0{,}5.
$$

Para vários lançamentos, acrescentamos uma segunda hipótese: os lançamentos são [independentes](/pt/probabilidade/eventos-independentes) — o resultado de uma jogada não altera a probabilidade da seguinte.

---

## 2. Formalizando o cara ou coroa como variável de Bernoulli

Para fazer contas com médias e somas, convém transformar o resultado em número. Defina, para o $i$-ésimo lançamento, a [variável aleatória](/pt/probabilidade/variaveis-aleatorias) indicadora:

$$
X_i =
\begin{cases}
1, & \text{se sair cara},\\
0, & \text{se sair coroa}.
\end{cases}
$$

Assumindo moeda justa ($p = 1/2$) e lançamentos independentes, as variáveis $X_1, X_2, \ldots, X_n$ são independentes e identicamente distribuídas (i.i.d.) com distribuição de Bernoulli de parâmetro $p = 1/2$:

$$
X_i \sim \text{Bernoulli}(p), \qquad p = \frac{1}{2}.
$$

A esperança (valor esperado) e a variância de uma $\text{Bernoulli}(p)$ vêm direto da definição (provado em Lean):

$$
\mathbb{E}[X_i] = (1 - p)\cdot 0 + p\cdot 1 = p = \frac{1}{2},
$$

$$
\mathrm{Var}(X_i) = (1 - p)(0 - p)^2 + p(1 - p)^2 = p(1 - p) = \frac{1}{2}\cdot\frac{1}{2} = \frac{1}{4} = 0{,}25.
$$

A proporção observada de caras nos $n$ primeiros lançamentos é a média amostral dessas indicadoras:

$$
\hat p_n = \frac{1}{n}\sum_{i=1}^{n} X_i.
$$

---

## 3. Vários lançamentos: contagem de caras e distribuição Binomial

Em $n$ lançamentos independentes de uma moeda com probabilidade $p$ de dar cara, defina a soma:

$$
X = \sum_{i=1}^{n} X_i = \text{número de caras em } n \text{ lançamentos}.
$$

Essa contagem segue a [distribuição Binomial](/pt/probabilidade/distribuicoes):

$$
X \sim \text{Binomial}(n, p), \qquad p = \frac{1}{2}.
$$

Para qualquer inteiro $k$ entre $0$ e $n$, a função de probabilidade de obter exatamente $k$ caras é:

$$
P(X = k) = \binom{n}{k} p^k (1 - p)^{n - k},
$$

em que $\binom{n}{k} = \frac{n!}{k!\,(n - k)!}$ é o coeficiente binomial (o número de maneiras de escolher quais $k$ posições, entre as $n$, serão cara).

Quando a moeda é justa ($p = 1/2$), os dois fatores de potência têm a mesma base $1/2$ e se juntam (provado em Lean):

$$
P(X = k) = \binom{n}{k}\left(\frac{1}{2}\right)^k \left(\frac{1}{2}\right)^{n - k}
= \binom{n}{k}\left(\frac{1}{2}\right)^n
= \frac{\binom{n}{k}}{2^n}.
$$

**Leitura combinatória:** há $2^n$ sequências possíveis de caras e coroas, todas igualmente prováveis, e exatamente $\binom{n}{k}$ delas contêm $k$ caras. A soma de todas essas probabilidades de $k = 0$ até $k = n$ é $\sum_{k=0}^{n} \binom{n}{k}/2^n = 2^n / 2^n = 1$ (provado em Lean).

---

## 4. Cálculos passo a passo

### Exemplo A — $n = 5$: probabilidade de sair exatamente $k = 3$ caras

**Dados:** $n = 5$ lançamentos independentes (do enunciado), $k = 3$ caras desejadas (do enunciado) e $p = 1/2$ (moeda justa).

**Fórmula:** como os lançamentos são independentes e $p = 1/2$, $X \sim \text{Binomial}(5;\, 1/2)$ e

$$
P(X = k) = \frac{\binom{n}{k}}{2^n}.
$$

**Substituição:**

$$
P(X = 3) = \frac{\binom{5}{3}}{2^5}.
$$

**Contas:**

Primeiro, o numerador $\binom{5}{3}$:

$$
\binom{5}{3} = \frac{5!}{3!\,(5 - 3)!} = \frac{5!}{3!\,2!}.
$$

Expandindo os fatoriais:

$$
5! = 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1, \qquad
3! = 3 \cdot 2 \cdot 1, \qquad
2! = 2 \cdot 1.
$$

Dividindo numerador e denominador pelo fator comum $3! = 3 \cdot 2 \cdot 1$:

$$
\binom{5}{3} = \frac{5 \cdot 4 \cdot 3!}{3!\,(2 \cdot 1)} = \frac{5 \cdot 4}{2 \cdot 1} = \frac{20}{2} = 10.
$$

Agora, o denominador $2^5$:

$$
2^5 = 2 \cdot 2 \cdot 2 \cdot 2 \cdot 2 = 32.
$$

Juntando numerador e denominador e simplificando por $2$:

$$
P(X = 3) = \frac{10}{32} = \frac{10 \div 2}{32 \div 2} = \frac{5}{16} = 0{,}3125.
$$

**Resultado:** $P(X = 3) = \frac{5}{16} = 0{,}3125$ (exato, ou **31,25%**).

**Interpretação:** repetindo muitos blocos independentes de 5 lançamentos, espera-se observar exatamente 3 caras em cerca de 31,25% das vezes (pouco mais de 3 em cada 10 tentativas).

---

### Exemplo B — $n = 3$: probabilidade de "pelo menos uma cara"

**Dados:** $n = 3$ lançamentos independentes e $p = 1/2$. Defina o evento $A = \{\text{pelo menos uma cara}\}$.

Em vez de somar $P(X = 1) + P(X = 2) + P(X = 3)$, é mais curto usar a **regra do complemento**:

$$
A^c = \{\text{nenhuma cara}\} = \{\text{todas coroa}\}, \qquad P(A) = 1 - P(A^c).
$$

**Substituição:** como os lançamentos são independentes e $P(K) = 1/2$,

$$
P(A^c) = \left(\frac{1}{2}\right)^3.
$$

**Contas:**

$$
\left(\frac{1}{2}\right)^3 = \frac{1}{2} \cdot \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{8}.
$$

Subtraindo de $1 = \frac{8}{8}$:

$$
P(A) = 1 - \frac{1}{8} = \frac{8}{8} - \frac{1}{8} = \frac{7}{8} = 0{,}875.
$$

**Resultado:** $P(A) = \frac{7}{8} = 0{,}875$ (exato, ou **87,5%**).

**Interpretação:** em 7 de cada 8 sequências de 3 lançamentos, em média no longo prazo, aparece ao menos uma cara; só 1 em cada 8 dá três coroas seguidas.

---

### Exemplo C — probabilidade de "todas caras" em $n$ lançamentos

Há dois caminhos que levam à mesma fórmula:

1. **Por contagem de sequências:** existem $2^n$ sequências equiprováveis de tamanho $n$, e apenas 1 delas é formada só por caras ($CC\ldots C$). Logo $P(\text{todas caras}) = 1 / 2^n$.
2. **Por independência:** definindo $C_i = \{\text{cara no lançamento } i\}$,

$$
P(C_1 \cap C_2 \cap \cdots \cap C_n) = \prod_{i=1}^{n} P(C_i) = \prod_{i=1}^{n} \frac{1}{2} = \left(\frac{1}{2}\right)^n = \frac{1}{2^n}.
$$

**Exemplo com $n = 10$:**

$$
2^{10} = 2^5 \cdot 2^5 = 32 \cdot 32 = 1.024.
$$

Logo:

$$
P(\text{10 caras em 10 lançamentos}) = \frac{1}{1.024} = 0{,}0009765625 \approx 0{,}0009766,
$$

isto é, cerca de **0,0977%**.

**Interpretação:** é uma chance de **1 em 1.024**. Cuidado com a leitura comum: "1 em 1.024" é uma média de longo prazo, não uma garantia de que 1.024 blocos de 10 lançamentos produzirão exatamente uma sequência de 10 caras.

---

## 5. Por que a frequência se aproxima de $1/2$, mas não fica cravada em $1/2$?

Para $X \sim \text{Binomial}(n;\, 1/2)$, temos esperança $\mathbb{E}[X] = np = n/2$ e variância $\mathrm{Var}(X) = np(1 - p) = n/4$. Para a proporção amostral $\hat p_n = X/n$ (com $n \ge 1$), usando linearidade da esperança e a propriedade $\mathrm{Var}(aX) = a^2\mathrm{Var}(X)$ (provado em Lean):

$$
\mathbb{E}[\hat p_n] = \mathbb{E}\!\left[\frac{X}{n}\right] = \frac{1}{n}\mathbb{E}[X] = \frac{1}{n}\cdot\frac{n}{2} = \frac{1}{2},
$$

$$
\mathrm{Var}(\hat p_n) = \mathrm{Var}\!\left(\frac{X}{n}\right) = \frac{1}{n^2}\mathrm{Var}(X) = \frac{1}{n^2}\cdot\frac{n}{4} = \frac{1}{4n}.
$$

Tirando a raiz quadrada, o **desvio padrão** de $\hat p_n$ (isto é, o seu erro padrão) é:

$$
\mathrm{sd}(\hat p_n) = \sqrt{\frac{1}{4n}} = \frac{1}{2\sqrt{n}}.
$$

Essa fórmula mostra o ritmo em que a proporção se aperta em torno de $0{,}5$:

| Lançamentos ($n$) | $\mathrm{sd}(\hat p_n) = 1/(2\sqrt{n})$ | Faixa típica ($\pm 1$ desvio padrão) |
|---:|---:|---|
| 10 | 0,1581 | 34,2% a 65,8% |
| 100 | 0,0500 | 45,0% a 55,0% |
| 1.000 | 0,0158 | 48,4% a 51,6% |
| 10.000 | 0,0050 | 49,5% a 50,5% |

Para reduzir o desvio típico pela metade, é preciso multiplicar $n$ por **4**, não por 2. A proporção $\hat p_n$ se concentra em $0{,}5$, enquanto a diferença absoluta entre o número de caras e $n/2$ na verdade **cresce** na escala de $\frac{1}{2}\sqrt{n}$: em 100 lançamentos é normal ficar a 5 caras de 50; em 10.000 lançamentos é normal ficar a 50 caras de 5.000 — mesmo que 50 em 10.000 seja só 0,5 ponto percentual.

---

## 6. Lei dos Grandes Números (LGN)

A **Lei dos Grandes Números** formaliza essa estabilização da proporção em duas versões:

- **LGN fraca (convergência em probabilidade):** para toda margem $\varepsilon > 0$, a chance de $\hat p_n$ ficar a mais de $\varepsilon$ de distância de $1/2$ vai a zero quando $n$ cresce:

$$
\forall\,\varepsilon > 0, \qquad P\!\left(\left|\hat p_n - \frac{1}{2}\right| \ge \varepsilon\right) \xrightarrow[n\to\infty]{} 0.
$$

- **LGN forte (convergência quase certa):** com probabilidade $1$, a própria sequência numérica $\hat p_n$ converge para $1/2$:

$$
P\!\left(\lim_{n\to\infty} \hat p_n = \frac{1}{2}\right) = 1.
$$

O que a LGN **não** diz: ela não afirma que a moeda "compensa" excessos passados. O que acontece quando surgem muitas caras no início é **diluição**, não compensação: os lançamentos futuros continuam equilibrados em torno de 50/50, e o desequilíbrio inicial vai perdendo peso no denominador $n$.

<figure style="text-align:center; margin: 2em auto; max-width: 920px;">
  <img src="/assets/images/cara-ou-coroa-lgn.png" alt="Dois gráficos lado a lado. À esquerda, cinco trajetórias simuladas da proporção acumulada de caras entre 10 e 10.000 lançamentos em escala logarítmica, convergindo para a linha tracejada em 0,5 dentro das faixas sombreadas de ±1 e ±2 desvios padrão. À direita, a distribuição exata Binomial(100; 0,5), destacando em vermelho X = 50 com 7,96% e em azul escuro o intervalo de 45 a 55 caras com 72,87%." style="width:100%; border-radius:10px;" />
  <figcaption class="img-caption-contrast">
    <strong>Figura 1:</strong> à esquerda, a Lei dos Grandes Números em cinco sequências independentes de 10.000 lançamentos (as faixas mostram $\pm 1$ e $\pm 2$ desvios padrão, encolhendo como $1/\sqrt{n}$). À direita, a distribuição exata $\text{Binomial}(100;\, 0{,}5)$: cair perto de 50 (entre 45 e 55) acontece em 72,87% das vezes, mas acertar exatamente 50 acontece em apenas 7,96%. Gráficos gerados em Python (matplotlib) para este post.
  </figcaption>
</figure>

---

## 7. Demonstração curta da LGN fraca via Chebyshev

Como os $X_i$ são independentes e cada um tem variância $1/4$, a variância da soma é a soma das variâncias:

$$
\mathrm{Var}\!\left(\sum_{i=1}^{n} X_i\right) = \sum_{i=1}^{n} \mathrm{Var}(X_i) = n \cdot \frac{1}{4} = \frac{n}{4},
$$

de onde já obtivemos $\mathrm{Var}(\hat p_n) = \frac{1}{4n}$ para todo $n \ge 1$.

A **desigualdade de Chebyshev** vale para qualquer variável aleatória $Y$ com média $\mu$ e variância finita: para todo $\varepsilon > 0$,

$$
P(|Y - \mu| \ge \varepsilon) \le \frac{\mathrm{Var}(Y)}{\varepsilon^2}.
$$

Aplicando a $Y = \hat p_n$, cuja média é $\mu = 1/2$:

$$
P\!\left(\left|\hat p_n - \frac{1}{2}\right| \ge \varepsilon\right) \le \frac{1}{4n\varepsilon^2} \xrightarrow[n\to\infty]{} 0.
$$

Pronto: a LGN fraca está demonstrada — e provada formalmente em Lean (`chebyshev_moeda_justa` e `cota_chebyshev_tende_zero` em `provas/Provas/CaraOuCoroa.lean`).

**Exemplo numérico para sentir o quanto Chebyshev é conservador:** tome $n = 1.000$ e $\varepsilon = 0{,}05$ (sair da faixa de 45% a 55% de caras, isto é, $X \le 450$ ou $X \ge 550$). A cota de Chebyshev dá:

$$
\frac{1}{4 \cdot 1.000 \cdot 0{,}05^2} = \frac{1}{4.000 \cdot 0{,}0025} = \frac{1}{10} = 0{,}10 \quad (10\%).
$$

Já a conta exata pela Binomial (no bloco de código da seção 15) dá $0{,}001731$ (**0,173%**), quase 58 vezes menor. Chebyshev é frouxo nos números porque não usa quase nada sobre a distribuição — mas é justamente por isso que serve como demonstração curta e geral.

---

## 8. Por que a LGN não impede sequências longas?

Sequências longas de caras (em inglês, *runs*) são eventos **locais**: olham para poucos lançamentos consecutivos. A LGN trata de um evento **global**: o saldo médio $\hat p_n$ acumulado ao longo de todos os $n$ lançamentos.

Uma sequência de 12 caras seguidas pode aparecer no meio de 10.000 lançamentos sem perturbar quase nada a proporção total: 12 caras a mais mudam $\hat p_{10.000}$ em apenas $0{,}0012$ (0,12 ponto percentual). As duas escalas convivem sem contradição:

- o tamanho típico da maior sequência de caras **cresce** devagar, na escala de $\log_2 n$;
- a flutuação típica da proporção $\hat p_n$ **encolhe** na escala de $1/\sqrt{n}$.

---

## 9. Independência e a falácia do jogador

Mesmo depois de cinco caras seguidas, se a moeda é justa e os lançamentos são independentes, a probabilidade condicional de sair cara no próximo lançamento continua sendo a mesma:

$$
P(\text{cara no próximo} \mid \text{5 caras seguidas antes}) = P(\text{cara}) = \frac{1}{2}.
$$

A moeda não tem memória. Achar que "agora tem que dar coroa para equilibrar" é a **falácia do jogador**. O que tende a 50% não é a próxima jogada — é a proporção acumulada no longo prazo, porque os desvios passados ficam divididos por um $n$ cada vez maior.

---

## 10. "Dar exatamente 50% de caras" é bem menos provável do que parece

Para $n$ par e $X \sim \text{Binomial}(n;\, 1/2)$, a probabilidade de empatar exatamente ($X = n/2$) é:

$$
P\!\left(X = \frac{n}{2}\right) = \frac{\binom{n}{n/2}}{2^n}.
$$

Pela aproximação de Stirling (ou pela aproximação normal no ponto central), esse valor se comporta como:

$$
P\!\left(X = \frac{n}{2}\right) \approx \sqrt{\frac{2}{\pi n}}.
$$

Veja o caso $n = 100$:

- **Valor exato pela Binomial:** $P(X = 50) = \frac{\binom{100}{50}}{2^{100}} \approx 0{,}079589$ (**7,96%**).
- **Aproximação de Stirling:** $\sqrt{\frac{2}{100\pi}} \approx 0{,}079788$ (**7,98%**).
- **Ficar perto de 50 ($45 \le X \le 55$):** $P(45 \le X \le 55) \approx 0{,}7287$ (**72,87%**).

Em 100 lançamentos, cair dentro de $\pm 5$ caras do centro acontece quase 3 em cada 4 vezes, mas acertar **exatamente** 50 caras acontece menos de 8% das vezes (veja o painel direito da Figura 1). E quanto maior $n$, **menor** fica a chance do empate exato: para $n = 1.000$, ela cai para $2{,}52\%$.

---

## 11. Sequências longas são esperadas: o maior bloco cresce como $\log_2 n$

Em $n$ lançamentos independentes de uma moeda justa, existem $n - k + 1$ janelas consecutivas de tamanho $k$ (com $1 \le k \le n$), podendo se sobrepor. Cada janela tem probabilidade $1/2^k$ de ser formada só por caras. Pela linearidade da esperança — que vale **mesmo quando as janelas se sobrepõem** (provado em Lean) — o número esperado de janelas de $k$ caras é exatamente:

$$
\mathbb{E}[\text{janelas de } k \text{ caras}] = \frac{n - k + 1}{2^k} \approx \frac{n}{2^k}.
$$

Quando essa média fica em torno de $1$, espera-se começar a ver blocos desse tamanho:

$$
\frac{n}{2^k} \approx 1 \;\Longrightarrow\; 2^k \approx n \;\Longrightarrow\; k \approx \log_2 n.
$$

Como a heurística ignora sobreposições, vale conferir os valores **exatos** da maior sequência de caras (calculados por programação dinâmica e discutidos em Schilling, 1990):

- **$n = 100$** ($\log_2 100 \approx 6{,}64$): o comprimento esperado da maior sequência de caras é **5,99**, e a chance de aparecer pelo menos **6 caras seguidas** é **54,61%** — mais da metade das vezes!
- **$n = 1.000$** ($\log_2 1.000 \approx 9{,}97$): o comprimento esperado da maior sequência de caras é **9,30**; há **62,42%** de chance de ver pelo menos 9 caras seguidas e **38,55%** de ver pelo menos 10.
- **$n = 1.000.000$** ($\log_2 10^6 \approx 19{,}93$): sequências máximas perto de **19 a 20 caras** são rotina.

(Se contarmos sequências longas de *caras ou coroas*, a média sobe cerca de 1 unidade — perto de 7 em $n = 100$ e 10,3 em $n = 1.000$.)

**Moral:** ver 6 caras seguidas em 100 lançamentos — ou 10 caras seguidas em 1.000 — não é sinal de moeda viciada. Estranho mesmo seria uma sequência longa de lançamentos *sem* nenhum bloco assim.

---

## 12. Probabilidade de sair 100 caras seguidas em 100 lançamentos

Entre as $2^{100}$ sequências possíveis de 100 lançamentos, apenas uma é formada só por caras:

$$
P(\text{100 caras em 100 lançamentos}) = \left(\frac{1}{2}\right)^{100} = \frac{1}{2^{100}}.
$$

O valor exato de $2^{100}$ (conferido em Lean) é:

$$
2^{100} = 1.267.650.600.228.229.401.496.703.205.376,
$$

de modo que:

$$
P = \frac{1}{1.267.650.600.228.229.401.496.703.205.376} \approx 7{,}8886 \times 10^{-31}.
$$

Se você lançar uma moeda justa indefinidamente, a probabilidade de uma sequência de 100 caras aparecer em algum momento é $1$ (quase certamente). O problema é o tamanho da espera.

---

## 13. "Tentando sem parar": tempo esperado até $k$ caras seguidas

Defina $T_k$ como o número de lançamentos até ocorrer, pela primeira vez, uma sequência de $k$ caras consecutivas (sem descartar lançamentos no meio), e escreva $\mu_k = \mathbb{E}[T_k]$.

Há uma dedução de três linhas para $\mu_k$:

1. Para $k = 0$, não é preciso nenhum lançamento: $\mu_0 = 0$.
2. Para conseguir $k$ caras seguidas, primeiro você precisa chegar pela primeira vez a $k - 1$ caras seguidas — o que leva, em média, $\mu_{k-1}$ lançamentos.
3. No lançamento seguinte ($+1$):
   - com probabilidade $1/2$, sai **cara** e você terminou;
   - com probabilidade $1/2$, sai **coroa** e a sequência zera — você volta exatamente ao início e precisa, em média, de mais $\mu_k$ lançamentos.

Juntando os dois casos:

$$
\mu_k = \mu_{k-1} + 1 + \frac{1}{2}\mu_k.
$$

Subtraindo $\frac{1}{2}\mu_k$ dos dois lados e multiplicando por $2$:

$$
\frac{1}{2}\mu_k = \mu_{k-1} + 1 \;\Longrightarrow\; \mu_k = 2\mu_{k-1} + 2.
$$

Resolvendo por indução a partir de $\mu_0 = 0$ (provado em Lean em `tempo_espera_moeda_justa`, junto com a fórmula geral $\frac{1 - p^k}{(1 - p)p^k}$ de Feller, Vol. 1, Cap. XIII, §7):

$$
\mathbb{E}[T_k] = 2^{k+1} - 2.
$$

### Por que é cerca de $2 \cdot 2^k$ e não $2^k$?

Pense no caso $k = 2$ (duas caras seguidas, $CC$): a conta dá $\mathbb{E}[T_2] = 2^3 - 2 = 6$, não $4$. Por quê? Porque ocorrências de $CC$ tendem a aparecer **grudadas em cachos**: assim que você vê $CC$, há 50% de chance de o próximo lançamento também ser $C$, gerando uma segunda ocorrência sobreposta ($CCC$). Como a taxa média de longo prazo de $CC$ continua sendo $1/4$ por passo, se elas chegam em grupos de tamanho médio $2$, a distância média até o primeiro grupo precisa ser maior. (Para comparação, o padrão $CK$ nunca se sobrepõe a si mesmo — e seu tempo médio de espera é exatamente $4$, não $6$.)

### Valores concretos

| Caras seguidas ($k$) | Fórmula $2^{k+1} - 2$ | Lançamentos esperados |
|---:|---|---:|
| 1 | $2^2 - 2$ | 2 |
| 2 | $2^3 - 2$ | 6 |
| 3 | $2^4 - 2$ | 14 |
| 5 | $2^6 - 2$ | 62 |
| 10 | $2^{11} - 2$ | 2.046 |

Para **$k = 100$**:

$$
\begin{aligned}
\mathbb{E}[T_{100}] &= 2^{101} - 2 = 2.535.301.200.456.458.802.993.406.410.750 \\
&\approx 2{,}5353 \times 10^{30}\ \text{lançamentos}.
\end{aligned}
$$

Convertendo para anos com o ano juliano de $365{,}25$ dias ($365{,}25 \times 24 \times 3.600 = 31.557.600$ segundos):

- a **$1$ lançamento/s:** $\dfrac{2^{101} - 2}{31.557.600} \approx 8{,}0339 \times 10^{22}$ anos;
- a **$10$ lançamentos/s:** $\approx 8{,}0339 \times 10^{21}$ anos;
- a **$100$ lançamentos/s:** $\approx 8{,}0339 \times 10^{20}$ anos.

---

## 14. Lei do arco-seno: ficar na frente costuma ser extremo

Imagine um jogo de soma zero com a moeda justa: cada cara soma $+1$, cada coroa soma $-1$. A posição acumulada após $t$ lançamentos é um **passeio aleatório** simétrico:

$$
S_t = (\text{número de caras até } t) - (\text{número de coroas até } t), \qquad S_0 = 0.
$$

Faça uma pergunta inocente: ao longo de $n = 1.000$ lançamentos, que fração do tempo o saldo $S_t$ passa do lado positivo (com mais caras do que coroas)?

A intuição quase universal diz "em torno de 50% do tempo, afinal a moeda é justa". A resposta real é o oposto exato — é a **lei do arco-seno** (Feller, Vol. 1, Cap. III). Para tratar os empates $S_t = 0$ de forma simétrica, seguimos a convenção de Feller: o passo $t$ conta como "do lado positivo" se $S_t > 0$ ou se o passeio chega a $S_t = 0$ vindo de $S_{t-1} > 0$.

Quando $n$ é grande, a fração $L_n / n$ do tempo passado do lado positivo segue aproximadamente a distribuição do arco-seno, cuja função de distribuição acumulada é:

$$
F(x) = \frac{2}{\pi}\arcsin(\sqrt{x}), \qquad 0 \le x \le 1,
$$

com densidade $f(x) = \dfrac{1}{\pi\sqrt{x(1 - x)}}$ em forma de **U**: altíssima perto de $0\%$ e de $100\%$, e mais baixa justamente no meio ($50\%$).

Os números surpreendem:

- A chance de passar **no máximo 10% ou pelo menos 90%** do tempo na frente é:

$$
F(0{,}10) + \bigl(1 - F(0{,}90)\bigr) = \frac{4}{\pi}\arcsin(\sqrt{0{,}10}) \approx 0{,}4097 \quad (\mathbf{40{,}97\%}).
$$

- Já a chance de passar **entre 40% e 60%** do tempo na frente é apenas:

$$
F(0{,}60) - F(0{,}40) \approx 0{,}1282 \quad (\mathbf{12{,}82\%}).
$$

- Até em um jogo curto de $2n = 100$ lançamentos, pela lei discreta exata de Feller, há **15,92%** de chance de um dos lados passar **todos os 100 lançamentos** na frente, sem nunca ficar atrás!

O motivo intuitivo é que, uma vez que o passeio se afasta do zero (digamos, $+20$), ele não sente nenhuma "força de retorno": continua dando passos $+1$ e $-1$ com a mesma chance, e pode levar centenas de lançamentos até cruzar o zero de novo.

<figure style="text-align:center; margin: 2em auto; max-width: 860px;">
  <img src="/assets/images/cara-ou-coroa-arco-seno.png" alt="Histograma em forma de U da fração do tempo passado do lado positivo em 10.000 passeios aleatórios simulados de 1.000 lançamentos, acompanhado pela curva vermelha da densidade do arco-seno 1/(π√(x(1−x))). As faixas sombreadas destacam os extremos (≤ 10% ou ≥ 90%, com 40,97% no limite) e o meio (40% a 60%, com 12,82% no limite)." style="width:100%; border-radius:10px;" />
  <figcaption class="img-caption-contrast">
    <strong>Figura 2:</strong> fração dos 1.000 lançamentos passada do lado positivo em 10.000 passeios simulados (versão em Python do código abaixo), comparada à curva teórica da lei do arco-seno. Passar quase o jogo inteiro ganhando ou perdendo é mais de três vezes mais provável do que ficar equilibrado entre 40% e 60%.
  </figcaption>
</figure>

---

## 15. Reproduzindo tudo em código (Julia, R e Python)

### Bloco 1 — Probabilidades exatas, Chebyshev e empate em 50%

As três linguagens executam as mesmas contas exatas e produzem saídas idênticas.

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

# Exemplo A: exatamente 3 caras em 5 lançamentos
p_exA = pdf(Binomial(5, 0.5), 3)

# Exemplo B: pelo menos 1 cara em 3 lançamentos (regra do complemento)
p_exB = 1 - pdf(Binomial(3, 0.5), 0)

# Exemplo C: 10 caras seguidas em 10 lançamentos
p_exC = 0.5^10

# Chebyshev vs probabilidade exata para n = 1000, eps = 0,05 (X &lt;= 450 ou X &gt;= 550)
n_cheb, eps = 1000, 0.05
cota_chebyshev = 1 / (4 * n_cheb * eps^2)
dist_1000 = Binomial(n_cheb, 0.5)
exato_chebyshev = cdf(dist_1000, 450) + ccdf(dist_1000, 549)

# Empate exato (X = 50) vs faixa próxima (45 &lt;= X &lt;= 55) em n = 100
dist_100 = Binomial(100, 0.5)
p_empate_exato = pdf(dist_100, 50)
p_empate_stirling = sqrt(2 / (pi * 100))
p_perto_50 = cdf(dist_100, 55) - cdf(dist_100, 44)

@printf("Exemplo A — P(X = 3 | n = 5):   %.4f\n", p_exA)
@printf("Exemplo B — P(X &gt;= 1 | n = 3):  %.4f\n", p_exB)
@printf("Exemplo C — P(X = 10 | n = 10): %.10f\n", p_exC)
@printf("Chebyshev (n = 1000, eps = 0,05): cota &lt;= %.4f | exato = %.6f\n",
        cota_chebyshev, exato_chebyshev)
@printf("Empate (n = 100, X = 50):         exato = %.6f | Stirling = %.6f\n",
        p_empate_exato, p_empate_stirling)
@printf("Perto de 50 (45 &lt;= X &lt;= 55):      %.4f\n", p_perto_50)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Exemplo A — P(X = 3 | n = 5):   0.3125
Exemplo B — P(X &gt;= 1 | n = 3):  0.8750
Exemplo C — P(X = 10 | n = 10): 0.0009765625
Chebyshev (n = 1000, eps = 0,05): cota &lt;= 0.1000 | exato = 0.001731
Empate (n = 100, X = 50):         exato = 0.079589 | Stirling = 0.079788
Perto de 50 (45 &lt;= X &lt;= 55):      0.7287</pre>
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
    <pre><code># Exemplo A: exatamente 3 caras em 5 lançamentos
p_exA &lt;- dbinom(3, size = 5, prob = 0.5)

# Exemplo B: pelo menos 1 cara em 3 lançamentos (regra do complemento)
p_exB &lt;- 1 - dbinom(0, size = 3, prob = 0.5)

# Exemplo C: 10 caras seguidas em 10 lançamentos
p_exC &lt;- 0.5^10

# Chebyshev vs probabilidade exata para n = 1000, eps = 0,05 (X &lt;= 450 ou X &gt;= 550)
n_cheb &lt;- 1000
eps &lt;- 0.05
cota_chebyshev &lt;- 1 / (4 * n_cheb * eps^2)
exato_chebyshev &lt;- pbinom(450, size = n_cheb, prob = 0.5) +
                   pbinom(549, size = n_cheb, prob = 0.5, lower.tail = FALSE)

# Empate exato (X = 50) vs faixa próxima (45 &lt;= X &lt;= 55) em n = 100
p_empate_exato &lt;- dbinom(50, size = 100, prob = 0.5)
p_empate_stirling &lt;- sqrt(2 / (pi * 100))
p_perto_50 &lt;- pbinom(55, size = 100, prob = 0.5) - pbinom(44, size = 100, prob = 0.5)

cat(sprintf("Exemplo A — P(X = 3 | n = 5):   %.4f\n", p_exA))
cat(sprintf("Exemplo B — P(X &gt;= 1 | n = 3):  %.4f\n", p_exB))
cat(sprintf("Exemplo C — P(X = 10 | n = 10): %.10f\n", p_exC))
cat(sprintf("Chebyshev (n = 1000, eps = 0,05): cota &lt;= %.4f | exato = %.6f\n",
            cota_chebyshev, exato_chebyshev))
cat(sprintf("Empate (n = 100, X = 50):         exato = %.6f | Stirling = %.6f\n",
            p_empate_exato, p_empate_stirling))
cat(sprintf("Perto de 50 (45 &lt;= X &lt;= 55):      %.4f\n", p_perto_50))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Exemplo A — P(X = 3 | n = 5):   0.3125
Exemplo B — P(X &gt;= 1 | n = 3):  0.8750
Exemplo C — P(X = 10 | n = 10): 0.0009765625
Chebyshev (n = 1000, eps = 0,05): cota &lt;= 0.1000 | exato = 0.001731
Empate (n = 100, X = 50):         exato = 0.079589 | Stirling = 0.079788
Perto de 50 (45 &lt;= X &lt;= 55):      0.7287</pre>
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
from scipy.stats import binom

# Exemplo A: exatamente 3 caras em 5 lançamentos
p_exA = binom.pmf(3, n=5, p=0.5)

# Exemplo B: pelo menos 1 cara em 3 lançamentos (regra do complemento)
p_exB = 1 - binom.pmf(0, n=3, p=0.5)

# Exemplo C: 10 caras seguidas em 10 lançamentos
p_exC = 0.5**10

# Chebyshev vs probabilidade exata para n = 1000, eps = 0,05 (X &lt;= 450 ou X &gt;= 550)
n_cheb, eps = 1000, 0.05
cota_chebyshev = 1 / (4 * n_cheb * eps**2)
exato_chebyshev = binom.cdf(450, n_cheb, 0.5) + binom.sf(549, n_cheb, 0.5)

# Empate exato (X = 50) vs faixa próxima (45 &lt;= X &lt;= 55) em n = 100
p_empate_exato = binom.pmf(50, n=100, p=0.5)
p_empate_stirling = math.sqrt(2 / (math.pi * 100))
p_perto_50 = binom.cdf(55, 100, 0.5) - binom.cdf(44, 100, 0.5)

print(f"Exemplo A — P(X = 3 | n = 5):   {p_exA:.4f}")
print(f"Exemplo B — P(X &gt;= 1 | n = 3):  {p_exB:.4f}")
print(f"Exemplo C — P(X = 10 | n = 10): {p_exC:.10f}")
print(f"Chebyshev (n = 1000, eps = 0,05): cota &lt;= {cota_chebyshev:.4f} | exato = {exato_chebyshev:.6f}")
print(f"Empate (n = 100, X = 50):         exato = {p_empate_exato:.6f} | Stirling = {p_empate_stirling:.6f}")
print(f"Perto de 50 (45 &lt;= X &lt;= 55):      {p_perto_50:.4f}")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">Exemplo A — P(X = 3 | n = 5):   0.3125
Exemplo B — P(X &gt;= 1 | n = 3):  0.8750
Exemplo C — P(X = 10 | n = 10): 0.0009765625
Chebyshev (n = 1000, eps = 0,05): cota &lt;= 0.1000 | exato = 0.001731
Empate (n = 100, X = 50):         exato = 0.079589 | Stirling = 0.079788
Perto de 50 (45 &lt;= X &lt;= 55):      0.7287</pre>
</div>
  </div>
</div>

### Bloco 2 — Simulação: LGN, maior sequência, tempo de espera e arco-seno

Cada linguagem usa o seu próprio gerador pseudoaleatório (mesmo com a semente `123`), por isso os números sorteados variam um pouco de uma aba para outra — mas todos concordam com os valores exatos dentro da margem esperada pelo acaso da simulação.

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

Random.seed!(123)

# 1) Lei dos Grandes Números: uma trajetória de 10.000 lançamentos
lancamentos = rand(0:1, 10_000)
println("1) Trajetória da proporção de caras (LGN):")
for n in (10, 100, 1_000, 10_000)
    p_hat = mean(@view lancamentos[1:n])
    @printf("   n = %5d: p_hat = %.4f (desvio padrão teórico = %.4f)\n",
            n, p_hat, 1 / (2 * sqrt(n)))
end

# 2) Maior sequência de caras em 1.000 lançamentos (5.000 repetições)
function maior_sequencia_caras(v)
    melhor = 0
    atual = 0
    for x in v
        atual = x == 1 ? atual + 1 : 0
        if atual &gt; melhor
            melhor = atual
        end
    end
    return melhor
end

maiores = [maior_sequencia_caras(rand(0:1, 1_000)) for _ in 1:5_000]
@printf("\n2) Maior sequência de caras em n = 1.000 (5.000 repetições):\n")
@printf("   média = %.2f (exato = 9.30) | P(&gt;= 10) = %.2f%% (exato = 38.55%%)\n",
        mean(maiores), 100 * mean(maiores .&gt;= 10))

# 3) Tempo de espera até k = 10 caras seguidas (2.000 repetições)
function espera_k_caras(k)
    passos = 0
    seguidas = 0
    while seguidas &lt; k
        passos += 1
        seguidas = rand(Bool) ? seguidas + 1 : 0
    end
    return passos
end

tempos = [espera_k_caras(10) for _ in 1:2_000]
@printf("\n3) Tempo de espera até k = 10 caras seguidas (2.000 repetições):\n")
@printf("   média = %.1f lançamentos (exato = 2046)\n", mean(tempos))

# 4) Lei do arco-seno: fração do tempo do lado positivo em 10.000 passeios de n = 1.000
n_passos = 1_000
fracoes = Vector{Float64}(undef, 10_000)
for r in eachindex(fracoes)
    s = 0
    positivos = 0
    for _ in 1:n_passos
        s_ant = s
        s += rand(Bool) ? 1 : -1
        # Convenção de Feller: passo do lado positivo se s &gt; 0, ou se chega a 0 vindo de &gt; 0
        if s &gt; 0 || (s == 0 &amp;&amp; s_ant &gt; 0)
            positivos += 1
        end
    end
    fracoes[r] = positivos / n_passos
end

extremos = 100 * mean((fracoes .&lt;= 0.10) .| (fracoes .&gt;= 0.90))
meio = 100 * mean((fracoes .&gt;= 0.40) .&amp; (fracoes .&lt;= 0.60))
@printf("\n4) Lei do arco-seno (10.000 passeios de n = 1.000):\n")
@printf("   &lt;= 10%% ou &gt;= 90%% do tempo na frente: %.2f%% (limite = 40.97%%)\n", extremos)
@printf("   entre 40%% e 60%% do tempo na frente:  %.2f%% (limite = 12.82%%)\n", meio)</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Trajetória da proporção de caras (LGN):
   n =    10: p_hat = 0.6000 (desvio padrão teórico = 0.1581)
   n =   100: p_hat = 0.5300 (desvio padrão teórico = 0.0500)
   n =  1000: p_hat = 0.5580 (desvio padrão teórico = 0.0158)
   n = 10000: p_hat = 0.5121 (desvio padrão teórico = 0.0050)

2) Maior sequência de caras em n = 1.000 (5.000 repetições):
   média = 9.26 (exato = 9.30) | P(&gt;= 10) = 37.42% (exato = 38.55%)

3) Tempo de espera até k = 10 caras seguidas (2.000 repetições):
   média = 1990.3 lançamentos (exato = 2046)

4) Lei do arco-seno (10.000 passeios de n = 1.000):
   &lt;= 10% ou &gt;= 90% do tempo na frente: 41.54% (limite = 40.97%)
   entre 40% e 60% do tempo na frente:  12.53% (limite = 12.82%)</pre>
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

# 1) Lei dos Grandes Números: uma trajetória de 10.000 lançamentos
lancamentos &lt;- rbinom(10000, size = 1, prob = 0.5)
cat("1) Trajetória da proporção de caras (LGN):\n")
for (n in c(10, 100, 1000, 10000)) {
  p_hat &lt;- mean(lancamentos[1:n])
  cat(sprintf("   n = %5d: p_hat = %.4f (desvio padrão teórico = %.4f)\n",
              n, p_hat, 1 / (2 * sqrt(n))))
}

# 2) Maior sequência de caras em 1.000 lançamentos (5.000 repetições)
maior_sequencia_caras &lt;- function(v) {
  r &lt;- rle(v)
  caras &lt;- r$lengths[r$values == 1]
  if (length(caras) == 0) 0L else max(caras)
}

maiores &lt;- replicate(5000, maior_sequencia_caras(rbinom(1000, 1, 0.5)))
cat("\n2) Maior sequência de caras em n = 1.000 (5.000 repetições):\n")
cat(sprintf("   média = %.2f (exato = 9.30) | P(&gt;= 10) = %.2f%% (exato = 38.55%%)\n",
            mean(maiores), 100 * mean(maiores &gt;= 10)))

# 3) Tempo de espera até k = 10 caras seguidas (2.000 repetições)
espera_k_caras &lt;- function(k) {
  passos &lt;- 0L
  seguidas &lt;- 0L
  while (seguidas &lt; k) {
    bloco &lt;- rbinom(2048, 1, 0.5)
    for (x in bloco) {
      passos &lt;- passos + 1L
      seguidas &lt;- if (x == 1L) seguidas + 1L else 0L
      if (seguidas == k) return(passos)
    }
  }
}

tempos &lt;- replicate(2000, espera_k_caras(10L))
cat("\n3) Tempo de espera até k = 10 caras seguidas (2.000 repetições):\n")
cat(sprintf("   média = %.1f lançamentos (exato = 2046)\n", mean(tempos)))

# 4) Lei do arco-seno: fração do tempo do lado positivo em 10.000 passeios de n = 1.000
n_passos &lt;- 1000L
n_sim &lt;- 10000L
passos &lt;- matrix(sample(c(-1L, 1L), n_passos * n_sim, replace = TRUE),
                 nrow = n_passos, ncol = n_sim)
s &lt;- apply(passos, 2, cumsum)
s_ant &lt;- rbind(0L, s[-n_passos, , drop = FALSE])
# Convenção de Feller: passo do lado positivo se s &gt; 0, ou se chega a 0 vindo de &gt; 0
positivos &lt;- (s &gt; 0L) | (s == 0L &amp; s_ant &gt; 0L)
fracoes &lt;- colMeans(positivos)

extremos &lt;- 100 * mean(fracoes &lt;= 0.10 | fracoes &gt;= 0.90)
meio &lt;- 100 * mean(fracoes &gt;= 0.40 &amp; fracoes &lt;= 0.60)
cat("\n4) Lei do arco-seno (10.000 passeios de n = 1.000):\n")
cat(sprintf("   &lt;= 10%% ou &gt;= 90%% do tempo na frente: %.2f%% (limite = 40.97%%)\n", extremos))
cat(sprintf("   entre 40%% e 60%% do tempo na frente:  %.2f%% (limite = 12.82%%)\n", meio))</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Trajetória da proporção de caras (LGN):
   n =    10: p_hat = 0.6000 (desvio padrão teórico = 0.1581)
   n =   100: p_hat = 0.4700 (desvio padrão teórico = 0.0500)
   n =  1000: p_hat = 0.4930 (desvio padrão teórico = 0.0158)
   n = 10000: p_hat = 0.4943 (desvio padrão teórico = 0.0050)

2) Maior sequência de caras em n = 1.000 (5.000 repetições):
   média = 9.34 (exato = 9.30) | P(&gt;= 10) = 39.16% (exato = 38.55%)

3) Tempo de espera até k = 10 caras seguidas (2.000 repetições):
   média = 2071.4 lançamentos (exato = 2046)

4) Lei do arco-seno (10.000 passeios de n = 1.000):
   &lt;= 10% ou &gt;= 90% do tempo na frente: 40.36% (limite = 40.97%)
   entre 40% e 60% do tempo na frente:  13.13% (limite = 12.82%)</pre>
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

# 1) Lei dos Grandes Números: uma trajetória de 10.000 lançamentos
lancamentos = rng.integers(0, 2, size=10_000)
print("1) Trajetória da proporção de caras (LGN):")
for n in (10, 100, 1_000, 10_000):
    p_hat = lancamentos[:n].mean()
    print(f"   n = {n:5d}: p_hat = {p_hat:.4f} (desvio padrão teórico = {1 / (2 * np.sqrt(n)):.4f})")

# 2) Maior sequência de caras em 1.000 lançamentos (5.000 repetições)
def maior_sequencia_caras(v):
    # Posições onde há coroa (0) separam os blocos consecutivos de caras (1)
    zeros = np.flatnonzero(np.concatenate(([0], v, [0])) == 0)
    return int(np.diff(zeros).max() - 1)

amostras = rng.integers(0, 2, size=(5_000, 1_000))
maiores = np.array([maior_sequencia_caras(linha) for linha in amostras])
print("\n2) Maior sequência de caras em n = 1.000 (5.000 repetições):")
print(f"   média = {maiores.mean():.2f} (exato = 9.30) | P(&gt;= 10) = {100 * (maiores &gt;= 10).mean():.2f}% (exato = 38.55%)")

# 3) Tempo de espera até k = 10 caras seguidas (2.000 repetições)
def espera_k_caras(k, rng):
    passos = 0
    seguidas = 0
    while seguidas &lt; k:
        for x in rng.integers(0, 2, size=2048):
            passos += 1
            seguidas = seguidas + 1 if x == 1 else 0
            if seguidas == k:
                return passos

tempos = np.array([espera_k_caras(10, rng) for _ in range(2_000)])
print("\n3) Tempo de espera até k = 10 caras seguidas (2.000 repetições):")
print(f"   média = {tempos.mean():.1f} lançamentos (exato = 2046)")

# 4) Lei do arco-seno: fração do tempo do lado positivo em 10.000 passeios de n = 1.000
n_passos, n_sim = 1_000, 10_000
passos = rng.choice([-1, 1], size=(n_sim, n_passos))
s = np.cumsum(passos, axis=1)
s_ant = np.hstack([np.zeros((n_sim, 1), dtype=int), s[:, :-1]])
# Convenção de Feller: passo do lado positivo se s &gt; 0, ou se chega a 0 vindo de &gt; 0
positivos = (s &gt; 0) | ((s == 0) &amp; (s_ant &gt; 0))
fracoes = positivos.mean(axis=1)

extremos = 100 * np.mean((fracoes &lt;= 0.10) | (fracoes &gt;= 0.90))
meio = 100 * np.mean((fracoes &gt;= 0.40) &amp; (fracoes &lt;= 0.60))
print("\n4) Lei do arco-seno (10.000 passeios de n = 1.000):")
print(f"   &lt;= 10% ou &gt;= 90% do tempo na frente: {extremos:.2f}% (limite = 40.97%)")
print(f"   entre 40% e 60% do tempo na frente:  {meio:.2f}% (limite = 12.82%)")</code></pre>
  </div>
</div>
<div class="code-output">
  <div class="code-output-header"># Saída</div>
  <pre style="overflow-x: auto; font-size: 0.9em;">1) Trajetória da proporção de caras (LGN):
   n =    10: p_hat = 0.3000 (desvio padrão teórico = 0.1581)
   n =   100: p_hat = 0.4500 (desvio padrão teórico = 0.0500)
   n =  1000: p_hat = 0.4770 (desvio padrão teórico = 0.0158)
   n = 10000: p_hat = 0.4934 (desvio padrão teórico = 0.0050)

2) Maior sequência de caras em n = 1.000 (5.000 repetições):
   média = 9.30 (exato = 9.30) | P(&gt;= 10) = 38.56% (exato = 38.55%)

3) Tempo de espera até k = 10 caras seguidas (2.000 repetições):
   média = 2011.9 lançamentos (exato = 2046)

4) Lei do arco-seno (10.000 passeios de n = 1.000):
   &lt;= 10% ou &gt;= 90% do tempo na frente: 41.99% (limite = 40.97%)
   entre 40% e 60% do tempo na frente:  12.82% (limite = 12.82%)</pre>
</div>
  </div>
</div>

---

## 16. O que dá errado na prática: limites do modelo

Tudo o que calculamos acima depende de duas hipóteses ideais: **$p = 1/2$ exato** e **independência** entre lançamentos. Em uma moeda física lançada com o polegar e aparada na mão, o modelo é uma ótima aproximação — mas não é literal:

- **Viés dinâmico da face inicial:** Diaconis, Holmes e Montgomery (2007) modelaram a física do lançamento e mostraram que, por causa da precessão (o leve "bamboleio" do eixo de rotação), uma moeda tende a passar um pouco mais de tempo no ar com a face que começou voltada para cima, prevendo uma chance próxima de **51%** de cair no mesmo lado em que partiu.
- **Evidência empírica:** Bartoš e colaboradores (2025) testaram essa previsão em **350.757 lançamentos** registrados por dezenas de participantes e encontraram **50,8%** de pousos na mesma face inicial (enquanto a proporção geral de cara vs. coroa ficou equilibrada quando a face inicial variava).
- **Independência quebrada:** se o lançador sempre começa com a mesma face para cima ou controla a força do impulso, o modelo i.i.d. com $p = 1/2$ deixa de valer. Um detalhe prático resolve quase tudo: não olhar qual face está para cima antes de lançar, ou sortear a face inicial.

---

## 17. Resumo

- Cada lançamento justo é uma $\text{Bernoulli}(1/2)$ com média $1/2$ e variância $1/4$; a contagem $X$ em $n$ lançamentos independentes é $\text{Binomial}(n;\, 1/2)$ com $P(X = k) = \binom{n}{k}/2^n$.
- A proporção $\hat p_n = X/n$ tem média $1/2$ e desvio padrão $1/(2\sqrt{n})$: ela se aproxima de $0{,}5$ pela Lei dos Grandes Números (demonstrada em poucas linhas por Chebyshev), mas o empate exato $X = n/2$ fica cada vez mais raro ($\approx \sqrt{2/(\pi n)}$; 7,96% para $n = 100$).
- Sequências longas são normais e não violam a independência nem a LGN: o maior bloco de caras em $n$ lançamentos cresce na escala de $\log_2 n$ (média exata de $5{,}99$ em $n = 100$ e $9{,}30$ em $n = 1.000$).
- O tempo médio de espera até $k$ caras seguidas sem reiniciar é $\mathbb{E}[T_k] = 2^{k+1} - 2$ ($2.046$ lançamentos para $k = 10$; cerca de $2{,}54 \times 10^{30}$ para $k = 100$).
- Pela lei do arco-seno, num passeio aleatório longo, passar quase o tempo todo na frente ou atrás ($\le 10\%$ ou $\ge 90\%$: $40{,}97\%$) é mais de três vezes mais provável do que ficar equilibrado entre $40\%$ e $60\%$ ($12{,}82\%$).

---

## 18. Referências

- Feller, W. (1968). *An Introduction to Probability Theory and Its Applications*, Vol. 1. 3ª ed. Wiley. (Cap. III: *Fluctuations in Coin Tossing and Random Walks*, lei do arco-seno; Cap. XIII, §7: *Application to the Theory of Success Runs*, tempo de espera para sequências.)
- Schilling, M. F. (1990). The Longest Run of Heads. *The College Mathematics Journal*, 21(3), 196–207. [https://doi.org/10.1080/07468342.1990.11973306](https://doi.org/10.1080/07468342.1990.11973306)
- Diaconis, P., Holmes, S., & Montgomery, R. (2007). Dynamical Bias in the Coin Toss. *SIAM Review*, 49(2), 211–235. [https://doi.org/10.1137/S0036144504446436](https://doi.org/10.1137/S0036144504446436)
- Bartoš, F. et al. (2025). Fair Coins Tend to Land on the Same Side They Started: Evidence from 350,757 Flips. *Journal of the American Statistical Association*. [https://doi.org/10.1080/01621459.2025.2516210](https://doi.org/10.1080/01621459.2025.2516210)
