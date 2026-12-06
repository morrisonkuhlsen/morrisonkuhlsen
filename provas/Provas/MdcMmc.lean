import Mathlib

/-!
# MDC e MMC

Páginas: matematica-basica/mdc.html, matematica-basica/mmc.html,
en/elementary-math/gcd.html e en/elementary-math/lcm.html.

Os números das páginas são inteiros positivos (`ℕ` com hipótese `≠ 0` onde a
página exige). `Nat.gcd` é o MDC e `Nat.lcm` é o MMC do Mathlib.
-/

namespace Provas.MdcMmc

/-! ## MDC -/

/-- O MDC divide cada número, e todo divisor comum divide o MDC (por isso ele
é o maior divisor comum). -/
theorem mdc_divide (a b : ℕ) : Nat.gcd a b ∣ a ∧ Nat.gcd a b ∣ b :=
  ⟨Nat.gcd_dvd_left a b, Nat.gcd_dvd_right a b⟩

theorem divisor_comum_divide_mdc (a b d : ℕ) (ha : d ∣ a) (hb : d ∣ b) : d ∣ Nat.gcd a b :=
  Nat.dvd_gcd ha hb

/-- Com a e b positivos, o MDC não passa do menor deles. -/
theorem mdc_le (a b : ℕ) (ha : a ≠ 0) (hb : b ≠ 0) :
    Nat.gcd a b ≤ a ∧ Nat.gcd a b ≤ b :=
  ⟨Nat.le_of_dvd (Nat.pos_of_ne_zero ha) (Nat.gcd_dvd_left a b),
   Nat.le_of_dvd (Nat.pos_of_ne_zero hb) (Nat.gcd_dvd_right a b)⟩

/-- Pela fatoração: o MDC leva cada primo com o menor expoente (a, b ≠ 0). -/
theorem mdc_fatoracao (a b : ℕ) (ha : a ≠ 0) (hb : b ≠ 0) (p : ℕ) :
    (Nat.gcd a b).factorization p = min (a.factorization p) (b.factorization p) := by
  rw [Nat.factorization_gcd ha hb]
  rfl

/-- Algoritmo de Euclides, um passo: trocar (a, b) por (b, resto de a ÷ b)
não muda o MDC. -/
theorem euclides_passo (a b : ℕ) : Nat.gcd a b = Nat.gcd b (a % b) := by
  rw [Nat.gcd_comm b, ← Nat.gcd_rec, Nat.gcd_comm]

/-- Por que funciona: quem divide a e b divide o resto de a ÷ b … -/
theorem divide_resto (a b d : ℕ) (ha : d ∣ a) (hb : d ∣ b) : d ∣ a % b :=
  (Nat.dvd_mod_iff hb).2 ha

/-- … e quem divide b e o resto divide a, porque a = q·b + resto. -/
theorem divide_dividendo (a b d : ℕ) (hb : d ∣ b) (hr : d ∣ a % b) : d ∣ a :=
  (Nat.dvd_mod_iff hb).1 hr

/-- Quando o resto é zero, o divisor é o MDC: MDC(b, 0) = b. -/
theorem euclides_fim (b : ℕ) : Nat.gcd b 0 = b := Nat.gcd_zero_right b

/-- Com três ou mais números, de dois em dois: os divisores comuns de a, b e c
são exatamente os divisores de MDC(MDC(a, b), c). -/
theorem mdc_tres (a b c d : ℕ) :
    (d ∣ a ∧ d ∣ b ∧ d ∣ c) ↔ d ∣ Nat.gcd (Nat.gcd a b) c := by
  simp only [Nat.dvd_gcd_iff, and_assoc]

/-- Dividir numerador e denominador pelo MDC deixa a fração irredutível. -/
theorem divide_pelo_mdc (a b : ℕ) (h : 0 < Nat.gcd a b) :
    Nat.Coprime (a / Nat.gcd a b) (b / Nat.gcd a b) :=
  Nat.coprime_div_gcd_div_gcd h

/-! ## MMC -/

/-- O MMC é múltiplo de cada número, e divide todo múltiplo comum (por isso
ele é o menor múltiplo comum positivo). -/
theorem mmc_multiplo (a b : ℕ) : a ∣ Nat.lcm a b ∧ b ∣ Nat.lcm a b :=
  ⟨Nat.dvd_lcm_left a b, Nat.dvd_lcm_right a b⟩

theorem mmc_divide_multiplo_comum (a b m : ℕ) (ha : a ∣ m) (hb : b ∣ m) : Nat.lcm a b ∣ m :=
  Nat.lcm_dvd ha hb

/-- Com a e b positivos, o MMC é pelo menos o maior deles. -/
theorem mmc_ge (a b : ℕ) (ha : a ≠ 0) (hb : b ≠ 0) :
    a ≤ Nat.lcm a b ∧ b ≤ Nat.lcm a b := by
  have h : 0 < Nat.lcm a b := Nat.pos_of_ne_zero (Nat.lcm_ne_zero ha hb)
  exact ⟨Nat.le_of_dvd h (Nat.dvd_lcm_left a b), Nat.le_of_dvd h (Nat.dvd_lcm_right a b)⟩

/-- Pela fatoração: o MMC leva cada primo com o maior expoente (a, b ≠ 0). -/
theorem mmc_fatoracao (a b : ℕ) (ha : a ≠ 0) (hb : b ≠ 0) (p : ℕ) :
    (Nat.lcm a b).factorization p = max (a.factorization p) (b.factorization p) := by
  rw [Nat.factorization_lcm ha hb]
  rfl

/-- Tabela de divisões, um passo: se o primo p divide a, divide b ou divide os
dois, o MMC é p vezes o MMC da linha de baixo, em que só desce dividido quem
é divisível por p. -/
theorem tabela_passo (a b p : ℕ) (hp : p.Prime) (h : p ∣ a ∨ p ∣ b) :
    Nat.lcm a b =
      p * Nat.lcm (if p ∣ a then a / p else a) (if p ∣ b then b / p else b) := by
  -- Caso em que p divide só o primeiro: lcm (p·x) y = p · lcm x y.
  have um : ∀ x y : ℕ, ¬ p ∣ y → Nat.lcm (p * x) y = p * Nat.lcm x y := by
    intro x y hy
    have cop : Nat.Coprime y p := (Nat.coprime_comm).1 ((Nat.Prime.coprime_iff_not_dvd hp).2 hy)
    apply Nat.dvd_antisymm
    · exact Nat.lcm_dvd (Nat.mul_dvd_mul_left p (Nat.dvd_lcm_left x y))
        ((Nat.dvd_lcm_right x y).trans (Nat.dvd_mul_left _ p))
    · obtain ⟨k, hk⟩ : p ∣ Nat.lcm (p * x) y :=
        (Nat.dvd_mul_right p x).trans (Nat.dvd_lcm_left _ y)
      rw [hk]
      apply Nat.mul_dvd_mul_left p
      apply Nat.lcm_dvd
      · have h1 : p * x ∣ p * k := hk ▸ Nat.dvd_lcm_left (p * x) y
        exact Nat.dvd_of_mul_dvd_mul_left hp.pos h1
      · have h2 : y ∣ p * k := hk ▸ Nat.dvd_lcm_right (p * x) y
        exact cop.dvd_of_dvd_mul_left h2
  by_cases ha : p ∣ a <;> by_cases hb : p ∣ b
  · obtain ⟨x, rfl⟩ := ha
    obtain ⟨y, rfl⟩ := hb
    simp only [Nat.dvd_mul_right, ite_true, Nat.mul_div_cancel_left _ hp.pos]
    exact Nat.lcm_mul_left p x y
  · obtain ⟨x, rfl⟩ := ha
    simp only [Nat.dvd_mul_right, ite_true, hb, ite_false, Nat.mul_div_cancel_left _ hp.pos]
    exact um x b hb
  · obtain ⟨y, rfl⟩ := hb
    simp only [Nat.dvd_mul_right, ite_true, ha, ite_false, Nat.mul_div_cancel_left _ hp.pos]
    rw [Nat.lcm_comm, um y a ha, Nat.lcm_comm]
  · exact absurd h (by tauto)

/-- Com dois números: MDC × MMC = produto. -/
theorem mdc_vezes_mmc (a b : ℕ) : Nat.gcd a b * Nat.lcm a b = a * b :=
  Nat.gcd_mul_lcm a b

/-- Primos entre si (MDC = 1): o MMC é o produto. -/
theorem mmc_primos_entre_si (a b : ℕ) (h : Nat.gcd a b = 1) : Nat.lcm a b = a * b :=
  Nat.Coprime.lcm_eq_mul h

/-- O atalho não vale com três números: para 2, 4 e 8, MDC × MMC = 2 · 8 = 16,
mas o produto é 64. -/
theorem atalho_falha_tres :
    Nat.gcd (Nat.gcd 2 4) 8 = 2 ∧ Nat.lcm (Nat.lcm 2 4) 8 = 8 ∧
      Nat.gcd (Nat.gcd 2 4) 8 * Nat.lcm (Nat.lcm 2 4) 8 ≠ 2 * 4 * 8 := by
  decide

/-! ## Exemplos e exercícios das páginas -/

theorem ex_mdc :
    Nat.gcd 48 84 = 12 ∧ Nat.gcd 28 42 = 14 ∧ Nat.gcd 36 60 = 12 ∧
      Nat.gcd 12 18 = 6 ∧ Nat.gcd 120 84 = 12 ∧ Nat.gcd 35 64 = 1 ∧
      Nat.gcd (Nat.gcd 12 18) 30 = 6 := by
  decide

/-- Euclides para 120 e 84: 120 = 1·84 + 36; 84 = 2·36 + 12; 36 = 3·12 + 0. -/
theorem ex_euclides :
    120 = 1 * 84 + 36 ∧ 84 = 2 * 36 + 12 ∧ 36 = 3 * 12 + 0 ∧ 42 = 1 * 28 + 14 ∧
      28 = 2 * 14 + 0 := by
  decide

/-- Grupos e tábuas: 12/6 = 2, 18/6 = 3; 120/12 + 84/12 = 10 + 7 = 17. -/
theorem ex_problemas_mdc :
    12 / 6 = 2 ∧ 18 / 6 = 3 ∧ 120 / 12 = 10 ∧ 84 / 12 = 7 ∧ 10 + 7 = 17 := by
  decide

theorem ex_fracao_irredutivel : (28 : ℚ) / 42 = 2 / 3 := by norm_num

theorem ex_mmc :
    Nat.lcm 48 84 = 336 ∧ Nat.lcm 12 18 = 36 ∧ Nat.lcm (Nat.lcm 15 20) 24 = 120 ∧
      Nat.lcm (Nat.lcm 4 6) 10 = 60 ∧ Nat.lcm 7 9 = 63 ∧
      Nat.lcm (Nat.lcm 6 8) 9 = 72 := by
  decide

theorem ex_atalho : 12 * 18 / Nat.gcd 12 18 = 36 := by decide

theorem ex_fracoes_mmc :
    (1 : ℚ) / 12 + 1 / 18 = 5 / 36 ∧ (1 : ℚ) / 4 + 1 / 6 + 1 / 10 = 31 / 60 := by
  norm_num

/-- Máquinas: 36/12 = 3 e 36/18 = 2 manutenções. -/
theorem ex_maquinas : 36 / 12 = 3 ∧ 36 / 18 = 2 := by decide

/-- MMC de três números, de dois em dois: os múltiplos comuns de a, b e c são
exatamente os múltiplos de MMC(MMC(a, b), c). -/
theorem mmc_tres (a b c m : ℕ) :
    (a ∣ m ∧ b ∣ m ∧ c ∣ m) ↔ Nat.lcm (Nat.lcm a b) c ∣ m := by
  simp only [Nat.lcm_dvd_iff, and_assoc]

/-! ## Cuidados -/

/-- O produto é múltiplo comum, mas não o menor: 4 · 6 = 24 e MMC(4, 6) = 12. -/
theorem produto_nao_e_mmc : 4 * 6 = 24 ∧ Nat.lcm 4 6 = 12 := by decide

/-- Primos entre si sem serem primos: 8 = 2³, 9 = 3² e MDC(8, 9) = 1. -/
theorem primos_entre_si_nao_primos :
    ¬ Nat.Prime 8 ∧ ¬ Nat.Prime 9 ∧ Nat.gcd 8 9 = 1 ∧ 8 = 2 ^ 3 ∧ 9 = 3 ^ 2 := by
  refine ⟨by decide, by decide, by decide, by decide, by decide⟩

/-! ## Exemplos resolvidos -/

/-- Kits: 48 = 2⁴·3, 84 = 2²·3·7, MDC = 12; Euclides 84 = 1·48 + 36,
48 = 1·36 + 12, 36 = 3·12; 4 lápis e 7 borrachas por kit; 13 não divide 48;
os divisores comuns são 1, 2, 3, 4, 6 e 12; MDC(4, 7) = 1. -/
theorem ex_kits :
    48 = 2 ^ 4 * 3 ∧ 84 = 2 ^ 2 * 3 * 7 ∧ 2 ^ 2 * 3 = 12 ∧
      84 = 1 * 48 + 36 ∧ 48 = 1 * 36 + 12 ∧ 36 = 3 * 12 + 0 ∧
      48 / 12 = 4 ∧ 84 / 12 = 7 ∧ 12 * 4 = 48 ∧ 12 * 7 = 84 ∧ ¬ (13 ∣ 48) ∧
      Nat.gcd 4 7 = 1 ∧ 42 % 4 = 2 := by
  decide

/-- As divisões da fatoração no texto do exemplo. -/
theorem ex_kits_divisoes :
    48 / 2 = 24 ∧ 24 / 2 = 12 ∧ 12 / 2 = 6 ∧ 6 / 2 = 3 ∧ 84 / 2 = 42 ∧ 42 / 2 = 21 ∧
      21 / 3 = 7 ∧ Nat.Prime 3 ∧ Nat.Prime 7 ∧ 2 * 2 * 2 * 2 * 3 = 48 ∧ 2 * 2 * 3 * 7 = 84 := by
  refine ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide,
    by norm_num, by norm_num, by decide, by decide⟩

theorem ex_kits_divisores_comuns :
    (Nat.divisors 48 ∩ Nat.divisors 84) = {1, 2, 3, 4, 6, 12} := by
  decide

/-- Sensores: 2³·3·5 = 120 = 8·15 = 6·20 = 5·24; 120 min = 2 h. -/
theorem ex_sensores :
    15 = 3 * 5 ∧ 20 = 2 ^ 2 * 5 ∧ 24 = 2 ^ 3 * 3 ∧ 2 ^ 3 * 3 * 5 = 120 ∧
      120 = 8 * 15 ∧ 120 = 6 * 20 ∧ 120 = 5 * 24 ∧ 120 / 60 = 2 := by
  decide

/-- 1/4 = 15/60, 1/6 = 10/60, 1/10 = 6/60; 31 é primo e MDC(31, 60) = 1;
72 = 12·6 = 9·8 = 8·9. -/
theorem ex_exercicios_mmc :
    60 / 4 = 15 ∧ 60 / 6 = 10 ∧ 60 / 10 = 6 ∧ 15 + 10 + 6 = 31 ∧ Nat.Prime 31 ∧
      Nat.gcd 31 60 = 1 ∧ 72 = 12 * 6 ∧ 72 = 9 * 8 ∧ 72 = 8 * 9 := by
  refine ⟨by decide, by decide, by decide, by decide, by norm_num, by decide, by decide,
    by decide, by decide⟩

end Provas.MdcMmc
