import Mathlib

/-!
# Sistemas de equações do 1º grau (2 × 2)

Páginas: matematica-basica/sistemas.html e
en/elementary-math/systems-of-equations.html.
-/

namespace Provas.Sistemas

/-! ## Operações que não mudam as soluções -/

/-- Multiplicar uma equação inteira por k ≠ 0 não muda as soluções. -/
theorem multiplica (a b c k x y : ℝ) (hk : k ≠ 0) :
    a * x + b * y = c ↔ (k * a) * x + (k * b) * y = k * c := by
  constructor
  · intro h; rw [← h]; ring
  · intro h
    have : k * (a * x + b * y) = k * c := by rw [← h]; ring
    exact mul_left_cancel₀ hk this

/-- Multiplicar por zero apaga a equação: sobra 0 = 0 para qualquer (x, y). -/
theorem multiplica_zero (a b c x y : ℝ) : (0 * a) * x + (0 * b) * y = 0 * c := by ring

/-- Somar as duas equações (mantendo uma delas) não muda as soluções. -/
theorem soma (a1 b1 c1 a2 b2 c2 x y : ℝ) :
    (a1 * x + b1 * y = c1 ∧ a2 * x + b2 * y = c2) ↔
    (a1 * x + b1 * y = c1 ∧ (a1 + a2) * x + (b1 + b2) * y = c1 + c2) := by
  constructor
  · rintro ⟨h1, h2⟩; exact ⟨h1, by linarith⟩
  · rintro ⟨h1, h2⟩; exact ⟨h1, by linarith⟩

/-! ## A classificação pelo número D = a₁b₂ − a₂b₁ -/

/-- D ≠ 0: exatamente uma solução, dada pela fórmula. -/
theorem uma_solucao (a1 b1 c1 a2 b2 c2 : ℝ) (hD : a1 * b2 - a2 * b1 ≠ 0) (x y : ℝ) :
    (a1 * x + b1 * y = c1 ∧ a2 * x + b2 * y = c2) ↔
    (x = (c1 * b2 - c2 * b1) / (a1 * b2 - a2 * b1) ∧
     y = (a1 * c2 - a2 * c1) / (a1 * b2 - a2 * b1)) := by
  constructor
  · rintro ⟨h1, h2⟩
    constructor
    · rw [eq_div_iff hD]; linear_combination b2 * h1 - b1 * h2
    · rw [eq_div_iff hD]; linear_combination a1 * h2 - a2 * h1
  · rintro ⟨hx, hy⟩
    rw [eq_div_iff hD] at hx hy
    constructor
    · apply mul_left_cancel₀ hD; linear_combination a1 * hx + b1 * hy
    · apply mul_left_cancel₀ hD; linear_combination a2 * hx + b2 * hy

/-- Com D = 0, toda solução obriga a1c2 − a2c1 = 0 e b1c2 − b2c1 = 0: se o
lado direito não acompanha, não há solução (retas paralelas distintas). -/
theorem sem_solucao (a1 b1 c1 a2 b2 c2 : ℝ) (hD : a1 * b2 - a2 * b1 = 0)
    (hc : a1 * c2 - a2 * c1 ≠ 0 ∨ b1 * c2 - b2 * c1 ≠ 0) :
    ¬ ∃ x y : ℝ, a1 * x + b1 * y = c1 ∧ a2 * x + b2 * y = c2 := by
  rintro ⟨x, y, h1, h2⟩
  rcases hc with h | h
  · apply h; linear_combination a2 * h1 - a1 * h2 + y * hD
  · apply h; linear_combination b2 * h1 - b1 * h2 - x * hD

/-- Com D = 0 e o lado direito acompanhando, a segunda equação é consequência
da primeira (quando a primeira tem alguma incógnita): infinitas soluções. -/
theorem mesma_reta (a1 b1 c1 a2 b2 c2 : ℝ) (hD : a1 * b2 - a2 * b1 = 0)
    (ha : a1 * c2 - a2 * c1 = 0) (hb : b1 * c2 - b2 * c1 = 0) (h0 : a1 ≠ 0 ∨ b1 ≠ 0)
    (x y : ℝ) (h1 : a1 * x + b1 * y = c1) : a2 * x + b2 * y = c2 := by
  rcases h0 with h | h
  · apply mul_left_cancel₀ h; linear_combination a2 * h1 + y * hD - ha
  · apply mul_left_cancel₀ h; linear_combination b2 * h1 - x * hD - hb

/-- E há infinitos pontos: com b1 ≠ 0, cada x dá um y. -/
theorem infinitos_pontos (a1 b1 c1 : ℝ) (hb : b1 ≠ 0) (x : ℝ) :
    a1 * x + b1 * ((c1 - a1 * x) / b1) = c1 := by field_simp; ring

/-- A regra das razões a1/a2 ≠ b1/b2 equivale a D ≠ 0 quando a2, b2 ≠ 0. -/
theorem razoes (a1 b1 a2 b2 : ℝ) (ha : a2 ≠ 0) (hb : b2 ≠ 0) :
    a1 / a2 = b1 / b2 ↔ a1 * b2 - a2 * b1 = 0 := by
  rw [div_eq_div_iff ha hb, sub_eq_zero]; constructor <;> intro h <;> linarith

/-! ## Exemplos da página -/

theorem concorrentes : (1 : ℝ) * (-1) - 1 * 1 = -2 := by norm_num
theorem concorrentes_sol (x y : ℝ) : (x + y = 5 ∧ x - y = 1) ↔ (x = 3 ∧ y = 2) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num
theorem paralelas : ¬ ∃ x y : ℝ, x + 2 * y = 2 ∧ x + 2 * y = -4 := by
  rintro ⟨x, y, h1, h2⟩; linarith
theorem coincidentes (x y : ℝ) : x + 2 * y = 4 ↔ 2 * x + 4 * y = 8 := by
  constructor <;> intro h <;> linarith
theorem multiplica_exemplo (x y : ℝ) : 2 * x + 3 * y = 4 ↔ 4 * x + 6 * y = 8 := by
  constructor <;> intro h <;> linarith

/-! ## Exemplo resolvido: a lanchonete -/

theorem lanchonete (s p : ℝ) : (2 * s + p = 13 ∧ s + 3 * p = 19) ↔ (s = 4 ∧ p = 5) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num
theorem lanchonete_passos (s : ℝ) :
    (s + 3 * (13 - 2 * s) = s + 39 - 6 * s) ∧ (s + 39 - 6 * s = -5 * s + 39) ∧
    ((19 : ℝ) - 39 = -20) ∧ ((-20 : ℝ) / -5 = 4) ∧ ((13 : ℝ) - 2 * 4 = 5) := by
  refine ⟨by ring, by ring, by norm_num, by norm_num, by norm_num⟩
/-- Uma informação só não basta: (5, 3) e (6, 1) também satisfazem 2s + p = 13. -/
theorem uma_so_nao_basta : (2 : ℝ) * 5 + 3 = 13 ∧ (2 : ℝ) * 6 + 1 = 13 := by norm_num

/-! ## Armadilhas -/

theorem multiplica_lados (x y : ℝ) : x + y = 5 ↔ 2 * x + 2 * y = 10 := by
  constructor <;> intro h <;> linarith
/-- Multiplicar só o lado esquerdo muda a equação: (1, 4) satisfaz x + y = 5
mas não 2x + 2y = 5. -/
theorem so_esquerdo : (1 : ℝ) + 4 = 5 ∧ (2 : ℝ) * 1 + 2 * 4 ≠ 5 := by norm_num
theorem subtrai (x y : ℝ) : (x - y) - (x + y) = -2 * y := by ring

/-! ## Regressão: as equações normais do exemplo -/

theorem somas :
    (1 : ℝ) + 2 + 3 = 6 ∧ (1 : ℝ) ^ 2 + 2 ^ 2 + 3 ^ 2 = 14 ∧ (2 : ℝ) + 3 + 5 = 10 ∧
    (1 : ℝ) * 2 + 2 * 3 + 3 * 5 = 23 := by norm_num
theorem normais (b0 b1 : ℝ) :
    (3 * b0 + 6 * b1 = 10 ∧ 6 * b0 + 14 * b1 = 23) ↔ (b0 = 1 / 3 ∧ b1 = 3 / 2) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num
theorem previsao : (1 : ℝ) / 3 + 3 / 2 * 2 = 10 / 3 := by norm_num

/-! ## Exercícios -/

theorem ex1 (x y : ℝ) : (x + y = 7 ∧ x - y = 3) ↔ (x = 5 ∧ y = 2) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num
theorem ex2 (x y : ℝ) : (2 * x + y = 1 ∧ 3 * x - 2 * y = 12) ↔ (x = 2 ∧ y = -3) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num
theorem ex3 : ¬ ∃ x y : ℝ, 2 * x - y = 3 ∧ 4 * x - 2 * y = 5 := by
  rintro ⟨x, y, h1, h2⟩; linarith
theorem ex3_D : (2 : ℝ) * (-2) - 4 * (-1) = 0 := by norm_num
theorem ex4 (x y : ℝ) : (y = 2 * x - 1 ∧ y = -x + 5) ↔ (x = 2 ∧ y = 3) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num
theorem ex5 (g c : ℝ) : (g + c = 15 ∧ 2 * g + 4 * c = 40) ↔ (g = 10 ∧ c = 5) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num
theorem ex6 (i m : ℝ) : (i + m = 30 ∧ 20 * i + 10 * m = 450) ↔ (i = 15 ∧ m = 15) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num

end Provas.Sistemas
