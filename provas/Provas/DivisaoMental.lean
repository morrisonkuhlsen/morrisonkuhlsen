import Mathlib

/-!
# Divisão de cabeça — técnicas de cálculo mental

Páginas: matematica-basica/divisao-mental.html e
en/elementary-math/mental-division.html.

O que a página afirma valer sempre:
- por partes: dividir uma soma (ou diferença) é dividir cada parcela, e em ℕ
  isso vale quando o divisor divide o primeiro pedaço (o resto é o do outro);
- só no dividendo: 120 ÷ (4 + 2) ≠ 120 ÷ 4 + 120 ÷ 2;
- arredondar e compensar: (b·R − b·k) ÷ b = R − k;
- metades seguidas: ÷4, ÷8 e ÷16 são 2, 3 e 4 metades (o quociente sai certo
  mesmo com resto);
- em etapas: n ÷ (p·q) = (n ÷ p) ÷ q;
- o mesmo quociente ao multiplicar os dois números, e o resto multiplicado;
- ÷5, ÷25, ÷50 e ÷125 pelo 10, 100 e 1.000, e na ordem inversa;
- zeros: os do divisor cancelam os do dividendo; zeros só no dividendo voltam
  no quociente; ÷10 faz os algarismos andarem uma casa;
- prova real e a unicidade de quociente e resto; resto menor que o divisor;
- critérios de divisibilidade por 2, 3, 4, 5, 9 e 10;
- noves fora para a divisão e seu limite;
- divisão por zero; as contas dos exemplos e dos exercícios.
-/

namespace Provas.DivisaoMental

/-! ## Por partes -/

/-- A fórmula do topo da página: dividir uma soma é dividir cada parcela. -/
theorem por_partes_soma (x y b : ℚ) : (x + y) / b = x / b + y / b := add_div x y b

/-- E com subtração. -/
theorem por_partes_dif (x y b : ℚ) : (x - y) / b = x / b - y / b := sub_div x y b

/-- Em ℕ, com resto: se o divisor divide o primeiro pedaço, o quociente é a soma
dos quocientes e o resto é o do segundo pedaço. 92 = 80 + 12. -/
theorem por_partes_nat (x y b : ℕ) (h : b ∣ x) :
    (x + y) / b = x / b + y / b ∧ (x + y) % b = y % b := by
  obtain ⟨k, rfl⟩ := h
  rcases Nat.eq_zero_or_pos b with hb | hb
  · subst hb; simp
  · constructor
    · rw [Nat.add_comm, Nat.add_mul_div_left _ _ hb, Nat.mul_div_cancel_left _ hb, Nat.add_comm]
    · rw [Nat.add_comm, Nat.add_mul_mod_self_left]

/-- Só o dividendo se divide por partes: 120 ÷ (4 + 2) = 20, e não 30 + 60. -/
theorem so_no_dividendo :
    (120 : ℚ) / (4 + 2) = 20 ∧ (120 : ℚ) / 4 + 120 / 2 = 90 ∧
    (120 : ℚ) / (4 + 2) ≠ 120 / 4 + 120 / 2 := by
  norm_num

/-! ## Arredondar e compensar -/

/-- 196 ÷ 4 = (200 − 4) ÷ 4 = 50 − 1: a correção também é dividida. -/
theorem compensar (b R k : ℕ) (hb : 0 < b) :
    (b * R - b * k) / b = R - k := by
  rw [← Nat.mul_sub, Nat.mul_div_cancel_left _ hb]

/-! ## Metades seguidas e etapas -/

/-- ÷4 é tirar a metade duas vezes; ÷8, três; ÷16, quatro. Vale para o
quociente de qualquer número, com resto ou sem. -/
theorem metades (n : ℕ) :
    n / 4 = n / 2 / 2 ∧ n / 8 = n / 2 / 2 / 2 ∧ n / 16 = n / 2 / 2 / 2 / 2 := by
  omega

/-- Em etapas, pelos fatores do divisor. -/
theorem etapas (n p q : ℕ) : n / (p * q) = n / p / q := (Nat.div_div_eq_div_mul n p q).symm

/-- ÷12 é metade, metade e ÷3; ÷45 é ÷9 e ÷5. -/
theorem etapas_exemplos (n : ℕ) : n / 12 = n / 2 / 2 / 3 ∧ n / 45 = n / 9 / 5 := by
  omega

/-! ## O mesmo quociente -/

/-- Multiplicar os dois números pelo mesmo k ≠ 0 não muda o quociente, e o resto
sai multiplicado por k. -/
theorem mesmo_quociente (a b k : ℕ) (hk : 0 < k) :
    (a * k) / (b * k) = a / b ∧ (a * k) % (b * k) = (a % b) * k :=
  ⟨Nat.mul_div_mul_right a b hk, Nat.mul_mod_mul_right k a b⟩

/-- ÷5, ÷25, ÷50 e ÷125 pelo 10, pelo 100 e pelo 1.000. -/
theorem pelo_redondo (a : ℕ) :
    a / 5 = a * 2 / 10 ∧ a / 25 = a * 4 / 100 ∧ a / 50 = a * 2 / 100 ∧
    a / 125 = a * 8 / 1000 := by
  omega

/-- Na ordem do livro: ÷25 é ÷100 e ×4; ÷50 é ÷100 e ×2. 460 ÷ 25 = 4,6 × 4. -/
theorem ordem_inversa (a : ℚ) : a / 25 = a / 100 * 4 ∧ a / 50 = a / 100 * 2 := by
  constructor <;> ring

/-! ## Zeros -/

/-- Os zeros do divisor cancelam os do dividendo (o quociente), e o resto volta
com eles. 2.100 ÷ 300 = 21 ÷ 3; 710 ÷ 300 tem resto 11 × 10 = 110. -/
theorem zeros_dos_dois (a b z : ℕ) :
    (a * 10 ^ z) / (b * 10 ^ z) = a / b ∧ (a * 10 ^ z) % (b * 10 ^ z) = (a % b) * 10 ^ z :=
  mesmo_quociente a b (10 ^ z) (by positivity)

/-- Zeros só no dividendo voltam no quociente: 7.200 ÷ 9 = (72 ÷ 9) × 100. -/
theorem zeros_do_dividendo (a b z : ℕ) (h : b ∣ a) :
    (a * 10 ^ z) / b = (a / b) * 10 ^ z := by
  rcases Nat.eq_zero_or_pos b with hb | hb
  · subst hb; simp
  · obtain ⟨k, rfl⟩ := h
    rw [Nat.mul_assoc, Nat.mul_div_cancel_left _ hb, Nat.mul_div_cancel_left _ hb]

/-- ÷10 faz os algarismos andarem uma casa para a direita: a lista de
algarismos (das unidades para cima) perde o primeiro. -/
theorem dividir_por_dez (n : ℕ) (hn : 0 < n) :
    Nat.digits 10 (n / 10) = (Nat.digits 10 n).tail := by
  rw [Nat.digits_def' (by norm_num) hn]
  rfl

/-- Tirar zeros e a vírgula que anda: 4.600 ÷ 100 = 46; 25 ÷ 10 = 2,5. -/
theorem dez_cem : (4600 : ℕ) / 100 = 46 ∧ (25 : ℚ) / 10 = 5 / 2 := by norm_num

/-! ## Prova real, resto e divisão por zero -/

/-- Prova real: divisor × quociente + resto = dividendo, e o resto é menor que o
divisor. -/
theorem prova_real (a b : ℕ) (hb : 0 < b) : b * (a / b) + a % b = a ∧ a % b < b :=
  ⟨Nat.div_add_mod a b, Nat.mod_lt a hb⟩

/-- Só existe um par (quociente, resto) com as duas propriedades: se a prova real
passa e o resto é menor que o divisor, quociente e resto estão certos. -/
theorem unicidade (a b q r : ℕ) (hb : 0 < b) (h : b * q + r = a) (hr : r < b) :
    q = a / b ∧ r = a % b := by
  have := (Nat.div_mod_unique (b := b) (a := a) (d := q) (c := r) hb).2 ⟨by omega, hr⟩
  exact ⟨this.1.symm, this.2.symm⟩

/-- Não se divide 7 por zero: nenhum número vezes 0 dá 7. Já 0 ÷ 7 = 0. -/
theorem divisao_por_zero : (¬ ∃ q : ℕ, 0 * q = 7) ∧ 7 * 0 = 0 := by
  refine ⟨?_, rfl⟩
  rintro ⟨q, hq⟩
  simp at hq

/-! ## Critérios de divisibilidade -/

theorem criterio_2 (n : ℕ) : 2 ∣ n ↔ 2 ∣ n % 10 := by omega
theorem criterio_5 (n : ℕ) : 5 ∣ n ↔ n % 10 = 0 ∨ n % 10 = 5 := by omega
theorem criterio_10 (n : ℕ) : 10 ∣ n ↔ n % 10 = 0 := by omega
theorem criterio_4 (n : ℕ) : 4 ∣ n ↔ 4 ∣ n % 100 := by omega
theorem criterio_3 (n : ℕ) : 3 ∣ n ↔ 3 ∣ (Nat.digits 10 n).sum := Nat.three_dvd_iff n
theorem criterio_9 (n : ℕ) : 9 ∣ n ↔ 9 ∣ (Nat.digits 10 n).sum := Nat.nine_dvd_iff n

/-- 618: soma 15, divisível por 3, e par: divisível por 6. -/
theorem seiscentos_e_dezoito :
    (Nat.digits 10 618).sum = 15 ∧ 3 ∣ 618 ∧ 2 ∣ 618 ∧ 6 ∣ 618 := by
  norm_num

/-! ## Noves fora -/

/-- Noves fora para a divisão: com a = b·q + r, a soma dos algarismos de a deixa
o mesmo resto por 9 que (soma de b)·(soma de q) + (soma de r). -/
theorem noves_fora (a b q r : ℕ) (h : b * q + r = a) :
    ((Nat.digits 10 b).sum * (Nat.digits 10 q).sum + (Nat.digits 10 r).sum) % 9 =
      (Nat.digits 10 a).sum % 9 := by
  have hb : b % 9 = (Nat.digits 10 b).sum % 9 := Nat.modEq_nine_digits_sum b
  have hq : q % 9 = (Nat.digits 10 q).sum % 9 := Nat.modEq_nine_digits_sum q
  have hr : r % 9 = (Nat.digits 10 r).sum % 9 := Nat.modEq_nine_digits_sum r
  have ha : a % 9 = (Nat.digits 10 a).sum % 9 := Nat.modEq_nine_digits_sum a
  rw [← ha, ← h, Nat.add_mod, Nat.mul_mod, ← hb, ← hq, ← hr, ← Nat.mul_mod, ← Nat.add_mod]

/-- O limite: trocar os algarismos do quociente (14 por 41) não muda a soma. -/
theorem noves_fora_troca : (Nat.digits 10 14).sum = (Nat.digits 10 41).sum := by norm_num

/-- O exemplo: 100 ÷ 7 = 14 resto 2. -/
theorem noves_exemplo :
    7 * 14 + 2 = 100 ∧ (Nat.digits 10 14).sum = 5 ∧ 7 * 5 + 2 = 37 ∧
    (Nat.digits 10 37).sum = 10 ∧ (Nat.digits 10 10).sum = 1 ∧
    (Nat.digits 10 100).sum = 1 := by
  norm_num

/-! ## As contas da página -/

theorem contas_das_tecnicas :
    (56 : ℕ) / 7 = 8 ∧ 7 * 8 = 56 ∧ (56 : ℕ) / 8 = 7 ∧
    (92 : ℕ) / 4 = 23 ∧ 80 + 12 = 92 ∧ (80 : ℕ) / 4 = 20 ∧ (12 : ℕ) / 4 = 3 ∧
    4 * 20 = 80 ∧ 4 * 30 = 120 ∧ 92 - 80 = 12 ∧ 92 % 4 = 0 ∧ 90 % 4 ≠ 0 ∧
    (391 : ℕ) / 17 = 23 ∧ 340 + 51 = 391 ∧ 17 * 20 = 340 ∧ 17 * 3 = 51 ∧
    (618 : ℕ) / 6 = 103 ∧ 600 + 18 = 618 ∧ (600 : ℕ) / 6 = 100 ∧ (18 : ℕ) / 6 = 3 ∧
    (196 : ℕ) / 4 = 49 ∧ 4 * 50 = 200 ∧ 200 - 4 = 196 ∧ 50 - 1 = 49 ∧ 50 - 4 = 46 ∧
    (594 : ℕ) / 6 = 99 ∧ 600 - 6 = 594 ∧
    (104 : ℕ) / 2 = 52 ∧ (52 : ℕ) / 2 = 26 ∧ (26 : ℕ) / 2 = 13 ∧
    (104 : ℕ) / 4 = 26 ∧ (104 : ℕ) / 8 = 13 ∧
    (180 : ℕ) / 12 = 15 ∧ (180 : ℕ) / 2 = 90 ∧ (90 : ℕ) / 2 = 45 ∧ (45 : ℕ) / 3 = 15 ∧
    2 * 2 * 3 = 12 ∧ 9 * 5 = 45 ∧
    (315 : ℕ) / 45 = 7 ∧ (315 : ℕ) / 9 = 35 ∧ (35 : ℕ) / 5 = 7 ∧
    5 * 2 = 10 ∧ 25 * 4 = 100 ∧ 50 * 2 = 100 ∧ 125 * 8 = 1000 ∧
    (85 : ℕ) / 5 = 17 ∧ 85 * 2 = 170 ∧ (170 : ℕ) / 10 = 17 ∧
    (475 : ℕ) / 25 = 19 ∧ 475 * 4 = 1900 ∧ (1900 : ℕ) / 100 = 19 ∧
    (3200 : ℕ) / 50 = 64 ∧ 3200 * 2 = 6400 ∧ (6400 : ℕ) / 100 = 64 ∧
    (3000 : ℕ) / 125 = 24 ∧ 3000 * 8 = 24000 ∧ (24000 : ℕ) / 1000 = 24 ∧
    (460 : ℚ) / 25 = 18.4 ∧ (460 : ℚ) / 100 = 4.6 ∧ (4.6 : ℚ) * 4 = 18.4 ∧
    (270 : ℚ) / 50 = 5.4 ∧
    (360 : ℕ) / 15 = 24 ∧ 360 * 2 = 720 ∧ (720 : ℕ) / 30 = 24 ∧ (72 : ℕ) / 3 = 24 := by
  norm_num

theorem contas_zeros_e_resto :
    (7200 : ℕ) / 9 = 800 ∧ (72 : ℕ) / 9 = 8 ∧
    (2100 : ℕ) / 300 = 7 ∧ (21 : ℕ) / 3 = 7 ∧ (600 : ℕ) / 20 = 30 ∧ (60 : ℕ) / 2 = 30 ∧
    (6 : ℕ) / 2 = 3 ∧
    (3950 : ℚ) / 8 = 493.75 ∧ (4000 : ℕ) / 8 = 500 ∧
    7 * 100 = 700 ∧ 7 * 200 = 1400 ∧ (1000 : ℕ) / 7 = 142 ∧ (1000 : ℕ) % 7 = 6 ∧
    (27 : ℕ) / 4 = 6 ∧ (27 : ℕ) % 4 = 3 ∧ 4 * 6 = 24 ∧ 4 * 7 = 28 ∧ 27 - 24 = 3 ∧
    (100 : ℕ) / 7 = 14 ∧ (100 : ℕ) % 7 = 2 ∧ 7 * 10 = 70 ∧ 100 - 70 = 30 ∧
    7 * 4 = 28 ∧ 30 - 28 = 2 ∧
    (150 : ℕ) / 4 = 37 ∧ (150 : ℕ) % 4 = 2 ∧ (20 : ℕ) / 4 = 5 ∧ (150 : ℚ) / 4 = 37.5 ∧
    (100 : ℚ) / 7 = 14 + 2 / 7 ∧ (2 : ℚ) / 7 = 285714 / 999999 ∧
    (710 : ℕ) / 300 = 2 ∧ (710 : ℕ) % 300 = 110 ∧ (71 : ℕ) / 30 = 2 ∧ (71 : ℕ) % 30 = 11 ∧
    300 * 2 + 110 = 710 ∧ 300 * 2 + 11 = 611 ∧
    (150 : ℕ) / 40 = 3 ∧ (150 : ℕ) % 40 = 30 ∧
    4 * 23 = 92 ∧ 7 * 14 + 2 = 100 ∧ 98 + 2 = 100 ∧
    (120 : ℕ) / 6 = 20 ∧ 6 * 13 = 78 := by
  norm_num

/-- A conta dividida por quatro, em centavos. -/
theorem conta_por_quatro :
    (15000 : ℕ) / 4 = 3750 ∧ (15000 : ℕ) / 2 = 7500 ∧ (7500 : ℕ) / 2 = 3750 ∧
    4 * 37 = 148 ∧ 150 - 148 = 2 ∧ (200 : ℕ) / 4 = 50 ∧
    (4 : ℚ) * 37.5 = 150 ∧ (4 : ℚ) * 0.5 = 2 ∧
    (15010 : ℕ) / 4 = 3752 ∧ (15010 : ℕ) % 4 = 2 ∧ 2 * 3753 + 2 * 3752 = 15010 ∧
    (30 : ℚ) / 4 = 7.5 := by
  norm_num

theorem exercicios :
    (72 : ℕ) / 6 = 12 ∧ 60 + 12 = 72 ∧ (60 : ℕ) / 6 = 10 ∧ (12 : ℕ) / 6 = 2 ∧
    (296 : ℕ) / 8 = 37 ∧ (296 : ℕ) / 2 = 148 ∧ (148 : ℕ) / 2 = 74 ∧ (74 : ℕ) / 2 = 37 ∧
    8 * 37 = 296 ∧
    (147 : ℕ) / 7 = 21 ∧ (140 : ℕ) / 7 = 20 ∧
    (396 : ℕ) / 4 = 99 ∧ 400 - 4 = 396 ∧ (400 : ℕ) / 4 = 100 ∧
    (650 : ℕ) / 25 = 26 ∧ 650 * 4 = 2600 ∧ (2600 : ℕ) / 100 = 26 ∧
    (216 : ℕ) / 12 = 18 ∧ (216 : ℕ) / 2 = 108 ∧ (108 : ℕ) / 2 = 54 ∧ (54 : ℕ) / 3 = 18 ∧
    (4800 : ℕ) / 600 = 8 ∧ (48 : ℕ) / 6 = 8 ∧
    (50 : ℕ) / 6 = 8 ∧ (50 : ℕ) % 6 = 2 ∧ 6 * 8 = 48 ∧ 6 * 9 = 54 ∧
    6 * 131 = 786 ∧ (846 : ℕ) / 6 = 141 ∧ 600 + 240 + 6 = 846 ∧ 6 * 141 = 846 ∧
    (9000 : ℕ) / 8 = 1125 ∧ (9000 : ℕ) / 2 = 4500 ∧ (4500 : ℕ) / 2 = 2250 ∧
    (2250 : ℕ) / 2 = 1125 ∧ (8 : ℚ) * 11.25 = 90 ∧ 8 * 11 = 88 ∧ (8 : ℚ) * 0.25 = 2 := by
  norm_num

end Provas.DivisaoMental
