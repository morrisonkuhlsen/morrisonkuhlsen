import Mathlib

/-!
# O problema do aniversário

Post: /paradoxo-do-aniversario/ (e a versão em inglês, /birthday-paradox/).

As afirmações do post que valem sempre: o número de pares, a contagem dos casos
(total e todos diferentes), a regra do complemento aplicada à contagem, o princípio da
casa dos pombos, a escrita do "todos diferentes" como produto de frações, a cota
superior pela exponencial e, para duas pessoas, que dias desiguais nunca diminuem a
chance de coincidência.
-/

namespace Provas.Aniversario

open Finset

/-! ## Pares -/

/-- Num grupo de n pessoas há n(n − 1)/2 pares (seção "Por que a intuição falha"). -/
theorem numero_de_pares (n : ℕ) : n.choose 2 = n * (n - 1) / 2 :=
  Nat.choose_two_right n

/-! ## Contagem dos casos -/

/-- Com d dias possíveis, as n pessoas têm dⁿ listas de aniversários
(seção "A conta exata"). -/
theorem total_de_casos (n d : ℕ) : Fintype.card (Fin n → Fin d) = d ^ n := by
  simp

/-- As listas em que todos os aniversários são diferentes são
d · (d − 1) ⋯ (d − n + 1) = d!/(d − n)! (seção "A conta exata"). -/
theorem casos_todos_diferentes (n d : ℕ) :
    Fintype.card (Fin n ↪ Fin d) = d.descFactorial n := by
  simp [Fintype.card_embedding_eq]

/-- Regra do complemento na contagem: as listas com alguma repetição são as que não têm
todos os aniversários diferentes, e a fração delas é 1 menos a fração das listas
sem repetição (seção "A conta exata"). -/
theorem complemento (n d : ℕ) (hd : 0 < d) :
    ((univ.filter (fun f : Fin n → Fin d => ¬ Function.Injective f)).card : ℝ) / d ^ n
      = 1 - ((univ.filter (fun f : Fin n → Fin d => Function.Injective f)).card : ℝ) / d ^ n := by
  have hsoma := Finset.card_filter_add_card_filter_not
    (s := (univ : Finset (Fin n → Fin d))) (fun f => Function.Injective f)
  have hd' : (d : ℝ) ^ n ≠ 0 := pow_ne_zero _ (by exact_mod_cast hd.ne')
  rw [card_univ, Fintype.card_fun, Fintype.card_fin, Fintype.card_fin] at hsoma
  have hR : ((univ.filter (fun f : Fin n → Fin d => Function.Injective f)).card : ℝ)
      + ((univ.filter (fun f : Fin n → Fin d => ¬ Function.Injective f)).card : ℝ)
      = (d : ℝ) ^ n := by exact_mod_cast hsoma
  field_simp
  linarith

/-! ## Casa dos pombos -/

/-- Com mais pessoas que dias, dois aniversários iguais são certos
(seção "A conta exata"). -/
theorem casa_dos_pombos {n d : ℕ} (h : d < n) (f : Fin n → Fin d) :
    ∃ i j, i ≠ j ∧ f i = f j := by
  obtain ⟨i, j, hij, hf⟩ :=
    Fintype.exists_ne_map_eq_of_card_lt f (by simpa using h)
  exact ⟨i, j, hij, hf⟩

/-! ## O produto de frações -/

/-- A fração de listas sem repetição é o produto (d/d)·((d − 1)/d)⋯((d − n + 1)/d),
quando n ≤ d (seção "A conta exata"). -/
theorem fracao_como_produto (n d : ℕ) (hd : 0 < d) (hn : n ≤ d) :
    (d.descFactorial n : ℝ) / d ^ n = ∏ k ∈ range n, ((d : ℝ) - k) / d := by
  induction n with
  | zero => simp
  | succ m ih =>
    have hm : m ≤ d := Nat.le_of_succ_le hn
    have hd' : (d : ℝ) ≠ 0 := by exact_mod_cast hd.ne'
    rw [prod_range_succ, ← ih hm, Nat.descFactorial_succ, pow_succ]
    push_cast [Nat.cast_sub hm]
    field_simp

/-! ## A cota pela exponencial -/

/-- Para n ≤ d, a chance de todos diferentes nunca passa de e^(−n(n−1)/(2d)); logo a
chance de coincidência é sempre pelo menos 1 − e^(−n(n−1)/(2d))
(seção "Uma conta de cabeça"). -/
theorem cota_exponencial (n d : ℕ) (hd : 0 < d) (hn : n ≤ d) :
    ∏ k ∈ range n, (1 - (k : ℝ) / d) ≤ Real.exp (-(n * (n - 1 : ℝ)) / (2 * d)) := by
  have hd' : (0 : ℝ) < d := by exact_mod_cast hd
  calc ∏ k ∈ range n, (1 - (k : ℝ) / d)
      ≤ ∏ k ∈ range n, Real.exp (-((k : ℝ) / d)) := by
        apply prod_le_prod₀
        · intro k hk
          have hk' : (k : ℝ) ≤ d := by
            have := mem_range.mp hk
            exact_mod_cast (by omega : k ≤ d)
          have : (k : ℝ) / d ≤ 1 := (div_le_one hd').mpr hk'
          linarith
        · intro k _
          have := Real.add_one_le_exp (-((k : ℝ) / d))
          linarith
    _ = Real.exp (∑ k ∈ range n, -((k : ℝ) / d)) := (Real.exp_sum _ _).symm
    _ = Real.exp (-(n * (n - 1 : ℝ)) / (2 * d)) := by
        congr 1
        rw [sum_neg_distrib, ← sum_div]
        have h2 : (∑ k ∈ range n, (k : ℝ)) * 2 = n * (n - 1 : ℝ) := by
          have := Finset.sum_range_id_mul_two n
          rcases Nat.eq_zero_or_pos n with h0 | hpos
          · subst h0; simp
          · have h' : ((∑ k ∈ range n, k : ℕ) : ℝ) * 2 = (n : ℝ) * ((n - 1 : ℕ) : ℝ) := by
              exact_mod_cast this
            push_cast [Nat.cast_sub (Nat.one_le_iff_ne_zero.mpr hpos.ne')] at h'
            simpa using h'
        field_simp
        linarith

/-! ## Dias desiguais -/

/-- Duas pessoas: se o dia i tem probabilidade pᵢ (pᵢ ≥ 0, soma 1), a chance de as duas
nascerem no mesmo dia é Σ pᵢ², que nunca é menor que 1/d, o valor com dias igualmente
prováveis (seção "E se os dias não forem igualmente prováveis?"). -/
theorem dias_desiguais_duas_pessoas {d : ℕ} (hd : 0 < d) (p : Fin d → ℝ)
    (hsoma : ∑ i, p i = 1) :
    1 / (d : ℝ) ≤ ∑ i, p i ^ 2 := by
  have hcs := sq_sum_le_card_mul_sum_sq (s := (univ : Finset (Fin d))) (f := p)
  rw [hsoma, card_univ, Fintype.card_fin] at hcs
  have hd' : (0 : ℝ) < d := by exact_mod_cast hd
  rw [div_le_iff₀ hd']
  linarith

end Provas.Aniversario
