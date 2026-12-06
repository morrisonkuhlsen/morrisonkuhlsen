import Mathlib

/-!
# Inequação do 1º grau

Páginas: matematica-basica/inequacoes.html e
en/elementary-math/linear-inequalities.html.
-/

namespace Provas.Inequacoes

/-! ## O que mexe e o que não mexe no sinal -/

/-- Somar o mesmo número aos dois lados mantém o sinal (e não muda as soluções). -/
theorem soma (a b c : ℝ) : a < b ↔ a + c < b + c := by
  constructor <;> intro h <;> linarith

/-- Multiplicar por positivo mantém o sinal. -/
theorem mul_pos' (a b c : ℝ) (hc : 0 < c) : a < b ↔ a * c < b * c :=
  (mul_lt_mul_iff_of_pos_right hc).symm

/-- Multiplicar por negativo vira o sinal. -/
theorem mul_neg' (a b c : ℝ) (hc : c < 0) : a < b ↔ b * c < a * c :=
  (mul_lt_mul_right_of_neg hc).symm

/-- Dividir por positivo mantém; por negativo, vira. -/
theorem div_pos' (a b c : ℝ) (hc : 0 < c) : a < b ↔ a / c < b / c :=
  (div_lt_div_iff_of_pos_right hc).symm
theorem div_neg' (a b c : ℝ) (hc : c < 0) : a < b ↔ b / c < a / c :=
  (div_lt_div_right_of_neg hc).symm

/-- Multiplicar por zero apaga a desigualdade: 0·a < 0·b nunca vale. -/
theorem mul_zero' (a b : ℝ) : ¬ (a * 0 < b * 0) := by simp

/-- Trocar os lados: 3 < x é o mesmo que x > 3. -/
theorem troca (x : ℝ) : 3 < x ↔ x > 3 := Iff.rfl

/-! ## A solução de ax + b < c -/

theorem solucao_pos (a b c x : ℝ) (ha : 0 < a) : a * x + b < c ↔ x < (c - b) / a := by
  rw [lt_div_iff₀ ha]; constructor <;> intro h <;> linarith

theorem solucao_neg (a b c x : ℝ) (ha : a < 0) : a * x + b < c ↔ x > (c - b) / a := by
  show _ ↔ (c - b) / a < x
  rw [div_lt_iff_of_neg ha]; constructor <;> intro h <;> linarith

theorem solucao_pos_le (a b c x : ℝ) (ha : 0 < a) : a * x + b ≤ c ↔ x ≤ (c - b) / a := by
  rw [le_div_iff₀ ha]; constructor <;> intro h <;> linarith

theorem solucao_neg_le (a b c x : ℝ) (ha : a < 0) : a * x + b ≤ c ↔ x ≥ (c - b) / a := by
  show _ ↔ (c - b) / a ≤ x
  rw [div_le_iff_of_neg ha]; constructor <;> intro h <;> linarith

/-- Os x se cancelam: vale para todo x se b < d, para nenhum se b ≥ d. -/
theorem sempre (a b d : ℝ) (h : b < d) (x : ℝ) : a * x + b < a * x + d := by linarith
theorem nunca (a b d : ℝ) (h : d ≤ b) (x : ℝ) : ¬ (a * x + b < a * x + d) := by
  intro h'; linarith

/-! ## Exemplos da página -/

theorem topo (x : ℝ) : -2 * x < 6 ↔ x > -3 := by
  show _ ↔ -3 < x; constructor <;> intro h <;> linarith

/-- O desenho padrão: 2 < 5, e multiplicando por −2, −4 > −10. -/
theorem desenho : (2 : ℝ) < 5 ∧ (-2 : ℝ) * 2 > -2 * 5 := by norm_num

theorem calc_padrao (x : ℝ) : 4 - 2 * x ≥ 10 ↔ x ≤ -3 := by
  constructor <;> intro h <;> linarith
theorem calc_1 (x : ℝ) : 3 * x + 5 < 20 ↔ x < 5 := by constructor <;> intro h <;> linarith
theorem calc_2 (x : ℝ) : 5 * x - 3 > 2 * x + 9 ↔ x > 4 := by constructor <;> intro h <;> linarith
theorem calc_3 (x : ℝ) : -x ≤ 3 ↔ x ≥ -3 := by constructor <;> intro h <;> linarith
theorem calc_sempre (x : ℝ) : 2 * (x + 1) ≤ 2 * x + 3 := by linarith
theorem calc_nunca (x : ℝ) : ¬ (x + 1 > x + 2) := by intro h; linarith

/-! ## Armadilhas -/

theorem armadilha_menos_x (x : ℝ) : -x < 4 ↔ x > -4 := by
  show _ ↔ -4 < x; constructor <;> intro h <;> linarith
/-- Esquecer de virar: x = 0 satisfaz −2x < 6, mas não x < −3. -/
theorem armadilha_esquecer : (-2 : ℝ) * 0 < 6 ∧ ¬ ((0 : ℝ) < -3) := by norm_num
theorem armadilha_negativa (x : ℝ) : x + 5 > 2 ↔ x > -3 := by
  show 2 < x + 5 ↔ -3 < x; constructor <;> intro h <;> linarith
theorem armadilha_ponta : ¬ ((3 : ℝ) > 3) ∧ (3 : ℝ) ≥ 3 := by norm_num

/-! ## Exemplo resolvido: academias -/

theorem academia (x : ℝ) : 60 + 45 * x < 55 * x ↔ x > 6 := by
  show _ ↔ 6 < x; constructor <;> intro h <;> linarith
theorem academia_conta :
    (60 : ℝ) + 45 * 6 = 330 ∧ (55 : ℝ) * 6 = 330 ∧ (60 : ℝ) + 45 * 7 = 375 ∧ (55 : ℝ) * 7 = 385 := by
  norm_num
/-- Em meses inteiros: a A é mais barata exatamente a partir do 7º. -/
theorem academia_inteiro (n : ℕ) : (60 : ℝ) + 45 * n < 55 * n ↔ 7 ≤ n := by
  rw [academia]
  constructor
  · intro h; have : (6 : ℝ) < n := h; exact_mod_cast this
  · intro h; show (6 : ℝ) < n; exact_mod_cast (show 6 < n by omega)

/-! ## Estatística -/

/-- |x̄ − μ| < 2 ⇔ x̄ − 2 < μ < x̄ + 2. -/
theorem intervalo (xbar μ : ℝ) : |xbar - μ| < 2 ↔ xbar - 2 < μ ∧ μ < xbar + 2 := by
  rw [abs_sub_lt_iff]; constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith

/-! ## Exercícios -/

theorem ex1 (x : ℝ) : 2 * x + 3 < 11 ↔ x < 4 := by constructor <;> intro h <;> linarith
theorem ex2 (x : ℝ) : 7 - 3 * x ≥ 1 ↔ x ≤ 2 := by constructor <;> intro h <;> linarith
theorem ex3 (x : ℝ) : 4 * x - 1 > 2 * x + 7 ↔ x > 4 := by constructor <;> intro h <;> linarith
theorem ex4 (x : ℝ) : 30 + 0.5 * x ≤ 45 ↔ x ≤ 30 := by constructor <;> intro h <;> linarith
theorem ex5 (x : ℝ) : (4.5 + x) / 2 ≥ 6 ↔ x ≥ 7.5 := by constructor <;> intro h <;> linarith
theorem provas_exercicios :
    (2 : ℝ) * 3 + 3 = 9 ∧ (2 : ℝ) * 4 + 3 = 11 ∧ (7 : ℝ) - 3 * 2 = 1 ∧ (7 : ℝ) - 3 * 3 = -2 ∧
    (4 : ℝ) * 5 - 1 = 19 ∧ (2 : ℝ) * 5 + 7 = 17 ∧ (30 : ℝ) + 0.5 * 30 = 45 ∧
    ((4.5 : ℝ) + 7.5) / 2 = 6 := by
  norm_num

end Provas.Inequacoes
