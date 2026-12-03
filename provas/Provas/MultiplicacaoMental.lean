import Mathlib

/-!
# Multiplicação de cabeça — técnicas de cálculo mental

Páginas: matematica-basica/multiplicacao-mental.html e
en/elementary-math/mental-multiplication.html.

O que a página afirma valer sempre:
- por partes (distributiva), inclusive os quatro pedaços de 2 × 2 algarismos;
- arredondar e compensar: y·x = y·(x + c) − y·c;
- dobrar e dividir pela metade: (2x)·y = x·(2y), e dobrar os dois quadruplica;
- fatores: ×4 é dobrar duas vezes, ×8 três, ×12 = ×3 ×2 ×2;
- ×5, ×50, ×25 e ×125 pelo 10, 100 e 1.000, e dividir por 4 e por 8 como
  metades seguidas;
- ×10 faz os algarismos andarem uma casa;
- ×11: os vizinhos somados, para qualquer número de algarismos;
- quadrado de terminado em 5: (10q + 5)² = 100·q(q + 1) + 25;
- soma pela diferença: (c + d)(c − d) = c² − d²;
- zeros do fim: (a·10ᵐ)(b·10ⁿ) = (a·b)·10^(m+n);
- último algarismo, par × qualquer = par, noves fora e seus limites;
- as contas dos exemplos e dos exercícios.
-/

namespace Provas.MultiplicacaoMental

/-! ## As técnicas -/

/-- Por partes: 7 × 48 = 7 × 40 + 7 × 8. -/
theorem por_partes (a b c : ℤ) : a * (b + c) = a * b + a * c := by ring

/-- E com subtração. -/
theorem por_partes_sub (a b c : ℤ) : a * (b - c) = a * b - a * c := by ring

/-- Os quatro pedaços do retângulo de 2 × 2 algarismos:
23 × 14 = 20 × 10 + 20 × 4 + 3 × 10 + 3 × 4. -/
theorem quatro_pedacos (a₁ a₀ b₁ b₀ : ℤ) :
    (a₁ + a₀) * (b₁ + b₀) = a₁ * b₁ + a₁ * b₀ + a₀ * b₁ + a₀ * b₀ := by ring

/-- Arredondar e compensar: multiplicar pelo redondo x + c e tirar as c vezes
a mais de y. 7 × 49 = 7 × 50 − 7 × 1. -/
theorem compensar (y x c : ℤ) : y * x = y * (x + c) - y * c := by ring

/-- Dobrar um e dividir o outro pela metade não muda o produto:
25 × 16 = 50 × 8. -/
theorem dobra_metade (x y : ℤ) : (2 * x) * y = x * (2 * y) := by ring

/-- Dobrar os dois multiplica por 4 (armadilha 25 × 16 ≠ 50 × 32). -/
theorem dobrar_os_dois (x y : ℤ) : (2 * x) * (2 * y) = 4 * (x * y) := by ring

/-- Fatores: ×4 é dobrar duas vezes, ×8 três vezes, ×12 é ×3 e dobrar duas
vezes. -/
theorem fatores (y : ℤ) :
    y * 4 = (y * 2) * 2 ∧ y * 8 = ((y * 2) * 2) * 2 ∧ y * 12 = ((y * 3) * 2) * 2 := by
  refine ⟨?_, ?_, ?_⟩ <;> ring

/-- ×5 é ×10 e metade; ×50, ×100 e metade; ×25, ×100 e um quarto; ×125, ×1.000
e um oitavo. Em ℕ, as divisões são exatas. -/
theorem pelo_redondo (y : ℕ) :
    y * 5 = y * 10 / 2 ∧ y * 50 = y * 100 / 2 ∧ y * 25 = y * 100 / 4 ∧
    y * 125 = y * 1000 / 8 := by
  omega

/-- Dividir por 4 é tirar a metade duas vezes; por 8, três. -/
theorem metades (n : ℕ) : n / 4 = n / 2 / 2 ∧ n / 8 = n / 2 / 2 / 2 := by
  omega

/-- Vezes 10, os algarismos andam uma casa: a lista de algarismos (das
unidades para cima) ganha um 0 na frente. -/
theorem vezes_dez (n : ℕ) (hn : 0 < n) :
    Nat.digits 10 (n * 10) = 0 :: Nat.digits 10 n := by
  rw [Nat.digits_def' (by norm_num) (by omega)]
  congr 1
  · omega
  · congr 1; omega

/-! ## Vezes 11 -/

/-- Os vizinhos somados: começando pelas unidades, cada "algarismo" é a soma
de um algarismo com o anterior (p é o anterior; o primeiro é 0). O último
elemento é o algarismo da frente sozinho. -/
def vizinhos : List ℕ → ℕ → List ℕ
  | [], p => [p]
  | d :: t, p => (d + p) :: vizinhos t d

/-- O valor da lista dos vizinhos é p + 11 vezes o número. -/
theorem vizinhos_valor (L : List ℕ) (p : ℕ) :
    Nat.ofDigits 10 (vizinhos L p) = p + 11 * Nat.ofDigits 10 L := by
  induction L generalizing p with
  | nil => simp [vizinhos, Nat.ofDigits]
  | cons d t ih =>
    simp only [vizinhos, Nat.ofDigits_cons, ih]
    ring

/-- Vezes 11: o número com os vizinhos somados (o vai um é só escrever esses
valores na base 10), para qualquer quantidade de algarismos. -/
theorem vezes_onze (L : List ℕ) : Nat.ofDigits 10 (vizinhos L 0) = 11 * Nat.ofDigits 10 L := by
  simp [vizinhos_valor]

/-- 43 × 11: 4, 4 + 3, 3. E 87 × 11: 8, 15, 7, que com o vai um dá 957. -/
theorem onze_exemplos :
    vizinhos [3, 4] 0 = [3, 7, 4] ∧ Nat.ofDigits 10 [3, 7, 4] = 473 ∧ 43 * 11 = 473 ∧
    vizinhos [7, 8] 0 = [7, 15, 8] ∧ Nat.ofDigits 10 [7, 15, 8] = 957 ∧ 87 * 11 = 957 ∧
    87 * 11 ≠ 8157 := by
  refine ⟨rfl, ?_, ?_, rfl, ?_, ?_, ?_⟩ <;> norm_num [Nat.ofDigits]

/-- ×11 é ×10 mais uma vez. -/
theorem onze_dez_mais_um (y : ℤ) : y * 11 = y * 10 + y := by ring

/-! ## Quadrados e produtos notáveis -/

/-- Quadrado de um número terminado em 5. -/
theorem quadrado_cinco (q : ℕ) : (10 * q + 5) ^ 2 = 100 * (q * (q + 1)) + 25 := by ring

/-- Soma pela diferença. -/
theorem soma_pela_diferenca (c d : ℤ) : (c + d) * (c - d) = c ^ 2 - d ^ 2 := by ring

/-! ## Zeros, último algarismo, paridade e noves fora -/

/-- Os zeros dos dois fatores voltam todos: 300 × 4.000 = 12 com 5 zeros. -/
theorem zeros_do_fim (a b : ℕ) (m n : ℕ) :
    (a * 10 ^ m) * (b * 10 ^ n) = (a * b) * 10 ^ (m + n) := by ring

/-- O último algarismo do produto depende só dos últimos algarismos. -/
theorem ultimo_algarismo (a b : ℕ) : (a * b) % 10 = ((a % 10) * (b % 10)) % 10 :=
  Nat.mul_mod a b 10

/-- Um fator par deixa o produto par. -/
theorem par (a b : ℕ) (h : 2 ∣ a) : 2 ∣ a * b := Dvd.dvd.mul_right h b

/-- Noves fora para o produto: os restos por 9 das somas de algarismos se
multiplicam. -/
theorem noves_fora (a b p : ℕ) (h : a * b = p) :
    ((Nat.digits 10 a).sum * (Nat.digits 10 b).sum) % 9 = (Nat.digits 10 p).sum % 9 := by
  have ha : a % 9 = (Nat.digits 10 a).sum % 9 := Nat.modEq_nine_digits_sum a
  have hb : b % 9 = (Nat.digits 10 b).sum % 9 := Nat.modEq_nine_digits_sum b
  have hp : p % 9 = (Nat.digits 10 p).sum % 9 := Nat.modEq_nine_digits_sum p
  calc ((Nat.digits 10 a).sum * (Nat.digits 10 b).sum) % 9
      = (((Nat.digits 10 a).sum % 9) * ((Nat.digits 10 b).sum % 9)) % 9 := Nat.mul_mod _ _ _
    _ = ((a % 9) * (b % 9)) % 9 := by rw [ha, hb]
    _ = (a * b) % 9 := (Nat.mul_mod _ _ _).symm
    _ = (Nat.digits 10 p).sum % 9 := by rw [h, hp]

/-- O limite: 322 e 232 têm a mesma soma de algarismos. -/
theorem noves_fora_troca : (Nat.digits 10 322).sum = (Nat.digits 10 232).sum := by norm_num

/-- Os exemplos dos noves fora: 23 × 14 = 322 passa; 7 × 48 = 326 não passa. -/
theorem exemplos_noves :
    23 * 14 = 322 ∧ (Nat.digits 10 23).sum = 5 ∧ (Nat.digits 10 14).sum = 5 ∧
    (5 * 5) % 9 = 7 ∧ (Nat.digits 10 322).sum = 7 ∧
    7 * 48 = 336 ∧ (Nat.digits 10 48).sum = 12 ∧ 12 % 9 = 3 ∧ (7 * 3) % 9 = 3 ∧
    (Nat.digits 10 326).sum = 11 ∧ 11 % 9 = 2 ∧ (Nat.digits 10 336).sum = 12 ∧
    326 % 10 = 6 ∧ (7 * 8) % 10 = 6 := by
  norm_num

/-! ## As contas da página -/

theorem contas_das_tecnicas :
    (24 : ℤ) * 7 = 168 ∧ (20 : ℤ) * 7 = 140 ∧ (4 : ℤ) * 7 = 28 ∧
    (7 : ℤ) * 48 = 336 ∧ (7 : ℤ) * 40 = 280 ∧ (7 : ℤ) * 8 = 56 ∧ (280 : ℤ) + 56 = 336 ∧
    (23 : ℤ) * 14 = 322 ∧ (200 : ℤ) + 80 + 30 + 12 = 322 ∧ (200 : ℤ) + 12 = 212 ∧
    (7 : ℤ) * 49 = 343 ∧ (350 : ℤ) - 7 = 343 ∧ (350 : ℤ) - 1 = 349 ∧
    (23 : ℤ) * 99 = 2277 ∧ (2300 : ℤ) - 23 = 2277 ∧
    (6 : ℤ) * 48 = 288 ∧ (300 : ℤ) - 12 = 288 ∧
    (25 : ℤ) * 16 = 400 ∧ (50 : ℤ) * 8 = 400 ∧ (100 : ℤ) * 4 = 400 ∧ (50 : ℤ) * 32 = 1600 ∧
    (15 : ℤ) * 14 = 210 ∧ (30 : ℤ) * 7 = 210 ∧ (35 : ℤ) * 12 = 420 ∧ (70 : ℤ) * 6 = 420 ∧
    (16 : ℤ) * 4 = 64 ∧ (12 : ℤ) * 8 = 96 ∧ (7 : ℤ) * 12 = 84 ∧ (7 : ℤ) * 3 = 21 ∧
    (18 : ℤ) * 5 = 90 ∧ (32 : ℤ) * 50 = 1600 ∧ (48 : ℤ) * 25 = 1200 ∧ (7 : ℤ) * 125 = 875 ∧
    (7000 : ℤ) / 2 = 3500 ∧ (3500 : ℤ) / 2 = 1750 ∧ (1750 : ℤ) / 2 = 875 ∧
    (4800 : ℤ) / 2 = 2400 ∧ (2400 : ℤ) / 2 = 1200 := by
  norm_num

theorem contas_dos_casos_especiais :
    (46 : ℤ) * 10 = 460 ∧ (46 : ℤ) * 100 = 4600 ∧ (25 : ℚ) / 10 * 10 = 25 ∧
    (43 : ℤ) * 11 = 473 ∧ (430 : ℤ) + 43 = 473 ∧ (87 : ℤ) * 11 = 957 ∧
    (35 : ℤ) ^ 2 = 1225 ∧ (3 : ℤ) * 4 = 12 ∧ (65 : ℤ) ^ 2 = 4225 ∧ (6 : ℤ) * 7 = 42 ∧
    (31 : ℤ) * 29 = 899 ∧ (47 : ℤ) * 53 = 2491 ∧ (2500 : ℤ) - 9 = 2491 ∧
    (300 : ℤ) * 4000 = 1200000 ∧ (60 : ℤ) * 50 = 3000 ∧
    (38 : ℤ) * 52 = 1976 ∧ (40 : ℤ) * 50 = 2000 := by
  norm_num

/-- Os seis cadernos, em centavos: 6 × 14,90 = 89,40. -/
theorem cadernos :
    (6 : ℤ) * 1490 = 8940 ∧ (6 : ℤ) * 1500 = 9000 ∧ (6 : ℤ) * 10 = 60 ∧
    (9000 : ℤ) - 60 = 8940 ∧ (6 : ℤ) * 1400 = 8400 ∧ (6 : ℤ) * 90 = 540 ∧
    (8400 : ℤ) + 540 = 8940 := by
  norm_num

theorem exercicios :
    (8 : ℤ) * 37 = 296 ∧ (8 : ℤ) * 30 = 240 ∧ (240 : ℤ) + 56 = 296 ∧
    (6 : ℤ) * 99 = 594 ∧ (600 : ℤ) - 6 = 594 ∧
    (64 : ℤ) * 25 = 1600 ∧ (6400 : ℤ) / 2 = 3200 ∧ (3200 : ℤ) / 2 = 1600 ∧
    (23 : ℤ) * 11 = 253 ∧ (68 : ℤ) * 11 = 748 ∧
    (45 : ℤ) ^ 2 = 2025 ∧ (4 : ℤ) * 5 = 20 ∧
    (41 : ℤ) * 39 = 1599 ∧ (1600 : ℤ) - 1 = 1599 ∧
    (400 : ℤ) * 30 = 12000 ∧
    (9 : ℤ) * 499 = 4491 ∧ (9 : ℤ) * 500 = 4500 ∧ (4500 : ℤ) - 9 = 4491 := by
  norm_num

end Provas.MultiplicacaoMental
