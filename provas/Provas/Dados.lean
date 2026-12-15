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

/-! ## Dois 6 seguidos -/

/-- Todas as sequências de n lançamentos. As faces vão de 0 a 5 em `Fin 6`, e a face 6
é o `5`. -/
def sequencias : ℕ → List (List (Fin 6))
  | 0 => [[]]
  | n + 1 => (List.finRange 6).flatMap fun a => (sequencias n).map (a :: ·)

/-- A sequência não tem dois 6 seguidos. -/
def semDuploSeis : List (Fin 6) → Bool
  | [] => true
  | [_] => true
  | a :: b :: t => !(a == 5 && b == 5) && semDuploSeis (b :: t)

/-- Quantas sequências de n lançamentos não têm dois 6 seguidos. -/
def casosSem (n : ℕ) : ℕ := (sequencias n).countP semDuploSeis

theorem semDuploSeis_cons {a : Fin 6} (ha : a ≠ 5) (l : List (Fin 6)) :
    semDuploSeis (a :: l) = semDuploSeis l := by
  cases l <;> simp [semDuploSeis, ha]

/-- São 6ⁿ sequências de n lançamentos (seção 13). -/
theorem total_sequencias (n : ℕ) : (sequencias n).length = 6 ^ n := by
  induction n with
  | zero => rfl
  | succ n ih => simp [sequencias, List.length_flatMap, ih, pow_succ, mul_comm]; ring

theorem countP_seis (n : ℕ) :
    (sequencias (n + 1)).countP (fun l => semDuploSeis (5 :: l)) = 5 * casosSem n := by
  have h5 : ∀ l, semDuploSeis (5 :: 5 :: l) = false := fun l => by simp [semDuploSeis]
  have h : ∀ a : Fin 6, a ≠ 5 → ∀ l, semDuploSeis (5 :: a :: l) = semDuploSeis l := by
    intro a ha l
    rw [← semDuploSeis_cons ha l]
    simp [semDuploSeis, ha]
  have e : List.finRange 6 = [0, 1, 2, 3, 4, 5] := by decide
  simp only [sequencias, e, List.flatMap_cons, List.flatMap_nil, List.countP_append,
    List.countP_map, Function.comp_def, h5, h 0 (by decide), h 1 (by decide),
    h 2 (by decide), h 3 (by decide), h 4 (by decide), casosSem]
  simp
  ring

/-- A recorrência das contagens: separando pelo primeiro lançamento (não 6, ou 6 seguido
de não 6), N(n + 2) = 5·N(n + 1) + 5·N(n) (seção 13). -/
theorem recorrencia_casos (n : ℕ) :
    casosSem (n + 2) = 5 * casosSem (n + 1) + 5 * casosSem n := by
  have e : List.finRange 6 = [0, 1, 2, 3, 4, 5] := by decide
  have h := countP_seis n
  rw [casosSem, sequencias]
  simp only [e, List.flatMap_cons, List.flatMap_nil, List.countP_append,
    List.countP_map, Function.comp_def, semDuploSeis_cons (a := 0) (by decide),
    semDuploSeis_cons (a := 1) (by decide), semDuploSeis_cons (a := 2) (by decide),
    semDuploSeis_cons (a := 3) (by decide), semDuploSeis_cons (a := 4) (by decide), h]
  simp [casosSem]
  ring

/-- A chance de não haver dois 6 seguidos em n lançamentos. -/
noncomputable def chanceSem (n : ℕ) : ℝ := casosSem n / 6 ^ n

/-- a₀ = a₁ = 1 e aₙ₊₂ = (5/6)·aₙ₊₁ + (5/36)·aₙ (seção 13). -/
theorem recorrencia_chance : chanceSem 0 = 1 ∧ chanceSem 1 = 1 ∧
    ∀ n, chanceSem (n + 2) = 5 / 6 * chanceSem (n + 1) + 5 / 36 * chanceSem n := by
  refine ⟨?_, ?_, fun n => ?_⟩
  · have : casosSem 0 = 1 := by decide
    simp [chanceSem, this]
  · have : casosSem 1 = 6 := by decide
    simp [chanceSem, this]
  · simp only [chanceSem, recorrencia_casos]
    push_cast
    field_simp
    ring

/-- Fórmula fechada, com r₁ = (5 + 3√5)/12 e r₂ = (5 − 3√5)/12:
aₙ = (15 + 7√5)/30 · r₁ⁿ + (15 − 7√5)/30 · r₂ⁿ (seção 13). -/
theorem formula_fechada (n : ℕ) :
    chanceSem n = (15 + 7 * √5) / 30 * ((5 + 3 * √5) / 12) ^ n +
      (15 - 7 * √5) / 30 * ((5 - 3 * √5) / 12) ^ n := by
  obtain ⟨h0, h1, hr⟩ := recorrencia_chance
  have hs : √5 ^ 2 = (5 : ℝ) := Real.sq_sqrt (by norm_num)
  have q1 : ((5 + 3 * √5) / 12) ^ 2 = 5 / 6 * ((5 + 3 * √5) / 12) + 5 / 36 := by
    linear_combination (1 / 16) * hs
  have q2 : ((5 - 3 * √5) / 12) ^ 2 = 5 / 6 * ((5 - 3 * √5) / 12) + 5 / 36 := by
    linear_combination (1 / 16) * hs
  induction n using Nat.twoStepInduction with
  | zero => rw [h0]; ring
  | one => rw [h1]; linear_combination (-7 / 60) * hs
  | more n ih0 ih1 =>
    rw [hr, ih0, ih1, pow_add _ n 2, pow_add _ n 2, q1, q2]
    ring

/-- Em média são 42 lançamentos até o primeiro par de 6 seguidos: a espera média é a soma
das chances de ele ainda não ter saído depois de n = 0, 1, 2, … lançamentos (seção 13). -/
theorem espera_dois_seis : ∑' n, chanceSem n = 42 := by
  have hs : √5 ^ 2 = (5 : ℝ) := Real.sq_sqrt (by norm_num)
  have hp : 0 < √5 := Real.sqrt_pos.mpr (by norm_num)
  have hlt : √5 < 7 / 3 := by nlinarith
  have g1 := (hasSum_geometric_of_lt_one (r := (5 + 3 * √5) / 12) (by positivity)
    (by linarith)).mul_left ((15 + 7 * √5) / 30)
  have g2 := (hasSum_geometric_of_abs_lt_one (r := (5 - 3 * √5) / 12)
    (by rw [abs_lt]; constructor <;> linarith)).mul_left ((15 - 7 * √5) / 30)
  have g := g1.add g2
  simp only [← formula_fechada] at g
  rw [g.tsum_eq]
  have n1 : 1 - (5 + 3 * √5) / 12 ≠ 0 := (by linarith : 0 < 1 - (5 + 3 * √5) / 12).ne'
  have n2 : 1 - (5 - 3 * √5) / 12 ≠ 0 := (by linarith : 0 < 1 - (5 - 3 * √5) / 12).ne'
  rw [← div_eq_mul_inv, ← div_eq_mul_inv, div_add_div _ _ n1 n2, div_eq_iff (mul_ne_zero n1 n2)]
  linear_combination (329 / 120) * hs

/-- O 30º lançamento é o primeiro em que a chance de dois 6 seguidos passa de 1/2
(seção 13). -/
theorem trinta_lancamentos : 1 - chanceSem 29 < 1 / 2 ∧ 1 / 2 < 1 - chanceSem 30 := by
  obtain ⟨h0, h1, hr⟩ := recorrencia_chance
  constructor <;> norm_num [hr, h0, h1]

/-! ## Qual dado está na mão: Bayes -/

/-- Com 1 viciado (6 com chance 1/2) entre 100 dados, a chance de o dado ser o viciado
depois de k lançamentos, todos 6, é 3ᵏ/(3ᵏ + 99) (seção 14). O Teorema de Bayes em si está
em `Provas.Condicional`. -/
theorem bayes_viciado (k : ℕ) :
    ((1 / 2 : ℚ) ^ k * (1 / 100)) / ((1 / 2) ^ k * (1 / 100) + (1 / 6) ^ k * (99 / 100))
      = 3 ^ k / (3 ^ k + 99) := by
  have h : (1 / 2 : ℚ) ^ k = 3 ^ k * (1 / 6) ^ k := by rw [← mul_pow]; norm_num
  have h6 : (0 : ℚ) < (1 / 6) ^ k := by positivity
  have h3 : (0 : ℚ) < 3 ^ k := by positivity
  rw [h, div_eq_div_iff (by positivity) (by positivity)]
  ring

/-- O dado só é mais provavelmente o viciado a partir de cinco 6 seguidos (seção 14). -/
theorem viciado_mais_provavel (k : ℕ) : (1 / 2 : ℚ) < 3 ^ k / (3 ^ k + 99) ↔ 5 ≤ k := by
  have h3 : (0 : ℚ) < 3 ^ k := by positivity
  rw [div_lt_div_iff₀ (by norm_num) (by positivity)]
  constructor
  · intro h
    by_contra hk
    have : (3 : ℚ) ^ k ≤ 3 ^ 4 := pow_le_pow_right₀ (by norm_num) (by omega)
    norm_num at this
    linarith
  · intro hk
    have : (3 : ℚ) ^ 5 ≤ 3 ^ k := pow_le_pow_right₀ (by norm_num) hk
    norm_num at this
    linarith

/-- Três 6 dão 3/14; um quarto lançamento sem 6 baixa a chance para 9/64 (seção 14). -/
theorem viciado_tres_seis : (3 : ℚ) ^ 3 / (3 ^ 3 + 99) = 3 / 14 ∧
    (1 / 2 : ℚ) * (3 / 14) / (1 / 2 * (3 / 14) + 5 / 6 * (11 / 14)) = 9 / 64 := by
  norm_num

end Provas.Dados
