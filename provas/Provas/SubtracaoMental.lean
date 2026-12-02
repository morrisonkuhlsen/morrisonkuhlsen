import Mathlib

/-!
# Subtração de cabeça — técnicas de cálculo mental

Páginas: matematica-basica/subtracao-mental.html e
en/elementary-math/mental-subtraction.html.

O que a página afirma valer sempre:
- tirar por partes e a ponte pelo 10: a − (b + c) = (a − b) − c;
- arredondar e compensar: a − b = (a − (b + c)) + c;
- contar para cima: se b + d = a, então a − b = d (e, com vários saltos, a
  diferença é a soma dos saltos);
- mesma diferença: (a + k) − (b + k) = a − b, e também com − k;
- do número redondo: D·10ⁿ − (B·10ⁿ + r) = (D − B − 1)·10ⁿ + (10ⁿ − r);
- todos do 9, o último do 10: o complemento até 10ⁿ sai casa por casa, sem
  empréstimo, e os zeros do fim ficam zero;
- zeros em comum: a·10ᶻ − b·10ᶻ = (a − b)·10ᶻ;
- prova real e o último algarismo;
- as contas dos exemplos e dos exercícios.

As identidades estão em ℤ, onde a subtração é a de verdade (em ℕ, 3 − 5 dá 0
em Lean). A página trabalha com naturais e, quando o subtraendo é maior,
troca a ordem e põe o sinal: as contas em ℤ cobrem os dois casos. A regra do
9 e do 10 fala de algarismos, então fica em ℕ, com `Nat.ofDigits` (a lista
começa pelo algarismo das unidades).
-/

namespace Provas.SubtracaoMental

/-! ## As técnicas -/

/-- Por partes (e a ponte pelo 10): tirar b + c é tirar b e depois tirar c.
83 − 27 = (83 − 20) − 7 e 63 − 7 = (63 − 3) − 4. -/
theorem por_partes (a b c : ℤ) : a - (b + c) = (a - b) - c := by ring

/-- Arredondar e compensar: tirar b + c (o redondo) e devolver os c tirados a
mais. 83 − 29 = (83 − 30) + 1. -/
theorem compensar (a b c : ℤ) : a - b = (a - (b + c)) + c := by ring

/-- Contar para cima: se somando d a b se chega a a, a diferença é d. -/
theorem contar_para_cima (a b d : ℤ) (h : b + d = a) : a - b = d := by linarith

/-- Com vários saltos, a diferença é a soma dos saltos (e não o ponto de
chegada). -/
theorem contar_para_cima_saltos (a b : ℤ) (saltos : List ℤ) (h : b + saltos.sum = a) :
    a - b = saltos.sum := by linarith

/-- Mesma diferença: somar o mesmo número aos dois não muda a diferença. -/
theorem mesma_diferenca_soma (a b k : ℤ) : (a + k) - (b + k) = a - b := by ring

/-- E tirar o mesmo número dos dois também não. -/
theorem mesma_diferenca_tira (a b k : ℤ) : (a - k) - (b - k) = a - b := by ring

/-- Mexer só no minuendo muda a diferença pelo mesmo tanto (armadilha
83 − 27 ≠ 86 − 27). -/
theorem so_no_minuendo (a b k : ℤ) : (a + k) - b = (a - b) + k := by ring

/-- Do número redondo: o minuendo D·10ⁿ termina em n zeros e o subtraendo é
B·10ⁿ + r. O complemento de r até 10ⁿ fica nas últimas casas, e na frente
sobra D − B − 1, porque um 10ⁿ foi usado no complemento. -/
theorem do_redondo (D B r : ℤ) (n : ℕ) :
    D * 10 ^ n - (B * 10 ^ n + r) = (D - B - 1) * 10 ^ n + (10 ^ n - r) := by ring

/-- Zeros em comum: 52.300 − 18.700 = (523 − 187) centenas. -/
theorem zeros_em_comum (a b : ℤ) (z : ℕ) : a * 10 ^ z - b * 10 ^ z = (a - b) * 10 ^ z := by
  ring

/-- Prova real: a − b = d exatamente quando d + b = a. -/
theorem prova_real (a b d : ℤ) : a - b = d ↔ d + b = a := by
  constructor <;> intro h <;> linarith

/-- O último algarismo do resultado depende só dos últimos algarismos dos dois
números. Em ℤ, `x % 10` é o resto da divisão por 10, sempre de 0 a 9. -/
theorem ultimo_algarismo (a b : ℤ) : (a - b) % 10 = (a % 10 - b % 10) % 10 := by omega

/-! ## Todos do 9, o último do 10 -/

/-- Todos do 9: trocar cada algarismo d por 9 − d dá o que falta para
99…9 (n noves), casa por casa e sem empréstimo, porque nenhum algarismo passa
de 9. Somando os dois números e mais 1, sai 10ⁿ. -/
theorem todos_do_nove (L : List ℕ) (h : ∀ d ∈ L, d ≤ 9) :
    Nat.ofDigits 10 (L.map (9 - ·)) + Nat.ofDigits 10 L + 1 = 10 ^ L.length := by
  induction L with
  | nil => simp
  | cons d t ih =>
    have hd : d ≤ 9 := h d (by simp)
    have ht := ih (fun x hx => h x (by simp [hx]))
    simp only [List.map_cons, Nat.ofDigits_cons, Nat.cast_id, List.length_cons, pow_succ]
    omega

/-- O complemento até 10ⁿ é o "todos do 9" mais 1. -/
theorem complemento (L : List ℕ) (h : ∀ d ∈ L, d ≤ 9) :
    10 ^ L.length - Nat.ofDigits 10 L = Nat.ofDigits 10 (L.map (9 - ·)) + 1 := by
  have := todos_do_nove L h
  omega

/-- O último do 10: quando o algarismo das unidades d não é zero, o 1 que
sobra cai nessa casa, e ela fica 10 − d (sem passar de 9). Os outros
algarismos continuam saindo do 9. 1.000 − 368: 9 − 3, 9 − 6 e 10 − 8. -/
theorem ultimo_do_dez (d : ℕ) (t : List ℕ) (hd : 1 ≤ d) (h : ∀ x ∈ d :: t, x ≤ 9) :
    10 ^ (t.length + 1) - Nat.ofDigits 10 (d :: t) =
      Nat.ofDigits 10 ((10 - d) :: t.map (9 - ·)) := by
  have hd9 : d ≤ 9 := h d (by simp)
  have := todos_do_nove (d :: t) h
  simp only [List.map_cons, Nat.ofDigits_cons, Nat.cast_id, List.length_cons] at this ⊢
  omega

/-- Os zeros do fim ficam zero: se o subtraendo é y seguido de z zeros, o
complemento até 10^(m + z) é o complemento de y até 10^m, seguido dos mesmos
z zeros. 1.000 − 360 = (100 − 36) · 10 = 640. -/
theorem zeros_do_fim (m z y : ℕ) :
    10 ^ (m + z) - y * 10 ^ z = (10 ^ m - y) * 10 ^ z := by
  rw [pow_add, Nat.sub_mul]

/-! ## As contas da página -/

/-- Exemplos das técnicas, dos números grandes, da conferência e das
armadilhas. -/
theorem contas_das_tecnicas :
    (83 : ℤ) - 27 = 56 ∧ (83 : ℤ) - 20 = 63 ∧ (63 : ℤ) - 7 = 56 ∧ (63 : ℤ) - 3 = 60 ∧
    (60 : ℤ) - 4 = 56 ∧ (15 : ℤ) - 8 = 7 ∧ (15 : ℤ) - 5 = 10 ∧ (10 : ℤ) - 3 = 7 ∧
    (83 : ℤ) - 29 = 54 ∧ (83 : ℤ) - 30 = 53 ∧ (53 : ℤ) + 1 = 54 ∧
    (523 : ℤ) - 198 = 325 ∧ (523 : ℤ) - 200 = 323 ∧ (323 : ℤ) + 2 = 325 ∧
    (4005 : ℤ) - 1998 = 2007 ∧ (4005 : ℤ) - 2000 = 2005 ∧ (2005 : ℤ) + 2 = 2007 ∧
    (1003 : ℤ) - 997 = 6 ∧ (997 : ℤ) + 3 = 1000 ∧ (1000 : ℤ) + 3 = 1003 ∧
    (86 : ℤ) - 30 = 56 ∧ (1000 : ℤ) - 368 = 632 ∧ (999 : ℤ) - 367 = 632 ∧
    (999 : ℤ) - 368 = 631 ∧ (5000 : ℤ) - 368 = 4632 ∧ (4000 : ℤ) + 632 = 4632 ∧
    (100 : ℤ) - 37 = 63 ∧ (50 : ℤ) - 18 = 32 := by
  norm_num

theorem contas_dos_numeros_grandes :
    (52300 : ℤ) - 18700 = 33600 ∧ (523 : ℤ) - 187 = 336 ∧ (536 : ℤ) - 200 = 336 ∧
    (187 : ℤ) + 13 = 200 ∧ (52300 : ℤ) = 5230 * 10 ∧ (18750 : ℤ) = 1875 * 10 ∧
    (2400000 : ℤ) - 870000 = 1530000 ∧ (2400 : ℤ) - 870 = 1530 ∧
    (7250 : ℤ) - 3480 = 3770 ∧ (7000 : ℤ) - 3500 = 3500 ∧
    (56 : ℤ) + 27 = 83 ∧ (13 : ℤ) - 7 = 6 ∧ (1000 : ℤ) - 7 = 993 ∧
    (1000 : ℤ) - 360 = 640 ∧ (3 : ℤ) + 50 + 3 = 56 ∧ (27 : ℤ) - 83 = -56 ∧
    (83 : ℤ) - 30 - 1 = 52 := by
  norm_num

/-- O troco do exemplo resolvido, em centavos: 50,00 − 23,75 = 26,25. -/
theorem troco :
    (5000 : ℤ) - 2375 = 2625 ∧ (2375 : ℤ) + 25 = 2400 ∧ (2400 : ℤ) + 600 = 3000 ∧
    (3000 : ℤ) + 2000 = 5000 ∧ (600 : ℤ) + 2000 = 2600 ∧ (2600 : ℤ) + 25 = 2625 ∧
    (2625 : ℤ) + 2375 = 5000 ∧ (50 : ℤ) - 23 - 1 = 26 ∧ (100 : ℤ) - 75 = 25 := by
  norm_num

/-- Os exercícios. -/
theorem exercicios :
    (72 : ℤ) - 39 = 33 ∧ (72 : ℤ) - 40 = 32 ∧ (33 : ℤ) + 39 = 72 ∧
    (502 : ℤ) - 497 = 5 ∧ (1000 : ℤ) - 456 = 544 ∧ (544 : ℤ) + 456 = 1000 ∧
    (91 : ℤ) - 46 = 45 ∧ (95 : ℤ) - 50 = 45 ∧ (45 : ℤ) + 46 = 91 ∧
    (63000 : ℤ) - 28500 = 34500 ∧ (630 : ℤ) - 285 = 345 ∧ (645 : ℤ) - 300 = 345 ∧
    (34500 : ℤ) + 28500 = 63000 ∧
    (7003 : ℤ) - 2998 = 4005 ∧ (7003 : ℤ) - 3000 = 4003 ∧ (2 : ℤ) + 4003 = 4005 ∧
    (10000 : ℤ) - 6430 = 3570 ∧ (6430 : ℤ) + 70 = 6500 ∧ (6500 : ℤ) + 3500 = 10000 ∧
    (3570 : ℤ) + 6430 = 10000 := by
  norm_num

/-- A seção de idade (exemplos no ano de 2026) e os exercícios 9 e 10. -/
theorem contas_da_idade :
    (2026 : ℤ) - 1956 = 70 ∧ (2000 : ℤ) - 1956 = 44 ∧ (100 : ℤ) - 56 = 44 ∧
    (2026 : ℤ) - 2000 = 26 ∧ (44 : ℤ) + 26 = 70 ∧ (70 : ℤ) - 1 = 69 ∧
    (2030 : ℤ) - 1960 = 70 ∧ (2026 : ℤ) - 2009 = 17 ∧ (26 : ℤ) - 9 = 17 ∧
    (2026 : ℤ) - 45 = 1981 ∧ (2026 : ℤ) - 26 = 2000 ∧ (2000 : ℤ) - 19 = 1981 ∧
    (26 : ℤ) + 19 = 45 ∧ (2026 : ℤ) - 46 = 1980 ∧ (2000 : ℤ) - 20 = 1980 ∧
    (20 : ℤ) + 26 = 46 ∧ (2000 : ℤ) - 1978 = 22 ∧ (22 : ℤ) + 26 = 48 ∧
    (2026 : ℤ) - 1978 = 48 ∧ (2000 : ℤ) - 1987 = 13 ∧ (13 : ℤ) + 26 = 39 ∧
    (2026 : ℤ) - 1987 = 39 ∧ (39 : ℤ) - 1 = 38 := by
  norm_num

end Provas.SubtracaoMental
