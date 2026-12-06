import Mathlib

/-!
# Equação do 1º grau

Páginas: matematica-basica/equacao-1grau.html e
en/elementary-math/linear-equations.html.
-/

namespace Provas.Equacao1Grau

/-! ## As regras da balança: cada operação nos dois lados não muda as soluções -/

/-- Somar o mesmo número aos dois lados não muda as soluções. -/
theorem soma_dois_lados (u v k : ℝ) : u = v ↔ u + k = v + k := by
  constructor <;> intro h <;> linarith

/-- Subtrair o mesmo número dos dois lados não muda as soluções. -/
theorem subtrai_dois_lados (u v k : ℝ) : u = v ↔ u - k = v - k := by
  constructor <;> intro h <;> linarith

/-- Multiplicar os dois lados pelo mesmo número diferente de zero não muda as soluções. -/
theorem multiplica_dois_lados (u v k : ℝ) (hk : k ≠ 0) : u = v ↔ k * u = k * v := by
  constructor
  · intro h; rw [h]
  · intro h; exact mul_left_cancel₀ hk h

/-- Dividir os dois lados pelo mesmo número diferente de zero não muda as soluções. -/
theorem divide_dois_lados (u v k : ℝ) (hk : k ≠ 0) : u = v ↔ u / k = v / k := by
  constructor
  · intro h; rw [h]
  · intro h; field_simp at h; exact h

/-- Multiplicar por zero apaga a equação: 0·u = 0·v vale sempre. -/
theorem multiplica_zero (u v : ℝ) : 0 * u = 0 * v := by ring

/-! ## A fórmula -/

/-- ax + b = c tem a solução x = (c − b)/a, e só ela, quando a ≠ 0. -/
theorem formula (a b c x : ℝ) (ha : a ≠ 0) : a * x + b = c ↔ x = (c - b) / a := by
  rw [eq_div_iff ha]
  constructor <;> intro h <;> linarith

/-- Com x dos dois lados: ax + b = cx + d ⇔ x = (d − b)/(a − c), se a ≠ c. -/
theorem dois_lados (a b c d x : ℝ) (h : a - c ≠ 0) :
    a * x + b = c * x + d ↔ x = (d - b) / (a - c) := by
  rw [eq_div_iff h]
  constructor <;> intro h' <;> linarith

/-- Quando os x se cancelam e sobra b = d com b ≠ d: nenhuma solução. -/
theorem sem_solucao (a b d : ℝ) (h : b ≠ d) : ¬ ∃ x : ℝ, a * x + b = a * x + d := by
  rintro ⟨x, hx⟩; exact h (by linarith)

/-- Quando os x se cancelam e sobra b = b: qualquer x é solução. -/
theorem infinitas (a b x : ℝ) : a * x + b = a * x + b := rfl

/-- 0·x = 5 não tem solução. -/
theorem zero_x (x : ℝ) : 0 * x ≠ 5 := by norm_num

/-! ## A balança do início: a caixas, b bolinhas, peso x -/

theorem balanca (a b x : ℕ) (ha : 0 < a) :
    a * x + b - b = a * x ∧ a * x / a = x := by
  constructor
  · omega
  · exact Nat.mul_div_cancel_left x ha

/-! ## Exemplo e calculadora -/

/-- Táxi: 3x + 5 = 41 ⇔ x = 12, e a conferência 5 + 3·12 = 41. -/
theorem taxi (x : ℝ) : 3 * x + 5 = 41 ↔ x = 12 := by
  constructor <;> intro h <;> linarith
theorem taxi_conta : (41 : ℝ) - 5 = 36 ∧ (36 : ℝ) / 3 = 12 ∧ (3 : ℝ) * 12 = 36 ∧ (5 : ℝ) + 36 = 41 := by
  norm_num

theorem passar (x : ℝ) : 3 * x + 5 = 20 ↔ x = 5 := by constructor <;> intro h <;> linarith
theorem ex_calc_padrao (x : ℝ) : 5 * x - 7 = 2 * x + 8 ↔ x = 5 := by
  constructor <;> intro h <;> linarith
theorem ex_calc_parenteses (x : ℝ) : 2 * (x - 3) = x + 4 ↔ x = 10 := by
  constructor <;> intro h <;> linarith
theorem ex_calc_fracao (x : ℝ) : x / 2 + 1 = 5 ↔ x = 8 := by
  constructor <;> intro h <;> linarith
theorem ex_calc_menos (x : ℝ) : 4 - x = 10 ↔ x = -6 := by
  constructor <;> intro h <;> linarith
theorem ex_calc_terco (x : ℝ) : 3 * x = 2 ↔ x = 2 / 3 := by
  constructor <;> intro h <;> linarith
theorem ex_calc_sem (x : ℝ) : 2 * x + 1 ≠ 2 * x + 3 := by intro h; linarith
theorem ex_calc_infinitas (x : ℝ) : 2 * (x + 1) = 2 * x + 2 := by ring

/-! ## Armadilhas -/

theorem armadilha_divide (x : ℝ) : 3 * x + 6 = 12 ↔ x + 2 = 4 := by
  constructor <;> intro h <;> linarith
theorem armadilha_menos_x (x : ℝ) : -x = 6 ↔ x = -6 := by
  constructor <;> intro h <;> linarith
theorem armadilha_distributiva (x : ℝ) : 2 * (x - 3) = 2 * x - 6 := by ring
theorem armadilha_parenteses (x : ℝ) : 5 - (x + 2) = 3 - x := by ring

/-! ## Escore z invertido -/

/-- z = (x − μ)/σ ⇔ x = μ + zσ, com σ ≠ 0. -/
theorem escore_z (x μ σ z : ℝ) (hσ : σ ≠ 0) : z = (x - μ) / σ ↔ x = μ + z * σ := by
  rw [eq_div_iff hσ]
  constructor <;> intro h <;> linarith

/-- Reta de regressão ao contrário: y = a + bx ⇔ x = (y − a)/b, com b ≠ 0. -/
theorem regressao (a b x y : ℝ) (hb : b ≠ 0) : y = a + b * x ↔ x = (y - a) / b := by
  rw [eq_div_iff hb]
  constructor <;> intro h <;> linarith

/-! ## Exercícios -/

theorem ex1 (x : ℝ) : 4 * x - 3 = 25 ↔ x = 7 := by constructor <;> intro h <;> linarith
theorem ex2 (x : ℝ) : 7 * x + 2 = 3 * x + 18 ↔ x = 4 := by constructor <;> intro h <;> linarith
theorem ex3 (x : ℝ) : 3 * (x + 2) = 5 * x - 4 ↔ x = 5 := by constructor <;> intro h <;> linarith
theorem ex4 (x : ℝ) : x / 3 - 1 = 4 ↔ x = 15 := by constructor <;> intro h <;> linarith
theorem ex5 (x : ℤ) : x + (x + 1) + (x + 2) = 72 ↔ x = 23 := by omega
theorem ex6 (x : ℝ) : (2 * x + 6) / 3 = 7 ↔ x = 15 / 2 := by
  constructor <;> intro h <;> linarith
theorem provas_exercicios :
    (4 : ℝ) * 7 - 3 = 25 ∧ (7 : ℝ) * 4 + 2 = 30 ∧ (3 : ℝ) * 4 + 18 = 30 ∧
    (3 : ℝ) * (5 + 2) = 21 ∧ (5 : ℝ) * 5 - 4 = 21 ∧ (15 : ℝ) / 3 - 1 = 4 ∧
    (23 : ℝ) + 24 + 25 = 72 ∧ ((2 : ℝ) * (15 / 2) + 6) / 3 = 7 := by
  norm_num

end Provas.Equacao1Grau
