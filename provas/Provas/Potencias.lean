import Mathlib

/-!
# Potências — regras de potenciação

Páginas: matematica-basica/potencias.html e en/elementary-math/exponents.html.

Na página, os expoentes são números inteiros (…, −2, −1, 0, 1, 2, …) e, quando
algum expoente é zero ou negativo, a base é diferente de zero. Em Lean, a
potência de expoente inteiro é `zpow` (escrita `a ^ m` com `m : ℤ`).

Observação: em Lean, 0⁻¹ = 0 por convenção, então algumas igualdades valem
mesmo com base zero. Os enunciados abaixo mantêm a hipótese a ≠ 0 que a página
diz, para serem exatamente o que a página afirma.
-/

namespace Provas.Potencias

/-! ## Regras que valem -/

/-- Produto de mesma base: a^m · a^n = a^(m+n), com a ≠ 0 e m, n inteiros. -/
theorem produto_mesma_base (a : ℝ) (ha : a ≠ 0) (m n : ℤ) :
    a ^ m * a ^ n = a ^ (m + n) :=
  (zpow_add₀ ha m n).symm

/-- Com expoentes naturais (0, 1, 2, …), a regra do produto vale para qualquer
base, inclusive 0. -/
theorem produto_mesma_base_nat (a : ℝ) (m n : ℕ) :
    a ^ m * a ^ n = a ^ (m + n) :=
  (pow_add a m n).symm

/-- Com expoentes naturais, a potência de potência vale para qualquer base. -/
theorem potencia_de_potencia_nat (a : ℝ) (m n : ℕ) : (a ^ m) ^ n = a ^ (m * n) :=
  (pow_mul a m n).symm

/-- Com expoente natural, a potência de um produto vale para quaisquer a e b. -/
theorem potencia_do_produto_nat (a b : ℝ) (n : ℕ) : (a * b) ^ n = a ^ n * b ^ n :=
  mul_pow a b n

-- Com expoentes naturais, o quociente já pede base ≠ 0: com a = 0, 0²/0¹ é 0/0.
/-- Quociente de mesma base: a^m / a^n = a^(m−n), com a ≠ 0. -/
theorem quociente_mesma_base (a : ℝ) (ha : a ≠ 0) (m n : ℤ) :
    a ^ m / a ^ n = a ^ (m - n) :=
  (zpow_sub₀ ha m n).symm

/-- Expoente zero: a^0 = 1, com a ≠ 0. -/
theorem expoente_zero (a : ℝ) (_ha : a ≠ 0) : a ^ (0 : ℤ) = 1 :=
  zpow_zero a

/-- O argumento da página para a^0 = 1: a^m / a^m é 1 (número dividido por
ele mesmo) e, pela regra do quociente, é a^(m−m) = a^0. -/
theorem expoente_zero_pelo_quociente (a : ℝ) (ha : a ≠ 0) (m : ℤ) :
    a ^ m / a ^ m = 1 ∧ a ^ m / a ^ m = a ^ (0 : ℤ) := by
  refine ⟨div_self (zpow_ne_zero m ha), ?_⟩
  rw [quociente_mesma_base a ha, sub_self]

/-- Exercício 6: 7³ ÷ 7³ = 1 = 7⁰. -/
theorem exercicio_sete_zero : (7 : ℝ) ^ (3 : ℤ) / 7 ^ (3 : ℤ) = 7 ^ (0 : ℤ) := by
  norm_num

/-- Expoente negativo: a^(−n) = 1/a^n, com a ≠ 0. -/
theorem expoente_negativo (a : ℝ) (_ha : a ≠ 0) (n : ℤ) :
    a ^ (-n) = 1 / a ^ n := by
  rw [zpow_neg, one_div]

/-- Expoente negativo não deixa o número negativo: se a > 0, a^(−n) > 0. -/
theorem expoente_negativo_positivo (a : ℝ) (ha : 0 < a) (n : ℤ) :
    0 < a ^ (-n) :=
  zpow_pos ha (-n)

/-- Potência de potência: (a^m)^n = a^(m·n), com a ≠ 0. -/
theorem potencia_de_potencia (a : ℝ) (_ha : a ≠ 0) (m n : ℤ) :
    (a ^ m) ^ n = a ^ (m * n) :=
  (zpow_mul a m n).symm

/-- Potência de um produto: (a·b)^n = a^n · b^n, com a, b ≠ 0. -/
theorem potencia_do_produto (a b : ℝ) (_ha : a ≠ 0) (_hb : b ≠ 0) (n : ℤ) :
    (a * b) ^ n = a ^ n * b ^ n :=
  mul_zpow a b n

/-- Potência de uma fração: (a/b)^n = a^n / b^n, com a, b ≠ 0. -/
theorem potencia_da_fracao (a b : ℝ) (_ha : a ≠ 0) (_hb : b ≠ 0) (n : ℤ) :
    (a / b) ^ n = a ^ n / b ^ n :=
  div_zpow a b n

/-- Fração com expoente negativo: (a/b)^(−n) = (b/a)^n, com a, b ≠ 0. -/
theorem fracao_expoente_negativo (a b : ℝ) (_ha : a ≠ 0) (_hb : b ≠ 0) (n : ℤ) :
    (a / b) ^ (-n) = (b / a) ^ n := by
  rw [zpow_neg, ← inv_zpow, inv_div]

/-- Os exemplos numéricos da página. -/
theorem exemplos_da_pagina :
    (2 : ℝ) ^ 3 * 2 ^ 2 = 2 ^ 5 ∧
    (2 : ℝ) ^ (-3 : ℤ) = 1 / 8 ∧
    ((2 : ℝ) ^ 3) ^ 2 = 2 ^ 6 ∧
    ((2 : ℝ) * 3) ^ 2 = 2 ^ 2 * 3 ^ 2 ∧
    ((3 : ℝ) / 4) ^ (-2 : ℤ) = 16 / 9 ∧
    (-2 : ℝ) ^ (-3 : ℤ) = -1 / 8 := by
  norm_num

/-! ## Base negativa -/

/-- Expoente par: (−a)^n = a^n. Vale para qualquer a e n natural par. -/
theorem base_negativa_par (a : ℝ) (n : ℕ) (hn : Even n) : (-a) ^ n = a ^ n :=
  hn.neg_pow a

/-- Expoente ímpar: (−a)^n = −a^n. -/
theorem base_negativa_impar (a : ℝ) (n : ℕ) (hn : Odd n) : (-a) ^ n = -a ^ n :=
  hn.neg_pow a

/-- A mesma regra com expoente inteiro (inclusive negativo), base ≠ 0. -/
theorem base_negativa_par_int (a : ℝ) (_ha : a ≠ 0) (n : ℤ) (hn : Even n) :
    (-a) ^ n = a ^ n :=
  hn.neg_zpow a

theorem base_negativa_impar_int (a : ℝ) (_ha : a ≠ 0) (n : ℤ) (hn : Odd n) :
    (-a) ^ n = -a ^ n :=
  hn.neg_zpow a

/-- −a² é −(a²), e (−a)² = a². Para a ≠ 0, os dois são diferentes. -/
theorem menos_a_quadrado (a : ℝ) (ha : a ≠ 0) : (-a) ^ 2 = a ^ 2 ∧ -(a ^ 2) ≠ (-a) ^ 2 := by
  refine ⟨by ring, ?_⟩
  have : 0 < a ^ 2 := by positivity
  nlinarith

/-- Os números da página: −3² = −9, (−3)² = 9, (−2)⁴ = 16, −2⁴ = −16. -/
theorem exemplos_sinal :
    -((3 : ℝ) ^ 2) = -9 ∧ (-3 : ℝ) ^ 2 = 9 ∧ (-2 : ℝ) ^ 4 = 16 ∧ -((2 : ℝ) ^ 4) = -16 := by
  norm_num

/-! ## O que não vale (contraexemplos) -/

/-- (a + b)^n ≠ a^n + b^n em geral: (2 + 3)² = 25, mas 2² + 3² = 13. -/
theorem potencia_da_soma_falha : ((2 : ℝ) + 3) ^ 2 ≠ 2 ^ 2 + 3 ^ 2 := by norm_num

/-- O termo que falta: (a + b)² = a² + 2ab + b². -/
theorem quadrado_da_soma (a b : ℝ) : (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by ring

/-- a^m + a^n ≠ a^(m+n) em geral: 2³ + 2² = 12, mas 2⁵ = 32. -/
theorem soma_de_potencias_falha : (2 : ℝ) ^ 3 + 2 ^ 2 ≠ 2 ^ (3 + 2) := by norm_num

/-- a^m · a^n ≠ a^(m·n) em geral: 2³ · 2² = 32, mas 2⁶ = 64. -/
theorem multiplicar_expoentes_falha : (2 : ℝ) ^ 3 * 2 ^ 2 ≠ 2 ^ (3 * 2) := by norm_num

/-! ## Casos especiais -/

/-- 0^n = 0 para n > 0. -/
theorem zero_elevado (n : ℕ) (hn : 0 < n) : (0 : ℝ) ^ n = 0 :=
  zero_pow hn.ne'

/-- 1^n = 1 para todo n inteiro, inclusive negativo. -/
theorem um_elevado (n : ℤ) : (1 : ℝ) ^ n = 1 := one_zpow n

/-- (−1)^n vale +1 com n par e −1 com n ímpar. -/
theorem menos_um_elevado (n : ℤ) :
    (Even n → (-1 : ℝ) ^ n = 1) ∧ (Odd n → (-1 : ℝ) ^ n = -1) :=
  ⟨fun h => by rw [h.neg_zpow, one_zpow], fun h => by rw [h.neg_zpow, one_zpow]⟩

/-! ## Notação científica -/

/-- Todo número diferente de zero se escreve como m · 10^k, com 1 ≤ |m| < 10 e
k inteiro. -/
theorem notacao_cientifica_existe (x : ℝ) (hx : x ≠ 0) :
    ∃ (m : ℝ) (k : ℤ), 1 ≤ |m| ∧ |m| < 10 ∧ x = m * 10 ^ k := by
  have hax : 0 < |x| := abs_pos.mpr hx
  set k := Int.log 10 |x|
  have h1 : (10 : ℝ) ^ k ≤ |x| := Int.zpow_log_le_self (by norm_num) hax
  have h2 : |x| < (10 : ℝ) ^ (k + 1) := Int.lt_zpow_succ_log_self (by norm_num) |x|
  have hp : (0 : ℝ) < 10 ^ k := zpow_pos (by norm_num) k
  refine ⟨x / 10 ^ k, k, ?_, ?_, ?_⟩
  · rw [abs_div, abs_of_pos hp, le_div_iff₀ hp, one_mul]
    exact h1
  · rw [abs_div, abs_of_pos hp, div_lt_iff₀ hp]
    rw [zpow_add_one₀ (by norm_num)] at h2
    linarith
  · field_simp

/-- E a escrita é única: se m · 10^k = m' · 10^k' com 1 ≤ |m|, |m'| < 10,
então k = k' (e, portanto, m = m'). -/
theorem notacao_cientifica_unica (m m' : ℝ) (k k' : ℤ)
    (hm1 : 1 ≤ |m|) (hm2 : |m| < 10) (hm1' : 1 ≤ |m'|) (hm2' : |m'| < 10)
    (h : m * 10 ^ k = m' * 10 ^ k') : k = k' ∧ m = m' := by
  -- Os dois lados têm o mesmo valor absoluto, que fica em [10^k, 10^(k+1)).
  have hp : ∀ j : ℤ, (0 : ℝ) < 10 ^ j := fun j => zpow_pos (by norm_num) j
  have habs : |m| * 10 ^ k = |m'| * 10 ^ k' := by
    have := congrArg abs h
    rwa [abs_mul, abs_mul, abs_of_pos (hp k), abs_of_pos (hp k')] at this
  -- |m|·10^k fica entre 10^k (inclusive) e 10^(k+1) (exclusive).
  have lim : ∀ (u : ℝ) (j : ℤ), 1 ≤ |u| → |u| < 10 →
      (10 : ℝ) ^ j ≤ |u| * 10 ^ j ∧ |u| * 10 ^ j < 10 ^ (j + 1) := by
    intro u j hu1 hu2
    have := hp j
    rw [zpow_add_one₀ (by norm_num)]
    constructor <;> nlinarith
  obtain ⟨a1, a2⟩ := lim m k hm1 hm2
  obtain ⟨b1, b2⟩ := lim m' k' hm1' hm2'
  rw [habs] at a1 a2
  -- 10^k < 10^(k'+1) e 10^k' < 10^(k+1): logo k < k' + 1 e k' < k + 1.
  have c1 : k < k' + 1 := (zpow_lt_zpow_iff_right₀ (by norm_num : (1 : ℝ) < 10)).mp (by linarith)
  have c2 : k' < k + 1 := (zpow_lt_zpow_iff_right₀ (by norm_num : (1 : ℝ) < 10)).mp (by linarith)
  have hk : k = k' := by omega
  subst hk
  exact ⟨rfl, mul_right_cancel₀ (hp k).ne' h⟩

/-- Exercício 7: 0,00052 = 5,2 × 10⁻⁴. -/
theorem exercicio_cientifica : (0.00052 : ℝ) = 5.2 * 10 ^ (-4 : ℤ) := by norm_num

/-! ## Exemplo resolvido -/

/-- No nível n, capacidade 2^(n−1) e preço 1024 · 2^(1−n): o custo do nível é
sempre 1024, qualquer que seja o inteiro n. -/
theorem custo_do_nivel (n : ℤ) :
    (2 : ℝ) ^ (n - 1) * (1024 * 2 ^ (1 - n)) = 1024 := by
  rw [mul_left_comm, ← zpow_add₀ (by norm_num : (2 : ℝ) ≠ 0)]
  simp

/-- Nos 5 primeiros níveis: 5 × 1024 = 5120. -/
theorem custo_cinco_niveis :
    ∑ n ∈ Finset.Icc (1 : ℤ) 5, (2 : ℝ) ^ (n - 1) * (1024 * 2 ^ (1 - n)) = 5120 := by
  simp only [custo_do_nivel]
  simp
  norm_num

end Provas.Potencias
