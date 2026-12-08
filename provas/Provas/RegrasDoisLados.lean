import Mathlib

/-!
# Regras dos dois lados (equações e inequações)

Páginas: matematica-basica/regras-dois-lados.html e
en/elementary-math/both-sides-rules.html.
-/

namespace Provas.RegrasDoisLados

/-! ## Propriedades da igualdade -/

/-- Reflexiva: todo número é igual a si mesmo. -/
theorem reflexiva (a : ℝ) : a = a := rfl

/-- Simétrica: se a = b, então b = a. -/
theorem simetrica (a b : ℝ) (h : a = b) : b = a := h.symm

/-- Transitiva: se a = b e b = c, então a = c. -/
theorem transitiva (a b c : ℝ) (h₁ : a = b) (h₂ : b = c) : a = c := h₁.trans h₂

/-- Substituição: se a = b, o que vale para a vale para b (aqui, numa expressão f). -/
theorem substituicao (f : ℝ → ℝ) (a b : ℝ) (h : a = b) : f a = f b := by rw [h]

/-! ## Regras para equações -/

/-- Somar (ou subtrair) o mesmo número dos dois lados não muda as soluções. -/
theorem soma_eq (a b c : ℝ) : a = b ↔ a + c = b + c := by
  constructor <;> intro h <;> linarith

theorem sub_eq (a b c : ℝ) : a = b ↔ a - c = b - c := by
  constructor <;> intro h <;> linarith

/-- Multiplicar os dois lados pelo mesmo número diferente de zero não muda as soluções. -/
theorem mul_eq (a b c : ℝ) (hc : c ≠ 0) : a = b ↔ a * c = b * c :=
  (mul_left_inj' hc).symm

/-- Dividir os dois lados pelo mesmo número diferente de zero não muda as soluções. -/
theorem div_eq (a b c : ℝ) (hc : c ≠ 0) : a = b ↔ a / c = b / c :=
  (div_left_inj₀ hc).symm

/-- Exemplo: 3x + 5 = 20 ⇔ x = 5. -/
theorem ex_3x_5 (x : ℝ) : 3 * x + 5 = 20 ↔ x = 5 := by
  constructor <;> intro h <;> linarith

/-- Multiplicar por zero apaga a equação: números diferentes viram 0 = 0. -/
theorem mul_zero_apaga : ∃ a b : ℝ, a ≠ b ∧ a * 0 = b * 0 :=
  ⟨1, 2, by norm_num, by norm_num⟩

/-- O "1 = 2": com a = b, o fator a − b é zero, e cortá-lo dos dois lados não vale. -/
theorem um_igual_dois (a b : ℝ) (h : a = b) : (a + b) * (a - b) = b * (a - b) ∧ a - b = 0 := by
  subst h; constructor <;> ring

/-- Produto nulo: um produto é zero se, e só se, um dos fatores é zero. -/
theorem produto_nulo (a b : ℝ) : a * b = 0 ↔ a = 0 ∨ b = 0 := mul_eq_zero

/-- 3x² + 12x = 0 tem as raízes 0 e −4. -/
theorem ex_3x2 (x : ℝ) : 3 * x ^ 2 + 12 * x = 0 ↔ x = 0 ∨ x = -4 := by
  have : 3 * x ^ 2 + 12 * x = 3 * x * (x + 4) := by ring
  rw [this, mul_eq_zero, mul_eq_zero]
  constructor
  · rintro ((h | h) | h)
    · norm_num at h
    · exact Or.inl h
    · exact Or.inr (by linarith)
  · rintro (h | h)
    · exact Or.inl (Or.inr h)
    · exact Or.inr (by linarith)

/-- Dividindo 3x² + 12x = 0 por x, sobra 3x + 12 = 0, que só tem a raiz −4: o 0 se perde. -/
theorem ex_3x2_dividido (x : ℝ) : 3 * x + 12 = 0 ↔ x = -4 := by
  constructor <;> intro h <;> linarith

/-- Multiplicação cruzada: a/b = c/d ⇔ ad = bc, com b ≠ 0 e d ≠ 0. -/
theorem cruzada (a b c d : ℝ) (hb : b ≠ 0) (hd : d ≠ 0) : a / b = c / d ↔ a * d = b * c := by
  rw [div_eq_div_iff hb hd]; constructor <;> intro h <;> linarith

/-- Tirar os denominadores pelo MMC: x/2 + x/3 = 5 ⇔ 3x + 2x = 30 ⇔ x = 6. -/
theorem ex_mmc (x : ℝ) : x / 2 + x / 3 = 5 ↔ 3 * x + 2 * x = 30 := by
  constructor <;> intro h <;> linarith

theorem ex_mmc_sol (x : ℝ) : x / 2 + x / 3 = 5 ↔ x = 6 := by
  constructor <;> intro h <;> linarith

/-- Elevar ao quadrado vale na ida… -/
theorem quadrado_ida (a b : ℝ) (h : a = b) : a ^ 2 = b ^ 2 := by rw [h]

/-- …mas não na volta: (−3)² = 3² e −3 ≠ 3. -/
theorem quadrado_volta_falha : ∃ a b : ℝ, a ^ 2 = b ^ 2 ∧ a ≠ b :=
  ⟨-3, 3, by norm_num, by norm_num⟩

/-- √(x + 2) = x, elevada ao quadrado, vira x + 2 = x², com as raízes 2 e −1. -/
theorem ex_irracional_quadrado (x : ℝ) : x + 2 = x ^ 2 ↔ x = 2 ∨ x = -1 := by
  have : x ^ 2 - x - 2 = (x - 2) * (x + 1) := by ring
  constructor
  · intro h
    have h0 : (x - 2) * (x + 1) = 0 := by rw [← this]; linarith
    rcases mul_eq_zero.mp h0 with h1 | h1
    · exact Or.inl (by linarith)
    · exact Or.inr (by linarith)
  · rintro (h | h) <;> subst h <;> norm_num

/-- Só o 2 serve na equação original: o −1 é raiz estranha. -/
theorem ex_irracional (x : ℝ) : Real.sqrt (x + 2) = x ↔ x = 2 := by
  constructor
  · intro h
    have hx : 0 ≤ x := h ▸ Real.sqrt_nonneg _
    have hx2 : 0 ≤ x + 2 := by linarith
    have hq : x + 2 = x ^ 2 := by
      have := Real.sq_sqrt hx2
      rw [h] at this; linarith
    rcases (ex_irracional_quadrado x).mp hq with h1 | h1
    · exact h1
    · linarith
  · intro h; subst h
    rw [show (2 : ℝ) + 2 = 2 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]

/-- O −1 não serve: √(−1 + 2) = 1, e não −1. -/
theorem ex_irracional_estranha : Real.sqrt ((-1 : ℝ) + 2) = 1 := by norm_num

/-- Tirar a raiz dos dois lados pede o ±: a² = b² ⇔ a = b ou a = −b. -/
theorem raiz_dois_lados (a b : ℝ) : a ^ 2 = b ^ 2 ↔ a = b ∨ a = -b :=
  sq_eq_sq_iff_eq_or_eq_neg

theorem ex_x2_9 (x : ℝ) : x ^ 2 = 9 ↔ x = 3 ∨ x = -3 := by
  rw [show (9 : ℝ) = 3 ^ 2 by norm_num]; exact raiz_dois_lados x 3

/-- Log dos dois lados: para a, b > 0, a = b ⇔ log a = log b. -/
theorem log_eq (a b : ℝ) (ha : 0 < a) (hb : 0 < b) : a = b ↔ Real.log a = Real.log b :=
  ⟨fun h => by rw [h], fun h => Real.log_injOn_pos ha hb h⟩

/-- 2ˣ = 50 ⇔ x = log 50 / log 2. -/
theorem ex_2x_50 (x : ℝ) : (2 : ℝ) ^ x = 50 ↔ x = Real.log 50 / Real.log 2 := by
  have hl : 0 < Real.log 2 := Real.log_pos (by norm_num)
  rw [log_eq _ _ (Real.rpow_pos_of_pos (by norm_num) x) (by norm_num),
    Real.log_rpow (by norm_num)]
  constructor
  · intro h; field_simp; linarith
  · intro h; rw [h]; field_simp

/-- Inverter os dois lados: para a, b ≠ 0, a = b ⇔ 1/a = 1/b. -/
theorem inverte_eq (a b : ℝ) : a = b ↔ 1 / a = 1 / b := by
  rw [one_div, one_div, inv_inj]

/-! ## Regras para inequações -/

theorem soma_lt (a b c : ℝ) : a < b ↔ a + c < b + c := by
  constructor <;> intro h <;> linarith

theorem mul_pos_lt (a b c : ℝ) (hc : 0 < c) : a < b ↔ a * c < b * c :=
  (mul_lt_mul_iff_of_pos_right hc).symm

theorem mul_neg_lt (a b c : ℝ) (hc : c < 0) : a < b ↔ b * c < a * c :=
  (mul_lt_mul_right_of_neg hc).symm

/-- Multiplicar por zero apaga a desigualdade: 2 < 5, mas 2·0 = 5·0. -/
theorem mul_zero_lt : (2 : ℝ) < 5 ∧ (2 : ℝ) * 0 = 5 * 0 := by norm_num

/-- Inverter dois positivos vira o sinal. -/
theorem inverte_pos (a b : ℝ) (ha : 0 < a) (h : a < b) : 1 / b < 1 / a :=
  one_div_lt_one_div_of_lt ha h

/-- Inverter dois negativos também vira o sinal. -/
theorem inverte_neg (a b : ℝ) (hb : b < 0) (h : a < b) : 1 / b < 1 / a :=
  one_div_lt_one_div_of_neg_of_lt hb h

/-- Com sinais opostos, inverter não vira: a < 0 < b ⇒ 1/a < 1/b. -/
theorem inverte_opostos (a b : ℝ) (ha : a < 0) (hb : 0 < b) : 1 / a < 1 / b :=
  (one_div_neg.mpr ha).trans (one_div_pos.mpr hb)

theorem ex_inverte : (1 : ℝ) / 5 < 1 / 2 ∧ (1 : ℝ) / -2 < 1 / -5 ∧ (1 : ℝ) / -2 < 1 / 3 := by
  norm_num

/-- Elevar ao quadrado mantém o sinal se os dois lados são ≥ 0. -/
theorem quadrado_lt (a b : ℝ) (ha : 0 ≤ a) (h : a < b) : a ^ 2 < b ^ 2 :=
  pow_lt_pow_left₀ h ha (by norm_num)

/-- Com negativos, não: −3 < 2, mas (−3)² = 9 > 4 = 2². -/
theorem quadrado_lt_falha : (-3 : ℝ) < 2 ∧ (2 : ℝ) ^ 2 < (-3) ^ 2 := by norm_num

/-- Raiz quadrada mantém o sinal (a ≥ 0). -/
theorem raiz_lt (a b : ℝ) (ha : 0 ≤ a) (h : a < b) : Real.sqrt a < Real.sqrt b :=
  Real.sqrt_lt_sqrt ha h

/-- Log (de base e, maior que 1) mantém o sinal, para a > 0. -/
theorem log_lt (a b : ℝ) (ha : 0 < a) (h : a < b) : Real.log a < Real.log b :=
  Real.log_lt_log ha h

/-- Exponencial de base maior que 1 mantém o sinal. -/
theorem exp2_lt (x y : ℝ) : x < y ↔ (2 : ℝ) ^ x < (2 : ℝ) ^ y :=
  (Real.rpow_lt_rpow_left_iff (by norm_num)).symm

/-- Exponencial de base entre 0 e 1 vira o sinal: (1/2)ˣ > 1/8 ⇔ x < 3. -/
theorem ex_meio (x : ℝ) : (1 / 8 : ℝ) < (1 / 2 : ℝ) ^ x ↔ x < 3 := by
  rw [show (1 / 8 : ℝ) = (1 / 2 : ℝ) ^ (3 : ℝ) by norm_num,
    Real.rpow_lt_rpow_left_iff_of_base_lt_one (by norm_num) (by norm_num)]

/-- Somar duas desigualdades de mesmo sentido vale. -/
theorem soma_desig (a b c d : ℝ) (h₁ : a < b) (h₂ : c < d) : a + c < b + d := by linarith

/-- Subtrair, não: 1 < 5 e 0 < 4, mas 1 − 0 = 5 − 4. -/
theorem subtrai_desig_falha : (1 : ℝ) < 5 ∧ (0 : ℝ) < 4 ∧ ¬ ((1 : ℝ) - 0 < 5 - 4) := by norm_num

/-- Transitiva: a < b e b < c ⇒ a < c. -/
theorem transitiva_lt (a b c : ℝ) (h₁ : a < b) (h₂ : b < c) : a < c := h₁.trans h₂

/-- Trocar os lados: 3 < x ⇔ x > 3. -/
theorem troca_lados (x : ℝ) : 3 < x ↔ x > 3 := Iff.rfl

/-- 1/x < 2 ⇔ x < 0 ou x > 1/2 (multiplicar por x sem saber o sinal perderia os negativos). -/
theorem ex_1x_2 (x : ℝ) (hx : x ≠ 0) : 1 / x < 2 ↔ x < 0 ∨ 1 / 2 < x := by
  rcases lt_or_gt_of_ne hx with h | h
  · have : 1 / x < 0 := one_div_neg.mpr h
    constructor
    · intro _; exact Or.inl h
    · intro _; linarith
  · rw [div_lt_iff₀ h]
    constructor
    · intro h1; exact Or.inr (by linarith)
    · rintro (h1 | h1) <;> linarith

/-- Multiplicar 1/x < 2 por x "como se fosse positivo" dá x > 1/2, que perde o x = −1. -/
theorem ex_1x_2_perde : (1 : ℝ) / -1 < 2 ∧ ¬ ((1 : ℝ) / 2 < -1) := by norm_num

/-- Módulo: |u| < a ⇔ −a < u < a. -/
theorem modulo_lt (u a : ℝ) : |u| < a ↔ -a < u ∧ u < a := abs_lt

/-! ## Exemplo resolvido: escore z -/

/-- −2 ≤ (x − 500)/4 ≤ 2 ⇔ 492 ≤ x ≤ 508. -/
theorem ex_z (x : ℝ) : (-2 ≤ (x - 500) / 4 ∧ (x - 500) / 4 ≤ 2) ↔ (492 ≤ x ∧ x ≤ 508) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨h1, h2⟩; constructor <;> linarith

/-! ## Exercícios -/

theorem exer1 (x : ℝ) : 5 * x - 7 = 2 * x + 8 ↔ x = 5 := by
  constructor <;> intro h <;> linarith

theorem exer2_quadrado (x : ℝ) : 2 * x + 3 = x ^ 2 ↔ x = 3 ∨ x = -1 := by
  have : x ^ 2 - 2 * x - 3 = (x - 3) * (x + 1) := by ring
  constructor
  · intro h
    have h0 : (x - 3) * (x + 1) = 0 := by rw [← this]; linarith
    rcases mul_eq_zero.mp h0 with h1 | h1
    · exact Or.inl (by linarith)
    · exact Or.inr (by linarith)
  · rintro (h | h) <;> subst h <;> norm_num

theorem exer2 (x : ℝ) : Real.sqrt (2 * x + 3) = x ↔ x = 3 := by
  constructor
  · intro h
    have hx : 0 ≤ x := h ▸ Real.sqrt_nonneg _
    have hq : 2 * x + 3 = x ^ 2 := by
      by_cases h3 : 0 ≤ 2 * x + 3
      · have := Real.sq_sqrt h3; rw [h] at this; linarith
      · linarith
    rcases (exer2_quadrado x).mp hq with h1 | h1
    · exact h1
    · linarith
  · intro h; subst h
    rw [show (2 : ℝ) * 3 + 3 = 3 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]

theorem exer2_estranha : Real.sqrt (2 * (-1 : ℝ) + 3) = 1 := by norm_num

theorem exer3 (x : ℝ) : x ^ 2 = 5 * x ↔ x = 0 ∨ x = 5 := by
  have : x ^ 2 - 5 * x = x * (x - 5) := by ring
  constructor
  · intro h
    have h0 : x * (x - 5) = 0 := by rw [← this]; linarith
    rcases mul_eq_zero.mp h0 with h1 | h1
    · exact Or.inl h1
    · exact Or.inr (by linarith)
  · rintro (h | h) <;> subst h <;> norm_num

theorem exer4 (x : ℝ) (hx : x ≠ 0) : 1 < 3 / x ↔ 0 < x ∧ x < 3 := by
  rcases lt_or_gt_of_ne hx with h | h
  · have : 3 / x < 0 := div_neg_of_pos_of_neg (by norm_num) h
    constructor
    · intro h1; linarith
    · rintro ⟨h1, _⟩; linarith
  · rw [lt_div_iff₀ h]
    constructor
    · intro h1; exact ⟨h, by linarith⟩
    · rintro ⟨_, h2⟩; linarith

theorem exer5 : (-5 : ℝ) < 3 ∧ ¬ ((-5 : ℝ) ^ 2 < 9) := by norm_num

theorem exer6 (x : ℝ) : (1 / 3 : ℝ) ^ x ≤ 9 ↔ -2 ≤ x := by
  rw [show (9 : ℝ) = (1 / 3 : ℝ) ^ (-2 : ℝ) by
        rw [Real.rpow_neg (by norm_num)]; norm_num,
    Real.rpow_le_rpow_left_iff_of_base_lt_one (by norm_num) (by norm_num)]

/-! ## Afirmações pontuais da página -/

/-- O produto nulo só vale com zero do outro lado: x(x − 1) = 6 com x = 3, e nem x nem x − 1 é 6. -/
theorem produto_seis_falha : (3 : ℝ) * (3 - 1) = 6 ∧ (3 : ℝ) ≠ 6 ∧ (3 : ℝ) - 1 ≠ 6 := by norm_num

/-- 1/x = 4 ⇔ x = 1/4. -/
theorem ex_inverte_eq (x : ℝ) : 1 / x = 4 ↔ x = 1 / 4 := by
  constructor
  · intro h
    have hx : x ≠ 0 := by rintro rfl; norm_num at h
    field_simp at h; linarith
  · intro h; rw [h]; norm_num

/-- Elevar ao quadrado com os dois lados ≤ 0 vira o sinal. -/
theorem quadrado_neg (a b : ℝ) (hb : b ≤ 0) (h : a < b) : b ^ 2 < a ^ 2 := by
  nlinarith

/-- Dividir o lado por 2 divide cada termo: (2x + 6)/2 = x + 3. -/
theorem divide_cada_termo (x : ℝ) : (2 * x + 6) / 2 = x + 3 := by ring

/-- A raiz quadrada no exemplo: √4 = 2 < 3 = √9. -/
theorem ex_raiz : Real.sqrt 4 = 2 ∧ Real.sqrt 9 = 3 := by
  constructor
  · rw [show (4 : ℝ) = 2 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]
  · rw [show (9 : ℝ) = 3 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]

/-- Os escores z da prova do exemplo: 508 → 2, 492 → −2, 510 → 2,5. -/
theorem ex_z_prova :
    ((508 : ℝ) - 500) / 4 = 2 ∧ ((492 : ℝ) - 500) / 4 = -2 ∧ ((510 : ℝ) - 500) / 4 = 5 / 2 := by
  norm_num

end Provas.RegrasDoisLados
