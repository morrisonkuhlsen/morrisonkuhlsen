import Mathlib

/-!
# O que é um tensor

Post: /o-que-e-um-tensor/ (e a versão em inglês, /what-is-a-tensor/).

As afirmações do post que valem sempre: tabela de variáveis independentes e
determinante zero, o posto que não aumenta quando cada um age sozinho, as cotas de
custo do triângulo, a média da sombra, a régua p-ádica, a fórmula do produto para 72
e a imitação da matriz identidade.
-/

namespace Provas.Tensores

open Matrix MeasureTheory

/-! ## Independência e posto -/

/-- Numa tabela 2 × 2 de probabilidades com soma 1, o determinante é zero se, e somente
se, cada casa é o produto dos totais da linha e da coluna, isto é, se as duas variáveis
são independentes (seção 2). -/
theorem independencia_sse_det_zero (a b c d : ℝ) (h : a + b + c + d = 1) :
    a * d - b * c = 0 ↔
      a = (a + b) * (a + c) ∧ b = (a + b) * (b + d) ∧
      c = (c + d) * (a + c) ∧ d = (c + d) * (b + d) := by
  have hd : d = 1 - a - b - c := by linarith
  subst hd
  constructor
  · intro h0
    refine ⟨?_, ?_, ?_, ?_⟩ <;> nlinarith [h0]
  · rintro ⟨h1, -, -, -⟩
    nlinarith [h1]

/-- Se cada lado do corte transforma só a sua parte (L de um lado, R do outro), o posto
não aumenta (seção 2). -/
theorem posto_nao_aumenta {m n p q : Type*} [Fintype m] [Fintype n] [Fintype p] [Fintype q]
    (L : Matrix p m ℝ) (Y : Matrix m n ℝ) (R : Matrix n q ℝ) :
    (L * Y * R).rank ≤ Y.rank :=
  (Matrix.rank_mul_le_left _ _).trans (Matrix.rank_mul_le_right _ _)

/-! ## Três pessoas num triângulo -/

/-- Triângulo equilátero de lado 1: se cada pessoa recebe pelo menos n bits, o total
de fio é pelo menos 3n/2 (seção 3). -/
theorem custo_equilatero (x y z n : ℝ) (hA : x + z ≥ n) (hB : x + y ≥ n) (hC : y + z ≥ n) :
    x + y + z ≥ 3 * n / 2 := by linarith

/-- Triângulo qualquer de lados c = AB, a = BC e b = CA: o custo é pelo menos n vezes
metade do perímetro (seção 3). As três hipóteses `h₁ h₂ h₃` são a desigualdade
triangular. -/
theorem custo_triangulo (a b c x y z n : ℝ)
    (h₁ : a ≤ b + c) (h₂ : b ≤ a + c) (h₃ : c ≤ a + b)
    (hA : x + z ≥ n) (hB : x + y ≥ n) (hC : y + z ≥ n) :
    c * x + a * y + b * z ≥ (a + b + c) / 2 * n := by
  nlinarith [mul_nonneg (by linarith : (0:ℝ) ≤ c + b - a) (by linarith : (0:ℝ) ≤ x + z - n),
    mul_nonneg (by linarith : (0:ℝ) ≤ c + a - b) (by linarith : (0:ℝ) ≤ x + y - n),
    mul_nonneg (by linarith : (0:ℝ) ≤ a + b - c) (by linarith : (0:ℝ) ≤ y + z - n)]

/-- A terceira pessoa nunca diminui a cota, e o acréscimo é zero exatamente quando ela
está no segmento, isto é, quando a + b = c (seção 3). -/
theorem desvio (a b c : ℝ) (h : c ≤ a + b) :
    0 ≤ (a + b + c) / 2 - c ∧ ((a + b + c) / 2 - c = 0 ↔ a + b = c) := by
  refine ⟨by linarith, ⟨fun h0 => by linarith, fun h0 => by linarith⟩⟩

/-! ## A sombra -/

/-- A sombra de três pontos numa direção (maior projeção menos a menor) é metade da soma
das sombras dos três lados (seção 4). -/
theorem sombra_metade_dos_lados (p q r : ℝ) :
    max p (max q r) - min p (min q r) = (|p - q| + |q - r| + |r - p|) / 2 := by
  rcases le_total p q with h1 | h1 <;> rcases le_total q r with h2 | h2 <;>
    rcases le_total p r with h3 | h3 <;>
    simp only [max_def, min_def, abs_eq_max_neg] <;> split_ifs <;> linarith

/-- A integral de |cos θ| de 0 a π é 2 (seção 4). -/
theorem integral_abs_cos : ∫ θ in (0:ℝ)..Real.pi, |Real.cos θ| = 2 := by
  have hpi := Real.pi_pos
  have hc : Continuous fun θ : ℝ => |Real.cos θ| := Real.continuous_cos.abs
  rw [← intervalIntegral.integral_add_adjacent_intervals
    (hc.intervalIntegrable 0 (Real.pi / 2)) (hc.intervalIntegrable (Real.pi / 2) Real.pi)]
  have h1 : ∫ θ in (0:ℝ)..(Real.pi / 2), |Real.cos θ| = 1 := by
    rw [intervalIntegral.integral_congr (g := Real.cos)]
    · simp
    · intro θ hθ
      rw [Set.uIcc_of_le (by linarith)] at hθ
      exact abs_of_nonneg (Real.cos_nonneg_of_mem_Icc ⟨by linarith [hθ.1], hθ.2⟩)
  have h2 : ∫ θ in (Real.pi / 2)..Real.pi, |Real.cos θ| = 1 := by
    rw [intervalIntegral.integral_congr (g := fun θ => -Real.cos θ)]
    · simp
    · intro θ hθ
      rw [Set.uIcc_of_le (by linarith)] at hθ
      exact abs_of_nonpos (Real.cos_nonpos_of_pi_div_two_le_of_le hθ.1 (by linarith [hθ.2]))
  rw [h1, h2]; norm_num

/-- A integral não depende da inclinação γ do lado (seção 4). -/
theorem integral_abs_cos_girado (γ : ℝ) :
    ∫ θ in (0:ℝ)..Real.pi, |Real.cos (θ - γ)| = 2 := by
  have hp : Function.Periodic (fun θ : ℝ => |Real.cos θ|) Real.pi := fun θ => by
    simp [Real.cos_add_pi]
  rw [intervalIntegral.integral_comp_sub_right (fun θ => |Real.cos θ|) γ]
  have := hp.intervalIntegral_add_eq (0 - γ) 0
  rw [show Real.pi - γ = 0 - γ + Real.pi by ring, this, zero_add, integral_abs_cos]

/-- A sombra média de um triângulo de lados com comprimentos a, b, c e inclinações
α, β, γ é o perímetro dividido por π (seção 4). -/
theorem sombra_media (a b c α β γ : ℝ) :
    (1 / Real.pi) * ∫ θ in (0:ℝ)..Real.pi,
      (a * |Real.cos (θ - α)| + b * |Real.cos (θ - β)| + c * |Real.cos (θ - γ)|) / 2
      = (a + b + c) / Real.pi := by
  have hi (k δ : ℝ) : IntervalIntegrable (fun θ => k * |Real.cos (θ - δ)|) volume 0 Real.pi :=
    (by fun_prop : Continuous fun θ => k * |Real.cos (θ - δ)|).intervalIntegrable _ _
  rw [intervalIntegral.integral_div, intervalIntegral.integral_add ((hi a α).add (hi b β)) (hi c γ),
    intervalIntegral.integral_add (hi a α) (hi b β)]
  simp only [intervalIntegral.integral_const_mul, integral_abs_cos_girado]
  ring

/-! ## A régua p-ádica -/

/-- O tamanho p-ádico de uma soma nunca passa do maior dos dois tamanhos (seção 5). -/
theorem soma_padica (p : ℕ) [Fact p.Prime] (x y : ℚ) :
    padicNorm p (x + y) ≤ max (padicNorm p x) (padicNorm p y) :=
  padicNorm.nonarchimedean

/-- 72 = 2³ · 3²: tamanhos 1/8 e 1/9, e o produto com o tamanho comum dá 1 (seção 5). -/
theorem produto_72 : padicNorm 2 72 = 1 / 8 ∧ padicNorm 3 72 = 1 / 9 ∧
    (72 : ℚ) * padicNorm 2 72 * padicNorm 3 72 = 1 := by
  have : Fact (Nat.Prime 2) := ⟨Nat.prime_two⟩
  have : Fact (Nat.Prime 3) := ⟨Nat.prime_three⟩
  have h2 : padicNorm 2 72 = 1 / 8 := by
    have e : (72 : ℚ) = (2:ℕ) * ((2:ℕ) * ((2:ℕ) * ((9:ℤ):ℚ))) := by norm_num
    have h9 : padicNorm 2 ((9:ℤ):ℚ) = 1 := (padicNorm.int_eq_one_iff 9).2 (by norm_num)
    rw [e, padicNorm.mul, padicNorm.mul, padicNorm.mul, h9, padicNorm.padicNorm_p (by norm_num)]
    norm_num
  have h3 : padicNorm 3 72 = 1 / 9 := by
    have e : (72 : ℚ) = (3:ℕ) * ((3:ℕ) * ((8:ℤ):ℚ)) := by norm_num
    have h8 : padicNorm 3 ((8:ℤ):ℚ) = 1 := (padicNorm.int_eq_one_iff 8).2 (by norm_num)
    rw [e, padicNorm.mul, padicNorm.mul, h8, padicNorm.padicNorm_p (by norm_num)]
    norm_num
  refine ⟨h2, h3, ?_⟩
  rw [h2, h3]; norm_num

/-! ## A imitação da matriz identidade -/

/-- Para todo M ≠ 0, a matriz com linhas (1, 1/M) e (M, 1) é uma coluna vezes uma linha,
e o determinante é zero (seção 6). -/
theorem imitacao (M : ℚ) (hM : M ≠ 0) :
    !![1, 1 / M; M, 1] = !![1; M] * !![1, 1 / M] ∧ (!![1, 1 / M; M, 1]).det = 0 := by
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, hM]
  · simp [Matrix.det_fin_two, hM]

/-- Com números inteiros a imitação é impossível: se a diagonal é 1 e o canto de cima tem
tamanho menor que 1, ele é zero, e o determinante é 1 (seção 6). -/
theorem sem_fracoes_nao_da (u v : ℤ) (hu : |u| < 1) : u = 0 ∧ (!![1, u; v, 1]).det = 1 := by
  have h0 : u = 0 := Int.abs_lt_one_iff.1 hu
  subst h0
  simp [Matrix.det_fin_two]

end Provas.Tensores
