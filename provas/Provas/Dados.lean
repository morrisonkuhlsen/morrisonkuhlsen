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

/-! ## Condicional, máximo e sorteios -/

/-- Soma ≥ 10 com dois dados: 6 de 36 casos; sabendo que o 1º deu 6, 3 de 6; sabendo que
saiu pelo menos um 6, 5 de 11 (seção 15). As faces vão de 0 a 5, e a face 6 é o `5`. -/
theorem casos_condicional :
    (univ.filter fun p : Fin 6 × Fin 6 => 10 ≤ p.1.val + p.2.val + 2).card = 6 ∧
    (univ.filter fun p : Fin 6 × Fin 6 => p.1 = 5).card = 6 ∧
    (univ.filter fun p : Fin 6 × Fin 6 => p.1 = 5 ∧ 10 ≤ p.1.val + p.2.val + 2).card = 3 ∧
    (univ.filter fun p : Fin 6 × Fin 6 => p.1 = 5 ∨ p.2 = 5).card = 11 ∧
    (univ.filter fun p : Fin 6 × Fin 6 =>
      (p.1 = 5 ∨ p.2 = 5) ∧ 10 ≤ p.1.val + p.2.val + 2).card = 5 := by
  decide

/-- O maior de três dados vale 1, …, 6 em 1, 7, 19, 37, 61 e 91 dos 216 casos, isto é,
m³ − (m − 1)³, e a média do maior é 1071/216 = 119/24 (seção 16). -/
theorem maior_de_tres :
    ((List.range 6).map fun m => (univ.filter fun t : Fin 6 × Fin 6 × Fin 6 =>
      max t.1.val (max t.2.1.val t.2.2.val) = m).card) = [1, 7, 19, 37, 61, 91] ∧
    ((List.range 6).map fun m => (m + 1) ^ 3 - m ^ 3) = [1, 7, 19, 37, 61, 91] ∧
    ((1 * 1 + 2 * 7 + 3 * 19 + 4 * 37 + 5 * 61 + 6 * 91 : ℚ) / 216 = 119 / 24) := by
  refine ⟨by decide +kernel, by decide, by norm_num⟩

/-- A chance de o 3º seis sair até o 18º lançamento, 1 − P(0) − P(1) − P(2) com a binomial
de 18 lançamentos, está entre 0,59734 e 0,59735 (seção 17). -/
theorem terceiro_seis :
    let c : ℚ := 1 - ∑ k ∈ range 3, (Nat.choose 18 k : ℚ) * (1 / 6) ^ k * (5 / 6) ^ (18 - k)
    59734 / 100000 < c ∧ c < 59735 / 100000 := by
  norm_num [sum_range_succ, Nat.choose]

/-- Tirando 5 de 100 dados, 10 deles viciados: a conta pelas combinações e a conta dado a
dado dão a mesma chance de nenhum viciado, e o complemento é 79137/190120 (seção 18). -/
theorem cinco_de_cem :
    (Nat.choose 90 5 : ℚ) / Nat.choose 100 5
      = 90 / 100 * (89 / 99) * (88 / 98) * (87 / 97) * (86 / 96) ∧
    1 - (Nat.choose 90 5 : ℚ) / Nat.choose 100 5 = 79137 / 190120 := by
  have h1 : Nat.choose 90 5 = 43949268 := by
    norm_num [Nat.choose_eq_descFactorial_div_factorial, Nat.descFactorial, Nat.factorial]
  have h2 : Nat.choose 100 5 = 75287520 := by
    norm_num [Nat.choose_eq_descFactorial_div_factorial, Nat.descFactorial, Nat.factorial]
  rw [h1, h2]; norm_num

/-- Doze dados com cada face exatamente 2 vezes: 12!/(2!)⁶ = 7.484.400 ordens, entre
6¹² = 2.176.782.336 (seção 19). -/
theorem doze_dados :
    Nat.multinomial (univ : Finset (Fin 6)) (fun _ => 2) = 7484400 ∧ 6 ^ 12 = 2176782336 := by
  constructor
  · simp [Nat.multinomial, Nat.factorial]
  · norm_num

/-! ## Poisson e a lei dos grandes números -/

/-- A binomial tende à Poisson: se n·pₙ → r, então C(n,k)·pₙᵏ·(1 − pₙ)ⁿ⁻ᵏ → e⁻ʳ·rᵏ/k!
(seção 20). -/
theorem binomial_tende_poisson {p : ℕ → ℝ} {r : ℝ} (k : ℕ)
    (hr : Filter.Tendsto (fun n : ℕ => n * p n) Filter.atTop (nhds r)) :
    Filter.Tendsto (fun n : ℕ => (n.choose k : ℝ) * p n ^ k * (1 - p n) ^ (n - k))
      Filter.atTop (nhds (Real.exp (-r) * r ^ k / k.factorial)) :=
  tendsto_choose_mul_pow_of_tendsto_mul_atTop k hr

/-- Lei dos grandes números: se os lançamentos são independentes e têm todos a mesma
distribuição, com média finita, a média dos n primeiros tende à média de um lançamento,
com probabilidade 1 (seção 21). -/
theorem lei_grandes_numeros {Ω : Type*} [MeasurableSpace Ω] {P : Measure Ω} (X : ℕ → Ω → ℝ)
    (hint : Integrable (X 0) P) (hindep : Pairwise (Function.onFun (IndepFun · · P) X))
    (hident : ∀ i, IdentDistrib (X i) (X 0) P P) :
    ∀ᵐ ω ∂P, Filter.Tendsto (fun n : ℕ => (∑ i ∈ range n, X i ω) / n) Filter.atTop
      (nhds (∫ ω, X 0 ω ∂P)) :=
  strong_law_ae_real X hint hindep hident

/-! ## Cadeia de Markov -/

/-- Matriz de transição dos 6 seguidos: estados 0, 1 e 2 (seção 22). -/
def transicao : Matrix (Fin 3) (Fin 3) ℚ := !![5/6, 1/6, 0; 5/6, 0, 1/6; 0, 0, 1]

/-- Começando no estado 0, depois de 4 lançamentos as chances dos estados são 1025/1296,
175/1296 e 96/1296; a última é a mesma da seção 13 (seção 22). -/
theorem quatro_passos :
    Matrix.vecMul ![1, 0, 0] (transicao ^ 4) = ![1025/1296, 175/1296, 96/1296] := by
  decide +kernel

/-- Espera média por k seis seguidos, com E₀ = 0 e Eₖ₊₁ = 6·(Eₖ + 1) (seção 22). -/
def esperaSeguidos : ℕ → ℚ
  | 0 => 0
  | k + 1 => 6 * (esperaSeguidos k + 1)

/-- E₁ = 6, E₂ = 42, E₃ = 258 e, em geral, Eₖ = (6ᵏ⁺¹ − 6)/5 (seção 22). -/
theorem espera_seguidos : esperaSeguidos 1 = 6 ∧ esperaSeguidos 2 = 42 ∧
    esperaSeguidos 3 = 258 ∧ ∀ k, esperaSeguidos k = (6 ^ (k + 1) - 6) / 5 := by
  refine ⟨by norm_num [esperaSeguidos], by norm_num [esperaSeguidos],
    by norm_num [esperaSeguidos], fun k => ?_⟩
  induction k with
  | zero => norm_num [esperaSeguidos]
  | succ k ih => rw [esperaSeguidos, ih]; ring

/-! ## Ruína do jogador -/

/-- Ruína do jogador: se s(0) = 0, s(N) = 1 e s(i) = p·s(i+1) + (1−p)·s(i−1) no meio, com
0 < p < 1 e p ≠ 1/2, então s(i) = (1 − rⁱ)/(1 − rᴺ), com r = (1−p)/p (seção 23). -/
theorem ruina_jogador {p : ℝ} (h0 : 0 < p) (h1 : p < 1) (hp : p ≠ 1 / 2) {N : ℕ} (hN : 0 < N)
    (s : ℕ → ℝ) (s0 : s 0 = 0) (sN : s N = 1)
    (hs : ∀ i, i + 1 < N → s (i + 1) = p * s (i + 2) + (1 - p) * s i) :
    ∀ i ≤ N, s i = (1 - ((1 - p) / p) ^ i) / (1 - ((1 - p) / p) ^ N) := by
  set r := (1 - p) / p with hr
  have hp' : p ≠ 0 := h0.ne'
  have hrp : p * r = 1 - p := by rw [hr]; field_simp
  have r0 : 0 < r := div_pos (by linarith) h0
  have r1 : r ≠ 1 := by
    intro h; rw [h] at hrp; apply hp; linarith
  have key : ∀ i, i < N → (1 - r) * s i = s 1 * (1 - r ^ i) ∧
      (1 - r) * s (i + 1) = s 1 * (1 - r ^ (i + 1)) := by
    intro i
    induction i with
    | zero => intro _; constructor <;> simp [s0]; ring
    | succ i ih =>
      intro hi
      obtain ⟨a, b⟩ := ih (by omega)
      refine ⟨b, ?_⟩
      have e := hs i hi
      have : p * ((1 - r) * s (i + 2)) = p * (s 1 * (1 - r ^ (i + 2))) := by
        have : p * ((1 - r) * s (i + 2)) = (1 - r) * s (i + 1) - (1 - p) * ((1 - r) * s i) := by
          rw [e]; ring
        rw [this, a, b, ← hrp]
        have hq : p = 1 - p * r := by linarith
        linear_combination (-(s 1) * (1 - r ^ (i + 1))) * (hrp)
      exact mul_left_cancel₀ hp' this
  have all : ∀ i ≤ N, (1 - r) * s i = s 1 * (1 - r ^ i) := by
    intro i hi
    rcases Nat.lt_or_ge i N with h | h
    · exact (key i h).1
    · have : i = (N - 1) + 1 := by omega
      rw [this]; exact (key (N - 1) (by omega)).2
  have hrN : 1 - r ^ N ≠ 0 := by
    intro h
    exact r1 ((pow_eq_one_iff_of_nonneg r0.le hN.ne').mp (by linarith))
  have h1r : 1 - r ≠ 0 := sub_ne_zero.mpr r1.symm
  have eN := all N le_rfl
  rw [sN, mul_one] at eN
  intro i hi
  rw [eq_div_iff hrN]
  apply mul_left_cancel₀ h1r
  have := all i hi
  rw [eN] at this ⊢
  linear_combination (1 - r ^ N) * this

/-- Com a meta no dobro das fichas, a fórmula vira 1/(1 + rᵃ) (seção 23). -/
theorem dobrar_fichas {r : ℝ} (a : ℕ) (h0 : 0 < r) (h : r ^ a ≠ 1) :
    (1 - r ^ a) / (1 - r ^ (2 * a)) = 1 / (1 + r ^ a) := by
  have h1 : 1 - r ^ a ≠ 0 := sub_ne_zero.mpr h.symm
  have h2 : 1 + r ^ a ≠ 0 := by positivity
  rw [show 1 - r ^ (2 * a) = (1 - r ^ a) * (1 + r ^ a) by ring]
  field_simp

/-- No jogo justo, s(i) = i/N também cumpre a condição do meio (seção 23). -/
theorem ruina_justa (i N : ℝ) :
    (i + 1) / N = 1 / 2 * ((i + 2) / N) + 1 / 2 * (i / N) := by ring


/-! ## Seções 24 a 31 -/

/-! ## Faces iguais, dois 6 e quatro dados -/

/-- Em dois dados de n faces, há n pares com as duas faces iguais entre os n² pares, e a chance
é n/n² = 1/n; com 6 faces, 6/36 = 1/6 (seção 24). -/
theorem faces_iguais (n : ℕ) (hn : 0 < n) :
    (univ.filter (fun p : Fin n × Fin n => p.1 = p.2)).card = n ∧
      ((n : ℚ) / (n : ℚ) ^ 2 = 1 / n) := by
  constructor
  · have : univ.filter (fun p : Fin n × Fin n => p.1 = p.2) = univ.image (fun i => (i, i)) := by
      ext ⟨a, b⟩; simp [eq_comm]
    rw [this, card_image_of_injective _ (fun x y h => by simpa using h)]
    simp
  · have : (n : ℚ) ≠ 0 := by exact_mod_cast hn.ne'
    field_simp

/-- Dois 6: 1/6 · 1/6 = 1/36; pelo complemento, 5/6 + 5/6 − 25/36 = 35/36; e as seis faces
iguais somam 6 · 1/36 = 1/6 (seção 25). -/
theorem dois_seis :
    (univ.filter (fun p : Fin 6 × Fin 6 => p.1 = 5 ∧ p.2 = 5)).card = 1 ∧
    (1 / 6 : ℚ) * (1 / 6) = 1 / 36 ∧ (5 / 6 : ℚ) + 5 / 6 - 25 / 36 = 35 / 36 ∧
    1 - (35 / 36 : ℚ) = 1 / 36 ∧ 6 * (1 / 36 : ℚ) = 1 / 6 := by
  refine ⟨by decide, by norm_num, by norm_num, by norm_num, by norm_num⟩

set_option maxRecDepth 100000 in
/-- Quatro dados: entre os 6⁴ = 1.296 resultados, 625, 500, 150, 20 e 1 têm 0, 1, 2, 3 e 4
faces 6 (seção 26). A face 6 é `5` em `Fin 6`. -/
theorem quatro_dados_casos :
    (List.range 5).map (fun s =>
      (univ.filter (fun d : Fin 6 × Fin 6 × Fin 6 × Fin 6 =>
        [d.1, d.2.1, d.2.2.1, d.2.2.2].count 5 = s)).card) = [625, 500, 150, 20, 1] := by
  decide

/-- Exatamente dois 6 em quatro dados: C(4, 2) = 6 posições, cada uma com (1/6)²(5/6)² = 25/1296,
total 150/1296 = 25/216; pelo menos dois 6: 171/1296 = 19/144 (seção 26). -/
theorem dois_seis_em_quatro :
    Nat.choose 4 2 = 6 ∧ (1 / 6 : ℚ) ^ 2 * (5 / 6) ^ 2 = 25 / 1296 ∧
    6 * (25 / 1296 : ℚ) = 25 / 216 ∧ ((150 + 20 + 1) / 1296 : ℚ) = 19 / 144 ∧
    (625 + 500 + 150 + 20 + 1 : ℕ) = 6 ^ 4 := by
  refine ⟨by decide, by norm_num, by norm_num, by norm_num, by norm_num⟩

/-- Espera até sair exatamente dois 6 nos quatro dados: média 216/25 = 8,64, e o primeiro número
de rodadas que garante 50%, 90%, 95% e 99% de chance é 6, 19, 25 e 38 (seção 27). -/
theorem espera_dois_seis_em_quatro :
    1 / (25 / 216 : ℚ) = 216 / 25 ∧ 1 / (19 / 144 : ℚ) = 144 / 19 ∧
    (1 - (191 / 216 : ℚ) ^ 5 < 1 / 2 ∧ 1 / 2 ≤ 1 - (191 / 216 : ℚ) ^ 6) ∧
    (1 - (191 / 216 : ℚ) ^ 18 < 9 / 10 ∧ 9 / 10 ≤ 1 - (191 / 216 : ℚ) ^ 19) ∧
    (1 - (191 / 216 : ℚ) ^ 24 < 95 / 100 ∧ 95 / 100 ≤ 1 - (191 / 216 : ℚ) ^ 25) ∧
    (1 - (191 / 216 : ℚ) ^ 37 < 99 / 100 ∧ 99 / 100 ≤ 1 - (191 / 216 : ℚ) ^ 38) := by
  norm_num

/-! ## Newton e Pepys -/

/-- Pelo menos um 6 em 6 dados, dois em 12 e três em 18: 31031/46656 > 1346704211/2176782336 >
15166600495229/25389989167104 (seção 28). -/
theorem newton_pepys :
    1 - (5 / 6 : ℚ) ^ 6 = 31031 / 46656 ∧
    1 - ((5 / 6 : ℚ) ^ 12 + 12 * (1 / 6) * (5 / 6) ^ 11) = 1346704211 / 2176782336 ∧
    1 - ((5 / 6 : ℚ) ^ 18 + 18 * (1 / 6) * (5 / 6) ^ 17 + 153 * (1 / 6) ^ 2 * (5 / 6) ^ 16)
      = 15166600495229 / 25389989167104 ∧
    (15166600495229 / 25389989167104 : ℚ) < 1346704211 / 2176782336 ∧
    (1346704211 / 2176782336 : ℚ) < 31031 / 46656 := by
  norm_num

/-! ## 6-6 contra 6-5 -/

/-- Espera por 6-5: se E₀ = 1 + E₁/6 + 5E₀/6 e E₁ = 1 + E₁/6 + 4E₀/6 (o 5 encerra), então
E₀ = 36 (seção 29). -/
theorem espera_seis_cinco {E₀ E₁ : ℝ} (h0 : E₀ = 1 + E₁ / 6 + 5 * E₀ / 6)
    (h1 : E₁ = 1 + E₁ / 6 + 4 * E₀ / 6) : E₀ = 36 ∧ E₁ = 30 := by
  constructor <;> linarith

/-- Espera por 6-6: se E₀ = 1 + E₁/6 + 5E₀/6 e E₁ = 1 + 5E₀/6 (o 6 encerra), então E₀ = 42
(seção 29). -/
theorem espera_seis_seis {E₀ E₁ : ℝ} (h0 : E₀ = 1 + E₁ / 6 + 5 * E₀ / 6)
    (h1 : E₁ = 1 + 5 * E₀ / 6) : E₀ = 42 ∧ E₁ = 36 := by
  constructor <;> linarith

/-- Corrida entre 6-5 e 6-6: se x = y/6 + 5x/6 e y = 1/6 + 4x/6, então x = y = 1/2 (seção 29). -/
theorem corrida_seis_cinco {x y : ℝ} (h0 : x = y / 6 + 5 * x / 6) (h1 : y = 1 / 6 + 4 * x / 6) :
    x = 1 / 2 ∧ y = 1 / 2 := by
  constructor <;> linarith

/-! ## Parada ótima -/

/-- Valor do jogo com k lançamentos: V₁ = 7/2 e Vₖ₊₁ = (1/6)·Σ max(face, Vₖ). -/
def valorJogo : ℕ → ℚ
  | 0 => 0
  | 1 => 7 / 2
  | k + 1 => (∑ face ∈ Icc (1 : ℕ) 6, max (face : ℚ) (valorJogo k)) / 6

/-- V₁ = 7/2, V₂ = 17/4 e V₃ = 14/3 (seção 31). -/
theorem parada_otima : valorJogo 1 = 7 / 2 ∧ valorJogo 2 = 17 / 4 ∧ valorJogo 3 = 14 / 3 := by
  refine ⟨rfl, ?_, ?_⟩ <;> norm_num [valorJogo, Finset.sum_Icc_succ_top]


/-! ## Bayes com p contínuo -/

/-- Integração por partes: (a + b + 2)·∫₀¹ xᵃ⁺¹(1 − x)ᵇ dx = (a + 1)·∫₀¹ xᵃ(1 − x)ᵇ dx
(seção 30). -/
theorem beta_recorrencia (a b : ℕ) :
    ((a : ℝ) + b + 2) * ∫ x in (0:ℝ)..1, x ^ (a + 1) * (1 - x) ^ b
      = ((a : ℝ) + 1) * ∫ x in (0:ℝ)..1, x ^ a * (1 - x) ^ b := by
  have hb : (b : ℝ) + 1 ≠ 0 := by positivity
  -- integração por partes: u = x^(a+1), v = -(1-x)^(b+1)/(b+1)
  have ibp := intervalIntegral.integral_mul_deriv_eq_deriv_mul (a := (0:ℝ)) (b := 1)
    (u := fun x => x ^ (a + 1)) (u' := fun x => ((a:ℝ) + 1) * x ^ a)
    (v := fun x => -(1 - x) ^ (b + 1) / ((b:ℝ) + 1)) (v' := fun x => (1 - x) ^ b)
    (fun x _ => by
      have := (hasDerivAt_pow (a + 1) x)
      simpa [Nat.cast_add, Nat.cast_one] using this)
    (fun x _ => by
      have h1 : HasDerivAt (fun x : ℝ => 1 - x) (-1) x := by
        simpa using (hasDerivAt_id x).const_sub 1
      have h2 := (h1.pow (b + 1)).neg.div_const ((b:ℝ) + 1)
      convert h2 using 1
      push_cast
      field_simp)
    (by apply Continuous.intervalIntegrable; fun_prop)
    (by apply Continuous.intervalIntegrable; fun_prop)
  simp only [one_pow, zero_pow (Nat.succ_ne_zero _), sub_self, sub_zero, mul_zero,
    zero_mul, neg_zero, zero_div] at ibp
  have split : ∀ x : ℝ, ((a:ℝ) + 1) * x ^ a * (-(1 - x) ^ (b + 1) / ((b:ℝ) + 1))
      = -(((a:ℝ) + 1) / ((b:ℝ) + 1)) * (x ^ a * (1 - x) ^ b - x ^ (a + 1) * (1 - x) ^ b) := by
    intro x; field_simp; ring
  simp_rw [split] at ibp
  rw [intervalIntegral.integral_const_mul, intervalIntegral.integral_sub
    (by apply Continuous.intervalIntegrable; fun_prop)
    (by apply Continuous.intervalIntegrable; fun_prop)] at ibp
  field_simp at ibp
  linear_combination ibp

/-- A integral ∫₀¹ xᵃ(1 − x)ᵇ dx é positiva. -/
theorem integral_beta_pos (a b : ℕ) : 0 < ∫ x in (0:ℝ)..1, x ^ a * (1 - x) ^ b := by
  apply intervalIntegral.intervalIntegral_pos_of_pos_on
  · apply Continuous.intervalIntegrable; fun_prop
  · intro x hx
    have h1 : 0 < 1 - x := by linarith [hx.2]
    exact mul_pos (pow_pos hx.1 _) (pow_pos h1 _)
  · norm_num

/-- Com priori uniforme e k sucessos em k + m ensaios, a média a posteriori de p é
(k + 1)/(k + m + 2) (seção 30). -/
theorem media_posteriori (k m : ℕ) :
    (∫ x in (0:ℝ)..1, x ^ (k + 1) * (1 - x) ^ m) / (∫ x in (0:ℝ)..1, x ^ k * (1 - x) ^ m)
      = ((k : ℝ) + 1) / ((k : ℝ) + m + 2) := by
  have h := beta_recorrencia k m
  have hI := (integral_beta_pos k m).ne'
  have hd : (k : ℝ) + m + 2 ≠ 0 := by positivity
  rw [div_eq_div_iff hI hd]
  linear_combination h

/-- 18 seis em 100 lançamentos: média a posteriori 19/102 (seção 30). -/
theorem media_posteriori_dezoito : (∫ x in (0:ℝ)..1, x ^ 19 * (1 - x) ^ 82) / (∫ x in (0:ℝ)..1, x ^ 18 * (1 - x) ^ 82)
    = 19 / 102 := by
  rw [media_posteriori 18 82]; norm_num

end Provas.Dados
