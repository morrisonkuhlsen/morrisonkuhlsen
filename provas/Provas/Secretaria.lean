import Mathlib

/-!
# O problema da secretária

Post: /problema-da-secretaria/ (e a versão em inglês, /secretary-problem/).

O que o post afirma valer sempre: a fórmula da chance de escolher o melhor com a regra
"observar r e depois ficar com o primeiro melhor que todos" (conferida aqui por força
bruta, em todas as ordens, para n = 3, 4 e 5), a chance de ninguém ser escolhido
(r/n), as contas da tabela com 10 candidatos e a desigualdade −x·ln x ≤ 1/e, com
igualdade em x = 1/e, que está por trás da regra dos 37%.
-/

namespace Provas.Secretaria

open Finset

/-! ## A fórmula -/

/-- A chance de escolher o melhor entre `n` candidatos observando os `r` primeiros:
1/n se r = 0, e (r/n)·Σ_{i=r+1}^{n} 1/(i−1) se r ≥ 1. -/
def chance (n r : ℕ) : ℚ :=
  if r = 0 then 1 / n else (r / n) * ∑ i ∈ Icc (r + 1) n, (1 : ℚ) / (i - 1)

/-! ## Força bruta: todas as ordens de chegada -/

/-- Com a referência `ref` (o melhor dos observados), quem a regra escolhe:
o primeiro da lista maior que `ref`, ou ninguém. -/
def escolhe (ref : ℕ) : List ℕ → Option ℕ
  | [] => none
  | x :: xs => if ref < x then some x else escolhe ref xs

/-- O resultado da regra numa ordem de chegada: observa os `r` primeiros e escolhe
depois o primeiro melhor que todos eles. -/
def resultado (r : ℕ) (ordem : List ℕ) : Option ℕ :=
  escolhe ((ordem.take r).foldr max 0) (ordem.drop r)

/-- Todas as formas de pôr `a` numa posição da lista. -/
def insercoes (a : ℕ) : List ℕ → List (List ℕ)
  | [] => [[a]]
  | b :: bs => (a :: b :: bs) :: (insercoes a bs).map (b :: ·)

/-- Todas as ordens de uma lista (definição por recursão simples, que o `decide`
consegue calcular). -/
def ordens : List ℕ → List (List ℕ)
  | [] => [[]]
  | a :: as => (ordens as).flatMap (insercoes a)

set_option maxRecDepth 100000 in
/-- Para n = 3, 4, 5, `ordens` dá exatamente as n! ordens de 1, …, n: são n! listas,
sem repetição, e cada uma é uma reordenação de 1, …, n. -/
theorem ordens_corretas :
    (ordens (List.range' 1 3)).length = 6 ∧ (ordens (List.range' 1 3)).Nodup ∧
      (∀ o ∈ ordens (List.range' 1 3), o.Perm (List.range' 1 3)) ∧
    (ordens (List.range' 1 4)).length = 24 ∧ (ordens (List.range' 1 4)).Nodup ∧
      (∀ o ∈ ordens (List.range' 1 4), o.Perm (List.range' 1 4)) ∧
    (ordens (List.range' 1 5)).length = 120 ∧ (ordens (List.range' 1 5)).Nodup ∧
      (∀ o ∈ ordens (List.range' 1 5), o.Perm (List.range' 1 5)) := by
  decide

/-- Em quantas das n! ordens de 1, …, n a regra escolhe o melhor (o número n). -/
def acertos (n r : ℕ) : ℕ :=
  ((ordens (List.range' 1 n)).filter (fun o => resultado r o = some n)).length

/-- Em quantas das n! ordens a regra não escolhe ninguém. -/
def nenhum (n r : ℕ) : ℕ :=
  ((ordens (List.range' 1 n)).filter (fun o => resultado r o = none)).length

/-- n = 3, contado à mão no post: ficar com o primeiro acerta em 2 das 6 ordens,
observar 1 acerta em 3, observar 2 acerta em 2. -/
theorem tres_a_mao : acertos 3 0 = 2 ∧ acertos 3 1 = 3 ∧ acertos 3 2 = 2 := by decide

/-- As contagens para n = 4 e n = 5. -/
theorem contagens :
    acertos 4 0 = 6 ∧ acertos 4 1 = 11 ∧ acertos 4 2 = 10 ∧ acertos 4 3 = 6 ∧
    acertos 5 0 = 24 ∧ acertos 5 1 = 50 ∧ acertos 5 2 = 52 ∧ acertos 5 3 = 42 ∧
    acertos 5 4 = 24 := by
  decide

/-- A fórmula bate com a contagem de todas as ordens, para n = 3, 4, 5 e todo r < n. -/
theorem formula_bate_forca_bruta :
    (∀ r < 3, chance 3 r = (acertos 3 r : ℚ) / 6) ∧
    (∀ r < 4, chance 4 r = (acertos 4 r : ℚ) / 24) ∧
    (∀ r < 5, chance 5 r = (acertos 5 r : ℚ) / 120) := by
  obtain ⟨a0, a1, a2⟩ := tres_a_mao
  obtain ⟨b0, b1, b2, b3, c0, c1, c2, c3, c4⟩ := contagens
  refine ⟨?_, ?_, ?_⟩ <;> intro r hr <;> interval_cases r <;>
    simp only [chance, a0, a1, a2, b0, b1, b2, b3, c0, c1, c2, c3, c4] <;>
    norm_num [Finset.sum_Icc_succ_top]

/-- Ninguém é escolhido exatamente quando o melhor está entre os r observados:
chance r/n (conferido em todas as ordens para n = 3, 4, 5 e 1 ≤ r < n). -/
theorem ninguem_forca_bruta :
    nenhum 3 1 = 2 ∧ nenhum 3 2 = 4 ∧
    nenhum 4 1 = 6 ∧ nenhum 4 2 = 12 ∧ nenhum 4 3 = 18 ∧
    nenhum 5 1 = 24 ∧ nenhum 5 2 = 48 ∧ nenhum 5 3 = 72 ∧ nenhum 5 4 = 96 := by
  decide

/-! ## A tabela com 10 candidatos -/

/-- Os valores exatos da tabela do post (n = 10). -/
theorem tabela_dez :
    chance 10 0 = 1 / 10 ∧ chance 10 1 = 7129 / 25200 ∧ chance 10 2 = 4609 / 12600 ∧
    chance 10 3 = 3349 / 8400 ∧ chance 10 4 = 2509 / 6300 ∧ chance 10 5 = 1879 / 5040 ∧
    chance 10 6 = 55 / 168 ∧ chance 10 7 = 191 / 720 ∧ chance 10 8 = 17 / 90 ∧
    chance 10 9 = 1 / 10 := by
  simp only [chance]
  norm_num [Finset.sum_Icc_succ_top]

/-- A conta à mão do post: 1/3 + 1/4 + … + 1/9 = 3349/2520, e 3/10 disso é 3349/8400. -/
theorem conta_r3 :
    (1 : ℚ) / 3 + 1 / 4 + 1 / 5 + 1 / 6 + 1 / 7 + 1 / 8 + 1 / 9 = 3349 / 2520 ∧
    (3 : ℚ) / 10 * (3349 / 2520) = 3349 / 8400 := by
  norm_num

/-- Com 10 candidatos, r = 3 é o melhor número de observados. -/
theorem r3_e_o_melhor : ∀ r < 10, chance 10 r ≤ chance 10 3 := by
  intro r hr
  interval_cases r <;> simp only [chance] <;> norm_num [Finset.sum_Icc_succ_top]

/-! ## A regra dos 37% -/

/-- Para todo x > 0, −x·ln x ≤ 1/e: a curva x·ln(1/x) nunca passa de 1/e. -/
theorem menos_x_log_x_le (x : ℝ) (hx : 0 < x) : -x * Real.log x ≤ Real.exp (-1) := by
  have he : 0 < Real.exp (-1) := Real.exp_pos _
  -- ln y ≤ y − 1 com y = e⁻¹/x
  have h := Real.log_le_sub_one_of_pos (div_pos he hx)
  rw [Real.log_div he.ne' hx.ne', Real.log_exp] at h
  have h2 : x * (-1 - Real.log x) ≤ x * (Real.exp (-1) / x - 1) :=
    mul_le_mul_of_nonneg_left h hx.le
  have h3 : x * (Real.exp (-1) / x - 1) = Real.exp (-1) - x := by
    field_simp
  linarith

/-- E o valor 1/e é atingido em x = 1/e. -/
theorem no_ponto_um_sobre_e :
    -Real.exp (-1) * Real.log (Real.exp (-1)) = Real.exp (-1) := by
  rw [Real.log_exp]; ring

end Provas.Secretaria
