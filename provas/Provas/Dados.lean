import Mathlib

/-!
# Contas com 100 dados

Post: /contas-com-100-dados/ (e a versão em inglês, /math-with-100-dice/).

A média 7/2 e a variância 35/12 de um dado já estão em `Provas.VariaveisAleatorias`
(`dado_esperanca`, `dado_variancia`, `dado_variancia_atalho`); a média np e a variância
np(1 − p) da binomial, em `Provas.Distribuicoes`; o princípio da casa dos pombos, em
`Provas.Aniversario.casa_dos_pombos`. Aqui ficam as outras afirmações do post que valem
sempre.
-/

namespace Provas.Dados

open Finset MeasureTheory ProbabilityTheory

/-! ## Dois dados -/

/-- As 36 combinações de dois dados, separadas pela soma de 2 a 12, dão
1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 casos (seção 2). As faces vão de 0 a 5 em `Fin 6`,
por isso a soma das faces é `a + b + 2`. -/
theorem casos_por_soma :
    (List.range 11).map (fun s =>
      (univ.filter (fun p : Fin 6 × Fin 6 => p.1.val + p.2.val = s)).card)
      = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1] := by
  decide

/-- A soma de dois dados tem média 7 (seção 2). -/
theorem media_dois_dados :
    ∑ a ∈ range 6, ∑ b ∈ range 6, ((a : ℚ) + 1 + ((b : ℚ) + 1)) * (1 / 36) = 7 := by
  simp [sum_range_succ]
  norm_num

/-- A soma de dois dados tem variância 35/6, o dobro de 35/12 (seção 2). -/
theorem variancia_dois_dados :
    ∑ a ∈ range 6, ∑ b ∈ range 6, ((a : ℚ) + 1 + ((b : ℚ) + 1) - 7) ^ 2 * (1 / 36) = 35 / 6 := by
  simp [sum_range_succ]
  norm_num

/-! ## Regra do complemento -/

/-- Pelo menos um 6 em 4 lançamentos: 1 − (5/6)⁴ = 671/1296, que passa de 1/2 (seção 3). -/
theorem um_seis_em_quatro : 1 - (5 / 6 : ℚ) ^ 4 = 671 / 1296 ∧ (1 : ℚ) / 2 < 671 / 1296 := by
  norm_num

/-- Pelo menos um duplo 6 em 24 jogadas de dois dados: 1 − (35/36)²⁴ fica abaixo de 1/2
(seção 4). -/
theorem duplo_seis_em_vinte_e_quatro : 1 - (35 / 36 : ℚ) ^ 24 < 1 / 2 := by
  norm_num

/-- As duas "regras de proporção" dão o mesmo número, 2/3, e mesmo assim as chances
verdadeiras são diferentes (seção 4). -/
theorem proporcao_engana : (4 : ℚ) * (1 / 6) = 24 * (1 / 36) ∧
    1 - (35 / 36 : ℚ) ^ 24 < 1 - (5 / 6 : ℚ) ^ 4 := by
  norm_num

/-! ## Seis dados com faces diferentes -/

/-- Das 6⁶ jogadas de seis dados, 6! = 720 têm as seis faces diferentes, e a fração é
720/46.656 = 5/324 (seção 5). -/
theorem seis_faces_diferentes :
    Fintype.card (Fin 6 ↪ Fin 6) = 720 ∧ Fintype.card (Fin 6 → Fin 6) = 46656 ∧
    (720 : ℚ) / 46656 = 5 / 324 := by
  refine ⟨?_, ?_, ?_⟩
  · simp [Fintype.card_embedding_eq]
  · simp
  · norm_num

/-! ## Espera pelo primeiro 6 -/

/-- A chance de o primeiro 6 demorar mais de k lançamentos é (5/6)ᵏ: é a soma das chances
de ele sair no lançamento k + 1, k + 2, … (seção 7). -/
theorem cauda_geometrica (k : ℕ) :
    ∑' j : ℕ, (5 / 6 : ℝ) ^ (k + j) * (1 / 6) = (5 / 6) ^ k := by
  have h := tsum_geometric_of_lt_one (r := (5 / 6 : ℝ)) (by norm_num) (by norm_num)
  have hs : Summable (fun j : ℕ => (5 / 6 : ℝ) ^ j) :=
    summable_geometric_of_lt_one (by norm_num) (by norm_num)
  calc ∑' j : ℕ, (5 / 6 : ℝ) ^ (k + j) * (1 / 6)
      = ∑' j : ℕ, ((5 / 6 : ℝ) ^ k * (1 / 6)) * (5 / 6) ^ j := by
        congr 1; funext j; rw [pow_add]; ring
    _ = ((5 / 6 : ℝ) ^ k * (1 / 6)) * ∑' j : ℕ, (5 / 6 : ℝ) ^ j := tsum_mul_left
    _ = (5 / 6) ^ k := by rw [h]; norm_num [mul_assoc]

/-- O número médio de lançamentos até o primeiro 6 é
Σ k · (5/6)^(k−1) · (1/6) = 6 (seção 7). Aqui o índice começa em 0: n = k − 1. -/
theorem media_geometrica :
    ∑' n : ℕ, ((n : ℝ) + 1) * (5 / 6) ^ n * (1 / 6) = 6 := by
  have h1 := tsum_coe_mul_geometric_of_norm_lt_one (𝕜 := ℝ) (r := 5 / 6)
    (by norm_num [abs_of_pos])
  have h2 := tsum_geometric_of_lt_one (r := (5 / 6 : ℝ)) (by norm_num) (by norm_num)
  have s1 : Summable (fun n : ℕ => (n : ℝ) * (5 / 6) ^ n) :=
    (hasSum_coe_mul_geometric_of_norm_lt_one (𝕜 := ℝ) (r := 5 / 6)
      (by norm_num [abs_of_pos])).summable
  have s2 : Summable (fun n : ℕ => (5 / 6 : ℝ) ^ n) :=
    summable_geometric_of_lt_one (by norm_num) (by norm_num)
  calc ∑' n : ℕ, ((n : ℝ) + 1) * (5 / 6) ^ n * (1 / 6)
      = (1 / 6) * (∑' n : ℕ, (n : ℝ) * (5 / 6) ^ n + ∑' n : ℕ, (5 / 6 : ℝ) ^ n) := by
        rw [← s1.tsum_add s2, ← tsum_mul_left]
        congr 1; funext n; ring
    _ = 6 := by rw [h1, h2]; norm_num

/-- Em geral, se cada tentativa dá certo com chance p (0 < p ≤ 1), o número médio de
tentativas até o primeiro sucesso é 1/p (seções 7 e 8). Aqui o índice começa em 0:
n = k − 1. -/
theorem media_geometrica_geral {p : ℝ} (hp0 : 0 < p) (hp1 : p ≤ 1) :
    ∑' n : ℕ, ((n : ℝ) + 1) * (1 - p) ^ n * p = 1 / p := by
  have hr : ‖(1 - p : ℝ)‖ < 1 := by
    rw [Real.norm_eq_abs, abs_lt]; constructor <;> linarith
  have h1 := tsum_coe_mul_geometric_of_norm_lt_one (𝕜 := ℝ) hr
  have h2 := tsum_geometric_of_lt_one (r := (1 - p : ℝ)) (by linarith) (by linarith)
  have s1 : Summable (fun n : ℕ => (n : ℝ) * (1 - p) ^ n) :=
    (hasSum_coe_mul_geometric_of_norm_lt_one (𝕜 := ℝ) hr).summable
  have s2 : Summable (fun n : ℕ => (1 - p : ℝ) ^ n) :=
    summable_geometric_of_lt_one (by linarith) (by linarith)
  calc ∑' n : ℕ, ((n : ℝ) + 1) * (1 - p) ^ n * p
      = p * (∑' n : ℕ, (n : ℝ) * (1 - p) ^ n + ∑' n : ℕ, (1 - p : ℝ) ^ n) := by
        rw [← s1.tsum_add s2, ← tsum_mul_left]
        congr 1; funext n; ring
    _ = 1 / p := by
        have hp' : p ≠ 0 := hp0.ne'
        rw [h1, h2, sub_sub_cancel]
        field_simp
        ring

/-! ## As seis faces -/

/-- Esperar as seis faces: 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14,7 lançamentos em
média (seção 8). -/
theorem colecionar_seis_faces :
    ∑ j ∈ range 6, (6 : ℚ) / (6 - j) = 147 / 10 := by
  simp [sum_range_succ]
  norm_num

/-! ## A soma dos 100 dados -/

/-- A variância de uma soma de variáveis independentes é a soma das variâncias
(seção 9). -/
theorem variancia_soma {Ω : Type*} [MeasurableSpace Ω] {P : Measure Ω}
    [IsProbabilityMeasure P] {X : ℕ → Ω → ℝ} (hindep : iIndepFun X P)
    (hX : ∀ i, MemLp (X i) 2 P) (n : ℕ) :
    Var[∑ k ∈ range n, X k; P] = ∑ k ∈ range n, Var[X k; P] :=
  IndepFun.variance_sum (fun k _ => hX k) fun _ _ _ _ hij => hindep.indepFun hij

/-- Com 100 dados: média 100 · 7/2 = 350 e variância 100 · 35/12 = 875/3 (seção 9). -/
theorem soma_cem_dados : (100 : ℚ) * (7 / 2) = 350 ∧ (100 : ℚ) * (35 / 12) = 875 / 3 := by
  norm_num

/-! ## Desvio padrão e qui-quadrado -/

/-- Atalho da soma dos quadrados: Σ(xᵢ − x̄)² = Σxᵢ² − (Σxᵢ)²/n (seção 10). -/
theorem atalho_soma_quadrados {n : ℕ} (hn : 0 < n) (x : Fin n → ℝ) :
    ∑ i, (x i - (∑ j, x j) / n) ^ 2 = ∑ i, x i ^ 2 - (∑ i, x i) ^ 2 / n := by
  have hn' : (n : ℝ) ≠ 0 := by exact_mod_cast hn.ne'
  have e : ∀ c : ℝ, ∑ i, (x i - c) ^ 2 = ∑ i, x i ^ 2 - 2 * c * ∑ i, x i + n * c ^ 2 := by
    intro c
    simp only [sub_sq, sum_add_distrib, sum_sub_distrib, ← sum_mul, ← mul_sum, sum_const,
      card_univ, Fintype.card_fin, nsmul_eq_mul]
    ring
  rw [e]
  field_simp
  ring

/-- Atalho do qui-quadrado com esperado igual nas seis faces: se as contagens Oᵢ somam n,
então Σ(Oᵢ − n/6)²/(n/6) = (6/n)·ΣOᵢ² − n (seção 11). -/
theorem atalho_qui_quadrado {n : ℝ} (hn : 0 < n) (O : Fin 6 → ℝ) (hsoma : ∑ i, O i = n) :
    ∑ i, (O i - n / 6) ^ 2 / (n / 6) = 6 / n * ∑ i, O i ^ 2 - n := by
  have hn' : n ≠ 0 := hn.ne'
  simp only [Fin.sum_univ_six] at hsoma ⊢
  field_simp
  rw [← hsoma]
  ring

/-! ## Meia-vida -/

/-- Tirando os 6 a cada rodada, o número esperado de dados cai pela metade quando
(5/6)ᵏ = 1/2, isto é, quando k = ln 2 / ln(6/5) (seção 12). -/
theorem meia_vida (k : ℝ) :
    (5 / 6 : ℝ) ^ k = 1 / 2 ↔ k = Real.log 2 / Real.log (6 / 5) := by
  have hlog : Real.log (6 / 5 : ℝ) ≠ 0 := by
    have : (0 : ℝ) < Real.log (6 / 5) := Real.log_pos (by norm_num)
    exact this.ne'
  have h56 : Real.log (5 / 6 : ℝ) = - Real.log (6 / 5) := by
    rw [show (5 / 6 : ℝ) = (6 / 5)⁻¹ by norm_num, Real.log_inv]
  have hpos : (0 : ℝ) < (5 / 6) ^ k := Real.rpow_pos_of_pos (by norm_num) k
  constructor
  · intro h
    have := congrArg Real.log h
    rw [Real.log_rpow (by norm_num), h56, one_div, Real.log_inv] at this
    field_simp
    linarith
  · intro h
    rw [Real.rpow_def_of_pos (by norm_num), h56, h,
      show -Real.log (6 / 5) * (Real.log 2 / Real.log (6 / 5)) = -Real.log 2 by field_simp,
      Real.exp_neg, Real.exp_log (by norm_num)]
    norm_num

end Provas.Dados
