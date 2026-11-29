import Mathlib

/-!
# Mistérios do cara ou coroa

Post: /cara-ou-coroa/ (e a versão em inglês, /coin-toss-mysteries/).

Identidades e demonstrações usadas no post: esperança e variância da Bernoulli(p),
simplificação da Binomial para moeda justa, variância e desvio padrão da proporção
amostral, cota de Chebyshev para a Lei Fraca dos Grandes Números, recorrência do
tempo de espera até k caras consecutivas (E[T] = 2^(k+1) − 2), contagem de janelas
sobrepostas e contas exatas dos exemplos.
-/

namespace Provas.CaraOuCoroa

open MeasureTheory ProbabilityTheory Filter Finset

/-- Esperança de uma variável de Bernoulli(p): (1 − p)·0 + p·1 = p.
Post: /cara-ou-coroa/ (seção "Formalizando o cara ou coroa como variável de Bernoulli"). -/
theorem esperanca_bernoulli (p : ℝ) : (1 - p) * 0 + p * 1 = p := by
  ring

/-- Variância de uma variável de Bernoulli(p): (1 − p)·(0 − p)² + p·(1 − p)² = p(1 − p).
Post: /cara-ou-coroa/ (seção "Formalizando o cara ou coroa como variável de Bernoulli"). -/
theorem variancia_bernoulli (p : ℝ) :
    (1 - p) * (0 - p) ^ 2 + p * (1 - p) ^ 2 = p * (1 - p) := by
  ring

/-- Na moeda justa (p = 1/2), a Bernoulli tem esperança 1/2 e variância 1/4.
Post: /cara-ou-coroa/ (seção 2). -/
theorem bernoulli_moeda_justa :
    (1 - (1 / 2 : ℝ)) * 0 + (1 / 2) * 1 = 1 / 2 ∧
    (1 / 2 : ℝ) * (1 - 1 / 2) = 1 / 4 := by
  norm_num

/-- Simplificação da Binomial para moeda justa (p = 1/2): para 0 ≤ k ≤ n,
C(n, k)·(1/2)^k·(1 − 1/2)^(n − k) = C(n, k) / 2^n.
Post: /cara-ou-coroa/ (seção "Vários lançamentos: contagem de caras e distribuição Binomial"). -/
theorem binomial_moeda_justa {n k : ℕ} (hk : k ≤ n) :
    (Nat.choose n k : ℝ) * (1 / 2 : ℝ) ^ k * (1 - 1 / 2) ^ (n - k) =
      (Nat.choose n k : ℝ) / (2 : ℝ) ^ n := by
  have h1 : (1 - (1 / 2 : ℝ)) = 1 / 2 := by norm_num
  rw [h1, mul_assoc, ← pow_add, Nat.add_sub_of_le hk, one_div, inv_pow, div_eq_mul_inv]

/-- As probabilidades da Binomial(n, 1/2) somam 1: Σ_{k=0}^n C(n, k) / 2^n = 1.
Post: /cara-ou-coroa/ (seção 3). -/
theorem soma_binomial_moeda_justa (n : ℕ) :
    ∑ k ∈ range (n + 1), (Nat.choose n k : ℝ) / (2 : ℝ) ^ n = 1 := by
  rw [← Finset.sum_div]
  have hsum : (∑ k ∈ range (n + 1), (Nat.choose n k : ℝ)) = (2 : ℝ) ^ n := by
    exact_mod_cast Nat.sum_range_choose n
  rw [hsum, div_self (by positivity)]

/-- Variância da proporção amostral p̂ₙ = X/n para moeda justa, com n ≥ 1:
(1/n²)·(n/4) = 1/(4n).
Post: /cara-ou-coroa/ (seção 5). -/
theorem variancia_proporcao {n : ℕ} (hn : 0 < n) :
    (1 / (n : ℝ)) ^ 2 * ((n : ℝ) / 4) = 1 / (4 * (n : ℝ)) := by
  have hn' : (n : ℝ) ≠ 0 := by exact_mod_cast hn.ne'
  field_simp

/-- Desvio padrão da proporção amostral p̂ₙ para moeda justa, com n ≥ 1:
√(1/(4n)) = 1/(2√n).
Post: /cara-ou-coroa/ (seção 5). -/
theorem desvio_padrao_proporcao {n : ℕ} (hn : 0 < n) :
    Real.sqrt (1 / (4 * (n : ℝ))) = 1 / (2 * Real.sqrt (n : ℝ)) := by
  have hn' : (0 : ℝ) ≤ (n : ℝ) := by positivity
  rw [one_div, Real.sqrt_inv, Real.sqrt_mul (by norm_num : (0 : ℝ) ≤ 4),
    show Real.sqrt 4 = 2 by norm_num, ← one_div]

/-- A cota de Chebyshev 1/(4nε²) tende a 0 quando n → ∞, para todo ε > 0.
Post: /cara-ou-coroa/ (seção "Uma demonstração curta de lousa via Chebyshev"). -/
theorem cota_chebyshev_tende_zero {ε : ℝ} (_hε : 0 < ε) :
    Tendsto (fun n : ℕ ↦ 1 / (4 * (n : ℝ) * ε ^ 2)) atTop (nhds 0) := by
  have h1 : Tendsto (fun n : ℕ ↦ (n : ℝ)⁻¹) atTop (nhds 0) :=
    tendsto_inv_atTop_zero.comp tendsto_natCast_atTop_atTop
  have h2 : Tendsto (fun n : ℕ ↦ (1 / (4 * ε ^ 2)) * (n : ℝ)⁻¹) atTop
      (nhds ((1 / (4 * ε ^ 2)) * 0)) :=
    h1.const_mul (1 / (4 * ε ^ 2))
  simp only [mul_zero] at h2
  refine h2.congr fun n ↦ ?_
  ring

/-- Lei Fraca dos Grandes Números via Chebyshev para lançamentos i.i.d. com média 1/2
e variância 1/4: para todo n ≥ 1 e ε > 0, P(|p̂ₙ − 1/2| ≥ ε) ≤ 1/(4nε²).
Post: /cara-ou-coroa/ (seção "Uma demonstração curta de lousa via Chebyshev"). -/
theorem chebyshev_moeda_justa {Ω : Type*} [MeasurableSpace Ω] {P : Measure Ω}
    [IsProbabilityMeasure P] {X : ℕ → Ω → ℝ}
    (hindep : iIndepFun X P)
    (hident : ∀ i, IdentDistrib (X i) (X 0) P P)
    (hX : MemLp (X 0) 2 P)
    (hmean : P[X 0] = 1 / 2)
    (hvar : Var[X 0; P] = 1 / 4)
    {n : ℕ} (hn : 0 < n) {ε : ℝ} (hε : 0 < ε) :
    P {ω | ε ≤ |(∑ k ∈ range n, X k ω) / n - 1 / 2|} ≤
      ENNReal.ofReal (1 / (4 * (n : ℝ) * ε ^ 2)) := by
  set pHat : Ω → ℝ := fun ω ↦ (∑ k ∈ range n, X k ω) / n
  have hn' : (n : ℝ) ≠ 0 := by exact_mod_cast hn.ne'
  have hmem : ∀ k ∈ range n, MemLp (X k) 2 P := fun k _ ↦ (hident k).memLp_iff.2 hX
  have hsum_mem : ∀ s : Finset ℕ, (∀ k ∈ s, MemLp (X k) 2 P) →
      MemLp (fun ω ↦ ∑ k ∈ s, X k ω) 2 P := by
    intro s
    induction s using Finset.cons_induction with
    | empty => intro _; simp
    | cons a s ha ih =>
      intro hs
      simp only [Finset.sum_cons]
      exact (hs a (Finset.mem_cons_self a s)).add
        (ih fun k hk ↦ hs k (Finset.mem_cons_of_mem hk))
  have hpHat_mem : MemLp pHat 2 P := by
    have heq : pHat = fun ω ↦ (n : ℝ)⁻¹ * (∑ k ∈ range n, X k ω) := by
      funext ω; simp [pHat, div_eq_inv_mul]
    rw [heq]
    exact (hsum_mem (range n) hmem).const_mul (n : ℝ)⁻¹
  have hsum_int : ∀ s : Finset ℕ, (∀ k ∈ s, MemLp (X k) 2 P) →
      ∫ ω, (∑ k ∈ s, X k ω) ∂P = ∑ k ∈ s, P[X k] := by
    intro s
    induction s using Finset.cons_induction with
    | empty => intro _; simp
    | cons a s ha ih =>
      intro hs
      have hrest : Integrable (fun ω ↦ ∑ k ∈ s, X k ω) P :=
        (hsum_mem s fun k hk ↦ hs k (Finset.mem_cons_of_mem hk)).integrable one_le_two
      simp only [Finset.sum_cons]
      rw [integral_add ((hs a (Finset.mem_cons_self a s)).integrable one_le_two) hrest,
        ih fun k hk ↦ hs k (Finset.mem_cons_of_mem hk)]
  have hpHat_mean : P[pHat] = 1 / 2 := by
    have hsame_m : ∀ k ∈ range n, P[X k] = 1 / 2 := fun k _ ↦ by
      rw [(hident k).integral_eq, hmean]
    calc P[pHat]
        = (∫ ω, ∑ k ∈ range n, X k ω ∂P) / n := integral_div (n : ℝ) _
      _ = (∑ k ∈ range n, P[X k]) / n := by rw [hsum_int (range n) hmem]
      _ = (∑ _k ∈ range n, (1 / 2 : ℝ)) / n := by rw [sum_congr rfl hsame_m]
      _ = ((n : ℝ) * (1 / 2)) / n := by simp [sum_const, nsmul_eq_mul]
      _ = 1 / 2 := by field_simp
  have hpHat_var : Var[pHat; P] = 1 / (4 * (n : ℝ)) := by
    have hsum_v : Var[∑ k ∈ range n, X k; P] = ∑ k ∈ range n, Var[X k; P] :=
      IndepFun.variance_sum hmem fun i _ j _ hij ↦ hindep.indepFun hij
    have hsame_v : ∀ k ∈ range n, Var[X k; P] = 1 / 4 := fun k _ ↦ by
      rw [(hident k).variance_eq, hvar]
    have hfun : pHat = fun ω ↦ (1 / (n : ℝ)) * (∑ k ∈ range n, X k) ω := by
      funext ω; simp [pHat, Finset.sum_apply, div_eq_inv_mul]
    rw [hfun, variance_const_mul, hsum_v, sum_congr rfl hsame_v, sum_const, card_range,
      nsmul_eq_mul]
    field_simp
  have hcheb := meas_ge_le_variance_div_sq hpHat_mem hε
  rw [hpHat_mean, hpHat_var] at hcheb
  have hrew : (1 / (4 * (n : ℝ))) / ε ^ 2 = 1 / (4 * (n : ℝ) * ε ^ 2) := by field_simp
  rwa [hrew] at hcheb

/-- Tempo de espera esperado até k caras consecutivas em moeda justa:
se μ(0) = 0 e μ(k + 1) = μ(k) + 1 + (1/2)·μ(k + 1) (chegar a k caras, lançar mais
uma vez: com prob. 1/2 acaba, com prob. 1/2 volta à estaca zero), então
μ(k) = 2^(k + 1) − 2 para todo k ∈ ℕ.
Post: /cara-ou-coroa/ (seção "Tentando sem parar: tempo esperado até aparecer uma sequência"). -/
theorem tempo_espera_moeda_justa (μ : ℕ → ℝ) (h0 : μ 0 = 0)
    (hrec : ∀ k, μ (k + 1) = μ k + 1 + (1 / 2) * μ (k + 1)) :
    ∀ k, μ k = (2 : ℝ) ^ (k + 1) - 2 := by
  intro k
  induction k with
  | zero =>
    rw [h0]
    norm_num
  | succ k ih =>
    have hstep : μ (k + 1) = 2 * μ k + 2 := by linarith [hrec k]
    rw [hstep, ih]
    ring

/-- Fórmula geral de Feller (Vol. 1, Cap. XIII, §7) para o tempo de espera até k sucessos
consecutivos com probabilidade p ∈ (0, 1): se μ(0) = 0 e
μ(k + 1) = μ(k) + 1 + (1 − p)·μ(k + 1), então μ(k) = (1 − p^k) / ((1 − p)·p^k).
Post: /cara-ou-coroa/ (seção 13). -/
theorem tempo_espera_geral (p : ℝ) (hp0 : p ≠ 0) (hp1 : 1 - p ≠ 0) (μ : ℕ → ℝ)
    (h0 : μ 0 = 0) (hrec : ∀ k, μ (k + 1) = μ k + 1 + (1 - p) * μ (k + 1)) :
    ∀ k, μ k = (1 - p ^ k) / ((1 - p) * p ^ k) := by
  intro k
  induction k with
  | zero =>
    rw [h0]
    simp
  | succ k ih =>
    have hstep : p * μ (k + 1) = μ k + 1 := by linarith [hrec k]
    have hpk : p ^ k ≠ 0 := pow_ne_zero k hp0
    have hpk1 : p ^ (k + 1) ≠ 0 := pow_ne_zero (k + 1) hp0
    have hmu : μ (k + 1) = (μ k + 1) / p := by
      field_simp
      linarith
    rw [hmu, ih]
    field_simp
    ring

/-- Especialização de Feller para moeda justa (p = 1/2):
(1 − (1/2)^k) / ((1 − 1/2)·(1/2)^k) = 2^(k + 1) − 2.
Post: /cara-ou-coroa/ (seção 13). -/
theorem tempo_espera_geral_em_meio (k : ℕ) :
    (1 - (1 / 2 : ℝ) ^ k) / ((1 - 1 / 2) * (1 / 2 : ℝ) ^ k) = (2 : ℝ) ^ (k + 1) - 2 := by
  have h2 : (2 : ℝ) ^ k ≠ 0 := by positivity
  rw [one_div, inv_pow]
  field_simp
  ring

/-- Número esperado de janelas (possivelmente sobrepostas) de k caras consecutivas em n
lançamentos justos (com k ≤ n): há n − k + 1 janelas, cada uma com probabilidade 1/2^k,
logo a esperança da soma é (n − k + 1) / 2^k.
Post: /cara-ou-coroa/ (seção 11). -/
theorem esperanca_janelas_sobrepostas {n k : ℕ} :
    ∑ _ ∈ range (n - k + 1), (1 / 2 : ℝ) ^ k = ((n - k + 1 : ℕ) : ℝ) / (2 : ℝ) ^ k := by
  rw [sum_const, card_range, nsmul_eq_mul, one_div, inv_pow, div_eq_mul_inv]

/-- Contas exatas dos exemplos do post:
Exemplo A (C(5,3)/2^5 = 5/16 = 0,3125), Exemplo B (1 − (1/2)^3 = 7/8 = 0,875),
Exemplo C ((1/2)^10 = 1/1024), tempo de espera para k = 10 (2^11 − 2 = 2046),
2^100 e E[T] = 2^101 − 2 para k = 100, e segundos em um ano juliano (365,25 dias). -/
theorem contas_exatas :
    (Nat.choose 5 3 : ℚ) / 2 ^ 5 = 5 / 16 ∧
    (5 : ℚ) / 16 = 0.3125 ∧
    1 - (1 / 2 : ℚ) ^ 3 = 7 / 8 ∧
    (7 : ℚ) / 8 = 0.875 ∧
    (1 / 2 : ℚ) ^ 10 = 1 / 1024 ∧
    (2 : ℕ) ^ 11 - 2 = 2046 ∧
    (2 : ℕ) ^ 100 = 1267650600228229401496703205376 ∧
    (2 : ℕ) ^ 101 - 2 = 2535301200456458802993406410750 ∧
    (365.25 : ℚ) * 24 * 3600 = 31557600 := by
  norm_num [Nat.choose]

end Provas.CaraOuCoroa
