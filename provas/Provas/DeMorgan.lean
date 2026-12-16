import Mathlib

/-!
# Leis de De Morgan

Página: /matematica-basica/leis-de-morgan.html (e /en/elementary-math/de-morgans-laws.html).
-/

namespace Provas.DeMorgan

open Finset

/-- Primeira e segunda leis para conjuntos quaisquer. Página: laboratório e "Por que vale sempre". -/
theorem conjuntos {α : Type*} (A B : Set α) :
    (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ ∧ (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ :=
  ⟨Set.compl_union A B, Set.compl_inter A B⟩

/-- As leis na lógica. Página: "A mesma lei em três linguagens". -/
theorem logica (p q : Prop) : (¬(p ∨ q) ↔ ¬p ∧ ¬q) ∧ (¬(p ∧ q) ↔ ¬p ∨ ¬q) :=
  ⟨not_or, not_and_or⟩

/-- As leis nos circuitos, para as quatro entradas (tabela-verdade). -/
theorem circuitos : ∀ a b : Bool,
    (!(a || b)) = (!a && !b) ∧ (!(a && b)) = (!a || !b) := by decide

/-- As folhas: cada conjunto de que o elemento está fora põe uma folha sobre ele. Duas
folhas = 1ª lei; pelo menos uma = 2ª lei. Página: laboratório. -/
theorem folhas : ∀ a b : Bool,
    ((!a).toNat + (!b).toNat = 2 ↔ (!(a || b)) = true) ∧
    (1 ≤ (!a).toNat + (!b).toNat ↔ (!(a && b)) = true) := by decide

/-- A lei vale para qualquer quantidade de conjuntos. Página: exercício 4. -/
theorem varios {α ι : Type*} (A : ι → Set α) :
    (⋃ i, A i)ᶜ = ⋂ i, (A i)ᶜ ∧ (⋂ i, A i)ᶜ = ⋃ i, (A i)ᶜ :=
  ⟨Set.compl_iUnion A, Set.compl_iInter A⟩

/-- Exemplo resolvido: U = {1, …, 10}, A = pares, B = múltiplos de 3. Inclui a
armadilha: A′ ∪ B′ não é (A ∪ B)′. -/
theorem exemplo :
    let U := Finset.Icc 1 10
    let A := U.filter (fun x => x % 2 = 0)
    let B := U.filter (fun x => x % 3 = 0)
    A = {2, 4, 6, 8, 10} ∧ B = {3, 6, 9} ∧
    U \ A = {1, 3, 5, 7, 9} ∧ U \ B = {1, 2, 4, 5, 7, 8, 10} ∧
    A ∪ B = {2, 3, 4, 6, 8, 9, 10} ∧ U \ (A ∪ B) = {1, 5, 7} ∧
    (U \ A) ∩ (U \ B) = {1, 5, 7} ∧
    A ∩ B = {6} ∧ U \ (A ∩ B) = {1, 2, 3, 4, 5, 7, 8, 9, 10} ∧
    (U \ A) ∪ (U \ B) = {1, 2, 3, 4, 5, 7, 8, 9, 10} ∧
    U \ (A ∪ B) ≠ (U \ A) ∪ (U \ B) := by decide

/-- Exercício 1. -/
theorem exercicio1 :
    let U := Finset.Icc 1 8
    let A : Finset ℕ := {1, 2, 3, 4}
    let B : Finset ℕ := {3, 4, 5}
    U \ (A ∪ B) = {6, 7, 8} ∧ U \ (A ∩ B) = {1, 2, 5, 6, 7, 8} ∧
    U \ A = {5, 6, 7, 8} ∧ U \ B = {1, 2, 6, 7, 8} ∧
    (U \ A) ∩ (U \ B) = {6, 7, 8} ∧ (U \ A) ∪ (U \ B) = {1, 2, 5, 6, 7, 8} := by decide

/-- Armadilha dos parênteses: com p = q = 1, ¬p ∨ q vale 1 e ¬(p ∨ q) vale 0. -/
theorem parenteses : (!true || true) = true ∧ (!(true || true)) = false := by decide

/-- "Nenhum dos dois" e "não os dois" em probabilidade, para eventos mensuráveis. -/
theorem probabilidade {Ω : Type*} [MeasurableSpace Ω] (P : MeasureTheory.Measure Ω)
    [MeasureTheory.IsProbabilityMeasure P] {A B : Set Ω}
    (hA : MeasurableSet A) (hB : MeasurableSet B) :
    P (Aᶜ ∩ Bᶜ) = 1 - P (A ∪ B) ∧ P (Aᶜ ∪ Bᶜ) = 1 - P (A ∩ B) := by
  rw [← Set.compl_union, ← Set.compl_inter]
  exact ⟨MeasureTheory.prob_compl_eq_one_sub (hA.union hB),
    MeasureTheory.prob_compl_eq_one_sub (hA.inter hB)⟩

/-- Turma de 40: 25 café, 18 chá, 8 os dois; e o produto que exigiria independência. -/
theorem turma :
    (25 / 40 + 18 / 40 - 8 / 40 : ℚ) = 35 / 40 ∧ (1 - 35 / 40 : ℚ) = 5 / 40 ∧
    (5 / 40 : ℚ) = 0.125 ∧ 40 - 8 = 32 ∧
    (15 / 40 * (22 / 40) : ℚ) = 330 / 1600 ∧ (330 / 1600 : ℚ) = 0.20625 ∧
    (0.20625 : ℚ) ≠ 0.125 := by norm_num

/-- Exercício 3: a negação do filtro, sem valores faltantes. -/
theorem filtro (idade renda : ℝ) :
    ¬(18 ≤ idade ∧ renda < 2000) ↔ idade < 18 ∨ 2000 ≤ renda := by
  rw [not_and_or, not_le, not_lt]

/-- Exercício 4: pelo menos um 6 em 4 lançamentos, contado nos 6⁴ resultados e pela fórmula. -/
theorem quatro_dados :
    (Finset.univ.filter (fun f : Fin 4 → Fin 6 => ∃ i, f i = 5)).card = 671 ∧
    (1 - (5 / 6) ^ 4 : ℚ) = 671 / 1296 ∧
    |(671 / 1296 : ℚ) - 0.5177| < 0.00005 := by
  refine ⟨by decide +kernel, by norm_num, by norm_num [abs_lt]⟩

end Provas.DeMorgan
