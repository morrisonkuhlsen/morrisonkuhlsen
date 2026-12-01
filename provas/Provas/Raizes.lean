import Mathlib

/-!
# Raízes — regras de radiciação

Páginas: matematica-basica/raizes.html e en/elementary-math/roots.html.

A raiz quadrada é `Real.sqrt` (√). A raiz de índice n de um número a ≥ 0 é
escrita como a potência a^(1/n), com expoente real (`Real.rpow`); a página
afirma justamente que as duas coisas são a mesma, e o primeiro bloco prova que
a^(1/n) é o único número não negativo cuja n-ésima potência é a.

Observação: em Lean, √x = 0 para x < 0, por convenção. Os enunciados abaixo
mantêm as hipóteses que a página diz (a ≥ 0, b > 0 etc.), para serem
exatamente o que a página afirma.
-/

namespace Provas.Raizes

open Real

/-! ## O que é a raiz -/

/-- √a é o número **não negativo** cujo quadrado é a, e é o único. -/
theorem raiz_quadrada_definicao (a : ℝ) (ha : 0 ≤ a) :
    0 ≤ √a ∧ (√a) ^ 2 = a ∧ ∀ y : ℝ, 0 ≤ y → y ^ 2 = a → y = √a := by
  refine ⟨sqrt_nonneg a, sq_sqrt ha, fun y hy h => ?_⟩
  rw [← h, sqrt_sq hy]

/-- Sem o "não negativo", a definição não escolhe um número só: 3² = (−3)² = 9. -/
theorem dois_numeros_com_quadrado_nove : (3 : ℝ) ^ 2 = 9 ∧ (-3 : ℝ) ^ 2 = 9 := by norm_num

/-- Raiz de índice n (n ≥ 1) como potência: a^(1/n) é não negativo, sua
n-ésima potência é a, e é o único número não negativo com essa propriedade. -/
theorem raiz_n_como_potencia (a : ℝ) (ha : 0 ≤ a) (n : ℕ) (hn : n ≠ 0) :
    0 ≤ a ^ (1 / (n : ℝ)) ∧ (a ^ (1 / (n : ℝ))) ^ n = a ∧
    ∀ y : ℝ, 0 ≤ y → y ^ n = a → y = a ^ (1 / (n : ℝ)) := by
  refine ⟨rpow_nonneg ha _, ?_, fun y hy h => ?_⟩
  · rw [one_div, rpow_inv_natCast_pow ha hn]
  · rw [← h, one_div, pow_rpow_inv_natCast hy hn]

/-- A raiz quadrada é o caso n = 2: √a = a^(1/2). -/
theorem raiz_quadrada_eh_potencia (a : ℝ) (_ha : 0 ≤ a) : √a = a ^ (1 / (2 : ℝ)) := by
  rw [sqrt_eq_rpow, one_div]

/-! ## Regras da raiz quadrada -/

/-- Produto: √(a·b) = √a · √b, com a ≥ 0 e b ≥ 0. -/
theorem raiz_do_produto (a b : ℝ) (ha : 0 ≤ a) (_hb : 0 ≤ b) :
    √(a * b) = √a * √b :=
  sqrt_mul ha b

/-- Quociente: √(a/b) = √a / √b, com a ≥ 0 e b > 0. -/
theorem raiz_do_quociente (a b : ℝ) (ha : 0 ≤ a) (_hb : 0 < b) :
    √(a / b) = √a / √b :=
  sqrt_div ha b

/-- Tirar um fator: √(k²·a) = k·√a, com k ≥ 0 e a ≥ 0. -/
theorem tirar_fator (k a : ℝ) (hk : 0 ≤ k) (_ha : 0 ≤ a) :
    √(k ^ 2 * a) = k * √a := by
  rw [sqrt_mul (sq_nonneg k), sqrt_sq hk]

/-- Raiz do quadrado: √(x²) = |x|, para qualquer x real. -/
theorem raiz_do_quadrado (x : ℝ) : √(x ^ 2) = |x| := sqrt_sq_eq_abs x

/-- Quadrado da raiz: (√a)² = a, com a ≥ 0. -/
theorem quadrado_da_raiz (a : ℝ) (ha : 0 ≤ a) : (√a) ^ 2 = a := sq_sqrt ha

/-! ## Raiz de índice n -/

/-- Potência dentro da raiz: (a^m)^(1/n) = a^(m/n), com a ≥ 0. -/
theorem potencia_dentro_da_raiz (a : ℝ) (ha : 0 ≤ a) (m n : ℕ) :
    (a ^ m) ^ (1 / (n : ℝ)) = a ^ ((m : ℝ) / n) := by
  rw [← rpow_natCast, ← rpow_mul ha, mul_one_div]

/-- Produto com índice n: (a·b)^(1/n) = a^(1/n) · b^(1/n), com a, b ≥ 0. -/
theorem raiz_n_do_produto (a b : ℝ) (ha : 0 ≤ a) (hb : 0 ≤ b) (n : ℕ) :
    (a * b) ^ (1 / (n : ℝ)) = a ^ (1 / (n : ℝ)) * b ^ (1 / (n : ℝ)) :=
  mul_rpow ha hb

/-- Quociente com índice n: (a/b)^(1/n) = a^(1/n) / b^(1/n), com a ≥ 0 e b > 0. -/
theorem raiz_n_do_quociente (a b : ℝ) (ha : 0 ≤ a) (hb : 0 < b) (n : ℕ) :
    (a / b) ^ (1 / (n : ℝ)) = a ^ (1 / (n : ℝ)) / b ^ (1 / (n : ℝ)) :=
  div_rpow ha hb.le _

/-- Com índice ímpar, o produto vale também com números negativos: se
x^n = a e y^n = b, então (x·y)^n = a·b, e a raiz ímpar de a·b é x·y
(raiz ímpar é única, ver `indice_impar`). -/
theorem raiz_impar_do_produto (x y : ℝ) (n : ℕ) : (x * y) ^ n = x ^ n * y ^ n := mul_pow x y n

/-- Raiz de raiz: (a^(1/q))^(1/p) = a^(1/(p·q)), com a ≥ 0. -/
theorem raiz_de_raiz (a : ℝ) (ha : 0 ≤ a) (p q : ℕ) :
    (a ^ (1 / (q : ℝ))) ^ (1 / (p : ℝ)) = a ^ (1 / ((p : ℝ) * q)) := by
  rw [← rpow_mul ha]
  congr 1
  rw [one_div_mul_one_div, mul_comm]

/-- O caso da página: √(√a) = a^(1/4). -/
theorem raiz_de_raiz_quadrada (a : ℝ) (ha : 0 ≤ a) : √(√a) = a ^ (1 / (4 : ℝ)) := by
  rw [sqrt_eq_rpow, sqrt_eq_rpow, ← rpow_mul ha]
  norm_num

/-- Índice par: |x| é o único número não negativo cuja n-ésima potência é xⁿ. -/
theorem indice_par (x : ℝ) (n : ℕ) (hn : Even n) (hn0 : n ≠ 0) :
    0 ≤ |x| ∧ |x| ^ n = x ^ n ∧ ∀ y : ℝ, 0 ≤ y → y ^ n = x ^ n → y = |x| := by
  refine ⟨abs_nonneg x, hn.pow_abs x, fun y hy h => ?_⟩
  rw [← hn.pow_abs x] at h
  exact (pow_left_inj₀ hy (abs_nonneg x) hn0).mp h

/-- Índice ímpar: x é o único número real cuja n-ésima potência é xⁿ (o sinal volta). -/
theorem indice_impar (x : ℝ) (n : ℕ) (hn : Odd n) :
    ∀ y : ℝ, y ^ n = x ^ n → y = x :=
  fun _ h => hn.pow_inj.mp h

/-- O exemplo da página: ∛(−8) = −2, isto é, −2 é o único real com cubo −8. -/
theorem raiz_cubica_de_menos_oito : ∀ y : ℝ, y ^ 3 = -8 → y = -2 := by
  intro y h
  have : y ^ 3 = (-2) ^ 3 := by rw [h]; norm_num
  exact (Odd.pow_inj (by decide : Odd 3)).mp this

/-- Os exemplos do texto: ⁴√16 = 2 (índice par, resultado não negativo) e
∛(−8 · 27) = −6 = ∛(−8) · ∛27 (índice ímpar, com negativo). -/
theorem exemplos_indice :
    (16 : ℝ) ^ (1 / (4 : ℝ)) = 2 ∧
    (∀ y : ℝ, y ^ 3 = -8 * 27 → y = -6) ∧ (-2 : ℝ) * 3 = -6 ∧ (-2 : ℝ) ^ 3 = -8 ∧ (3 : ℝ) ^ 3 = 27 := by
  refine ⟨?_, fun y h => ?_, by norm_num, by norm_num, by norm_num⟩
  · rw [show (16 : ℝ) = 2 ^ (4 : ℝ) by norm_num, ← rpow_mul (by norm_num)]
    norm_num
  · have : y ^ 3 = (-6) ^ 3 := by rw [h]; norm_num
    exact (Odd.pow_inj (by decide : Odd 3)).mp this

/-- Exemplo resolvido: √50 = 5√2, e 7,07² < 50 < 7,08². -/
theorem exemplo_terreno :
    √(50 : ℝ) = 5 * √2 ∧ (7.07 : ℝ) ^ 2 < 50 ∧ (50 : ℝ) < 7.08 ^ 2 ∧
    4 * (5 * √(2 : ℝ)) = 20 * √2 := by
  refine ⟨?_, by norm_num, by norm_num, by ring⟩
  rw [show (50 : ℝ) = 5 ^ 2 * 2 by norm_num, tirar_fator 5 2 (by norm_num) (by norm_num)]

/-! ## Armadilhas -/

/-- Raiz da soma: com a, b > 0, √(a + b) < √a + √b (nunca são iguais). -/
theorem raiz_da_soma_menor (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    √(a + b) < √a + √b := by
  have hsa := sqrt_pos.mpr ha
  have hsb := sqrt_pos.mpr hb
  rw [sqrt_lt' (by positivity)]
  nlinarith [sq_sqrt ha.le, sq_sqrt hb.le, mul_pos hsa hsb]

/-- Raiz da diferença: com a ≥ b ≥ 0, √(a − b) = √a − √b só quando b = 0 ou
a = b. A página usa b ≥ 1, então a única coincidência é a = b. -/
theorem raiz_da_diferenca (a b : ℝ) (hb : 0 ≤ b) (hab : b ≤ a) :
    √(a - b) = √a - √b ↔ b = 0 ∨ a = b := by
  have ha : 0 ≤ a := hb.trans hab
  have hsa := sqrt_nonneg a
  have hsb := sqrt_nonneg b
  have hle : √b ≤ √a := sqrt_le_sqrt hab
  constructor
  · intro h
    -- Elevando ao quadrado: a − b = a − 2√a√b + b, logo √b(√a − √b) = 0.
    have h2 : (√(a - b)) ^ 2 = (√a - √b) ^ 2 := by rw [h]
    rw [sq_sqrt (by linarith)] at h2
    have hprod : √b * (√a - √b) = 0 := by nlinarith [sq_sqrt ha, sq_sqrt hb]
    rcases mul_eq_zero.mp hprod with h0 | h0
    · left; rwa [sqrt_eq_zero hb] at h0
    · right
      have : √a = √b := by linarith
      have := congrArg (· ^ 2) this
      simp only [sq_sqrt ha, sq_sqrt hb] at this
      exact this
  · rintro (h0 | h0)
    · subst h0; simp
    · subst h0; simp

/-- Pitágoras: com catetos a, b > 0, a hipotenusa √(a² + b²) é menor que a + b. -/
theorem hipotenusa_menor (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    √(a ^ 2 + b ^ 2) < a + b := by
  rw [sqrt_lt' (by positivity)]
  nlinarith [mul_pos ha hb]

/-- 3, 4, 5: √(3² + 4²) = 5, mas 3 + 4 = 7. -/
theorem tres_quatro_cinco : √((3 : ℝ) ^ 2 + 4 ^ 2) = 5 := by
  rw [show (3 : ℝ) ^ 2 + 4 ^ 2 = 5 ^ 2 by norm_num, sqrt_sq (by norm_num)]

/-! ## Simplificar -/

/-- A regra da calculadora: se N = kⁿ · r, com k, r ≥ 0, então
ⁿ√N = k · ⁿ√r. -/
theorem simplificar (k r : ℝ) (hk : 0 ≤ k) (hr : 0 ≤ r) (n : ℕ) (hn : n ≠ 0) :
    (k ^ n * r) ^ (1 / (n : ℝ)) = k * r ^ (1 / (n : ℝ)) := by
  rw [mul_rpow (pow_nonneg hk n) hr, one_div, pow_rpow_inv_natCast hk hn]

/-! ## Exemplos e exercícios da página -/

/-- √36 = √4 · √9 = 2 · 3, √(9/4) = 3/2 e √12 = 2√3. -/
theorem exemplos_regras :
    √(36 : ℝ) = √4 * √9 ∧ √((9 : ℝ) / 4) = 3 / 2 ∧ √(12 : ℝ) = 2 * √3 := by
  refine ⟨by rw [← sqrt_mul (by norm_num)]; norm_num, ?_, ?_⟩
  · rw [show (9 : ℝ) / 4 = (3 / 2) ^ 2 by norm_num, sqrt_sq (by norm_num)]
  · rw [show (12 : ℝ) = 2 ^ 2 * 3 by norm_num, tirar_fator 2 3 (by norm_num) (by norm_num)]

/-- Exercício 1: 7 < √50 < 8. -/
theorem exercicio_1 : 7 < √(50 : ℝ) ∧ √(50 : ℝ) < 8 := by
  constructor
  · rw [lt_sqrt (by norm_num)]; norm_num
  · rw [sqrt_lt' (by norm_num)]; norm_num

/-- Exercício 2 e o exemplo da calculadora: √72 = 6√2. -/
theorem exercicio_2 : √(72 : ℝ) = 6 * √2 := by
  rw [show (72 : ℝ) = 6 ^ 2 * 2 by norm_num, tirar_fator 6 2 (by norm_num) (by norm_num)]

/-- Exercício 3: √((−5)²) = 5 e (√5)² = 5. -/
theorem exercicio_3 : √((-5 : ℝ) ^ 2) = 5 ∧ (√(5 : ℝ)) ^ 2 = 5 := by
  refine ⟨?_, sq_sqrt (by norm_num)⟩
  rw [sqrt_sq_eq_abs]; norm_num

/-- Exercício 4: √(9 + 16) = 5, mas √9 + √16 = 7. -/
theorem exercicio_4 : √((9 : ℝ) + 16) = 5 ∧ √(9 : ℝ) + √16 = 7 := by
  have h3 : √(9 : ℝ) = 3 := by rw [show (9 : ℝ) = 3 ^ 2 by norm_num, sqrt_sq (by norm_num)]
  have h4 : √(16 : ℝ) = 4 := by rw [show (16 : ℝ) = 4 ^ 2 by norm_num, sqrt_sq (by norm_num)]
  refine ⟨?_, by rw [h3, h4]; norm_num⟩
  rw [show (9 : ℝ) + 16 = 5 ^ 2 by norm_num, sqrt_sq (by norm_num)]

/-- Exercício 5 e o exemplo do texto: 8^(2/3) = 4. -/
theorem exercicio_5 : (8 : ℝ) ^ ((2 : ℝ) / 3) = 4 := by
  rw [show (8 : ℝ) = 2 ^ (3 : ℝ) by norm_num, ← rpow_mul (by norm_num)]
  norm_num

/-- Exercício 6: ∛54 = 3∛2. -/
theorem exercicio_6 : (54 : ℝ) ^ (1 / (3 : ℝ)) = 3 * 2 ^ (1 / (3 : ℝ)) := by
  have := simplificar 3 2 (by norm_num) (by norm_num) 3 (by norm_num)
  norm_num at this ⊢
  exact this

end Provas.Raizes
