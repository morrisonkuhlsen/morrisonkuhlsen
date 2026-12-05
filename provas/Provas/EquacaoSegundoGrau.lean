import Mathlib

/-!
# Equação do 2º grau — fórmula quadrática, discriminante, soma e produto, vértice

Páginas: matematica-basica/equacao-2grau.html e
en/elementary-math/quadratic-equations.html.

a, b e c são reais e a ≠ 0, como a página diz. Δ = b² − 4ac. As hipóteses de
cada teorema são as do texto: a fórmula com a raiz real exige Δ ≥ 0; a raiz
dupla, Δ = 0; soma e produto valem para as raízes também quando Δ < 0 (raízes
complexas), por isso são provados num corpo qualquer e aplicados a ℂ.
-/

namespace Provas.EquacaoSegundoGrau

open Complex

/-! ## De onde vem a fórmula -/

/-- Exemplo de abertura: (x + 2)² = 9 ⇔ x = 1 ou x = −5. -/
theorem exemplo_abertura (x : ℝ) : (x + 2) ^ 2 = 9 ↔ x = 1 ∨ x = -5 := by
  constructor
  · intro h
    have : (x - 1) * (x + 5) = 0 := by nlinarith
    rcases mul_eq_zero.mp this with h1 | h1
    · left; linarith
    · right; linarith
  · rintro (rfl | rfl) <;> norm_num

/-- Passo 3: (b/2a)² − c/a = (b² − 4ac)/(4a²), com a ≠ 0. -/
theorem passo3 (a b c : ℝ) (ha : a ≠ 0) :
    (b / (2 * a)) ^ 2 - c / a = (b ^ 2 - 4 * a * c) / (4 * a ^ 2) := by
  field_simp
  ring

/-- Completar o quadrado: com a ≠ 0, ax² + bx + c = 0 ⇔ (x + b/2a)² = Δ/(4a²). -/
theorem completar_quadrado (a b c x : ℝ) (ha : a ≠ 0) :
    a * x ^ 2 + b * x + c = 0 ↔ (x + b / (2 * a)) ^ 2 = (b ^ 2 - 4 * a * c) / (4 * a ^ 2) := by
  have h4 : (4 * a ^ 2) ≠ 0 := by positivity
  have key : (x + b / (2 * a)) ^ 2 - (b ^ 2 - 4 * a * c) / (4 * a ^ 2)
      = (a * x ^ 2 + b * x + c) / a := by
    field_simp
    ring
  constructor
  · intro h
    have : (a * x ^ 2 + b * x + c) / a = 0 := by rw [h, zero_div]
    linarith [key]
  · intro h
    have : (a * x ^ 2 + b * x + c) / a = 0 := by rw [← key, h, sub_self]
    rcases div_eq_zero_iff.mp this with h1 | h1
    · exact h1
    · exact absurd h1 ha

/-- Passo 4: a raiz de 4a² é 2|a| (o ± cobre os dois sinais). -/
theorem raiz_quatro_a2 (a : ℝ) : Real.sqrt (4 * a ^ 2) = 2 * |a| := by
  rw [show (4 : ℝ) * a ^ 2 = (2 * |a|) ^ 2 by rw [mul_pow, sq_abs]; norm_num]
  exact Real.sqrt_sq (by positivity)

/-- Fórmula quadrática: com a ≠ 0 e Δ ≥ 0, ax² + bx + c = 0 ⇔ x = (−b ± √Δ)/(2a). -/
theorem formula_quadratica (a b c x : ℝ) (ha : a ≠ 0) (hΔ : 0 ≤ b ^ 2 - 4 * a * c) :
    a * x ^ 2 + b * x + c = 0 ↔
      x = (-b + Real.sqrt (b ^ 2 - 4 * a * c)) / (2 * a) ∨
      x = (-b - Real.sqrt (b ^ 2 - 4 * a * c)) / (2 * a) := by
  have hs : discrim a b c = Real.sqrt (b ^ 2 - 4 * a * c) * Real.sqrt (b ^ 2 - 4 * a * c) := by
    rw [Real.mul_self_sqrt hΔ, discrim]
  rw [← quadratic_eq_zero_iff ha hs x, sq]

/-- Δ > 0: as duas raízes são diferentes (duas raízes reais). -/
theorem duas_raizes (a b c : ℝ) (ha : a ≠ 0) (hΔ : 0 < b ^ 2 - 4 * a * c) :
    (-b + Real.sqrt (b ^ 2 - 4 * a * c)) / (2 * a) ≠
      (-b - Real.sqrt (b ^ 2 - 4 * a * c)) / (2 * a) := by
  intro h
  have h2a : (2 * a) ≠ 0 := by positivity
  have hpos := Real.sqrt_pos.mpr hΔ
  rw [div_left_inj₀ h2a] at h
  linarith

/-- Δ = 0: raiz dupla, x = −b/(2a). -/
theorem raiz_dupla (a b c x : ℝ) (ha : a ≠ 0) (hΔ : b ^ 2 - 4 * a * c = 0) :
    a * x ^ 2 + b * x + c = 0 ↔ x = -b / (2 * a) := by
  have h : discrim a b c = 0 := by rw [discrim]; exact hΔ
  rw [← quadratic_eq_zero_iff_of_discrim_eq_zero ha h x, sq]

/-- Δ < 0: nenhuma raiz real. -/
theorem sem_raiz_real (a b c x : ℝ) (hΔ : b ^ 2 - 4 * a * c < 0) :
    a * x ^ 2 + b * x + c ≠ 0 := by
  have h : ∀ s : ℝ, discrim a b c ≠ s ^ 2 := by
    intro s hs
    rw [discrim] at hs
    nlinarith [sq_nonneg s]
  have := quadratic_ne_zero_of_discrim_ne_sq h x
  rwa [← sq] at this

/-! ## Simplificar a raiz (calculadora) -/

/-- √(k²·r) = k·√r, com k ≥ 0 (√48 = √(16·3) = 4√3). -/
theorem simplifica_raiz (k r : ℝ) (hk : 0 ≤ k) : Real.sqrt (k ^ 2 * r) = k * Real.sqrt r := by
  rw [Real.sqrt_mul (by positivity), Real.sqrt_sq hk]

/-- Cortar o fator comum g ≠ 0 de −b, k e 2a não muda as raízes. -/
theorem corta_fator (P K Q g s : ℝ) (hg : g ≠ 0) (hQ : Q ≠ 0) :
    (g * P + g * K * s) / (g * Q) = (P + K * s) / Q ∧
      (g * P - g * K * s) / (g * Q) = (P - K * s) / Q := by
  constructor <;> field_simp

/-- Passar o sinal do denominador para cima: (p ± q)/(−d) = (−p ∓ q)/d. -/
theorem sinal_denominador (p q d : ℝ) :
    (p + q) / (-d) = (-p - q) / d ∧ (p - q) / (-d) = (-p + q) / d := by
  constructor <;> rw [div_neg, ← neg_div] <;> ring_nf

/-! ## Atalhos -/

/-- Propriedade da raiz quadrada: com k ≥ 0, x² = k ⇔ x = √k ou x = −√k. -/
theorem raiz_quadrada (x k : ℝ) (hk : 0 ≤ k) : x ^ 2 = k ↔ x = Real.sqrt k ∨ x = -Real.sqrt k := by
  rw [← Real.sq_sqrt hk, sq_eq_sq_iff_eq_or_eq_neg, Real.sqrt_sq (Real.sqrt_nonneg k)]

/-- Com k < 0, x² = k não tem solução real. -/
theorem quadrado_negativo (x k : ℝ) (hk : k < 0) : x ^ 2 ≠ k := by
  intro h; nlinarith [sq_nonneg x]

/-- b = 0: ax² + c = 0 ⇔ x² = −c/a. -/
theorem atalho_b_zero (a c x : ℝ) (ha : a ≠ 0) : a * x ^ 2 + c = 0 ↔ x ^ 2 = -c / a := by
  rw [eq_div_iff ha]
  constructor <;> intro h <;> linarith

/-- c = 0: ax² + bx = 0 ⇔ x = 0 ou x = −b/a (uma raiz é sempre 0). -/
theorem atalho_c_zero (a b x : ℝ) (ha : a ≠ 0) : a * x ^ 2 + b * x = 0 ↔ x = 0 ∨ x = -b / a := by
  rw [show a * x ^ 2 + b * x = x * (a * x + b) by ring, mul_eq_zero, eq_div_iff ha]
  constructor
  · rintro (h | h)
    · left; exact h
    · right; linarith
  · rintro (h | h)
    · left; exact h
    · right; linarith

/-- Exemplo: 2x² − 18 = 0 ⇔ x = 3 ou x = −3. -/
theorem exemplo_b_zero (x : ℝ) : 2 * x ^ 2 - 18 = 0 ↔ x = 3 ∨ x = -3 := by
  have : 2 * x ^ 2 - 18 = 2 * ((x - 3) * (x + 3)) := by ring
  rw [this, mul_eq_zero, mul_eq_zero]
  constructor
  · rintro (h | h | h)
    · norm_num at h
    · left; linarith
    · right; linarith
  · rintro (h | h) <;> [right; right] <;> [left; right] <;> linarith

/-- Exemplo: 3x² + 12x = 0 ⇔ x = 0 ou x = −4. -/
theorem exemplo_c_zero (x : ℝ) : 3 * x ^ 2 + 12 * x = 0 ↔ x = 0 ∨ x = -4 := by
  rw [atalho_c_zero 3 12 x (by norm_num)]
  norm_num

/-! ## Forma fatorada, soma e produto (num corpo qualquer: vale em ℝ e em ℂ) -/

section Corpo

variable {K : Type*} [Field K] [NeZero (2 : K)]

/-- Forma fatorada: se s² = Δ e x₁, x₂ = (−b ∓ s)/(2a), então
ax² + bx + c = a(x − x₁)(x − x₂). -/
theorem forma_fatorada (a b c s x : K) (ha : a ≠ 0) (hs : s * s = b ^ 2 - 4 * a * c) :
    a * x ^ 2 + b * x + c = a * (x - (-b - s) / (2 * a)) * (x - (-b + s) / (2 * a)) := by
  have h2 : (2 : K) ≠ 0 := two_ne_zero
  field_simp
  linear_combination hs

/-- Soma das raízes: x₁ + x₂ = −b/a. -/
theorem soma_raizes (a b s : K) (ha : a ≠ 0) :
    (-b - s) / (2 * a) + (-b + s) / (2 * a) = -b / a := by
  have h2 : (2 : K) ≠ 0 := two_ne_zero
  field_simp
  ring

/-- Produto das raízes: x₁ · x₂ = c/a. -/
theorem produto_raizes (a b c s : K) (ha : a ≠ 0) (hs : s * s = b ^ 2 - 4 * a * c) :
    (-b - s) / (2 * a) * ((-b + s) / (2 * a)) = c / a := by
  have h2 : (2 : K) ≠ 0 := two_ne_zero
  field_simp
  linear_combination (-1 : K) * hs

/-- As duas são raízes de fato. -/
theorem sao_raizes (a b c s : K) (ha : a ≠ 0) (hs : s * s = b ^ 2 - 4 * a * c) :
    a * ((-b - s) / (2 * a)) ^ 2 + b * ((-b - s) / (2 * a)) + c = 0 ∧
      a * ((-b + s) / (2 * a)) ^ 2 + b * ((-b + s) / (2 * a)) + c = 0 := by
  constructor <;> rw [forma_fatorada a b c s _ ha hs] <;> ring

end Corpo

/-- Δ < 0: com s = i·√(−Δ), s² = Δ; então as raízes complexas (−b ∓ i√(−Δ))/(2a)
têm soma −b/a e produto c/a (a, b, c reais). -/
theorem complexas (a b c : ℝ) (ha : a ≠ 0) (hΔ : b ^ 2 - 4 * a * c < 0) :
    let s : ℂ := (Real.sqrt (-(b ^ 2 - 4 * a * c)) : ℂ) * I
    ((-b - s) / (2 * a) + (-b + s) / (2 * a) = -(b : ℂ) / a) ∧
      ((-b - s) / (2 * a) * ((-b + s) / (2 * a)) = (c : ℂ) / a) := by
  intro s
  have ha' : (a : ℂ) ≠ 0 := by exact_mod_cast ha
  have hs : s * s = (b : ℂ) ^ 2 - 4 * a * c := by
    have hr : (Real.sqrt (-(b ^ 2 - 4 * a * c)) : ℂ) * Real.sqrt (-(b ^ 2 - 4 * a * c))
        = ((-(b ^ 2 - 4 * a * c) : ℝ) : ℂ) := by
      rw [← ofReal_mul, Real.mul_self_sqrt (by linarith)]
    calc s * s = (Real.sqrt (-(b ^ 2 - 4 * a * c)) : ℂ) * Real.sqrt (-(b ^ 2 - 4 * a * c)) * (I * I) := by ring
      _ = _ := by rw [hr, I_mul_I]; push_cast; ring
  exact ⟨soma_raizes _ _ s ha', produto_raizes _ _ _ s ha' hs⟩

/-! ## Vértice -/

/-- Forma do vértice: ax² + bx + c = a(x + b/2a)² − Δ/(4a). -/
theorem forma_vertice (a b c x : ℝ) (ha : a ≠ 0) :
    a * x ^ 2 + b * x + c = a * (x - -b / (2 * a)) ^ 2 + -(b ^ 2 - 4 * a * c) / (4 * a) := by
  field_simp
  ring

/-- O valor no vértice é −Δ/(4a). -/
theorem valor_vertice (a b c : ℝ) (ha : a ≠ 0) :
    a * (-b / (2 * a)) ^ 2 + b * (-b / (2 * a)) + c = -(b ^ 2 - 4 * a * c) / (4 * a) := by
  field_simp
  ring

/-- a > 0: o vértice é o ponto mais baixo (mínimo). -/
theorem minimo (a b c x : ℝ) (ha : 0 < a) :
    -(b ^ 2 - 4 * a * c) / (4 * a) ≤ a * x ^ 2 + b * x + c := by
  rw [forma_vertice a b c x ha.ne']
  have : 0 ≤ a * (x - -b / (2 * a)) ^ 2 := by positivity
  linarith

/-- a < 0: o vértice é o ponto mais alto (máximo). -/
theorem maximo (a b c x : ℝ) (ha : a < 0) :
    a * x ^ 2 + b * x + c ≤ -(b ^ 2 - 4 * a * c) / (4 * a) := by
  rw [forma_vertice a b c x ha.ne]
  have : a * (x - -b / (2 * a)) ^ 2 ≤ 0 := mul_nonpos_of_nonpos_of_nonneg ha.le (sq_nonneg _)
  linarith

/-- Simetria: a parábola é simétrica em torno da reta x = −b/(2a). -/
theorem simetria (a b c t : ℝ) (ha : a ≠ 0) :
    let f := fun x => a * x ^ 2 + b * x + c
    f (-b / (2 * a) + t) = f (-b / (2 * a) - t) := by
  intro f
  simp only [f]
  field_simp
  ring

/-- Com Δ ≥ 0, o x do vértice fica no meio das duas raízes. -/
theorem vertice_no_meio (a b d : ℝ) (ha : a ≠ 0) :
    ((-b + d) / (2 * a) + (-b - d) / (2 * a)) / 2 = -b / (2 * a) := by
  field_simp
  ring

/-- Δ < 0 e a > 0: o vértice fica acima do eixo x; com a < 0, abaixo. -/
theorem vertice_sem_raiz (a b c : ℝ) (hΔ : b ^ 2 - 4 * a * c < 0) :
    (0 < a → 0 < -(b ^ 2 - 4 * a * c) / (4 * a)) ∧
      (a < 0 → -(b ^ 2 - 4 * a * c) / (4 * a) < 0) := by
  constructor
  · intro ha; apply div_pos <;> linarith
  · intro ha; apply div_neg_of_pos_of_neg <;> linarith

/-! ## Exemplos da página -/

/-- Forma fatorada do exemplo: 2x² − 5x + 2 = 2(x − 2)(x − 1/2). -/
theorem exemplo_fatorada (x : ℝ) : 2 * x ^ 2 - 5 * x + 2 = 2 * (x - 2) * (x - 1 / 2) := by
  ring

/-- Raízes de cabeça: 2 + 3 = 5 e 2 · 3 = 6. -/
theorem cabeca : (2 : ℤ) + 3 = 5 ∧ (2 : ℤ) * 3 = 6 := by norm_num

/-- Exemplo do terreno: lados x, y > 0, 2x + 2y = 16 e xy = 15 ⇒ 3 m por 5 m. -/
theorem terreno (x y : ℝ) (hp : 2 * x + 2 * y = 16) (hA : x * y = 15) :
    (x = 3 ∧ y = 5) ∨ (x = 5 ∧ y = 3) := by
  have hy : y = 8 - x := by linarith
  subst hy
  have : (x - 3) * (x - 5) = 0 := by nlinarith
  rcases mul_eq_zero.mp this with h | h
  · left; constructor <;> linarith
  · right; constructor <;> linarith

/-- No terreno, Δ = (−8)² − 4·1·15 = 4. -/
theorem terreno_delta : (-8 : ℤ) ^ 2 - 4 * 1 * 15 = 4 := by norm_num

/-- Exercício 1: x² − 5x + 6 = 0 ⇔ x = 2 ou x = 3. -/
theorem ex1 (x : ℝ) : x ^ 2 - 5 * x + 6 = 0 ↔ x = 2 ∨ x = 3 := by
  rw [show x ^ 2 - 5 * x + 6 = (x - 2) * (x - 3) by ring, mul_eq_zero, sub_eq_zero, sub_eq_zero]

/-- Exercício 2: x² − 9 = 0 ⇔ x = 3 ou x = −3. -/
theorem ex2 (x : ℝ) : x ^ 2 - 9 = 0 ↔ x = 3 ∨ x = -3 := by
  rw [show x ^ 2 - 9 = (x - 3) * (x + 3) by ring, mul_eq_zero, sub_eq_zero, add_eq_zero_iff_eq_neg]

/-- Exercício 3: 2x² + 6x = 0 ⇔ x = 0 ou x = −3. -/
theorem ex3 (x : ℝ) : 2 * x ^ 2 + 6 * x = 0 ↔ x = 0 ∨ x = -3 := by
  rw [atalho_c_zero 2 6 x (by norm_num)]
  norm_num

/-- Exercício 4: x² + 2x + 5 = 0 não tem raiz real; vértice em (−1; 4). -/
theorem ex4 : (∀ x : ℝ, x ^ 2 + 2 * x + 5 ≠ 0) ∧ (-(2 : ℝ) / (2 * 1) = -1) ∧
    ((-1 : ℝ) ^ 2 + 2 * (-1) + 5 = 4) := by
  refine ⟨fun x => ?_, by norm_num, by norm_num⟩
  have := sem_raiz_real 1 2 5 x (by norm_num)
  simpa using this

/-- Exercício 5: x² − 6x + 9 = 0 ⇔ x = 3. -/
theorem ex5 (x : ℝ) : x ^ 2 - 6 * x + 9 = 0 ↔ x = 3 := by
  rw [show x ^ 2 - 6 * x + 9 = (x - 3) ^ 2 by ring, pow_eq_zero_iff two_ne_zero, sub_eq_zero]

/-- Exercício 6: (x − 3)(x − 4) = x² − 7x + 12, e 2x² − 14x + 24 = 2(x² − 7x + 12). -/
theorem ex6 (x : ℝ) : (x - 3) * (x - 4) = x ^ 2 - 7 * x + 12 ∧
    2 * x ^ 2 - 14 * x + 24 = 2 * (x ^ 2 - 7 * x + 12) := by
  constructor <;> ring

/-- Exercício 7: x² + kx + 9 tem Δ = 0 ⇔ k = 6 ou k = −6. -/
theorem ex7 (k : ℝ) : k ^ 2 - 4 * 1 * 9 = 0 ↔ k = 6 ∨ k = -6 := by
  rw [show k ^ 2 - 4 * 1 * 9 = (k - 6) * (k + 6) by ring, mul_eq_zero, sub_eq_zero, add_eq_zero_iff_eq_neg]

end Provas.EquacaoSegundoGrau
