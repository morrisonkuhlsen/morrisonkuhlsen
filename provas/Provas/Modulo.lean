import Mathlib

/-!
# Módulo e valor absoluto

Páginas: matematica-basica/modulo.html e
en/elementary-math/absolute-value.html.
-/

namespace Provas.Modulo

/-! ## Definição -/

/-- |x| = x se x ≥ 0, e |x| = −x se x < 0. -/
theorem def_pos (x : ℝ) (h : 0 ≤ x) : |x| = x := abs_of_nonneg h
theorem def_neg (x : ℝ) (h : x < 0) : |x| = -x := abs_of_neg h

/-- O módulo nunca é negativo e só dá zero para o zero. -/
theorem nao_negativo (x : ℝ) : 0 ≤ |x| := abs_nonneg x
theorem zero_sse (x : ℝ) : |x| = 0 ↔ x = 0 := abs_eq_zero

/-- Para todo x real, |x| = √(x²). -/
theorem raiz_quadrado (x : ℝ) : Real.sqrt (x ^ 2) = |x| := Real.sqrt_sq_eq_abs x

/-- |x − a| é o comprimento do trecho entre x e a: max − min. -/
theorem distancia (x a : ℝ) : |x - a| = max x a - min x a := by
  rcases le_total x a with h | h
  · rw [max_eq_right h, min_eq_left h, abs_of_nonpos (by linarith)]; ring
  · rw [max_eq_left h, min_eq_right h, abs_of_nonneg (by linarith)]

/-! ## Equações e inequações: |x − a| rel r -/

theorem igual (x a r : ℝ) (hr : 0 ≤ r) : |x - a| = r ↔ x = a + r ∨ x = a - r := by
  rw [abs_eq hr]
  constructor
  · rintro (h | h) <;> [left; right] <;> linarith
  · rintro (h | h) <;> [left; right] <;> linarith

theorem menor (x a r : ℝ) : |x - a| < r ↔ a - r < x ∧ x < a + r := by
  rw [abs_sub_lt_iff]; constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith

theorem menor_igual (x a r : ℝ) : |x - a| ≤ r ↔ a - r ≤ x ∧ x ≤ a + r := by
  rw [abs_sub_le_iff]; constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith

theorem maior (x a r : ℝ) : r < |x - a| ↔ x < a - r ∨ a + r < x := by
  rw [lt_abs]
  constructor
  · rintro (h | h) <;> [right; left] <;> linarith
  · rintro (h | h) <;> [right; left] <;> linarith

theorem maior_igual (x a r : ℝ) : r ≤ |x - a| ↔ x ≤ a - r ∨ a + r ≤ x := by
  rw [le_abs]
  constructor
  · rintro (h | h) <;> [right; left] <;> linarith
  · rintro (h | h) <;> [right; left] <;> linarith

/-! ### r negativo ou zero: o desenho resolve sem conta -/

theorem igual_neg (x a r : ℝ) (hr : r < 0) : |x - a| ≠ r := by
  have := abs_nonneg (x - a); intro h; linarith
theorem menor_neg (x a r : ℝ) (hr : r ≤ 0) : ¬ |x - a| < r := by
  have := abs_nonneg (x - a); intro h; linarith
theorem menor_igual_neg (x a r : ℝ) (hr : r < 0) : ¬ |x - a| ≤ r := by
  have := abs_nonneg (x - a); intro h; linarith
theorem maior_neg (x a r : ℝ) (hr : r < 0) : r < |x - a| := by
  have := abs_nonneg (x - a); linarith
theorem maior_igual_zero (x a r : ℝ) (hr : r ≤ 0) : r ≤ |x - a| := by
  have := abs_nonneg (x - a); linarith

/-- Distância zero: só o próprio a. -/
theorem igual_zero (x a : ℝ) : |x - a| = 0 ↔ x = a := by rw [abs_eq_zero, sub_eq_zero]
theorem menor_igual_zero (x a : ℝ) : |x - a| ≤ 0 ↔ x = a := by
  rw [abs_nonpos_iff, sub_eq_zero]
/-- Distância maior que zero: todo x, menos o próprio a. -/
theorem maior_zero (x a : ℝ) : 0 < |x - a| ↔ x ≠ a := by rw [abs_pos, sub_ne_zero]

/-! ## Propriedades dos cards -/

theorem oposto (a : ℝ) : |-a| = |a| := abs_neg a
theorem produto (a b : ℝ) : |a * b| = |a| * |b| := abs_mul a b
/-- O quociente: com b = 0 a fração nem existe na página, que exige b ≠ 0. -/
theorem quociente (a b : ℝ) (_hb : b ≠ 0) : |a / b| = |a| / |b| := abs_div a b
theorem ordem (a b : ℝ) : |a - b| = |b - a| := abs_sub_comm a b
theorem raiz (a : ℝ) : Real.sqrt (a ^ 2) = |a| := Real.sqrt_sq_eq_abs a

/-- A desigualdade triangular, que sempre vale. -/
theorem triangular (a b : ℝ) : |a + b| ≤ |a| + |b| := abs_add_le a b
/-- Com sinais iguais (ou um deles zero), vale a igualdade. -/
theorem soma_mesmo_sinal (a b : ℝ) (ha : 0 ≤ a) (hb : 0 ≤ b) : |a + b| = |a| + |b| := by
  rw [abs_of_nonneg ha, abs_of_nonneg hb, abs_of_nonneg (by linarith)]
theorem soma_ambos_neg (a b : ℝ) (ha : a ≤ 0) (hb : b ≤ 0) : |a + b| = |a| + |b| := by
  rw [abs_of_nonpos ha, abs_of_nonpos hb, abs_of_nonpos (by linarith)]; ring
/-- Contraexemplo do card, com os valores iniciais a = −4, b = 3. -/
theorem soma_falha : |(-4 : ℝ) + 3| ≠ |(-4 : ℝ)| + |(3 : ℝ)| := by norm_num [abs_of_neg]
/-- √(a²) = a só com a ≥ 0; com a = −4 dá 4. -/
theorem raiz_falha : Real.sqrt ((-4 : ℝ) ^ 2) ≠ -4 := by
  rw [Real.sqrt_sq_eq_abs]; norm_num
theorem raiz_nao_neg (a : ℝ) (ha : 0 ≤ a) : Real.sqrt (a ^ 2) = a := Real.sqrt_sq ha

/-! ## Armadilhas -/

theorem sinal_fora : -|(-2 : ℝ)| = -2 := by norm_num
theorem igual_negativo (x : ℝ) : |x| ≠ -3 := by
  have := abs_nonneg x; intro h; linarith
theorem menor_tres (x : ℝ) : |x| < 3 ↔ -3 < x ∧ x < 3 := abs_lt
/-- Escrever só x < 3 deixa entrar o −10, que está a 10 do zero. -/
theorem menor_tres_falha : (-10 : ℝ) < 3 ∧ ¬ |(-10 : ℝ)| < 3 := by norm_num
theorem centro (x : ℝ) : |x + 1| = |x - (-1)| := by ring_nf

/-! ## Exemplo resolvido: a peça -/

theorem peca (x : ℝ) : |x - 50| ≤ 0.2 ↔ 49.8 ≤ x ∧ x ≤ 50.2 := by
  rw [menor_igual]; constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> norm_num at * <;> linarith
theorem peca_provas :
    |(50.15 : ℝ) - 50| ≤ 0.2 ∧ ¬ |(49.7 : ℝ) - 50| ≤ 0.2 ∧ |(50.2 : ℝ) - 50| ≤ 0.2 := by
  refine ⟨?_, ?_, ?_⟩ <;> norm_num [abs_of_pos, abs_of_neg]

/-! ## Estatística -/

theorem margem (p : ℝ) : |p - 42| ≤ 3 ↔ 39 ≤ p ∧ p ≤ 45 := by
  rw [menor_igual]; constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith
theorem erro_absoluto : |(112 : ℝ) - 120| = 8 := by norm_num [abs_of_neg]
/-- Os desvios em torno da média somam zero (dois valores, para ilustrar). -/
theorem desvios_somam_zero (x y : ℝ) : (x - (x + y) / 2) + (y - (x + y) / 2) = 0 := by ring

/-! ## Exercícios -/

theorem ex1 : |(-7 : ℝ)| = 7 ∧ |(3 : ℝ) - 10| = 7 ∧ -|(-2 : ℝ)| = -2 := by
  norm_num [abs_of_neg]
theorem ex2 : |(-4 : ℝ) - 5| = 9 := by norm_num [abs_of_neg]
theorem ex3 (x : ℝ) : |x - 2| = 5 ↔ x = 7 ∨ x = -3 := by
  rw [igual x 2 5 (by norm_num)]; norm_num
theorem ex4 (x : ℝ) : |x + 1| < 4 ↔ -5 < x ∧ x < 3 := by
  rw [centro, menor]; constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith
theorem ex5 (x : ℝ) : 2 ≤ |x| ↔ x ≤ -2 ∨ 2 ≤ x := by
  have := maior_igual x 0 2; simp only [sub_zero, zero_sub, zero_add] at this; exact this
theorem ex6 (p : ℝ) : |p - 55| ≤ 4 ↔ 51 ≤ p ∧ p ≤ 59 := by
  rw [menor_igual]; constructor <;> rintro ⟨h1, h2⟩ <;> constructor <;> linarith
/-- E o intervalo inteiro fica acima de 50. -/
theorem ex6_maioria (p : ℝ) (h : |p - 55| ≤ 4) : 50 < p := by
  have := (ex6 p).mp h; linarith
theorem provas_exercicios :
    |(7 : ℝ) - 2| = 5 ∧ |(-3 : ℝ) - 2| = 5 ∧ |(0 : ℝ) + 1| < 4 ∧ ¬ |(3 : ℝ) + 1| < 4 ∧
    2 ≤ |(-3 : ℝ)| ∧ ¬ 2 ≤ |(1 : ℝ)| ∧ 2 ≤ |(2 : ℝ)| := by
  norm_num [abs_of_neg, abs_of_pos]

end Provas.Modulo
