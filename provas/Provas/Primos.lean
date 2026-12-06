import Mathlib

/-!
# Primos e divisibilidade

Páginas: matematica-basica/primos.html e en/elementary-math/primes.html.

Os critérios de divisibilidade são enunciados com os algarismos em base 10
(`Nat.digits 10 n`, do algarismo das unidades para a esquerda) ou com os
últimos algarismos (`n % 10`, `n % 100`, `n % 1000`).
-/

namespace Provas.Primos

/-! ## Critérios de divisibilidade -/

/-- 2, 5 e 10: só o último algarismo decide. -/
theorem crit_2 (n : ℕ) : 2 ∣ n ↔ 2 ∣ n % 10 := by omega
theorem crit_5 (n : ℕ) : 5 ∣ n ↔ 5 ∣ n % 10 := by omega
theorem crit_10 (n : ℕ) : 10 ∣ n ↔ n % 10 = 0 := by omega

/-- 4: decidem os dois últimos algarismos; 8: os três últimos. -/
theorem crit_4 (n : ℕ) : 4 ∣ n ↔ 4 ∣ n % 100 := by omega
theorem crit_8 (n : ℕ) : 8 ∣ n ↔ 8 ∣ n % 1000 := by omega

/-- 3 e 9: o número e a soma dos algarismos deixam o mesmo resto. -/
theorem crit_3 (n : ℕ) : n % 3 = (Nat.digits 10 n).sum % 3 :=
  Nat.modEq_three_digits_sum n
theorem crit_9 (n : ℕ) : n % 9 = (Nat.digits 10 n).sum % 9 :=
  Nat.modEq_nine_digits_sum n

/-- 6: divisível por 2 e por 3 (2 e 3 não têm fator comum). -/
theorem crit_6 (n : ℕ) : 6 ∣ n ↔ 2 ∣ n ∧ 3 ∣ n := by omega

/-- 11: decide a soma alternada dos algarismos, começando pelas unidades com +. -/
theorem crit_11 (n : ℕ) :
    11 ∣ n ↔ (11 : ℤ) ∣ ((Nat.digits 10 n).map (fun d : ℕ => (d : ℤ))).alternatingSum :=
  Nat.eleven_dvd_iff

/-- Cuidado: divisível por 4 e por 6 não quer dizer divisível por 24 (12). -/
theorem cuidado_4_e_6 : 4 ∣ 12 ∧ 6 ∣ 12 ∧ ¬ 24 ∣ 12 := by decide

/-! ## Testar até a raiz -/

/-- Um número n ≥ 2 que não é primo tem um fator primo p com p · p ≤ n. Por
isso, para mostrar que n é primo, basta testar os primos até √n, inclusive. -/
theorem fator_ate_raiz (n : ℕ) (h2 : 2 ≤ n) (hn : ¬ n.Prime) :
    ∃ p, p.Prime ∧ p ∣ n ∧ p * p ≤ n := by
  refine ⟨n.minFac, Nat.minFac_prime (by omega), Nat.minFac_dvd n, ?_⟩
  have := Nat.minFac_sq_le_self (by omega : 0 < n) hn
  simpa [sq] using this

/-- O "inclusive" importa: 49 = 7 · 7, e 7 = √49. -/
theorem cuidado_raiz_inclusive : 49 = 7 * 7 ∧ ¬ Nat.Prime 49 := by
  refine ⟨by norm_num, by norm_num⟩

/-! ## Fatos -/

theorem um_nao_e_primo : ¬ Nat.Prime 1 := Nat.not_prime_one
theorem zero_nao_e_primo : ¬ Nat.Prime 0 := Nat.not_prime_zero

/-- 2 é o único primo par. -/
theorem unico_primo_par (p : ℕ) (hp : p.Prime) (h : 2 ∣ p) : p = 2 :=
  ((Nat.Prime.eq_one_or_self_of_dvd hp 2 h).resolve_left (by norm_num)).symm

/-- O argumento dos infinitos primos: nenhum primo de uma lista divide o
produto da lista mais 1. -/
theorem nenhum_divide_produto_mais_um (L : List ℕ) (hL : ∀ p ∈ L, p.Prime) :
    ∀ p ∈ L, ¬ p ∣ L.prod + 1 := by
  intro p hp hdiv
  have h1 : p ∣ L.prod := List.dvd_prod hp
  have : p ∣ 1 := (Nat.dvd_add_right h1).1 hdiv
  exact (hL p hp).one_lt.ne' (Nat.dvd_one.1 this)

/-- Os primos não acabam: acima de qualquer n há um primo. -/
theorem infinitos_primos (n : ℕ) : ∃ p, n ≤ p ∧ p.Prime := Nat.exists_infinite_primes n

/-- Produto + 1 não precisa ser primo: 2·3·5·7·11·13 + 1 = 30 031 = 59 · 509. -/
theorem produto_mais_um_nao_primo :
    2 * 3 * 5 * 7 * 11 * 13 + 1 = 30031 ∧ 30031 = 59 * 509 ∧ Nat.Prime 59 ∧
      Nat.Prime 509 := by
  refine ⟨by norm_num, by norm_num, by norm_num, by norm_num⟩

/-- Teorema fundamental da aritmética (unicidade): duas listas de primos com o
mesmo produto são a mesma lista, a menos da ordem. -/
theorem fatoracao_unica (l₁ l₂ : List ℕ) (h₁ : ∀ p ∈ l₁, p.Prime) (h₂ : ∀ p ∈ l₂, p.Prime)
    (h : l₁.prod = l₂.prod) : l₁.Perm l₂ :=
  (Nat.primeFactorsList_unique rfl h₁).trans
    (Nat.primeFactorsList_unique h.symm h₂).symm

/-- Quantos divisores: o produto de (expoente + 1) sobre os primos. -/
theorem numero_de_divisores (n : ℕ) (hn : n ≠ 0) :
    n.divisors.card = ∏ p ∈ n.primeFactors, (n.factorization p + 1) :=
  Nat.card_divisors hn

/-! ## Números da página -/

theorem ex_fatoracoes :
    360 = 2 ^ 3 * 3 ^ 2 * 5 ∧ 1001 = 7 * 11 * 13 ∧ 1452 = 11 * 132 ∧
      1452 = 2 ^ 2 * 3 * 11 ^ 2 ∧ 504 = 2 ^ 3 * 3 ^ 2 * 7 ∧ 91 = 7 * 13 ∧
      2024 = 2 ^ 3 * 11 * 23 ∧ 65536 = 2 ^ 16 := by
  norm_num

theorem ex_primos : Nat.Prime 97 ∧ Nat.Prime 13 ∧ Nat.Prime 17 ∧ Nat.Prime 23 := by
  refine ⟨by norm_num, by norm_num, by norm_num, by norm_num⟩

/-- 1452: soma alternada 2 − 5 + 4 − 1 = 0. -/
theorem ex_1452 : (2 : ℤ) - 5 + 4 - 1 = 0 ∧ 1452 % 11 = 0 := by norm_num

/-- 97: √97 está entre 9 e 10, e nenhum de 2, 3, 5, 7 divide 97. -/
theorem ex_97 : 9 * 9 ≤ 97 ∧ 97 < 10 * 10 ∧ 97 % 2 ≠ 0 ∧ 97 % 3 ≠ 0 ∧ 97 % 5 ≠ 0 ∧
    97 % 7 ≠ 0 := by
  decide

/-- Exemplo resolvido: 221. 14² = 196 ≤ 221 < 225 = 15²; os restos por 2, 3, 5,
7 e 11 não são zero, e 221 = 13 · 17. -/
theorem ex_221 :
    14 * 14 ≤ 221 ∧ 221 < 15 * 15 ∧ 221 % 2 = 1 ∧ 221 % 3 = 2 ∧ 221 % 5 = 1 ∧
      221 % 7 = 4 ∧ 221 % 11 = 1 ∧ 221 % 13 = 0 ∧ 221 = 13 * 17 ∧ ¬ Nat.Prime 221 := by
  refine ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide,
    by decide, by decide, by norm_num⟩

/-- Os critérios no 221: soma dos algarismos 2 + 2 + 1 = 5, que não é múltiplo de 3. -/
theorem ex_221_criterios : 2 + 2 + 1 = 5 ∧ 5 % 3 ≠ 0 ∧ 221 % 10 = 1 := by decide

/-- √97 ≈ 9,85: 9,845² < 97 < 9,855², então √97 arredonda para 9,85. -/
theorem ex_raiz_97 : (9.845 : ℝ) ^ 2 < 97 ∧ (97 : ℝ) < 9.855 ^ 2 := by
  constructor <;> norm_num

/-- Os quocientes e restos do exemplo resolvido, linha a linha. -/
theorem ex_221_divisoes :
    221 = 110 * 2 + 1 ∧ 221 = 73 * 3 + 2 ∧ 221 = 44 * 5 + 1 ∧ 221 = 31 * 7 + 4 ∧
      221 = 20 * 11 + 1 ∧ 221 = 17 * 13 + 0 := by
  decide

/-- Exercícios: 91 (soma 10 não é múltiplo de 3); 504 por divisões; 7326 por 3,
6 e 9; 72 tem 12 divisores; 52?4 divisível por 9 só com ? = 7. -/
theorem ex_exercicios :
    9 + 1 = 10 ∧ 10 % 3 ≠ 0 ∧
      504 / 2 = 252 ∧ 252 / 2 = 126 ∧ 126 / 2 = 63 ∧ 63 / 3 = 21 ∧ 21 / 3 = 7 ∧
      7 + 3 + 2 + 6 = 18 ∧ 7326 % 3 = 0 ∧ 7326 % 6 = 0 ∧ 7326 % 9 = 0 ∧
      72 = 2 ^ 3 * 3 ^ 2 ∧ (3 + 1) * (2 + 1) = 12 ∧ (Nat.divisors 72).card = 12 ∧
      5274 = 9 * 586 := by
  decide

theorem ex_algarismo_9 : ∀ d < 10, (9 ∣ 5 * 1000 + 2 * 100 + d * 10 + 4 ↔ d = 7) := by
  decide

/-- O crivo até 100: há 25 primos, e 11² = 121 > 100. -/
theorem ex_crivo : ((Finset.range 101).filter Nat.Prime).card = 25 ∧ 100 < 11 * 11 := by
  decide

end Provas.Primos
