import Mathlib

/-!
# Porcentagem — aumento, desconto e pontos percentuais

Páginas: matematica-basica/porcentagem.html e en/elementary-math/percentages.html.

p% é escrito como p/100, em `ℚ`. As hipóteses são as que a página diz:
o caminho de volta exige p > −100 (fator positivo); a regra das duas
variações seguidas exige a, b ≠ 0; o sobe-e-desce exige p ≠ 0; a queda de no
máximo 100% vale para uma grandeza que não fica negativa, a partir de uma base
positiva.
-/

namespace Provas.Porcentagem

/-! ## Regras -/

/-- p% de V = V% de p ("8% de 50 é o mesmo que 50% de 8"). -/
theorem troca (p V : ℚ) : p / 100 * V = V / 100 * p := by
  ring

/-- Aumento de p%: somar p% de V a V é multiplicar V pelo fator 1 + p/100. -/
theorem fator_aumento (V p : ℚ) : V + p / 100 * V = V * (1 + p / 100) := by
  ring

/-- Desconto de p%: tirar p% de V é multiplicar V pelo fator 1 − p/100. -/
theorem fator_desconto (V p : ℚ) : V - p / 100 * V = V * (1 - p / 100) := by
  ring

/-- O desconto de 0% a 100% deixa um preço não negativo entre 0 e o preço. -/
theorem desconto_entre (V p : ℚ) (hV : 0 ≤ V) (h0 : 0 ≤ p) (h100 : p ≤ 100) :
    0 ≤ V * (1 - p / 100) ∧ V * (1 - p / 100) ≤ V := by
  constructor
  · apply mul_nonneg hV; linarith
  · nlinarith

/-- O caminho de volta: se o valor antigo, com aumento de p% (p > −100), dá W,
o antigo é W dividido pelo fator. -/
theorem volta (V W p : ℚ) (hp : -100 < p) (h : V * (1 + p / 100) = W) :
    V = W / (1 + p / 100) := by
  have hf : (1 + p / 100) ≠ 0 := by
    have : 0 < 1 + p / 100 := by linarith
    exact ne_of_gt this
  rw [← h, mul_div_assoc, div_self hf, mul_one]

/-- Duas variações seguidas: o fator total é 1 + (a + b)% + a%·b%. -/
theorem sucessivos_expande (a b : ℚ) :
    (1 + a / 100) * (1 + b / 100) = 1 + (a + b) / 100 + (a / 100) * (b / 100) := by
  ring

/-- As porcentagens só se somam quando uma das variações é zero. -/
theorem sucessivos_iff (a b : ℚ) :
    (1 + a / 100) * (1 + b / 100) = 1 + (a + b) / 100 ↔ a = 0 ∨ b = 0 := by
  rw [sucessivos_expande]
  constructor
  · intro h
    have : a * b = 0 := by linarith
    exact mul_eq_zero.mp this
  · rintro (h | h) <;> simp [h]

/-- Duas variações seguidas, com a, b ≠ 0: não é a soma das porcentagens. -/
theorem sucessivos (a b : ℚ) (ha : a ≠ 0) (hb : b ≠ 0) :
    (1 + a / 100) * (1 + b / 100) ≠ 1 + (a + b) / 100 := by
  rw [Ne, sucessivos_iff]
  tauto

/-- Subir e descer p%: (1 + p%)(1 − p%) = 1 − (p%)². -/
theorem vai_volta (p : ℚ) : (1 + p / 100) * (1 - p / 100) = 1 - (p / 100) ^ 2 := by
  ring

/-- … e, com p ≠ 0, o resultado fica abaixo do ponto de partida. -/
theorem vai_volta_menor (p : ℚ) (hp : p ≠ 0) : (1 + p / 100) * (1 - p / 100) < 1 := by
  rw [vai_volta]
  have : 0 < (p / 100) ^ 2 := by positivity
  linarith

/-- Os cards: partindo de 100, os dois lados são (100 + a)(100 + b)/100 e
100 + a + b, e a diferença é a·b/100 pontos. -/
theorem card_sucessivos (a b : ℚ) :
    100 * (1 + a / 100) * (1 + b / 100) - 100 * (1 + (a + b) / 100) = a * b / 100 := by
  ring

/-- O card do sobe-e-desce: sobra 100 − p²/100. -/
theorem card_vai_volta (p : ℚ) :
    100 * (1 + p / 100) * (1 - p / 100) = 100 - p ^ 2 / 100 := by
  ring

/-- Uma grandeza que não fica negativa (valor novo ≥ 0), a partir de uma base
positiva, cai no máximo 100%. -/
theorem queda_maxima (A B : ℚ) (hA : 0 < A) (hB : 0 ≤ B) :
    -100 ≤ (B - A) / A * 100 := by
  rw [div_mul_eq_mul_div, le_div_iff₀ hA]
  nlinarith

/-- Sem a hipótese B ≥ 0, a queda passa de 100%: um lucro de 100 que vira
prejuízo de 50 cai 150%. -/
theorem queda_lucro : ((-50 : ℚ) - 100) / 100 * 100 = -150 := by
  norm_num

/-! ## Números da página -/

/-- O fator: 15% de 80 = 12; 8% de 50 = 50% de 8 = 4; 115 ÷ 1,15 = 100;
tirar 15% de 115 dá 97,75. -/
theorem numeros_fator :
    (15 : ℚ) / 100 * 80 = 12 ∧ (8 : ℚ) / 100 * 50 = 4 ∧ (50 : ℚ) / 100 * 8 = 4 ∧
    (115 : ℚ) / (115 / 100) = 100 ∧ (115 : ℚ) * (1 - 15 / 100) = 9775 / 100 := by
  norm_num

/-- Sobe 50% e cai 50%: 100 → 150 → 75. -/
theorem acao : (100 : ℚ) * (1 + 50 / 100) = 150 ∧ (150 : ℚ) * (1 - 50 / 100) = 75 := by
  norm_num

/-- Pontos percentuais: de 10% para 12% são 2 pontos e 20%; a margem de 2
pontos sobre 30% dá [28; 32], e 2% de 30 seria 0,6. -/
theorem pontos :
    (12 : ℚ) - 10 = 2 ∧ ((12 : ℚ) - 10) / 10 * 100 = 20 ∧
    (30 : ℚ) - 2 = 28 ∧ (30 : ℚ) + 2 = 32 ∧ (2 : ℚ) / 100 * 30 = 6 / 10 := by
  norm_num

/-- Armadilhas: 100 → 80 é −20%, 80 → 100 é +25%; +10% e +10% dão +21%. -/
theorem armadilhas :
    ((80 : ℚ) - 100) / 100 * 100 = -20 ∧ ((100 : ℚ) - 80) / 80 * 100 = 25 ∧
    (11 / 10 : ℚ) * (11 / 10) = 121 / 100 ∧ (5 : ℚ) / 10 / 100 = 5 / 1000 := by
  norm_num

/-- Exemplo resolvido: 1.500 × 1,08 = 1.620; 1.620 × 1,05 = 1.701; aumento de
201, que é 13,4%; 1,08 × 1,05 = 1,134; os 0,4 ponto a mais são 8% de 5%; e a
ordem não importa. -/
theorem exemplo :
    (1500 : ℚ) * (108 / 100) = 1620 ∧ (1620 : ℚ) * (105 / 100) = 1701 ∧
    (1701 : ℚ) - 1500 = 201 ∧ (201 : ℚ) / 1500 = 134 / 1000 ∧
    (134 / 1000 : ℚ) * 100 = 134 / 10 ∧
    (108 / 100 : ℚ) * (105 / 100) = 1134 / 1000 ∧
    (134 / 10 : ℚ) - (8 + 5) = 8 / 100 * 5 ∧
    (105 / 100 : ℚ) * (108 / 100) = (108 / 100) * (105 / 100) ∧
    (1500 : ℚ) * (8 / 100) = 120 := by
  norm_num

/-! ## Exercícios -/

/-- 1. 35% de 240 = 84, e de cabeça 24 · 3 + 12 = 84. -/
theorem exercicio1 : (35 : ℚ) / 100 * 240 = 84 ∧ (24 : ℚ) * 3 + 12 = 84 := by norm_num

/-- 2. R$ 120 com 25% de desconto: R$ 90. -/
theorem exercicio2 : (120 : ℚ) * (1 - 25 / 100) = 90 := by norm_num

/-- 3. 12 de 32 é 37,5%. -/
theorem exercicio3 : (12 : ℚ) / 32 * 100 = 375 / 10 := by norm_num

/-- 4. De 40 para 46 é +15%. -/
theorem exercicio4 : ((46 : ℚ) - 40) / 40 * 100 = 15 := by norm_num

/-- 5. +10% e +5%: 1,10 × 1,05 = 1,155, aumento de 15,5%. -/
theorem exercicio5 : (110 / 100 : ℚ) * (105 / 100) = 1155 / 1000 := by norm_num

/-- 6. Depois de +20%, R$ 360: antes era R$ 300; tirar 20% daria 288. -/
theorem exercicio6 : (360 : ℚ) / (120 / 100) = 300 ∧ (360 : ℚ) * (1 - 20 / 100) = 288 := by
  norm_num

/-- 7. De 8% para 6%: 2 pontos percentuais e queda de 25%. -/
theorem exercicio7 : (8 : ℚ) - 6 = 2 ∧ ((6 : ℚ) - 8) / 8 * 100 = -25 := by norm_num

end Provas.Porcentagem
