import Mathlib

/-!
# Bootstrap: como medir a incerteza quando não existe fórmula

Post: /bootstrap-incerteza-sem-formula/ (e a versão em inglês, /bootstrap-measuring-uncertainty/).

O que o post afirma valer sempre: a enumeração completa das 4⁴ = 256 reamostras da
amostra ilustrativa (2, 4, 6, 20) — média, mediana, contagens, variâncias exatas e a
fração de reamostras que omitem uma observação ou repetem o máximo —; a relação exata
(n − 1)/n entre a variância bootstrap da média e a variância clássica s²/n; a
desigualdade (1 − 1/n)ⁿ ≤ 1/e e o limite (1 − 1/n)ⁿ → 1/e; e a contagem geral das
reamostras que omitem um elemento específico ou contêm o máximo, para todo n ≥ 1.
-/

namespace Provas.Bootstrap

open Finset Filter Topology

/-! ## Enumeração exata para n = 4: amostra (2, 4, 6, 20) -/

/-- A amostra ilustrativa usada nas contas à mão do post (todos os valores são pares,
então toda mediana de 4 elementos também é inteira). -/
def amostra : List ℕ := [2, 4, 6, 20]

/-- Todas as 4⁴ = 256 reamostras ordenadas com reposição de `amostra`. -/
def reamostras : List (List ℕ) :=
  amostra.flatMap fun a =>
  amostra.flatMap fun b =>
  amostra.flatMap fun c =>
  amostra.map     fun d => [a, b, c, d]

/-- Soma dos 4 elementos de uma reamostra (4 vezes a média). -/
def soma4 : List ℕ → ℕ
  | [a, b, c, d] => a + b + c + d
  | _ => 0

/-- Ordenação por inserção para listas de naturais (computável para `decide`). -/
def insere (x : ℕ) : List ℕ → List ℕ
  | [] => [x]
  | y :: ys => if x ≤ y then x :: y :: ys else y :: insere x ys

def ordena : List ℕ → List ℕ
  | [] => []
  | x :: xs => insere x (ordena xs)

/-- Mediana de uma reamostra de 4 números pares: (b + c)/2 é exato em ℕ. -/
def mediana4 (xs : List ℕ) : ℕ :=
  match ordena xs with
  | [_, b, c, _] => (b + c) / 2
  | _ => 0

/-- Quantas das 256 reamostras têm mediana igual a `m`. -/
def contaMediana (m : ℕ) : ℕ :=
  (reamostras.filter (fun r => mediana4 r == m)).length

set_option maxRecDepth 100000 in
/-- Há exatamente 4⁴ = 256 reamostras ordenadas. -/
theorem total_reamostras : reamostras.length = 256 := by decide

set_option maxRecDepth 200000 in
/-- Contagem exata de cada um dos 9 valores possíveis da mediana nas 256 reamostras. -/
theorem contagem_medianas :
    contaMediana 2 = 13 ∧ contaMediana 3 = 30 ∧ contaMediana 4 = 55 ∧
    contaMediana 5 = 54 ∧ contaMediana 6 = 37 ∧ contaMediana 11 = 6 ∧
    contaMediana 12 = 18 ∧ contaMediana 13 = 30 ∧ contaMediana 20 = 13 ∧
    13 + 30 + 55 + 54 + 37 + 6 + 18 + 30 + 13 = 256 := by
  decide

set_option maxRecDepth 200000 in
/-- Somas exatas sobre as 256 reamostras para a média:
Σ soma4 = 8.192 (logo E[x̄*] = 8.192 / 1.024 = 8) e
Σ (soma4 − 32)² = 51.200 (logo Var[x̄*] = 51.200 / (16 · 256) = 25/2 = 12,5). -/
theorem somas_media_bootstrap :
    (reamostras.map soma4).sum = 8192 ∧
    (reamostras.map (fun r => ((soma4 r : ℤ) - 32) ^ 2)).sum = 51200 := by
  decide

/-- A esperança exata da média bootstrap é 8 e a variância exata é 25/2 = 12,5
(igual a σ̂²/n = 50/4). -/
theorem media_bootstrap_exata :
    (8192 : ℚ) / (4 * 256) = 8 ∧
    (51200 : ℚ) / (16 * 256) = 25 / 2 := by
  norm_num

set_option maxRecDepth 200000 in
/-- Somas exatas sobre as 256 reamostras para a mediana:
Σ m = 1.760 e Σ m² = 17.472. -/
theorem somas_mediana_bootstrap :
    (reamostras.map mediana4).sum = 1760 ∧
    (reamostras.map (fun r => mediana4 r ^ 2)).sum = 17472 := by
  decide

/-- A esperança exata da mediana bootstrap é 55/8 = 6,875, o segundo momento é
273/4 = 68,25 e a variância exata é 1.343/64 = 20,984375. -/
theorem mediana_bootstrap_exata :
    (1760 : ℚ) / 256 = 55 / 8 ∧
    (17472 : ℚ) / 256 = 273 / 4 ∧
    (273 : ℚ) / 4 - (55 / 8) ^ 2 = 1343 / 64 := by
  norm_num

set_option maxRecDepth 200000 in
/-- Das 256 reamostras, exatamente 81 (= 3⁴) omitem o valor 2, e exatamente 175
(= 256 − 81) contêm o máximo 20 pelo menos uma vez. -/
theorem fora_e_maximo_quatro :
    (reamostras.filter (fun r => !(r.contains 2))).length = 81 ∧
    (reamostras.filter (fun r => r.contains 20)).length = 175 := by
  decide

/-! ## Relação entre a variância bootstrap da média e a fórmula clássica -/

/-- Para qualquer amostra de tamanho n ≥ 2 e soma de quadrados dos desvios S,
a variância bootstrap exata da média (σ̂²/n = S/n²) é (n − 1)/n vezes a
variância estimada clássica (s²/n = S/(n(n − 1))). -/
theorem razao_variancia_bootstrap_classica (n : ℕ) (hn : 2 ≤ n) (S : ℝ) :
    S / (n : ℝ) ^ 2 = ((n : ℝ) - 1) / (n : ℝ) * (S / ((n : ℝ) * ((n : ℝ) - 1))) := by
  have hn0 : (n : ℝ) ≠ 0 := by positivity
  have hn1 : (n : ℝ) - 1 ≠ 0 := by
    have : (2 : ℝ) ≤ n := by exact_mod_cast hn
    linarith
  field_simp

/-! ## O limite 1/e: fração de observações fora da reamostra -/

/-- Para todo n ≥ 1, a chance (1 − 1/n)ⁿ de uma observação ficar de fora da
reamostra é sempre menor ou igual a 1/e. -/
theorem chance_fora_le_inv_e (n : ℕ) (hn : 1 ≤ n) :
    (1 - 1 / (n : ℝ)) ^ n ≤ Real.exp (-1) := by
  have hn0 : (0 : ℝ) < n := by exact_mod_cast hn
  have hbase : 0 ≤ 1 - 1 / (n : ℝ) := by
    have h1 : (1 : ℝ) ≤ n := by exact_mod_cast hn
    have : 1 / (n : ℝ) ≤ 1 := by rw [div_le_one hn0]; exact h1
    linarith
  have hstep : 1 - 1 / (n : ℝ) ≤ Real.exp (-1 / (n : ℝ)) := by
    have h := Real.add_one_le_exp (-1 / (n : ℝ))
    have hneg : -1 / (n : ℝ) = -(1 / (n : ℝ)) := neg_div (n : ℝ) 1
    linarith
  calc
    (1 - 1 / (n : ℝ)) ^ n ≤ (Real.exp (-1 / (n : ℝ))) ^ n :=
      pow_le_pow_left₀ hbase hstep n
    _ = Real.exp ((n : ℝ) * (-1 / (n : ℝ))) := by rw [← Real.exp_natCast_mul]
    _ = Real.exp (-1) := by
      congr 1
      field_simp

/-- Quando n cresce, a chance (1 − 1/n)ⁿ de uma observação ficar de fora converge
para 1/e ≈ 0,367879. -/
theorem limite_chance_fora :
    Tendsto (fun n : ℕ => (1 - 1 / (n : ℝ)) ^ n) atTop (𝓝 (Real.exp (-1))) := by
  have h := Real.tendsto_one_add_div_pow_exp (-1 : ℝ)
  refine h.congr fun n => ?_
  ring

/-! ## Contagem geral de reamostras que omitem um elemento ou atingem o máximo -/

/-- Entre todas as nⁿ reamostras de tamanho n com reposição, exatamente (n − 1)ⁿ
omitem um elemento fixo i₀. -/
theorem card_reamostras_sem_elemento (n : ℕ) (i₀ : Fin n) :
    Fintype.card { f : Fin n → Fin n // ∀ k, f k ≠ i₀ } = (n - 1) ^ n := by
  let e : { f : Fin n → Fin n // ∀ k, f k ≠ i₀ } ≃ (Fin n → { j : Fin n // j ≠ i₀ }) :=
    { toFun := fun ⟨f, hf⟩ k => ⟨f k, hf k⟩
      invFun := fun g => ⟨fun k => (g k).val, fun k => (g k).property⟩
      left_inv := fun _ => rfl
      right_inv := fun _ => rfl }
  have hne : Fintype.card { j : Fin n // j ≠ i₀ } = n - 1 := by
    rw [Fintype.card_subtype_compl, Fintype.card_subtype_eq, Fintype.card_fin]
  rw [Fintype.card_congr e, Fintype.card_fun, hne, Fintype.card_fin]

/-- Entre todas as nⁿ reamostras, exatamente nⁿ − (n − 1)ⁿ contêm um elemento
fixo i₀ (por exemplo, o máximo de uma amostra sem empates) pelo menos uma vez. -/
theorem card_reamostras_com_elemento (n : ℕ) (i₀ : Fin n) :
    Fintype.card { f : Fin n → Fin n // ∃ k, f k = i₀ } = n ^ n - (n - 1) ^ n := by
  have h1 := Fintype.card_subtype_compl (fun f : Fin n → Fin n => ∃ k, f k = i₀)
  have hle := Fintype.card_subtype_le (fun f : Fin n → Fin n => ∃ k, f k = i₀)
  have heq : Fintype.card { f : Fin n → Fin n // ¬ ∃ k, f k = i₀ } =
             Fintype.card { f : Fin n → Fin n // ∀ k, f k ≠ i₀ } := by
    refine Fintype.card_congr (Equiv.subtypeEquivRight fun f => ?_)
    push Not
    rfl
  rw [heq, card_reamostras_sem_elemento n i₀, Fintype.card_fun, Fintype.card_fin] at h1
  rw [Fintype.card_fun, Fintype.card_fin] at hle
  omega

/-- Para n ≥ 1, a fração de reamostras que contêm o máximo observado é exatamente
1 − (1 − 1/n)ⁿ (que converge para 1 − 1/e ≈ 63,2%). -/
theorem chance_maximo_observado (n : ℕ) (hn : 1 ≤ n) (i₀ : Fin n) :
    (Fintype.card { f : Fin n → Fin n // ∃ k, f k = i₀ } : ℝ) / (n : ℝ) ^ n =
      1 - (1 - 1 / (n : ℝ)) ^ n := by
  rw [card_reamostras_com_elemento n i₀]
  have hle : (n - 1) ^ n ≤ n ^ n := Nat.pow_le_pow_left (Nat.sub_le n 1) n
  have hn0 : (n : ℝ) ≠ 0 := by positivity
  rw [Nat.cast_sub hle, Nat.cast_pow, Nat.cast_pow, Nat.cast_sub hn, Nat.cast_one]
  have hsub : (1 : ℝ) - 1 / (n : ℝ) = ((n : ℝ) - 1) / (n : ℝ) := by field_simp
  rw [hsub, div_pow, sub_div, div_self (pow_ne_zero n hn0)]

end Provas.Bootstrap
