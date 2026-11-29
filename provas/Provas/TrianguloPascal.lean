import Mathlib

/-!
# Triângulo de Pascal

Post: /triangulo-de-pascal/ (e a versão em inglês, /pascals-triangle/).

As propriedades e identidades que o post afirma valer sempre: bordas iguais a 1, regra de
Pascal (Stifel), simetria das linhas, fórmula fatorial, Teorema Binomial, soma das linhas
igual a 2ⁿ, soma alternada nula para n ≥ 1, segunda diagonal (naturais), terceira diagonal
(números triangulares), identidade do taco de hóquei e expansões dos exemplos.
-/

namespace Provas.TrianguloPascal

open Finset

/-! ## Construção e propriedades básicas -/

/-- As laterais do Triângulo de Pascal valem sempre 1: C(n, 0) = 1 e C(n, n) = 1
(seção "Padrões importantes no Triângulo de Pascal"). -/
theorem bordas (n : ℕ) :
    Nat.choose n 0 = 1 ∧ Nat.choose n n = 1 :=
  ⟨Nat.choose_zero_right n, Nat.choose_self n⟩

/-- Regra de Pascal (relação de Stifel): cada entrada interna é a soma das duas acima dela,
C(n + 1, k + 1) = C(n, k) + C(n, k + 1) (seção "A regra de Pascal"). -/
theorem regra_pascal (n k : ℕ) :
    Nat.choose (n + 1) (k + 1) = Nat.choose n k + Nat.choose n (k + 1) :=
  Nat.choose_succ_succ n k

/-- Simetria de cada linha: para 0 ≤ k ≤ n, C(n, k) = C(n, n − k)
(seção "Padrões importantes no Triângulo de Pascal"). -/
theorem simetria {n k : ℕ} (hk : k ≤ n) :
    Nat.choose n k = Nat.choose n (n - k) :=
  (Nat.choose_symm hk).symm

/-- Fórmula fatorial: para 0 ≤ k ≤ n, C(n, k) · k! · (n − k)! = n!
(seção "Relação com combinações"). -/
theorem formula_fatorial {n k : ℕ} (hk : k ≤ n) :
    Nat.choose n k * k.factorial * (n - k).factorial = n.factorial :=
  Nat.choose_mul_factorial_mul_factorial hk

/-! ## Teorema Binomial e somas de linhas -/

/-- Teorema Binomial (Binômio de Newton): (a + b)ⁿ = ∑_{k=0}^{n} C(n, k) a^{n−k} bᵏ
em qualquer anel comutativo (seção "Relação com o Binômio de Newton"). -/
theorem teorema_binomial {R : Type*} [CommRing R] (a b : R) (n : ℕ) :
    (a + b) ^ n = ∑ k ∈ range (n + 1), (Nat.choose n k : R) * a ^ (n - k) * b ^ k := by
  rw [add_comm, add_pow]
  refine sum_congr rfl fun k _ => ?_
  ring

/-- Soma de cada linha do Triângulo de Pascal: ∑_{k=0}^{n} C(n, k) = 2ⁿ
(seção "Padrões importantes no Triângulo de Pascal"). -/
theorem soma_linha (n : ℕ) :
    ∑ k ∈ range (n + 1), Nat.choose n k = 2 ^ n :=
  Nat.sum_range_choose n

/-- Soma alternada de cada linha com n ≥ 1 é zero: ∑_{k=0}^{n} (−1)ᵏ C(n, k) = 0
(seção "Padrões importantes no Triângulo de Pascal"). -/
theorem soma_alternada {n : ℕ} (hn : 1 ≤ n) :
    ∑ k ∈ range (n + 1), (-1 : ℤ) ^ k * (Nat.choose n k : ℤ) = 0 := by
  have h := teorema_binomial (1 : ℤ) (-1 : ℤ) n
  have h0 : ((1 : ℤ) + (-1)) ^ n = 0 := by
    simp [zero_pow (by omega : n ≠ 0)]
  rw [h0] at h
  have hsum : (∑ k ∈ range (n + 1), (Nat.choose n k : ℤ) * (1 : ℤ) ^ (n - k) * (-1 : ℤ) ^ k) =
      ∑ k ∈ range (n + 1), (-1 : ℤ) ^ k * (Nat.choose n k : ℤ) := by
    refine sum_congr rfl fun k _ => ?_
    simp [mul_comm]
  linarith

/-! ## Diagonais e identidade do taco de hóquei -/

/-- Segunda diagonal: C(n, 1) = n (números naturais)
(seção "Padrões importantes no Triângulo de Pascal"). -/
theorem segunda_diagonal (n : ℕ) :
    Nat.choose n 1 = n :=
  Nat.choose_one_right n

/-- Terceira diagonal: C(n, 2) = n(n − 1)/2 (números triangulares)
(seção "Padrões importantes no Triângulo de Pascal"). -/
theorem terceira_diagonal_triangular (n : ℕ) :
    Nat.choose n 2 = n * (n - 1) / 2 :=
  Nat.choose_two_right n

/-- Identidade do taco de hóquei: somando ao longo de uma diagonal fixa r,
∑_{j=0}^{m} C(r + j, r) = C(r + m + 1, r + 1)
(seção "Padrões importantes no Triângulo de Pascal"). -/
theorem taco_de_hoquei (r m : ℕ) :
    ∑ j ∈ range (m + 1), Nat.choose (r + j) r = Nat.choose (r + m + 1) (r + 1) := by
  induction m with
  | zero =>
    simp
  | succ m ih =>
    rw [sum_range_succ, ih]
    have hstep : r + (m + 1) + 1 = (r + m + 1) + 1 := by omega
    have hidx : r + (m + 1) = r + m + 1 := by omega
    rw [hstep, hidx, Nat.choose_succ_succ, add_comm]
    rfl

/-! ## Exemplos numéricos e expansões do post -/

/-- Expansões de (a + b)⁴, (a + b)⁵ e (2x − 3)³ usadas nos exemplos do post. -/
theorem expansoes_exemplos {R : Type*} [CommRing R] (a b x : R) :
    (a + b) ^ 4 = a ^ 4 + 4 * a ^ 3 * b + 6 * a ^ 2 * b ^ 2 + 4 * a * b ^ 3 + b ^ 4 ∧
    (a + b) ^ 5 = a ^ 5 + 5 * a ^ 4 * b + 10 * a ^ 3 * b ^ 2 +
      10 * a ^ 2 * b ^ 3 + 5 * a * b ^ 4 + b ^ 5 ∧
    (2 * x - 3) ^ 3 = 8 * x ^ 3 - 36 * x ^ 2 + 54 * x - 27 := by
  refine ⟨?_, ?_, ?_⟩ <;> ring

/-- Valores combinatórios citados nos exemplos do post. -/
theorem valores_exemplos :
    Nat.choose 4 2 = 6 ∧ Nat.choose 5 2 = 10 ∧ Nat.choose 6 1 = 6 ∧ Nat.choose 7 3 = 35 := by
  decide

end Provas.TrianguloPascal
