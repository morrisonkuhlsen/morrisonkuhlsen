import Mathlib

/-!
# Expressões algébricas

Páginas: matematica-basica/expressoes-algebricas.html e
en/elementary-math/algebraic-expressions.html.

Cada simplificação da página vale para quaisquer números reais a e b: o
enunciado é a igualdade entre a expressão original e o resultado, e cada passo
intermediário também é provado igual ao anterior.
-/

namespace Provas.Expressoes

variable (a b : ℝ)

/-! ## Regras -/

/-- "+(a − b)": somar o grupo a um zero na frente. -/
theorem mais : 0 + (a - b) = a - b := by ring
theorem menos : -(a - b) = -a + b := by ring
theorem distribui : -2 * (a - b) = -2 * a + 2 * b := by ring
theorem junta : 5 * a - 2 * a = 3 * a := by ring
theorem soma_nao_multiplica : a + a = 2 * a ∧ a * a = a ^ 2 := by constructor <;> ring

/-- Trocar só o primeiro sinal não vale: −(a − b) = −a − b só quando b = 0. -/
theorem erro_menos : -(a - b) = -a - b ↔ b = 0 := by constructor <;> intro h <;> linarith

/-- Juntar termos não semelhantes não vale: com a = 1 e b = 2, 3a + 2b = 7 e
5ab = 10. (Com a = b = 1 os dois lados coincidem por acaso.) -/
theorem erro_junta : ¬ ∀ a b : ℝ, 3 * a + 2 * b = 5 * a * b := by
  intro h; have := h 1 2; norm_num at this

theorem erro_junta_acaso : (3 : ℝ) * 1 + 2 * 1 = 5 * 1 * 1 := by norm_num

/-! ## Armadilhas -/

theorem armadilha_menos : -(2 * a - 3 * b + 1) = -2 * a + 3 * b - 1 := by ring
theorem armadilha_distributiva : 4 * (a + 3) = 4 * a + 12 := by ring
theorem armadilha_um : 6 * a - a = 5 * a := by ring
theorem armadilha_some : 3 * b - 3 * b = 0 := by ring

/-! ## Os exemplos da calculadora, passo a passo -/

theorem colchete :
    5 * a - (2 * b + (3 * a - b) - (a - 2 * b)) = 5 * a - (2 * b + (3 * a - b) + (-a + 2 * b)) ∧
    5 * a - (2 * b + (3 * a - b) + (-a + 2 * b)) = 5 * a - (2 * a + 3 * b) ∧
    5 * a - (2 * a + 3 * b) = 5 * a - 2 * a - 3 * b ∧
    5 * a - 2 * a - 3 * b = 3 * a - 3 * b := by
  refine ⟨by ring, by ring, by ring, by ring⟩

theorem chaves : 2 * a - (3 * b - (a - (b - 2 * a))) = 5 * a - 4 * b := by ring
theorem chaves_passos :
    a - (b - 2 * a) = 3 * a - b ∧ 3 * b - (3 * a - b) = 4 * b - 3 * a ∧
      2 * a - (4 * b - 3 * a) = 5 * a - 4 * b := by
  refine ⟨by ring, by ring, by ring⟩

theorem numero : 3 * (a - 2 * b) - 2 * (a - (b - a)) = -a - 4 * b := by ring
theorem numero_passos :
    a - (b - a) = 2 * a - b ∧ -2 * (2 * a - b) = -4 * a + 2 * b ∧
      3 * a - 6 * b - 4 * a + 2 * b = -a - 4 * b := by
  refine ⟨by ring, by ring, by ring⟩

theorem some : 7 * a - (4 * b - (2 * a + b) + (a - 3 * b)) = 8 * a := by ring
theorem some_passos : 4 * b - 2 * a - b + a - 3 * b = -a ∧ 7 * a - (-a) = 8 * a := by
  constructor <;> ring

/-! ## Exemplo resolvido: 4a − 3(a − 2b) − (b − a) = 2a + 5b; com a = 2, b = 3, dá 19. -/

theorem resolvido : 4 * a - 3 * (a - 2 * b) - (b - a) = 2 * a + 5 * b := by ring
theorem resolvido_passos :
    -3 * (a - 2 * b) = -3 * a + 6 * b ∧ -(b - a) = -b + a ∧
      4 * a - 3 * a + 6 * b - b + a = 2 * a + 5 * b := by
  refine ⟨by ring, by ring, by ring⟩
theorem resolvido_confere :
    (4 : ℝ) * 2 - 3 * (2 - 2 * 3) - (3 - 2) = 19 ∧ (2 : ℝ) - 2 * 3 = -4 ∧
      (8 : ℝ) + 12 - 1 = 19 ∧ (2 : ℝ) * 2 + 5 * 3 = 19 := by norm_num

/-- Exercício 4 pela expressão original: 35 − [10 + 16 − (−3)] = 35 − 29 = 6. -/
theorem ex4_original : (2 : ℝ) * 5 + (3 * 7 - 5) - (7 - 2 * 5) = 29 ∧ (35 : ℝ) - 29 = 6 := by
  norm_num

/-! ## Exercícios -/

theorem ex1 : 4 * a - (b + (3 * a - 2 * b) - (a + b)) = 2 * a + 2 * b := by ring
theorem ex2 : 6 * a - (2 * b - (a - (3 * b - a))) = 8 * a - 5 * b := by ring
theorem ex3 : 2 * (3 * a - b) - 3 * (a - (2 * b - a)) = 4 * b := by ring
theorem ex4 : (3 : ℝ) * 7 - 3 * 5 = 6 ∧
    (5 : ℝ) * 7 - (2 * 5 + (3 * 7 - 5) - (7 - 2 * 5)) = 6 := by norm_num
theorem ex5 : 8 * a - (3 * a - 2 * b) = 5 * a + 2 * b := by ring
theorem ex5_teste : (8 : ℝ) - (3 - 2) = 7 ∧ (5 : ℝ) - 2 = 3 ∧ (5 : ℝ) + 2 = 7 := by norm_num
theorem ex6 : 2 * (2 * a + b) + 2 * (a - b) = 6 * a := by ring
theorem ex6_valor : (6 : ℝ) * 5 = 30 ∧ (0 : ℝ) < 2 * 5 + 2 ∧ (0 : ℝ) < 5 - 2 := by norm_num

/-! ## Desvios somam zero -/

/-- Com três valores e x̄ = (x₁ + x₂ + x₃)/3, a soma dos desvios é zero. -/
theorem desvios_tres (x₁ x₂ x₃ : ℝ) :
    (x₁ - (x₁ + x₂ + x₃) / 3) + (x₂ - (x₁ + x₂ + x₃) / 3) + (x₃ - (x₁ + x₂ + x₃) / 3) = 0 := by
  ring

/-- O mesmo para n ≥ 1 valores. -/
theorem desvios (n : ℕ) (hn : 0 < n) (x : Fin n → ℝ) :
    ∑ i, (x i - (∑ j, x j) / n) = 0 := by
  rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  field_simp
  ring

end Provas.Expressoes
