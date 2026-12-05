import Mathlib

/-!
# Logaritmos — o expoente que falta

Páginas: matematica-basica/logaritmos.html e en/elementary-math/logarithms.html.

O logaritmo na base b é `Real.logb b x` (= ln x / ln b); o natural é
`Real.log`. A potência de expoente real é `Real.rpow` (b ^ y).

Observação: em Lean, `Real.log` está definido também para x ≤ 0 (com
log 0 = 0 e log(−x) = log x), por convenção. Os enunciados abaixo mantêm as
hipóteses que a página diz (b > 0, b ≠ 1, x > 0, y > 0), para serem
exatamente o que a página afirma.
-/

namespace Provas.Logaritmos

open Real

/-! ## A definição -/

/-- log_b x = y ⇔ b^y = x, para b > 0, b ≠ 1 e x > 0. -/
theorem definicao (b x y : ℝ) (hb : 0 < b) (hb1 : b ≠ 1) (hx : 0 < x) :
    logb b x = y ↔ b ^ y = x :=
  logb_eq_iff_rpow_eq hb hb1 hx

/-- Exemplo do início: log₂ 8 = 3, porque 2³ = 8. -/
theorem log2_de_8 : logb 2 8 = 3 := by
  rw [definicao 2 8 3 (by norm_num) (by norm_num) (by norm_num)]
  norm_num

/-! ## Regras -/

/-- Logaritmo do produto, para x, y > 0. -/
theorem produto (b x y : ℝ) (hx : 0 < x) (hy : 0 < y) :
    logb b (x * y) = logb b x + logb b y :=
  logb_mul hx.ne' hy.ne'

/-- Logaritmo do quociente, para x, y > 0. -/
theorem quociente (b x y : ℝ) (hx : 0 < x) (hy : 0 < y) :
    logb b (x / y) = logb b x - logb b y :=
  logb_div hx.ne' hy.ne'

/-- Logaritmo da potência, para x > 0 e qualquer expoente real k. -/
theorem potencia (b x k : ℝ) (hx : 0 < x) :
    logb b (x ^ k) = k * logb b x :=
  logb_rpow_eq_mul_logb_of_pos hx

/-- Mudança de base pelo ln: log_b x = ln x / ln b. -/
theorem mudanca_ln (b x : ℝ) : logb b x = log x / log b := rfl

/-- Mudança de base para qualquer base c > 0, c ≠ 1 (a página cita c = 10). -/
theorem mudanca_geral (b c x : ℝ) (hc : 0 < c) (hc1 : c ≠ 1) :
    logb b x = logb c x / logb c b := by
  have hlc : log c ≠ 0 := log_ne_zero_of_pos_of_ne_one hc hc1
  simp only [logb]
  by_cases hlb : log b = 0
  · simp [hlb]
  · field_simp

/-- Potência e logaritmo se desfazem: b^(log_b x) = x para x > 0. -/
theorem inverso_potencia (b x : ℝ) (hb : 0 < b) (hb1 : b ≠ 1) (hx : 0 < x) :
    b ^ logb b x = x :=
  rpow_logb hb hb1 hx

/-- … e log_b(b^k) = k para todo k real. -/
theorem inverso_log (b k : ℝ) (hb : 0 < b) (hb1 : b ≠ 1) : logb b (b ^ k) = k :=
  logb_rpow hb hb1

/-! ## Casos especiais -/

/-- log_b 1 = 0. -/
theorem log_de_um (b : ℝ) : logb b 1 = 0 := logb_one

/-- log_b b = 1, para b > 0, b ≠ 1. -/
theorem log_da_base (b : ℝ) (hb : 0 < b) (hb1 : b ≠ 1) : logb b b = 1 := by
  have hlb : log b ≠ 0 := log_ne_zero_of_pos_of_ne_one hb hb1
  simp only [logb]
  exact div_self hlb

/-- Nenhuma potência de base positiva dá zero ou negativo: b^y > 0. -/
theorem potencia_positiva (b y : ℝ) (hb : 0 < b) : 0 < b ^ y := rpow_pos_of_pos hb y

/-- Base 1 não serve: 1^y = 1 para todo y, então 1^y = 5 não tem solução. -/
theorem base_um_nao_serve : ¬ ∃ y : ℝ, (1 : ℝ) ^ y = 5 := by
  rintro ⟨y, h⟩
  rw [one_rpow] at h
  norm_num at h

/-- Parte inteira do log₁₀ e número de algarismos: 10² ≤ 500 < 10³, logo
2 ≤ log₁₀ 500 < 3, e 500 tem 3 algarismos. -/
theorem log10_de_500 : 2 ≤ logb 10 500 ∧ logb 10 500 < 3 ∧ (Nat.digits 10 500).length = 3 := by
  refine ⟨?_, ?_, by norm_num⟩
  · rw [le_logb_iff_rpow_le (by norm_num) (by norm_num)]; norm_num
  · rw [logb_lt_iff_lt_rpow (by norm_num) (by norm_num)]; norm_num

/-- Bits: 2⁹ < 1000 ≤ 2¹⁰, logo 9 < log₂ 1000 ≤ 10 (são precisos 10 bits). -/
theorem bits_para_1000 : 9 < logb 2 1000 ∧ logb 2 1000 ≤ 10 := by
  refine ⟨?_, ?_⟩
  · rw [lt_logb_iff_rpow_lt (by norm_num) (by norm_num)]; norm_num
  · rw [logb_le_iff_le_rpow (by norm_num) (by norm_num)]; norm_num

/-! ## Armadilhas -/

/-- Logaritmo da soma: log_b(x + y) = log_b x + log_b y só quando
x + y = x · y (b > 0, b ≠ 1, x, y > 0). -/
theorem soma_so_se (b x y : ℝ) (hb : 0 < b) (hb1 : b ≠ 1) (hx : 0 < x) (hy : 0 < y) :
    logb b (x + y) = logb b x + logb b y ↔ x + y = x * y := by
  rw [← produto b x y hx hy]
  have hlb : log b ≠ 0 := log_ne_zero_of_pos_of_ne_one hb hb1
  constructor
  · intro h
    simp only [logb] at h
    have h' : log (x + y) = log (x * y) := by
      field_simp at h; linarith
    exact log_injOn_pos (Set.mem_Ioi.mpr (by linarith)) (Set.mem_Ioi.mpr (mul_pos hx hy)) h'
  · intro h; rw [h]

/-- Com os inteiros dos controles (x ≥ 1, y ≥ 2), x + y = x · y só com x = y = 2. -/
theorem soma_inteiros (x y : ℕ) (hx : 1 ≤ x) (hy : 2 ≤ y) :
    x + y = x * y ↔ x = 2 ∧ y = 2 := by
  constructor
  · intro h
    have hx2 : x ≤ 2 := by nlinarith
    interval_cases x <;> omega
  · rintro ⟨rfl, rfl⟩; rfl

/-- Contraexemplo da soma: log₂(2 + 6) = 3, mas log₂ 2 + log₂ 6 = log₂ 12 ≠ 3. -/
theorem soma_contraexemplo : logb 2 (2 + 6) ≠ logb 2 2 + logb 2 6 := by
  rw [Ne, soma_so_se 2 2 6 (by norm_num) (by norm_num) (by norm_num) (by norm_num)]
  norm_num

/-- Dividir logaritmos é mudar de base: log_b x / log_b y = log_y x. -/
theorem divisao_e_mudanca (b x y : ℝ) (hb : 0 < b) (hb1 : b ≠ 1) :
    logb b x / logb b y = logb y x := by
  have hlb : log b ≠ 0 := log_ne_zero_of_pos_of_ne_one hb hb1
  simp only [logb]
  field_simp

/-- … e não é o logaritmo da divisão: log₂ 8 / log₂ 2 = 3, mas log₂(8/2) = 2. -/
theorem divisao_contraexemplo : logb 2 8 / logb 2 2 ≠ logb 2 (8 / 2) := by
  have h4 : logb 2 (8 / 2) = 2 := by
    rw [definicao _ _ _ (by norm_num) (by norm_num) (by norm_num)]; norm_num
  rw [log2_de_8, log_da_base 2 (by norm_num) (by norm_num), h4]
  norm_num

/-- As duas coincidências dos controles: log₂ 16 / log₂ 4 = log₂(16/4) = 2 e
log₃ 81 / log₃ 9 = log₃(81/9) = 2. -/
theorem divisao_coincidencias :
    logb 2 16 / logb 2 4 = logb 2 (16 / 4) ∧ logb 3 81 / logb 3 9 = logb 3 (81 / 9) := by
  have e : ∀ (b x y : ℝ), 0 < b → b ≠ 1 → 0 < x → b ^ y = x → logb b x = y :=
    fun b x y hb hb1 hx h => (definicao b x y hb hb1 hx).mpr h
  rw [e 2 16 4 (by norm_num) (by norm_num) (by norm_num) (by norm_num),
    e 2 4 2 (by norm_num) (by norm_num) (by norm_num) (by norm_num),
    e 2 (16 / 4) 2 (by norm_num) (by norm_num) (by norm_num) (by norm_num),
    e 3 81 4 (by norm_num) (by norm_num) (by norm_num) (by norm_num),
    e 3 9 2 (by norm_num) (by norm_num) (by norm_num) (by norm_num),
    e 3 (81 / 9) 2 (by norm_num) (by norm_num) (by norm_num) (by norm_num)]
  norm_num

/-! ## Tempo para dobrar (calculadora) -/

/-- Com fator g > 0, g ≠ 1 por período e meta M > 0, t = ln M / ln g resolve g^t = M. -/
theorem tempo_resolve (g M : ℝ) (hg : 0 < g) (hg1 : g ≠ 1) (hM : 0 < M) :
    g ^ (log M / log g) = M :=
  rpow_logb hg hg1 hM

/-! ## Exemplo resolvido: 50.000 · 1,02^t = 80.000 -/

/-- t = ln 1,6 / ln 1,02 resolve a equação, e fica entre 23 e 24 anos. -/
theorem populacao :
    (50000 : ℝ) * (1.02 : ℝ) ^ (log 1.6 / log 1.02) = 80000 ∧
    23 < log 1.6 / log 1.02 ∧ log 1.6 / log 1.02 < 24 := by
  have ht : (1.02 : ℝ) ^ (log 1.6 / log 1.02) = 1.6 :=
    tempo_resolve 1.02 1.6 (by norm_num) (by norm_num) (by norm_num)
  have hl : log 1.6 / log 1.02 = logb 1.02 1.6 := rfl
  refine ⟨by rw [ht]; norm_num, ?_, ?_⟩
  · rw [hl, lt_logb_iff_rpow_lt (by norm_num) (by norm_num)]; norm_num
  · rw [hl, logb_lt_iff_lt_rpow (by norm_num) (by norm_num)]; norm_num

/-! ## Exercícios -/

/-- 1. log₂ 32 = 5 e log₃ 81 = 4. -/
theorem exercicio1 : logb 2 32 = 5 ∧ logb 3 81 = 4 := by
  constructor <;> rw [definicao _ _ _ (by norm_num) (by norm_num) (by norm_num)] <;> norm_num

/-- 2. log₁₀ 0,001 = −3. -/
theorem exercicio2 : logb 10 0.001 = -3 := by
  rw [definicao _ _ _ (by norm_num) (by norm_num) (by norm_num), rpow_neg (by norm_num)]
  norm_num

/-- 3. log 2 + log 5 = 1 (base 10). -/
theorem exercicio3 : logb 10 2 + logb 10 5 = 1 := by
  rw [← produto 10 2 5 (by norm_num) (by norm_num)]
  norm_num

/-- 4. 2^x = 50 tem x = log 50 / log 2 (em qualquer base: aqui, ln), entre 5 e 6. -/
theorem exercicio4 :
    (2 : ℝ) ^ (log 50 / log 2) = 50 ∧ 5 < log 50 / log 2 ∧ log 50 / log 2 < 6 := by
  have hl : log 50 / log 2 = logb 2 50 := rfl
  refine ⟨tempo_resolve 2 50 (by norm_num) (by norm_num) (by norm_num), ?_, ?_⟩
  · rw [hl, lt_logb_iff_rpow_lt (by norm_num) (by norm_num)]; norm_num
  · rw [hl, logb_lt_iff_lt_rpow (by norm_num) (by norm_num)]; norm_num

/-- 5. A 6% ao ano, t = ln 2 / ln 1,06 fica entre 11 e 12: dobra no fim do 12º ano. -/
theorem exercicio5 :
    (1.06 : ℝ) ^ (log 2 / log 1.06) = 2 ∧ 11 < log 2 / log 1.06 ∧ log 2 / log 1.06 < 12 := by
  have hl : log 2 / log 1.06 = logb 1.06 2 := rfl
  refine ⟨tempo_resolve 1.06 2 (by norm_num) (by norm_num) (by norm_num), ?_, ?_⟩
  · rw [hl, lt_logb_iff_rpow_lt (by norm_num) (by norm_num)]; norm_num
  · rw [hl, logb_lt_iff_lt_rpow (by norm_num) (by norm_num)]; norm_num

/-- 6. 2¹⁰⁰ tem 31 algarismos. -/
theorem exercicio6 : (Nat.digits 10 (2 ^ 100)).length = 31 := by norm_num

/-- 6, pelo logaritmo: 30 ≤ log₁₀ 2¹⁰⁰ < 31. -/
theorem exercicio6_log :
    30 ≤ logb 10 ((2 : ℝ) ^ (100 : ℕ)) ∧ logb 10 ((2 : ℝ) ^ (100 : ℕ)) < 31 := by
  refine ⟨?_, ?_⟩
  · rw [le_logb_iff_rpow_le (by norm_num) (by norm_num)]; norm_num
  · rw [logb_lt_iff_lt_rpow (by norm_num) (by norm_num)]; norm_num

end Provas.Logaritmos
