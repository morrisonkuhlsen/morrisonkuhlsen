import Mathlib

/-!
# Teorema de Pitágoras

Página: /matematica-basica/pitagoras.html (e /en/elementary-math/pythagorean-theorem.html).

Notação da página: o ângulo γ fica entre os lados a e b, e c é o lado oposto a ele.
Aqui, γ é o ângulo no vértice p₂, a = dist p₁ p₂, b = dist p₃ p₂ e c = dist p₁ p₃.
-/

namespace Provas.Pitagoras

open EuclideanGeometry Real

section Geometria

variable {V P : Type*} [NormedAddCommGroup V] [InnerProductSpace ℝ V] [MetricSpace P]
  [NormedAddTorsor V P]

/-- O teorema e a recíproca: c² = a² + b² se e só se o ângulo entre a e b é reto.
Página: "A ideia" e "A recíproca: conferir um ângulo reto". -/
theorem pitagoras_e_reciproca (p₁ p₂ p₃ : P) :
    dist p₁ p₃ ^ 2 = dist p₁ p₂ ^ 2 + dist p₃ p₂ ^ 2 ↔ ∠ p₁ p₂ p₃ = π / 2 := by
  simpa only [sq] using dist_sq_eq_dist_sq_add_dist_sq_iff_angle_eq_pi_div_two p₁ p₂ p₃

/-- O laboratório calcula c² pela lei dos cossenos: c² = a² + b² − 2ab·cos γ. -/
theorem lei_dos_cossenos (p₁ p₂ p₃ : P) :
    dist p₁ p₃ ^ 2 = dist p₁ p₂ ^ 2 + dist p₃ p₂ ^ 2
      - 2 * dist p₁ p₂ * dist p₃ p₂ * cos (∠ p₁ p₂ p₃) := by
  simpa only [sq] using
    dist_sq_eq_dist_sq_add_dist_sq_sub_two_mul_dist_mul_dist_mul_cos_angle p₁ p₂ p₃

/-- Ângulo maior que 90°: c² fica maior que a² + b² (e só nesse caso).
Página: laboratório e "A recíproca". -/
theorem obtuso (p₁ p₂ p₃ : P) :
    dist p₁ p₂ ^ 2 + dist p₃ p₂ ^ 2 < dist p₁ p₃ ^ 2 ↔ π / 2 < ∠ p₁ p₂ p₃ := by
  have hle := dist_sq_add_dist_sq_le_dist_sq_iff_pi_div_two_le_angle
    (p₁ := p₁) (p₂ := p₂) (p₃ := p₃)
  have heq := pitagoras_e_reciproca p₁ p₂ p₃
  simp only [sq] at hle heq ⊢
  constructor
  · intro h
    refine lt_of_le_of_ne (hle.mp h.le) fun h' => ?_
    linarith [heq.mpr h'.symm]
  · intro h
    refine lt_of_le_of_ne (hle.mpr h.le) fun h' => ?_
    exact absurd (heq.mp h'.symm) (ne_of_gt h)

/-- Ângulo menor que 90°: c² fica menor que a² + b² (e só nesse caso). -/
theorem agudo (p₁ p₂ p₃ : P) :
    dist p₁ p₃ ^ 2 < dist p₁ p₂ ^ 2 + dist p₃ p₂ ^ 2 ↔ ∠ p₁ p₂ p₃ < π / 2 := by
  have hle := dist_sq_add_dist_sq_le_dist_sq_iff_pi_div_two_le_angle
    (p₁ := p₁) (p₂ := p₂) (p₃ := p₃)
  simp only [sq] at hle ⊢
  rw [← not_le, ← not_le, hle]

/-- O buraco do meio da prova tem cantos retos: num triângulo retângulo, os dois ângulos
agudos somam 90°. Página: "A conta da prova". -/
theorem agudos_somam_reto {p₁ p₂ p₃ : P} (h : ∠ p₁ p₂ p₃ = π / 2) (h₁ : p₂ ≠ p₁) :
    ∠ p₂ p₃ p₁ + ∠ p₃ p₁ p₂ = π / 2 := by
  have := angle_add_angle_add_angle_eq_pi p₃ h₁
  linarith

end Geometria

/-- A prova por rearranjo: o quadrado de lado a + b é c² mais quatro triângulos de área ab/2,
e também a² + b² mais os mesmos quatro triângulos. Página: "Por que vale sempre". -/
theorem rearranjo (a b c : ℝ) (h : (a + b) ^ 2 = c ^ 2 + 4 * (a * b / 2)) :
    c ^ 2 = a ^ 2 + b ^ 2 := by
  linear_combination -h

/-- A conta do rearranjo, passo a passo: (a + b)² − 2ab = a² + b². -/
theorem rearranjo_conta (a b : ℝ) : (a + b) ^ 2 - 4 * (a * b / 2) = a ^ 2 + b ^ 2 := by ring

/-- Ternos pitagóricos pela fórmula da página: (m² − n², 2mn, m² + n²). -/
theorem euclides (m n : ℤ) : (m ^ 2 - n ^ 2) ^ 2 + (2 * m * n) ^ 2 = (m ^ 2 + n ^ 2) ^ 2 := by ring

/-- O terno 9, 12, 15 não sai da receita: a hipotenusa m² + n² nunca é 15. -/
theorem quinze_nao_sai (m n : ℕ) : m ^ 2 + n ^ 2 ≠ 15 := by
  intro h
  have hm : m ≤ 3 := by nlinarith
  have hn : n ≤ 3 := by nlinarith
  interval_cases m <;> interval_cases n <;> omega

/-- A tabela de ternos da página. -/
theorem tabela_ternos :
    (2 ^ 2 - 1 ^ 2, 2 * 2 * 1, 2 ^ 2 + 1 ^ 2) = ((3 : ℤ), (4 : ℤ), (5 : ℤ)) ∧
    (3 ^ 2 - 2 ^ 2, 2 * 3 * 2, 3 ^ 2 + 2 ^ 2) = ((5 : ℤ), (12 : ℤ), (13 : ℤ)) ∧
    (4 ^ 2 - 1 ^ 2, 2 * 4 * 1, 4 ^ 2 + 1 ^ 2) = ((15 : ℤ), (8 : ℤ), (17 : ℤ)) ∧
    (4 ^ 2 - 3 ^ 2, 2 * 4 * 3, 4 ^ 2 + 3 ^ 2) = ((7 : ℤ), (24 : ℤ), (25 : ℤ)) ∧
    (3 : ℤ) ^ 2 + 4 ^ 2 = 5 ^ 2 ∧ (5 : ℤ) ^ 2 + 12 ^ 2 = 13 ^ 2 ∧
    (8 : ℤ) ^ 2 + 15 ^ 2 = 17 ^ 2 ∧ (7 : ℤ) ^ 2 + 24 ^ 2 = 25 ^ 2 := by decide

/-- Laboratório, valor inicial: a = 3, b = 4, ângulo reto: 9 + 16 = 25. Com 120°,
cos = −1/2 e c² = 25 + 12 = 37. -/
theorem laboratorio :
    (3 : ℝ) ^ 2 + 4 ^ 2 = 25 ∧ Real.sqrt 25 = 5 ∧
    (3 : ℝ) ^ 2 + 4 ^ 2 - 2 * 3 * 4 * Real.cos (2 * π / 3) = 37 := by
  refine ⟨by norm_num, ?_, ?_⟩
  · rw [show (25 : ℝ) = 5 ^ 2 by norm_num]; exact Real.sqrt_sq (by norm_num)
  · have : Real.cos (2 * π / 3) = -1 / 2 := by
      rw [show 2 * π / 3 = π - π / 3 by ring, Real.cos_pi_sub, Real.cos_pi_div_three]; norm_num
    rw [this]; norm_num

/-- Exemplo 1: terreno de 12 m × 16 m; a diagonal mede 20 m. -/
theorem exemplo_diagonal :
    (12 : ℝ) ^ 2 = 144 ∧ (16 : ℝ) ^ 2 = 256 ∧ (144 : ℝ) + 256 = 400 ∧ Real.sqrt 400 = 20 := by
  refine ⟨by norm_num, by norm_num, by norm_num, ?_⟩
  rw [show (400 : ℝ) = 20 ^ 2 by norm_num]; exact Real.sqrt_sq (by norm_num)

/-- Exemplo 2: escada de 5 m com o pé a 1,4 m da parede; o topo fica a 4,8 m do chão. -/
theorem exemplo_escada :
    (5 : ℝ) ^ 2 = 25 ∧ (1.4 : ℝ) ^ 2 = 1.96 ∧ (25 : ℝ) - 1.96 = 23.04 ∧
    Real.sqrt 23.04 = 4.8 := by
  refine ⟨by norm_num, by norm_num, by norm_num, ?_⟩
  rw [show (23.04 : ℝ) = 4.8 ^ 2 by norm_num]; exact Real.sqrt_sq (by norm_num)

/-- A recíproca no esquadro do pedreiro (60 cm, 80 cm, 100 cm) e o triângulo 4, 5, 6,
que não é retângulo: 36 < 41, então o ângulo oposto ao 6 é agudo. -/
theorem reciproca_exemplos :
    (60 : ℤ) ^ 2 + 80 ^ 2 = 100 ^ 2 ∧ (60 : ℤ) ^ 2 = 3600 ∧ (80 : ℤ) ^ 2 = 6400 ∧
    (4 : ℤ) ^ 2 + 5 ^ 2 = 41 ∧ (6 : ℤ) ^ 2 = 36 ∧ (36 : ℤ) < 41 := by decide

/-- Armadilha: com hipotenusa 13 e cateto 5, o outro cateto é 12 (não √194). -/
theorem armadilha_hipotenusa :
    (13 : ℝ) ^ 2 - 5 ^ 2 = 144 ∧ Real.sqrt 144 = 12 ∧ (13 : ℝ) ^ 2 + 5 ^ 2 = 194 := by
  refine ⟨by norm_num, ?_, by norm_num⟩
  rw [show (144 : ℝ) = 12 ^ 2 by norm_num]; exact Real.sqrt_sq (by norm_num)

/-- Exercícios: 1) catetos 5 e 12 → 13; 2) rampa de 10 m e altura 6 m → 8 m;
3) 6, 8, 11: 100 < 121, ângulo obtuso; 4) caixa 3 × 4 × 12 → 5 e depois 13;
5) desvios padrão 6 e 8 → 10. -/
theorem exercicios :
    (5 : ℤ) ^ 2 + 12 ^ 2 = 13 ^ 2 ∧ (10 : ℤ) ^ 2 - 6 ^ 2 = 8 ^ 2 ∧
    (6 : ℤ) ^ 2 + 8 ^ 2 = 100 ∧ (11 : ℤ) ^ 2 = 121 ∧ (100 : ℤ) < 121 ∧
    (3 : ℤ) ^ 2 + 4 ^ 2 = 5 ^ 2 ∧ (5 : ℤ) ^ 2 + 12 ^ 2 = 13 ^ 2 ∧
    (6 : ℤ) ^ 2 + 8 ^ 2 = 10 ^ 2 := by decide

/-- A caixa do exercício 4: a diagonal é √(a² + b² + c²), Pitágoras usado duas vezes. -/
theorem diagonal_caixa (a b c : ℝ) :
    Real.sqrt ((Real.sqrt (a ^ 2 + b ^ 2)) ^ 2 + c ^ 2) = Real.sqrt (a ^ 2 + b ^ 2 + c ^ 2) := by
  rw [Real.sq_sqrt (by positivity)]

section Estatistica

open MeasureTheory ProbabilityTheory

/-- "Pitágoras dos desvios padrão": para erros independentes (com variância finita),
Var(X + Y) = Var(X) + Var(Y), logo σ(X + Y) = √(σ(X)² + σ(Y)²).
Página: "Pitágoras na estatística". -/
theorem desvios_independentes {Ω : Type*} [MeasurableSpace Ω] {μ : Measure Ω}
    {X Y : Ω → ℝ} (hX : MemLp X 2 μ) (hY : MemLp Y 2 μ) (h : IndepFun X Y μ) :
    Real.sqrt (variance (X + Y) μ) =
      Real.sqrt ((Real.sqrt (variance X μ)) ^ 2 + (Real.sqrt (variance Y μ)) ^ 2) := by
  rw [h.variance_add hX hY, Real.sq_sqrt (variance_nonneg _ _),
    Real.sq_sqrt (variance_nonneg _ _)]

/-- O exemplo: erros com desvios padrão 3 mm e 4 mm dão 5 mm na soma, e não 7 mm. -/
theorem exemplo_desvios : Real.sqrt (3 ^ 2 + 4 ^ 2) = 5 := by
  rw [show (3 : ℝ) ^ 2 + 4 ^ 2 = 5 ^ 2 by norm_num]; exact Real.sqrt_sq (by norm_num)

end Estatistica

end Provas.Pitagoras
