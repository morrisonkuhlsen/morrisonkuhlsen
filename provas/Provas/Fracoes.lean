import Mathlib

/-!
# Frações — simplificar, somar e converter

Páginas: matematica-basica/fracoes.html e en/elementary-math/fractions.html.

As frações são números racionais (`ℚ`) ou reais; as regras abaixo valem em
qualquer corpo, e são enunciadas em `ℚ`, com as mesmas hipóteses que a página
diz (denominadores ≠ 0, k ≠ 0, c ≠ 0 na divisão). Observação: em Lean, x / 0 = 0
por convenção; as hipóteses mantêm os enunciados iguais ao que a página afirma.
-/

namespace Provas.Fracoes

/-! ## Regras -/

/-- Frações equivalentes: a/b = (a·k)/(b·k), para b ≠ 0 e k ≠ 0. -/
theorem equivalente (a b k : ℚ) (hb : b ≠ 0) (hk : k ≠ 0) :
    a / b = (a * k) / (b * k) := by
  field_simp

/-- Multiplicação: a/b · c/d = (a·c)/(b·d), para b, d ≠ 0. -/
theorem multiplicacao (a b c d : ℚ) (hb : b ≠ 0) (hd : d ≠ 0) :
    a / b * (c / d) = (a * c) / (b * d) := by
  field_simp

/-- Divisão: a/b ÷ c/d = a/b · d/c, para b, c, d ≠ 0. -/
theorem divisao (a b c d : ℚ) (hb : b ≠ 0) (hc : c ≠ 0) (hd : d ≠ 0) :
    a / b / (c / d) = a / b * (d / c) := by
  field_simp

/-- Soma com denominador comum m (como o MMC): se b·p = m e d·q = m, então
a/b + c/d = (a·p + c·q)/m. -/
theorem soma_denominador_comum (a b c d p q m : ℚ) (hb : b ≠ 0) (hd : d ≠ 0) (hm : m ≠ 0)
    (hp : b * p = m) (hq : d * q = m) :
    a / b + c / d = (a * p + c * q) / m := by
  rw [div_add_div _ _ hb hd, div_eq_div_iff (mul_ne_zero hb hd) hm]
  linear_combination (-(a * d)) * hp + (-(b * c)) * hq

/-! ## Armadilhas -/

/-- Somar em cima e embaixo: com a, b, c, d > 0, (a+c)/(b+d) é sempre menor
que a/b + c/d, então nunca são iguais. -/
theorem soma_errada (a b c d : ℚ) (ha : 0 < a) (hb : 0 < b) (hc : 0 < c) (hd : 0 < d) :
    (a + c) / (b + d) < a / b + c / d := by
  rw [div_add_div _ _ hb.ne' hd.ne', div_lt_div_iff₀ (by linarith) (by positivity)]
  nlinarith [mul_pos ha hd, mul_pos hc hb, mul_pos (mul_pos ha hd) hd, mul_pos (mul_pos hc hb) hb,
    mul_pos (mul_pos ha hb) hd, mul_pos (mul_pos hc hb) hd]

/-- Com negativos pode coincidir: 1/1 + (−4)/2 = (1 − 4)/(1 + 2) = −1. -/
theorem soma_errada_coincide : (1 : ℚ) / 1 + (-4) / 2 = (1 + -4) / (1 + 2) := by norm_num

/-- Cortar uma parcela: (a+k)/(b+k) = a/b só quando a = b (b ≠ 0, b + k ≠ 0, k ≠ 0). -/
theorem cortar_soma (a b k : ℚ) (hb : b ≠ 0) (hbk : b + k ≠ 0) (hk : k ≠ 0) :
    (a + k) / (b + k) = a / b ↔ a = b := by
  rw [div_eq_div_iff hbk hb]
  constructor
  · intro h
    have : k * (b - a) = 0 := by linarith
    rcases mul_eq_zero.mp this with h1 | h1
    · exact absurd h1 hk
    · linarith
  · rintro rfl; ring

/-! ## Decimal que termina -/

/-- Se o denominador só tem fatores 2 e 5 (d = 2^i · 5^j), multiplicar a
fração por uma potência de 10 dá um inteiro: o decimal termina. -/
theorem termina_se_2_e_5 (n : ℤ) (i j : ℕ) :
    ∃ m : ℕ, ∃ z : ℤ, (n : ℚ) / (2 ^ i * 5 ^ j) * 10 ^ m = z := by
  refine ⟨i + j, n * 2 ^ j * 5 ^ i, ?_⟩
  have h2 : (2 : ℚ) ^ i ≠ 0 := by positivity
  have h5 : (5 : ℚ) ^ j ≠ 0 := by positivity
  push_cast
  rw [show (10 : ℚ) ^ (i + j) = 2 ^ i * 5 ^ j * (2 ^ j * 5 ^ i) by
    rw [show (10 : ℚ) = 2 * 5 by norm_num, mul_pow, pow_add, pow_add]; ring]
  field_simp

/-- E só nesse caso: se n/d é irredutível (mdc 1) e n/d · 10^m é inteiro,
todo primo que divide d é 2 ou 5. -/
theorem termina_so_se_2_e_5 (n d m : ℕ) (hcop : Nat.Coprime n d) (hdiv : d ∣ n * 10 ^ m)
    (p : ℕ) (hp : p.Prime) (hpd : p ∣ d) : p = 2 ∨ p = 5 := by
  have hd10 : d ∣ 10 ^ m := hcop.symm.dvd_of_dvd_mul_left hdiv
  have hp10 : p ∣ 10 := hp.dvd_of_dvd_pow (dvd_trans hpd hd10)
  have : p ∣ 2 * 5 := by norm_num; exact hp10
  rcases (Nat.Prime.dvd_mul hp).mp this with h | h
  · left; exact (Nat.prime_dvd_prime_iff_eq hp Nat.prime_two).mp h
  · right; exact (Nat.prime_dvd_prime_iff_eq hp (by norm_num)).mp h

/-! ## Exemplo resolvido -/

/-- 1 − (2/5 + 1/3) = 4/15, e 4/15 de 30 são 8 alunos; 12 + 10 + 8 = 30. -/
theorem exemplo_turma :
    (1 : ℚ) - (2 / 5 + 1 / 3) = 4 / 15 ∧ (4 / 15 : ℚ) * 30 = 8 ∧
    (2 / 5 : ℚ) * 30 + 1 / 3 * 30 + 8 = 30 := by
  norm_num

/-! ## Exercícios -/

/-- 1. 80/115 = 16/23, com MDC(80, 115) = 5 e MDC(16, 23) = 1. -/
theorem exercicio1 : (80 : ℚ) / 115 = 16 / 23 ∧ Nat.gcd 80 115 = 5 ∧ Nat.gcd 16 23 = 1 := by
  refine ⟨by norm_num, by norm_num, by norm_num⟩

/-- 2. 1/4 + 1/6 = 5/12, com MMC(4, 6) = 12. -/
theorem exercicio2 : (1 : ℚ) / 4 + 1 / 6 = 5 / 12 ∧ Nat.lcm 4 6 = 12 := by
  refine ⟨by norm_num, by norm_num⟩

/-- 3. 2/3 de 3/4 = 1/2. -/
theorem exercicio3 : (2 : ℚ) / 3 * (3 / 4) = 1 / 2 := by norm_num

/-- 4. 6 ÷ 3/4 = 8. -/
theorem exercicio4 : (6 : ℚ) / (3 / 4) = 8 := by norm_num

/-- 5. 1/2 > 2/5, então 1/2 + 1/3 ≠ 2/5; a soma certa é 5/6. -/
theorem exercicio5 :
    (2 : ℚ) / 5 < 1 / 2 ∧ (1 : ℚ) / 2 + 1 / 3 ≠ 2 / 5 ∧ (1 : ℚ) / 2 + 1 / 3 = 5 / 6 := by
  refine ⟨by norm_num, by norm_num, by norm_num⟩

/-- 6. 0,15 = 15/100 = 3/20, que é 15%. -/
theorem exercicio6 : (0.15 : ℚ) = 15 / 100 ∧ (15 : ℚ) / 100 = 3 / 20 := by
  refine ⟨by norm_num, by norm_num⟩

/-- 7. 1/4 = 25/100 = 0,25; 3 não divide nenhuma potência de 10; 6/12 = 1/2. -/
theorem exercicio7 : (1 : ℚ) / 4 = 25 / 100 ∧ (∀ m : ℕ, ¬ 3 ∣ 10 ^ m) ∧ (6 : ℚ) / 12 = 1 / 2 := by
  refine ⟨by norm_num, fun m h => ?_, by norm_num⟩
  have := (Nat.Prime.dvd_of_dvd_pow Nat.prime_three h)
  norm_num at this

end Provas.Fracoes
