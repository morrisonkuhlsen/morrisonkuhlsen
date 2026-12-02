import Mathlib

/-!
# O que é uma função — domínio, imagem e gráfico

Páginas: matematica-basica/funcao.html e en/elementary-math/function.html.

O que a página afirma valer sempre:
- o círculo e a "parábola deitada" não são gráficos de função (teste da reta
  vertical);
- com f(x) = x², f(a + b) = f(a) + f(b) só quando a·b = 0, e f(2x) = 2f(x) só
  quando x = 0; com f(x) = 3x, f(a + b) = f(a) + f(b) sempre;
- domínio e imagem das quatro famílias da calculadora: ax + b,
  ax² + bx + c, √(ax + b) e a/(x − b);
- as contas do exemplo resolvido (táxi).

Observação: em Lean, √x = 0 e a/0 = 0 por convenção. Por isso os enunciados
trazem as hipóteses que a página diz (radicando ≥ 0, x ≠ b), para serem
exatamente o que ela afirma.
-/

namespace Provas.FuncaoElementar

open Real

/-! ## Teste da reta vertical -/

/-- O círculo x² + y² = 16 não é o gráfico de nenhuma função y = f(x):
a reta x = 0 o corta em y = 4 e em y = −4. -/
theorem circulo_nao_e_funcao :
    ¬ ∃ f : ℝ → ℝ, ∀ x y : ℝ, x ^ 2 + y ^ 2 = 16 → y = f x := by
  rintro ⟨f, hf⟩
  have h1 := hf 0 4 (by norm_num)
  have h2 := hf 0 (-4) (by norm_num)
  linarith

/-- A "parábola deitada" x = y² − 2 também não: a reta x = −1 a corta em
y = 1 e em y = −1. -/
theorem parabola_deitada_nao_e_funcao :
    ¬ ∃ f : ℝ → ℝ, ∀ x y : ℝ, x = y ^ 2 - 2 → y = f x := by
  rintro ⟨f, hf⟩
  have h1 := hf (-1) 1 (by norm_num)
  have h2 := hf (-1) (-1) (by norm_num)
  linarith

/-- Quantas vezes a reta vertical x = c corta o círculo de raio 4: duas
quando |c| < 4 (os pontos (c, ±√(16 − c²)) são distintos). -/
theorem circulo_dois_cortes (c : ℝ) (hc : c ^ 2 < 16) :
    c ^ 2 + (√(16 - c ^ 2)) ^ 2 = 16 ∧ c ^ 2 + (-√(16 - c ^ 2)) ^ 2 = 16 ∧
    √(16 - c ^ 2) ≠ -√(16 - c ^ 2) := by
  have hpos : 0 < √(16 - c ^ 2) := sqrt_pos.mpr (by linarith)
  have hsq : (√(16 - c ^ 2)) ^ 2 = 16 - c ^ 2 := sq_sqrt (by linarith)
  refine ⟨by rw [hsq]; ring, by rw [neg_sq, hsq]; ring, by linarith⟩

/-- E nenhuma quando |c| > 4. -/
theorem circulo_sem_cortes (c : ℝ) (hc : 16 < c ^ 2) (y : ℝ) : c ^ 2 + y ^ 2 ≠ 16 := by
  nlinarith [sq_nonneg y]

/-! ## Armadilhas com f(x) = x² -/

/-- f(a + b) = f(a) + f(b), com f(x) = x², só quando a·b = 0. -/
theorem quadrado_soma (a b : ℝ) : (a + b) ^ 2 = a ^ 2 + b ^ 2 ↔ a * b = 0 := by
  constructor
  · intro h; nlinarith
  · intro h; nlinarith

/-- f(2x) = 2f(x), com f(x) = x², só quando x = 0. -/
theorem quadrado_dobro (x : ℝ) : (2 * x) ^ 2 = 2 * x ^ 2 ↔ x = 0 := by
  constructor
  · intro h
    have : x ^ 2 = 0 := by nlinarith
    exact pow_eq_zero_iff (n := 2) (by norm_num) |>.mp this
  · rintro rfl; norm_num

/-- Com f(x) = 3x a soma passa para fora sempre. -/
theorem linear_soma (a b : ℝ) : 3 * (a + b) = 3 * a + 3 * b := by ring

/-! ## Função afim f(x) = ax + b -/

/-- Com a ≠ 0, todo y real é atingido, em x = (y − b)/a: a imagem é ℝ. -/
theorem afim_imagem (a b : ℝ) (ha : a ≠ 0) (y : ℝ) : a * ((y - b) / a) + b = y := by
  field_simp; ring

/-- Com a = 0, a função é constante: a imagem é só {b}. -/
theorem afim_constante (b x : ℝ) : 0 * x + b = b := by ring

/-! ## Função quadrática f(x) = ax² + bx + c, a ≠ 0 -/

/-- Forma do vértice: ax² + bx + c = a(x + b/(2a))² + (4ac − b²)/(4a). -/
theorem quadratica_vertice (a b c x : ℝ) (ha : a ≠ 0) :
    a * x ^ 2 + b * x + c = a * (x + b / (2 * a)) ^ 2 + (4 * a * c - b ^ 2) / (4 * a) := by
  field_simp; ring

/-- Com a > 0, o menor valor é y_v = (4ac − b²)/(4a), atingido em x = −b/(2a):
a imagem é [y_v, +∞). -/
theorem quadratica_imagem_pos (a b c : ℝ) (ha : 0 < a) :
    (∀ x : ℝ, (4 * a * c - b ^ 2) / (4 * a) ≤ a * x ^ 2 + b * x + c) ∧
    a * (-b / (2 * a)) ^ 2 + b * (-b / (2 * a)) + c = (4 * a * c - b ^ 2) / (4 * a) ∧
    (∀ y : ℝ, (4 * a * c - b ^ 2) / (4 * a) ≤ y → ∃ x : ℝ, a * x ^ 2 + b * x + c = y) := by
  have ha' : a ≠ 0 := ha.ne'
  refine ⟨fun x => ?_, by field_simp; ring, fun y hy => ?_⟩
  · rw [quadratica_vertice a b c x ha']
    nlinarith [sq_nonneg (x + b / (2 * a))]
  · -- x = −b/(2a) + √((y − y_v)/a)
    set yv := (4 * a * c - b ^ 2) / (4 * a)
    have hq : 0 ≤ (y - yv) / a := div_nonneg (by linarith) ha.le
    refine ⟨-b / (2 * a) + √((y - yv) / a), ?_⟩
    rw [quadratica_vertice a b c _ ha']
    have : -b / (2 * a) + √((y - yv) / a) + b / (2 * a) = √((y - yv) / a) := by ring
    rw [this, sq_sqrt hq]
    simp only [yv]
    field_simp
    ring

/-- Com a < 0, o maior valor é y_v: a imagem é (−∞, y_v]. -/
theorem quadratica_imagem_neg (a b c : ℝ) (ha : a < 0) :
    (∀ x : ℝ, a * x ^ 2 + b * x + c ≤ (4 * a * c - b ^ 2) / (4 * a)) ∧
    (∀ y : ℝ, y ≤ (4 * a * c - b ^ 2) / (4 * a) → ∃ x : ℝ, a * x ^ 2 + b * x + c = y) := by
  have ha' : a ≠ 0 := ha.ne
  refine ⟨fun x => ?_, fun y hy => ?_⟩
  · rw [quadratica_vertice a b c x ha']
    nlinarith [sq_nonneg (x + b / (2 * a))]
  · set yv := (4 * a * c - b ^ 2) / (4 * a)
    have hq : 0 ≤ (y - yv) / a := div_nonneg_of_nonpos (by linarith) ha.le
    refine ⟨-b / (2 * a) + √((y - yv) / a), ?_⟩
    rw [quadratica_vertice a b c _ ha']
    have : -b / (2 * a) + √((y - yv) / a) + b / (2 * a) = √((y - yv) / a) := by ring
    rw [this, sq_sqrt hq]
    simp only [yv]
    field_simp
    ring

/-! ## Raiz f(x) = √(ax + b), a ≠ 0 -/

/-- Domínio com a > 0: ax + b ≥ 0 ⟺ x ≥ −b/a. -/
theorem raiz_dominio_pos (a b x : ℝ) (ha : 0 < a) : 0 ≤ a * x + b ↔ -b / a ≤ x := by
  rw [div_le_iff₀ ha]; constructor <;> intro h <;> linarith

/-- Domínio com a < 0: ax + b ≥ 0 ⟺ x ≤ −b/a (dividir por negativo inverte). -/
theorem raiz_dominio_neg (a b x : ℝ) (ha : a < 0) : 0 ≤ a * x + b ↔ x ≤ -b / a := by
  rw [le_div_iff_of_neg ha]; constructor <;> intro h <;> linarith

/-- Imagem: a raiz nunca é negativa, e todo y ≥ 0 é atingido, em
x = (y² − b)/a, que está no domínio. A imagem é [0, +∞). -/
theorem raiz_imagem (a b : ℝ) (ha : a ≠ 0) :
    (∀ x : ℝ, 0 ≤ √(a * x + b)) ∧
    ∀ y : ℝ, 0 ≤ y → 0 ≤ a * ((y ^ 2 - b) / a) + b ∧ √(a * ((y ^ 2 - b) / a) + b) = y := by
  refine ⟨fun x => sqrt_nonneg _, fun y hy => ?_⟩
  have h : a * ((y ^ 2 - b) / a) + b = y ^ 2 := by field_simp; ring
  rw [h]
  exact ⟨sq_nonneg y, sqrt_sq hy⟩

/-! ## Racional f(x) = a/(x − b), a ≠ 0 -/

/-- Fora de x = b (onde o denominador zera), a função nunca vale 0, e todo
y ≠ 0 é atingido, em x = b + a/y ≠ b. Domínio ℝ ∖ {b}, imagem ℝ ∖ {0}. -/
theorem racional_imagem (a b : ℝ) (ha : a ≠ 0) :
    (∀ x : ℝ, x ≠ b → a / (x - b) ≠ 0) ∧
    ∀ y : ℝ, y ≠ 0 → b + a / y ≠ b ∧ a / ((b + a / y) - b) = y := by
  refine ⟨fun x hx => div_ne_zero ha (sub_ne_zero.mpr hx), fun y hy => ⟨?_, ?_⟩⟩
  · intro h
    have : a / y = 0 := by linarith
    exact div_ne_zero ha hy this
  · have : b + a / y - b = a / y := by ring
    rw [this, div_div_cancel₀ ha]

/-! ## Exemplo resolvido: o táxi, P(d) = 5 + 2,5·d -/

theorem taxi_12km : (5 : ℝ) + 2.5 * 12 = 35 := by norm_num

theorem taxi_50reais (d : ℝ) : 5 + 2.5 * d = 50 ↔ d = 18 := by
  constructor <;> intro h <;> linarith

/-- Com d ≥ 0, o preço nunca fica abaixo da bandeirada, e todo preço p ≥ 5 é
atingido: a imagem é [5, +∞). -/
theorem taxi_imagem :
    (∀ d : ℝ, 0 ≤ d → 5 ≤ 5 + 2.5 * d) ∧
    ∀ p : ℝ, 5 ≤ p → 0 ≤ (p - 5) / 2.5 ∧ 5 + 2.5 * ((p - 5) / 2.5) = p := by
  refine ⟨fun d hd => by linarith, fun p hp => ⟨by apply div_nonneg <;> linarith, by field_simp; ring⟩⟩

end Provas.FuncaoElementar
