import Mathlib

/-!
# Crescimento exponencial

Páginas: matematica-basica/exponencial.html e
en/elementary-math/exponential-growth.html.
-/

namespace Provas.Exponencial

open Real Filter Topology

/-! ## Somar × multiplicar -/

/-- Juros simples: somar n vezes a taxa r sobre V₀ é V₀·(1 + n·r). -/
theorem simples (V₀ r : ℝ) (n : ℕ) :
    V₀ + ∑ _k ∈ Finset.range n, V₀ * r = V₀ * (1 + n * r) := by
  simp [Finset.sum_const]; ring

/-- Juros compostos: multiplicar n vezes por (1 + r) é V₀·(1 + r)ⁿ. -/
theorem compostos (V₀ r : ℝ) (n : ℕ) :
    (fun V => V * (1 + r))^[n] V₀ = V₀ * (1 + r) ^ n := by
  induction n generalizing V₀ with
  | zero => simp
  | succ n ih => rw [Function.iterate_succ_apply, ih]; ring

/-- Com taxa positiva, os compostos nunca ficam abaixo dos simples
(desigualdade de Bernoulli), e no 1º período os dois são iguais. -/
theorem compostos_ganham (V₀ r : ℝ) (hV : 0 ≤ V₀) (hr : 0 ≤ r) (n : ℕ) :
    V₀ * (1 + n * r) ≤ V₀ * (1 + r) ^ n :=
  mul_le_mul_of_nonneg_left (one_add_mul_le_pow (by linarith) n) hV

theorem primeiro_periodo (V₀ r : ℝ) : V₀ * (1 + 1 * r) = V₀ * (1 + r) ^ 1 := by ring

/-! ## A função a·bˣ -/

/-- Em x = 0, y = a (porque b⁰ = 1). -/
theorem valor_inicial (a b : ℝ) : a * b ^ (0 : ℝ) = a := by simp

/-- Cada passo de 1 em x multiplica y por b. -/
theorem passo (a b x : ℝ) (hb : 0 < b) : a * b ^ (x + 1) = (a * b ^ x) * b := by
  rw [rpow_add hb, rpow_one]; ring

/-- Com a > 0 e b > 0, a·bˣ é positivo para todo x: nunca toca o zero. -/
theorem nunca_zero (a b x : ℝ) (ha : 0 < a) (hb : 0 < b) : 0 < a * b ^ x :=
  mul_pos ha (rpow_pos_of_pos hb x)

/-- Cresce com b > 1, decai com 0 < b < 1 (a > 0). -/
theorem cresce (a b x y : ℝ) (ha : 0 < a) (hb : 1 < b) (hxy : x < y) :
    a * b ^ x < a * b ^ y :=
  mul_lt_mul_of_pos_left (rpow_lt_rpow_of_exponent_lt hb hxy) ha

theorem decai (a b x y : ℝ) (ha : 0 < a) (hb0 : 0 < b) (hb1 : b < 1) (hxy : x < y) :
    a * b ^ y < a * b ^ x :=
  mul_lt_mul_of_pos_left (rpow_lt_rpow_of_exponent_gt hb0 hb1 hxy) ha

/-- Na escala logarítmica vira reta: log(a·bˣ) = log a + x·log b. -/
theorem vira_reta (a b x : ℝ) (ha : 0 < a) (hb : 0 < b) :
    Real.log (a * b ^ x) = Real.log a + x * Real.log b := by
  rw [Real.log_mul ha.ne' (rpow_pos_of_pos hb x).ne', Real.log_rpow hb]

/-- Meia-vida: se b^h = 1/2, então em h passos qualquer valor inicial cai à
metade — o tempo não depende de a. -/
theorem meia_vida (a b x h : ℝ) (hb : 0 < b) (hh : b ^ h = 1 / 2) :
    a * b ^ (x + h) = (a * b ^ x) / 2 := by
  rw [rpow_add hb, hh]; ring

/-- O número e: (1 + 1/n)ⁿ tende a e quando n cresce. -/
theorem numero_e :
    Tendsto (fun n : ℕ => (1 + 1 / (n : ℝ)) ^ n) atTop (𝓝 (Real.exp 1)) :=
  Real.tendsto_one_add_div_pow_exp 1

/-! ## Armadilhas -/

/-- 2ˣ passa qualquer potência fixa xᵏ: para x grande, xᵏ < 2ˣ. -/
theorem exponencial_vence (k : ℕ) : ∀ᶠ x : ℝ in atTop, x ^ k < 2 ^ x := by
  have hlog : (0 : ℝ) < Real.log 2 := Real.log_pos (by norm_num)
  have ho := isLittleO_pow_exp_pos_mul_atTop k hlog
  have hev := ho.def (by norm_num : (0 : ℝ) < 1 / 2)
  filter_upwards [hev, eventually_gt_atTop (0 : ℝ)] with x hx hx0
  have he : (2 : ℝ) ^ x = Real.exp (Real.log 2 * x) := by
    rw [rpow_def_of_pos (by norm_num), mul_comm]
  rw [he]
  have hpos : 0 < Real.exp (Real.log 2 * x) := Real.exp_pos _
  rw [Real.norm_eq_abs, Real.norm_eq_abs, abs_of_pos hpos] at hx
  calc x ^ k ≤ |x ^ k| := le_abs_self _
    _ ≤ 1 / 2 * Real.exp (Real.log 2 * x) := hx
    _ < Real.exp (Real.log 2 * x) := by linarith

/-- 1,1² = 1,21; 0,5·1,5 = 0,75; 2¹⁰ = 1024. -/
theorem armadilhas : (1.1 : ℚ) ^ 2 = 1.21 ∧ (0.5 : ℚ) * 1.5 = 0.75 ∧ (2 : ℕ) ^ 10 = 1024 := by
  norm_num

/-! ## Números da página -/

/-- Exemplo resolvido: R$ 2.000 a 1% ao mês por 12 meses. Compostos
2000·1,01¹² ≈ 2253,65 (entre 2253,645 e 2253,655); simples 2000·(1 + 12·0,01) = 2240. -/
theorem ex_resolvido :
    (2000 : ℚ) * (1 + 12 * 0.01) = 2240 ∧
      2253.645 < (2000 : ℚ) * 1.01 ^ 12 ∧ (2000 : ℚ) * 1.01 ^ 12 < 2253.655 ∧
      1.12682 < (1.01 : ℚ) ^ 12 ∧ (1.01 : ℚ) ^ 12 < 1.12683 := by
  norm_num

/-- Exercícios: 50·2⁶ = 3200; 1000·(1 + 3·0,1) = 1300 e 1000·1,1³ = 1331;
100 + 10·15 = 250 e 100·1,15¹⁰ ≈ 404,56 (mais de 1,5·250 = 375);
50000·0,8³ = 25600; 80·0,5³ = 10; 3·0,5ˣ para x = 0…3. -/
theorem ex_exercicios :
    (50 : ℚ) * 2 ^ 6 = 3200 ∧ (1000 : ℚ) * (1 + 3 * 0.1) = 1300 ∧
      (1000 : ℚ) * 1.1 ^ 3 = 1331 ∧ (100 : ℚ) + 10 * 15 = 250 ∧
      404.555 < (100 : ℚ) * 1.15 ^ 10 ∧ (100 : ℚ) * 1.15 ^ 10 < 404.565 ∧
      (375 : ℚ) < 100 * 1.15 ^ 10 ∧
      (50000 : ℚ) * 0.8 ^ 3 = 25600 ∧ (0.8 : ℚ) ^ 3 = 0.512 ∧ (80 : ℚ) * 0.5 ^ 3 = 10 ∧
      (3 : ℚ) * 0.5 = 1.5 ∧ (3 : ℚ) * 0.5 ^ 2 = 0.75 ∧ (3 : ℚ) * 0.5 ^ 3 = 0.375 := by
  norm_num

set_option exponentiation.threshold 400 in
/-- Contas do exemplo e do quadro do número e: 2000·1,1268 = 2253,6 (com o
fator cortado); 2253,65 − 2000 = 253,65 e 253,65 − 240 = 13,65; 1,01¹² dá mais
de 12,68%; (1 + 1/12)¹² ≈ 2,613 e (1 + 1/365)³⁶⁵ ≈ 2,7146. -/
theorem ex_numeros :
    (2000 : ℚ) * 1.1268 = 2253.6 ∧ (2253.65 : ℚ) - 2000 = 253.65 ∧ (253.65 : ℚ) - 240 = 13.65 ∧
      (1.12675 : ℚ) < 1.01 ^ 12 ∧ (1.01 : ℚ) ^ 12 < 1.12685 ∧
      (2.613 : ℚ) < (1 + 1 / 12) ^ 12 ∧ ((1 : ℚ) + 1 / 12) ^ 12 < 2.614 ∧
      (2.71455 : ℚ) < (1 + 1 / 365) ^ 365 ∧ ((1 : ℚ) + 1 / 365) ^ 365 < 2.71465 := by
  refine ⟨by norm_num, by norm_num, by norm_num, by norm_num, by norm_num, by norm_num,
    by norm_num, ?_, ?_⟩ <;> rw [show (1 : ℚ) + 1 / 365 = 366 / 365 by norm_num, div_pow]
  · rw [lt_div_iff₀ (by positivity), show (2.71455 : ℚ) = 54291 / 20000 by norm_num,
      div_mul_eq_mul_div, div_lt_iff₀ (by norm_num)]
    exact_mod_cast (by decide : (54291 * 365 ^ 365 : ℕ) < 366 ^ 365 * 20000)
  · rw [div_lt_iff₀ (by positivity), show (2.71465 : ℚ) = 54293 / 20000 by norm_num,
      div_mul_eq_mul_div, lt_div_iff₀ (by norm_num)]
    exact_mod_cast (by decide : (366 ^ 365 * 20000 : ℕ) < 54293 * 365 ^ 365)

end Provas.Exponencial
