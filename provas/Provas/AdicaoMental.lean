import Mathlib

/-!
# Adição de cabeça — técnicas de cálculo mental

Páginas: matematica-basica/adicao-mental.html e
en/elementary-math/mental-addition.html.

O que a página afirma valer sempre:
- a ponte pelo 10 e somar por partes: a + (b + c) = (a + b) + c;
- casa com casa: (a₁ + a₀) + (b₁ + b₀) = (a₁ + b₁) + (a₀ + b₀);
- arredondar e compensar: a + b = (a + (b + c)) − c;
- passar de um para o outro: a + b = (a − k) + (b + k);
- quase dobros: m + (m + d) = 2m + d = 2(m + d) − d;
- mudar a ordem e agrupar: a soma de uma lista não depende da ordem;
- somar em torno de um valor: Σ (r + dᵢ) = n·r + Σ dᵢ, e a média é r mais a
  média das diferenças;
- zeros em comum: a·10ᶻ + b·10ᶻ = (a + b)·10ᶻ;
- prova real, o último algarismo e os noves fora (com os limites: trocar
  algarismos de lugar ou errar por um múltiplo de 9 passa no teste);
- as contas dos exemplos e dos exercícios.

As identidades com subtração estão em ℤ, onde a subtração é a de verdade
(em ℕ, 3 − 5 dá 0 em Lean). Os algarismos ficam em ℕ, com `Nat.digits` (a
lista começa pelo algarismo das unidades).
-/

namespace Provas.AdicaoMental

/-! ## As técnicas -/

/-- A ponte pelo 10 e somar por partes: somar b + c é somar b e depois c.
8 + 5 = (8 + 2) + 3 e 47 + 38 = (47 + 30) + 8. -/
theorem por_partes (a b c : ℤ) : a + (b + c) = (a + b) + c := by ring

/-- Casa com casa: dezenas com dezenas, unidades com unidades.
47 + 38 = (40 + 30) + (7 + 8). -/
theorem casa_com_casa (a₁ a₀ b₁ b₀ : ℤ) :
    (a₁ + a₀) + (b₁ + b₀) = (a₁ + b₁) + (a₀ + b₀) := by ring

/-- Arredondar e compensar: somar o redondo b + c e tirar os c somados a mais.
64 + 29 = (64 + 30) − 1. -/
theorem compensar (a b c : ℤ) : a + b = (a + (b + c)) - c := by ring

/-- Passar de um para o outro: o que sai de um entra no outro, e a soma não
muda. 47 + 38 = 45 + 40. -/
theorem passar (a b k : ℤ) : a + b = (a - k) + (b + k) := by ring

/-- Tirar de um só muda a soma pelo mesmo tanto (armadilha 47 + 38 ≠ 45 + 38). -/
theorem tirar_de_um_so (a b k : ℤ) : (a - k) + b = (a + b) - k := by ring

/-- Quase dobros: o dobro do menor mais a diferença... -/
theorem quase_dobro (m d : ℤ) : m + (m + d) = 2 * m + d := by ring

/-- ... ou o dobro do maior menos a diferença. 6 + 7 = 14 − 1. -/
theorem quase_dobro' (m d : ℤ) : m + (m + d) = 2 * (m + d) - d := by ring

/-- A ordem das parcelas não muda a soma. -/
theorem ordem (a b : ℤ) : a + b = b + a := add_comm a b

/-- O jeito de agrupar também não. -/
theorem agrupar (a b c : ℤ) : (a + b) + c = a + (b + c) := add_assoc a b c

/-- Numa lista, qualquer reordenação dá a mesma soma (juntar o que fecha 10). -/
theorem lista_reordenada (L M : List ℤ) (h : L.Perm M) : L.sum = M.sum := h.sum_eq

/-- Somar em torno de um valor de referência r: cada número é r + dᵢ, e a soma
é n·r mais a soma das diferenças. -/
theorem em_torno_de (r : ℤ) (D : List ℤ) :
    (D.map (r + ·)).sum = D.length * r + D.sum := by
  induction D with
  | nil => simp
  | cons d t ih =>
    simp only [List.map_cons, List.sum_cons, List.length_cons, ih]
    push_cast
    ring

/-- A mesma conta em ℚ, para falar de média. -/
theorem em_torno_de_q (r : ℚ) (D : List ℚ) :
    (D.map (r + ·)).sum = D.length * r + D.sum := by
  induction D with
  | nil => simp
  | cons d t ih =>
    simp only [List.map_cons, List.sum_cons, List.length_cons, ih]
    push_cast
    ring

/-- E a média: a referência mais a média das diferenças (n ≥ 1 números).
48, 51, 49, 52: 50 + 0 ÷ 4 = 50. -/
theorem media_em_torno_de (r : ℚ) (D : List ℚ) (h : D ≠ []) :
    (D.map (r + ·)).sum / D.length = r + D.sum / D.length := by
  have hn : (D.length : ℚ) ≠ 0 := by
    have := List.length_pos_of_ne_nil h
    exact_mod_cast this.ne'
  rw [em_torno_de_q]
  field_simp

/-- Zeros em comum: 4.700 + 3.800 = (47 + 38) centenas. -/
theorem zeros_em_comum (a b : ℤ) (z : ℕ) : a * 10 ^ z + b * 10 ^ z = (a + b) * 10 ^ z := by
  ring

/-- Prova real: a + b = s exatamente quando s − b = a. -/
theorem prova_real (a b s : ℤ) : a + b = s ↔ s - b = a := by
  constructor <;> intro h <;> linarith

/-- O último algarismo da soma depende só dos últimos algarismos das parcelas. -/
theorem ultimo_algarismo (a b : ℕ) : (a + b) % 10 = (a % 10 + b % 10) % 10 := Nat.add_mod a b 10

/-! ## Noves fora -/

/-- Um número e a soma dos seus algarismos deixam o mesmo resto na divisão
por 9 (resultado do Mathlib). -/
theorem resto_nove (n : ℕ) : n % 9 = (Nat.digits 10 n).sum % 9 :=
  Nat.modEq_nine_digits_sum n

/-- Noves fora: se a + b = s, as somas dos algarismos batem no resto por 9. -/
theorem noves_fora (a b s : ℕ) (h : a + b = s) :
    ((Nat.digits 10 a).sum + (Nat.digits 10 b).sum) % 9 = (Nat.digits 10 s).sum % 9 := by
  rw [← resto_nove s, ← h, Nat.add_mod, ← resto_nove a, ← resto_nove b, ← Nat.add_mod]

/-- O teste não pega tudo: um erro de 9 (ou múltiplo de 9) passa. -/
theorem noves_fora_erro_de_nove (s k : ℕ) : (s + 9 * k) % 9 = s % 9 := by omega

/-- Nem algarismos trocados de lugar: 85 e 58 têm a mesma soma de algarismos. -/
theorem noves_fora_troca : (Nat.digits 10 85).sum = (Nat.digits 10 58).sum := by norm_num

/-- O exercício 9: 356 + 478 = 824 não passa nos noves fora (5 + 1 = 6, mas
824 dá 5), e 834 passa. -/
theorem exercicio_noves :
    (Nat.digits 10 356).sum = 14 ∧ (Nat.digits 10 478).sum = 19 ∧
    (Nat.digits 10 824).sum = 14 ∧ (Nat.digits 10 834).sum = 15 ∧
    (14 + 19) % 9 = 6 ∧ 14 % 9 = 5 ∧ 15 % 9 = 6 ∧ 356 + 478 = 834 := by
  norm_num

/-- O exemplo dos noves fora: 47 → 2, 38 → 2, 85 → 4. -/
theorem exemplo_noves :
    (Nat.digits 10 47).sum = 11 ∧ (Nat.digits 10 38).sum = 11 ∧ (Nat.digits 10 85).sum = 13 ∧
    11 % 9 = 2 ∧ 13 % 9 = 4 ∧ 2 + 2 = 4 := by
  norm_num

/-! ## As contas da página -/

theorem contas_das_tecnicas :
    (8 : ℤ) + 5 = 13 ∧ (8 : ℤ) + 2 = 10 ∧ (10 : ℤ) + 3 = 13 ∧
    (77 : ℤ) + 8 = 85 ∧ (77 : ℤ) + 3 = 80 ∧ (80 : ℤ) + 5 = 85 ∧
    (47 : ℤ) + 38 = 85 ∧ (47 : ℤ) + 30 = 77 ∧ (40 : ℤ) + 30 = 70 ∧ (7 : ℤ) + 8 = 15 ∧
    (70 : ℤ) + 15 = 85 ∧ (64 : ℤ) + 29 = 93 ∧ (64 : ℤ) + 30 = 94 ∧ (94 : ℤ) - 1 = 93 ∧
    (548 : ℤ) + 199 = 747 ∧ (548 : ℤ) + 200 - 1 = 747 ∧
    (3250 : ℤ) + 1998 = 5248 ∧ (3250 : ℤ) + 2000 - 2 = 5248 ∧
    (45 : ℤ) + 40 = 85 ∧ (998 : ℤ) + 457 = 1455 ∧ (1000 : ℤ) + 455 = 1455 ∧
    (6 : ℤ) + 7 = 13 ∧ (12 : ℤ) + 1 = 13 ∧ (14 : ℤ) - 1 = 13 ∧
    (25 : ℤ) + 26 = 51 ∧ (50 : ℤ) + 1 = 51 ∧ (75 : ℤ) + 76 = 151 ∧ (150 : ℤ) + 1 = 151 ∧
    (160 : ℤ) + 170 = 330 ∧ (320 : ℤ) + 10 = 330 ∧
    (17 : ℤ) + 25 + 3 + 45 + 8 = 98 ∧ (17 : ℤ) + 3 = 20 ∧ (25 : ℤ) + 45 = 70 ∧
    (20 : ℤ) + 70 + 8 = 98 ∧
    (48 : ℤ) + 51 + 49 + 52 = 200 ∧ (4 : ℤ) * 50 = 200 ∧ (-2 : ℤ) + 1 - 1 + 2 = 0 ∧
    (14 : ℤ) + 39 + 16 + 25 + 21 = 115 ∧ (6 : ℤ) + 8 + 4 + 7 + 2 + 3 = 30 := by
  norm_num

theorem contas_dos_numeros_grandes :
    (4700 : ℤ) + 3800 = 8500 ∧ (47 : ℤ) + 38 = 85 ∧ (4700 : ℤ) + 3850 = 8550 ∧
    (470 : ℤ) + 385 = 855 ∧ (2400000 : ℤ) + 870000 = 3270000 ∧ (2400 : ℤ) + 870 = 3270 ∧
    (3480 : ℤ) + 2750 = 6230 ∧ (3500 : ℤ) + 2800 = 6300 ∧
    (2990 : ℤ) + 1550 = 4540 ∧ (3000 : ℤ) + 1550 - 10 = 4540 ∧
    (85 : ℤ) - 38 = 47 ∧ (64 : ℤ) + 30 + 1 = 95 := by
  norm_num

/-- A conta do mercado, em centavos: 12,90 + 7,50 + 4,10 + 2,50 = 27,00. -/
theorem mercado :
    (1290 : ℤ) + 750 + 410 + 250 = 2700 ∧ (1290 : ℤ) + 410 = 1700 ∧ (750 : ℤ) + 250 = 1000 ∧
    (1700 : ℤ) + 1000 = 2700 ∧ (90 : ℤ) + 10 = 100 ∧ (50 : ℤ) + 50 = 100 ∧
    (1290 : ℤ) + 750 = 2040 ∧ (2040 : ℤ) + 410 = 2450 ∧ (2450 : ℤ) + 250 = 2700 ∧
    (3000 : ℤ) - 2700 = 300 := by
  norm_num

theorem exercicios :
    (7 : ℤ) + 6 = 13 ∧ (7 : ℤ) + 3 = 10 ∧
    (58 : ℤ) + 27 = 85 ∧ (58 : ℤ) + 20 = 78 ∧ (78 : ℤ) + 2 = 80 ∧ (85 : ℤ) - 27 = 58 ∧
    (398 : ℤ) + 245 = 643 ∧ (400 : ℤ) + 243 = 643 ∧ (643 : ℤ) - 245 = 398 ∧
    (35 : ℤ) + 36 = 71 ∧ (70 : ℤ) + 1 = 71 ∧
    (13 : ℤ) + 28 + 7 + 12 = 60 ∧ (13 : ℤ) + 7 = 20 ∧ (28 : ℤ) + 12 = 40 ∧ (20 : ℤ) + 40 = 60 ∧
    (3600000 : ℤ) + 750000 = 4350000 ∧ (3600 : ℤ) + 750 = 4350 ∧
    (3000 : ℤ) + 1550 = 4550 ∧ (4550 : ℤ) - 10 = 4540 := by
  norm_num

end Provas.AdicaoMental
