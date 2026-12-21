import Mathlib

/-!
# Frações algébricas — simplificar, operar e a condição de existência

Páginas: matematica-basica/fracoes-algebricas.html e
en/elementary-math/algebraic-fractions.html.

Tudo em `ℝ`, com as mesmas condições de existência que a página diz (os x que
zeram algum denominador ficam de fora). Em Lean, x / 0 = 0 por convenção; as
hipóteses mantêm os enunciados iguais ao que a página afirma.
-/

namespace Provas.FracoesAlgebricas

/-- (x² − 4)/(x − 2) = x + 2, para x ≠ 2.
Página: matematica-basica/fracoes-algebricas.html (Simplifique fatorando; A condição de existência). -/
theorem diferenca_quadrados (x : ℝ) (h : x ≠ 2) : (x ^ 2 - 4) / (x - 2) = x + 2 := by
  have : x - 2 ≠ 0 := sub_ne_zero.mpr h
  rw [div_eq_iff this]; ring

/-- (2x + 6)/(x² + 3x) = 2/x, para x ≠ 0 e x ≠ −3.
Página: matematica-basica/fracoes-algebricas.html (Simplifique fatorando). -/
theorem evidencia (x : ℝ) (h0 : x ≠ 0) (h3 : x ≠ -3) :
    (2 * x + 6) / (x ^ 2 + 3 * x) = 2 / x := by
  have h3' : x + 3 ≠ 0 := fun e => h3 (by linarith)
  rw [div_eq_div_iff (by
    have : x ^ 2 + 3 * x = x * (x + 3) := by ring
    rw [this]; exact mul_ne_zero h0 h3') h0]
  ring

/-- (x² − 2x + 1)/(x² − 1) = (x − 1)/(x + 1), para x ≠ ±1.
Página: matematica-basica/fracoes-algebricas.html (Simplifique fatorando). -/
theorem quadrado (x : ℝ) (h1 : x ≠ 1) (h2 : x ≠ -1) :
    (x ^ 2 - 2 * x + 1) / (x ^ 2 - 1) = (x - 1) / (x + 1) := by
  have a : x - 1 ≠ 0 := sub_ne_zero.mpr h1
  have b : x + 1 ≠ 0 := fun e => h2 (by linarith)
  have c : x ^ 2 - 1 ≠ 0 := by
    have : x ^ 2 - 1 = (x + 1) * (x - 1) := by ring
    rw [this]; exact mul_ne_zero b a
  rw [div_eq_div_iff c b]; ring

/-- 3/(x − 2) − 1/(x + 2) = (2x + 8)/(x² − 4), para x ≠ ±2.
Página: matematica-basica/fracoes-algebricas.html (Simplifique fatorando). -/
theorem subtracao (x : ℝ) (h1 : x ≠ 2) (h2 : x ≠ -2) :
    3 / (x - 2) - 1 / (x + 2) = (2 * x + 8) / (x ^ 2 - 4) := by
  have a : x - 2 ≠ 0 := sub_ne_zero.mpr h1
  have b : x + 2 ≠ 0 := fun e => h2 (by linarith)
  have c : x ^ 2 - 4 ≠ 0 := by
    have : x ^ 2 - 4 = (x - 2) * (x + 2) := by ring
    rw [this]; exact mul_ne_zero a b
  field_simp
  ring

/-- Cortar um fator comum: (2x + 6)/(x + 3) = 2, para x ≠ −3.
Página: matematica-basica/fracoes-algebricas.html (As operações). -/
theorem corta_fator (x : ℝ) (h : x ≠ -3) : (2 * x + 6) / (x + 3) = 2 := by
  have : x + 3 ≠ 0 := fun e => h (by linarith)
  rw [div_eq_iff this]; ring

/-- Somar com denominador comum: 1/x + 1/(x + 1) = (2x + 1)/(x(x + 1)), para x ≠ 0 e x ≠ −1.
Página: matematica-basica/fracoes-algebricas.html (As operações; exercício 3). -/
theorem soma (x : ℝ) (h0 : x ≠ 0) (h1 : x ≠ -1) :
    1 / x + 1 / (x + 1) = (2 * x + 1) / (x * (x + 1)) := by
  have : x + 1 ≠ 0 := fun e => h1 (by linarith)
  field_simp
  ring

/-- Multiplicar: x/(x + 1) · (x + 1)/(x + 2) = x/(x + 2), para x ≠ −1 e x ≠ −2.
Página: matematica-basica/fracoes-algebricas.html (As operações). -/
theorem multiplica (x : ℝ) (h1 : x ≠ -1) (h2 : x ≠ -2) :
    x / (x + 1) * ((x + 1) / (x + 2)) = x / (x + 2) := by
  have a : x + 1 ≠ 0 := fun e => h1 (by linarith)
  have b : x + 2 ≠ 0 := fun e => h2 (by linarith)
  field_simp

/-- Dividir: (x/(x + 1)) ÷ (x/(x + 2)) = (x + 2)/(x + 1), para x ≠ 0, x ≠ −1 e x ≠ −2.
Página: matematica-basica/fracoes-algebricas.html (As operações). -/
theorem divide (x : ℝ) (h0 : x ≠ 0) (h1 : x ≠ -1) (h2 : x ≠ -2) :
    (x / (x + 1)) / (x / (x + 2)) = (x + 2) / (x + 1) := by
  have a : x + 1 ≠ 0 := fun e => h1 (by linarith)
  have b : x + 2 ≠ 0 := fun e => h2 (by linarith)
  field_simp

/-- Cortar uma parcela não vale: (x + 6)/(x + 2) = 6/2 só quando x = 0 (com x ≠ −2).
Página: matematica-basica/fracoes-algebricas.html (As operações; Armadilhas). -/
theorem erro_parcela (x : ℝ) (h : x ≠ -2) : (x + 6) / (x + 2) = 6 / 2 ↔ x = 0 := by
  have a : x + 2 ≠ 0 := fun e => h (by linarith)
  rw [div_eq_div_iff a (by norm_num)]
  constructor <;> intro e <;> linarith

/-- Somar em cima e embaixo não vale: 1/x + 1/(x + 1) ≠ 2/(2x + 1) para todo real x
com x ≠ 0, x ≠ −1 e x ≠ −1/2.
Página: matematica-basica/fracoes-algebricas.html (As operações). -/
theorem erro_soma (x : ℝ) (h0 : x ≠ 0) (h1 : x ≠ -1) (h2 : x ≠ -1 / 2) :
    1 / x + 1 / (x + 1) ≠ 2 / (2 * x + 1) := by
  have a : x + 1 ≠ 0 := fun e => h1 (by linarith)
  have b : 2 * x + 1 ≠ 0 := fun e => h2 (by linarith)
  intro e
  rw [soma x h0 h1, div_eq_div_iff (mul_ne_zero h0 a) b] at e
  nlinarith [sq_nonneg (2 * x + 1)]

/-- Fatores opostos: (x − 3)/(3 − x) = −1, para x ≠ 3.
Página: matematica-basica/fracoes-algebricas.html (Armadilhas). -/
theorem fatores_opostos (x : ℝ) (h : x ≠ 3) : (x - 3) / (3 - x) = -1 := by
  have : 3 - x ≠ 0 := fun e => h (by linarith)
  rw [div_eq_iff this]; ring

/-- Soma de quadrados: x² + 9 não é (x + 3)(x − 3) e nunca dá zero nos reais.
Página: matematica-basica/fracoes-algebricas.html (Armadilhas). -/
theorem soma_quadrados (x : ℝ) : x ^ 2 + 9 ≠ (x + 3) * (x - 3) ∧ 0 < x ^ 2 + 9 := by
  refine ⟨fun e => by nlinarith, by positivity⟩

/-- Exercício 1: (x² − 25)/(x + 5) = x − 5, para x ≠ −5.
Página: matematica-basica/fracoes-algebricas.html (Teste você mesmo). -/
theorem exercicio1 (x : ℝ) (h : x ≠ -5) : (x ^ 2 - 25) / (x + 5) = x - 5 := by
  have : x + 5 ≠ 0 := fun e => h (by linarith)
  rw [div_eq_iff this]; ring

/-- Exercício 2: (3x² − 12x)/(x² − 4x) = 3, para x ≠ 0 e x ≠ 4.
Página: matematica-basica/fracoes-algebricas.html (Teste você mesmo). -/
theorem exercicio2 (x : ℝ) (h0 : x ≠ 0) (h4 : x ≠ 4) : (3 * x ^ 2 - 12 * x) / (x ^ 2 - 4 * x) = 3 := by
  have : x ^ 2 - 4 * x ≠ 0 := by
    have e : x ^ 2 - 4 * x = x * (x - 4) := by ring
    rw [e]; exact mul_ne_zero h0 (sub_ne_zero.mpr h4)
  rw [div_eq_iff this]; ring

/-- Exercício 4: x² − 9 = 0 exatamente quando x = 3 ou x = −3.
Página: matematica-basica/fracoes-algebricas.html (Teste você mesmo). -/
theorem exercicio4 (x : ℝ) : x ^ 2 - 9 = 0 ↔ x = 3 ∨ x = -3 := by
  constructor
  · intro h
    have : (x - 3) * (x + 3) = 0 := by ring_nf; linarith
    rcases mul_eq_zero.mp this with a | a
    · left; linarith
    · right; linarith
  · rintro (rfl | rfl) <;> norm_num

/-- Exercício 5: com x = 1, (x + 8)/(x + 4) = 9/5 = 1,8, e não 2.
Página: matematica-basica/fracoes-algebricas.html (Teste você mesmo). -/
theorem exercicio5 : ((1 : ℚ) + 8) / (1 + 4) = 9 / 5 ∧ (9 / 5 : ℚ) = 1.8 ∧ (9 / 5 : ℚ) ≠ 2 := by
  norm_num

/-- Da chance para a probabilidade: se c = p/(1 − p) com p ≠ 1, então p = c/(1 + c).
Página: matematica-basica/fracoes-algebricas.html (Na estatística). -/
theorem chance_para_probabilidade (p : ℝ) (hp : p ≠ 1) :
    let c := p / (1 - p)
    c / (1 + c) = p := by
  intro c
  have a : 1 - p ≠ 0 := sub_ne_zero.mpr (Ne.symm hp)
  simp only [c]
  field_simp
  ring

/-- Os números da página: p = 0,8 dá chance 4; c = 3 dá p = 0,75, e 0,75/0,25 = 3.
Página: matematica-basica/fracoes-algebricas.html (Na estatística; exercício 6). -/
theorem chances_exemplos :
    (0.8 : ℚ) / (1 - 0.8) = 4 ∧ (3 : ℚ) / (1 + 3) = 0.75 ∧ (0.75 : ℚ) / (1 - 0.75) = 3 := by
  norm_num

/-- Média harmônica de dois números positivos: 2/(1/a + 1/b) = 2ab/(a + b).
Página: matematica-basica/fracoes-algebricas.html (Na estatística). -/
theorem media_harmonica (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    2 / (1 / a + 1 / b) = 2 * a * b / (a + b) := by
  have : a + b ≠ 0 := by positivity
  field_simp
  ring

/-- Ida a 60 km/h e volta a 40 km/h, distância d > 0 em cada sentido: velocidade média 48 km/h.
Página: matematica-basica/fracoes-algebricas.html (Na estatística). -/
theorem velocidade_media (d : ℝ) (hd : 0 < d) : 2 * d / (d / 60 + d / 40) = 48 := by
  have : d / 60 + d / 40 ≠ 0 := by positivity
  rw [div_eq_iff this]; ring

end Provas.FracoesAlgebricas
