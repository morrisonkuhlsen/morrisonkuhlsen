import Mathlib

/-!
# Trigonometria no triângulo retângulo

Página: /matematica-basica/trigonometria.html (e a versão em inglês,
/en/elementary-math/trigonometry.html).

O que a página afirma valer sempre: seno, cosseno e tangente como razões entre os lados
de um triângulo retângulo; as razões dependem só do ângulo, e não do tamanho do triângulo;
a relação fundamental sen² + cos² = 1 (pela trigonometria e por Pitágoras); tan = sen/cos;
seno e cosseno de ângulos complementares; os valores dos ângulos notáveis; a conversão de
graus para radianos; a armadilha sen(2θ) ≠ 2 sen θ; e todas as contas exatas da página.
-/

namespace Provas.Trigonometria

open Real EuclideanGeometry

variable {V P : Type*} [NormedAddCommGroup V] [InnerProductSpace ℝ V] [MetricSpace P]
  [NormedAddTorsor V P]

/-! ## As razões -/

/-- Num triângulo ABC com ângulo reto em B, olhando do ângulo θ em C: o cateto oposto a θ
é AB, o adjacente é CB e a hipotenusa é AC. Então sen θ = oposto / hipotenusa. -/
theorem seno_razao {A B C : P} (h : ∠ A B C = π / 2) (hAC : A ≠ C) :
    sin (∠ B C A) = dist A B / dist A C := by
  have h1 := sin_angle_mul_dist_of_angle_eq_pi_div_two h
  have hd : dist A C ≠ 0 := dist_ne_zero.mpr hAC
  field_simp
  linarith

/-- cos θ = adjacente / hipotenusa. -/
theorem cosseno_razao {A B C : P} (h : ∠ A B C = π / 2) (hAC : A ≠ C) :
    cos (∠ B C A) = dist C B / dist A C := by
  have h1 := cos_angle_mul_dist_of_angle_eq_pi_div_two h
  have hd : dist A C ≠ 0 := dist_ne_zero.mpr hAC
  field_simp
  linarith

/-- tan θ = oposto / adjacente (com o cateto adjacente diferente de zero). -/
theorem tangente_razao {A B C : P} (h : ∠ A B C = π / 2) (hCB : C ≠ B) :
    tan (∠ B C A) = dist A B / dist C B := by
  have h1 := tan_angle_mul_dist_of_angle_eq_pi_div_two h (Or.inr hCB)
  have hd : dist C B ≠ 0 := dist_ne_zero.mpr hCB
  field_simp
  linarith

/-- O laboratório: dois triângulos retângulos com o mesmo ângulo θ têm a mesma razão
oposto/hipotenusa, qualquer que seja o tamanho de cada um. -/
theorem razao_so_depende_do_angulo {A B C A' B' C' : P}
    (h : ∠ A B C = π / 2) (h' : ∠ A' B' C' = π / 2) (hAC : A ≠ C) (hAC' : A' ≠ C')
    (hθ : ∠ B C A = ∠ B' C' A') :
    dist A B / dist A C = dist A' B' / dist A' C' ∧
    dist C B / dist A C = dist C' B' / dist A' C' := by
  constructor
  · rw [← seno_razao h hAC, ← seno_razao h' hAC', hθ]
  · rw [← cosseno_razao h hAC, ← cosseno_razao h' hAC', hθ]

/-! ## A relação fundamental -/

/-- sen² θ + cos² θ = 1, para todo θ. -/
theorem fundamental (θ : ℝ) : sin θ ^ 2 + cos θ ^ 2 = 1 := sin_sq_add_cos_sq θ

/-- A mesma relação vinda de Pitágoras: se a² + b² = c² e c ≠ 0, então
(a/c)² + (b/c)² = 1. -/
theorem fundamental_por_pitagoras (a b c : ℝ) (hc : c ≠ 0) (h : a ^ 2 + b ^ 2 = c ^ 2) :
    (a / c) ^ 2 + (b / c) ^ 2 = 1 := by
  rw [div_pow, div_pow, ← add_div, h, div_self (pow_ne_zero 2 hc)]

/-- tan θ = sen θ / cos θ. -/
theorem tangente_seno_cosseno (θ : ℝ) : tan θ = sin θ / cos θ := tan_eq_sin_div_cos θ

/-- Ângulos complementares (somam 90°): o seno de um é o cosseno do outro. -/
theorem complementares (θ : ℝ) : sin (π / 2 - θ) = cos θ ∧ cos (π / 2 - θ) = sin θ :=
  ⟨sin_pi_div_two_sub θ, cos_pi_div_two_sub θ⟩

/-! ## Graus e radianos -/

/-- 30°, 45°, 60° e 90° em radianos: multiplicar por π/180. -/
theorem graus_radianos :
    (30 : ℝ) * (π / 180) = π / 6 ∧ (45 : ℝ) * (π / 180) = π / 4 ∧
    (60 : ℝ) * (π / 180) = π / 3 ∧ (90 : ℝ) * (π / 180) = π / 2 := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

/-! ## Os ângulos notáveis -/

/-- A tabela dos ângulos notáveis (30° = π/6, 45° = π/4, 60° = π/3). -/
theorem notaveis :
    sin (π / 6) = 1 / 2 ∧ cos (π / 6) = √3 / 2 ∧ tan (π / 6) = √3 / 3 ∧
    sin (π / 4) = √2 / 2 ∧ cos (π / 4) = √2 / 2 ∧ tan (π / 4) = 1 ∧
    sin (π / 3) = √3 / 2 ∧ cos (π / 3) = 1 / 2 ∧ tan (π / 3) = √3 := by
  refine ⟨sin_pi_div_six, cos_pi_div_six, ?_, sin_pi_div_four, cos_pi_div_four,
    tan_pi_div_four, sin_pi_div_three, cos_pi_div_three, tan_pi_div_three⟩
  rw [tan_pi_div_six]
  have h3 : (0 : ℝ) < √3 := by positivity
  field_simp
  rw [Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]

/-- De onde vem o 30°: no triângulo equilátero de lado 2 cortado ao meio, os catetos
são 1 e √3 e a hipotenusa é 2 (Pitágoras: 1 + 3 = 4). -/
theorem meio_equilatero : (1 : ℝ) ^ 2 + (√3) ^ 2 = 2 ^ 2 := by
  rw [Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]; norm_num

/-- De onde vem o 45°: no quadrado de lado 1, a diagonal mede √2. -/
theorem meio_quadrado : (1 : ℝ) ^ 2 + 1 ^ 2 = (√2) ^ 2 := by
  rw [Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)]; norm_num

/-! ## As contas da página -/

/-- Exemplo 1 (rampa de 10 m a 30°): sobe 10·sen 30° = 5 m e avança 10·cos 30° = 5√3 m. -/
theorem exemplo_rampa : 10 * sin (π / 6) = 5 ∧ 10 * cos (π / 6) = 5 * √3 := by
  rw [sin_pi_div_six, cos_pi_div_six]; constructor <;> ring

/-- Exemplo 3 (escada de 5 m com o pé a 1,4 m, altura 4,8 m da lição de Pitágoras): os
cossenos e senos da escada cumprem a relação fundamental. -/
theorem exemplo_escada : ((1.4 : ℝ) / 5) ^ 2 + ((4.8 : ℝ) / 5) ^ 2 = 1 := by norm_num

/-- Exercícios: 8·sen 30° = 4; 10·tan 45° = 10; 4·tan 60° = 4√3; e no triângulo 3-4-5,
(3/5)² + (4/5)² = 1. -/
theorem exercicios :
    8 * sin (π / 6) = 4 ∧ 10 * tan (π / 4) = 10 ∧ 4 * tan (π / 3) = 4 * √3 ∧
    ((3 : ℝ) / 5) ^ 2 + ((4 : ℝ) / 5) ^ 2 = 1 := by
  rw [sin_pi_div_six, tan_pi_div_four, tan_pi_div_three]
  refine ⟨by norm_num, by norm_num, rfl, by norm_num⟩

/-- A armadilha: sen(2 · 30°) não é 2 · sen 30°. -/
theorem armadilha_dobro : sin (2 * (π / 6)) ≠ 2 * sin (π / 6) := by
  have : 2 * (π / 6) = π / 3 := by ring
  rw [this, sin_pi_div_three, sin_pi_div_six]
  intro h
  have h3 : √3 = 2 := by linarith
  have : (√3) ^ 2 = 4 := by rw [h3]; norm_num
  rw [Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)] at this
  norm_num at this

/-! ## Na estatística -/

/-- O exemplo da correlação: x = (1, 2, 3) e y = (1, 3, 2), centrados nas médias, viram
u = (−1, 0, 1) e v = (−1, 1, 0). O cosseno do ângulo entre eles, u·v / (|u| |v|), é 1/2,
que é o cosseno de 60°: a correlação r = 0,5. -/
theorem correlacao_cosseno :
    ((-1 : ℝ) * -1 + 0 * 1 + 1 * 0) /
      (√((-1) ^ 2 + 0 ^ 2 + 1 ^ 2) * √((-1) ^ 2 + 1 ^ 2 + 0 ^ 2)) = cos (π / 3) := by
  rw [cos_pi_div_three]
  have h : √((-1 : ℝ) ^ 2 + 0 ^ 2 + 1 ^ 2) * √((-1) ^ 2 + 1 ^ 2 + 0 ^ 2) = 2 := by
    rw [← Real.sqrt_mul (by norm_num)]
    norm_num
  rw [h]; norm_num

end Provas.Trigonometria
