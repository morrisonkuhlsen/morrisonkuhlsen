import Mathlib

/-!
# Razão e proporção

Páginas: matematica-basica/razao-proporcao.html e
en/elementary-math/ratio-proportion.html.
-/

namespace Provas.Razao

/-! ## Regras -/

/-- Multiplicar os dois termos pelo mesmo número diferente de zero dá uma razão
equivalente: a/b = (k·a)/(k·b), com b ≠ 0 e k ≠ 0. (No Lean, x/0 = 0, por isso a
prova não usa b ≠ 0; a hipótese fica para o enunciado ser o da página.) -/
theorem equivalente (a b k : ℚ) (_hb : b ≠ 0) (hk : k ≠ 0) : a / b = (k * a) / (k * b) := by
  rw [mul_div_mul_left a b hk]

/-- Produto dos extremos = produto dos meios: com b ≠ 0 e d ≠ 0,
a/b = c/d se, e só se, a·d = b·c. -/
theorem cruzado (a b c d : ℚ) (hb : b ≠ 0) (hd : d ≠ 0) : a / b = c / d ↔ a * d = b * c := by
  rw [div_eq_div_iff hb hd, mul_comm b c]

/-- Somar o mesmo número positivo aos dois termos de uma razão positiva só a
mantém quando a = b. -/
theorem somar (a b k : ℚ) (hb : 0 < b) (hk : 0 < k) :
    a / b = (a + k) / (b + k) ↔ a = b := by
  rw [div_eq_div_iff hb.ne' (by linarith)]
  constructor
  · intro h
    have : k * (a - b) = 0 := by linarith
    rcases mul_eq_zero.1 this with h1 | h1
    · linarith
    · linarith
  · intro h; subst h; ring

/-- O card: 2/3 ≠ (2 + 4)/(3 + 4) = 6/7. -/
theorem somar_card : (2 : ℚ) / 3 ≠ (2 + 4) / (3 + 4) := by norm_num

/-! ## Direta e inversa -/

/-- Proporção direta (y = k·x): a razão y/x é k para todo x ≠ 0, e o gráfico
passa pela origem. -/
theorem direta_razao (k x : ℚ) (hx : x ≠ 0) : (k * x) / x = k := by field_simp
theorem direta_origem (k : ℚ) : k * 0 = 0 := by ring

/-- Se x dobra, y = k·x dobra; se x dobra, y = k/x cai pela metade. -/
theorem direta_dobra (k x : ℚ) : k * (2 * x) = 2 * (k * x) := by ring
theorem inversa_metade (k x : ℚ) (hx : x ≠ 0) : k / (2 * x) = (k / x) / 2 := by
  field_simp

/-- Proporção inversa: x·y = k com x > 0 e k > 0 dá y > 0: a curva nunca toca
os eixos. -/
theorem inversa_nao_toca (k x : ℚ) (hk : 0 < k) (hx : 0 < x) : 0 < k / x := div_pos hk hx

/-- A calculadora, direta: a/b = c/x com a, b, c ≠ 0 dá x = b·c/a. -/
theorem calc_direta (a b c : ℚ) (ha : a ≠ 0) (hb : b ≠ 0) (hc : c ≠ 0) :
    a / b = c / (b * c / a) := by
  field_simp

/-- A calculadora, inversa: a·b = c·x com c ≠ 0 dá x = a·b/c. -/
theorem calc_inversa (a b c : ℚ) (hc : c ≠ 0) : a * b = c * (a * b / c) := by
  field_simp

/-- O táxi não é proporcional: com 5 + 3·km, 2 km custam 11 e 4 km custam 17,
e não 22. -/
theorem taxi : (5 : ℚ) + 3 * 2 = 11 ∧ (5 : ℚ) + 3 * 4 = 17 ∧ (17 : ℚ) ≠ 2 * 11 := by norm_num

/-- Dividir T na razão p : q: as partes T·p/(p+q) e T·q/(p+q) somam T e estão
na razão p : q. -/
theorem dividir_na_razao (T p q : ℚ) (hpq : p + q ≠ 0) (hq : q ≠ 0) (hT : T ≠ 0) :
    T * p / (p + q) + T * q / (p + q) = T ∧
      (T * p / (p + q)) / (T * q / (p + q)) = p / q := by
  constructor
  · field_simp
  · field_simp

/-! ## Números da página -/

/-- Exemplos da calculadora: 3 kg → 12, 5 kg → 20; 4 pintores em 6 dias, 3
pintores em 8; 60 km/h em 5 h, 80 km/h em 3,75 h; 2 xícaras para 350 g, 3,5
xícaras para 612,5 g. -/
theorem ex_calculadora :
    (12 : ℚ) * 5 / 3 = 20 ∧ (4 : ℚ) * 6 / 3 = 8 ∧ (60 : ℚ) * 5 / 80 = 3.75 ∧
      (350 : ℚ) * 3.5 / 2 = 612.5 := by
  norm_num

/-- Exemplo resolvido: 6 torneiras em 8 h; 6·8 = 48 = 4·x, x = 12 h.
A direta daria 8·4/6 = 16/3 ≈ 5,33 h. -/
theorem ex_torneiras :
    (6 : ℚ) * 8 = 48 ∧ (48 : ℚ) / 4 = 12 ∧ (4 : ℚ) * 12 = 48 ∧ (8 : ℚ) * 4 / 6 = 16 / 3 := by
  norm_num

/-- Copos: 2/3 de suco para água; o suco é 2/5 = 40% do total. -/
theorem ex_copos : (2 : ℚ) / (2 + 3) = 2 / 5 ∧ (2 : ℚ) / 5 * 100 = 40 := by norm_num

/-- Estatística: 120 de 400 = 0,30; 50 em 20 mil = 250 por 100 mil;
300 em 500 mil = 60 por 100 mil; "3 para 1" é a probabilidade 3/4. -/
theorem ex_estatistica :
    (120 : ℚ) / 400 = 0.30 ∧ (50 : ℚ) / 20000 * 100000 = 250 ∧
      (300 : ℚ) / 500000 * 100000 = 60 ∧ (3 : ℚ) / (3 + 1) = 3 / 4 := by
  norm_num

/-- Exercícios: 12 : 18 = 2 : 3 e 12/30 = 2/5 = 40%; 3/27 = 7/x dá x = 63;
6·10 = 15·x dá x = 4; 8 cm na escala 1 : 50.000 = 400.000 cm = 4 km;
600 na razão 2 : 3 dá 240 e 360. -/
theorem ex_exercicios :
    (12 : ℚ) / 18 = 2 / 3 ∧ (12 : ℚ) / 30 = 2 / 5 ∧ (2 : ℚ) / 5 * 100 = 40 ∧
      (3 : ℚ) * 63 = 27 * 7 ∧ (6 : ℚ) * 10 = 15 * 4 ∧
      (8 : ℕ) * 50000 = 400000 ∧ (400000 : ℕ) = 4 * 100000 ∧
      (600 : ℚ) / 5 * 2 = 240 ∧ (600 : ℚ) / 5 * 3 = 360 ∧ (240 : ℚ) / 360 = 2 / 3 := by
  norm_num

/-- Cuidados e contas intermediárias: 90 min = 1,5 h; 2 : 3 com 1 a mais em
cada termo dá 3 : 4 ≠ 2 : 3; MDC(12, 18) = 6; 27·7 = 189 e 189/3 = 63;
60/15 = 4; 1 km = 100.000 cm. -/
theorem ex_cuidados :
    (90 : ℚ) / 60 = 1.5 ∧ (2 + 1 : ℚ) / (3 + 1) = 3 / 4 ∧ (3 : ℚ) / 4 ≠ 2 / 3 ∧
      Nat.gcd 12 18 = 6 ∧ 27 * 7 = 189 ∧ 189 / 3 = 63 ∧ 60 / 15 = 4 ∧
      (1000 : ℕ) * 100 = 100000 := by
  refine ⟨by norm_num, by norm_num, by norm_num, by decide, by decide, by decide, by decide,
    by decide⟩

end Provas.Razao
