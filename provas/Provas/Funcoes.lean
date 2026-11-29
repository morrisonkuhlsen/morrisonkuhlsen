import Mathlib

/-!
# Funções no Cálculo

Post: /funcoes/ (e a versão em inglês, /functions/).

As propriedades e identidades que o post afirma valer sempre: equivalências de domínio,
quociente diferencial, simplificação de quociente com restrição, composição não comutativa,
inversas nos dois sentidos (inclusive a involução e a raiz com domínio restrito), paridade,
simplificação de módulo por partes, forma canônica e vértice da quadrática e a relação inversa
entre exponencial e logaritmo.
-/

namespace Provas.Funcoes

open Real

/-! ## Domínio natural -/

/-- No exemplo f(x) = ln(x² - 4), o argumento é positivo se e somente se x < -2 ou x > 2
(seção "Domínio natural de uma função", Exemplo 4). -/
theorem dominio_ln_quadrado (x : ℝ) :
    x ^ 2 - 4 > 0 ↔ x < -2 ∨ x > 2 := by
  constructor
  · intro h
    by_contra h'
    push Not at h'
    nlinarith
  · rintro (h | h) <;> nlinarith

/-- No exemplo f(x) = 1 / √(9 - x²), o radicando é estritamente positivo se e somente se
-3 < x < 3 (seção "Domínio natural de uma função", Exemplo 5). -/
theorem dominio_raiz_denominador (x : ℝ) :
    9 - x ^ 2 > 0 ↔ -3 < x ∧ x < 3 := by
  constructor
  · intro h
    constructor <;> nlinarith
  · rintro ⟨h1, h2⟩
    nlinarith

/-! ## Operações e quociente diferencial -/

/-- Quociente diferencial de f(x) = x²: para todo h ≠ 0, ((x + h)² - x²) / h = 2x + h
(seção "Avaliação e operações básicas", Exemplo 3). -/
theorem quociente_diferencial_quadrado (x h : ℝ) (hh : h ≠ 0) :
    ((x + h) ^ 2 - x ^ 2) / h = 2 * x + h := by
  field_simp [hh]
  ring

/-- Produto de f(x) = x + 1 e g(x) = x² - 1 nas formas fatorada e expandida
(seção "Avaliação e operações básicas", Exemplo 4). -/
theorem produto_fatorado (x : ℝ) :
    (x + 1) * (x ^ 2 - 1) = (x + 1) ^ 2 * (x - 1) ∧
    (x + 1) * (x ^ 2 - 1) = x ^ 3 + x ^ 2 - x - 1 := by
  constructor <;> ring

/-- Quociente (x² - 4) / (x - 2) simplifica para x + 2 para todo x ≠ 2
(seção "Avaliação e operações básicas", Exemplo 5). -/
theorem quociente_diferenca_quadrados (x : ℝ) (hx : x ≠ 2) :
    (x ^ 2 - 4) / (x - 2) = x + 2 := by
  have h : x - 2 ≠ 0 := sub_ne_zero.mpr hx
  field_simp [h]
  ring

/-! ## Composição de funções -/

/-- Composição de f(x) = x² + 1 com g(x) = 3x - 2 nas duas ordens
(seção "Composição de funções", Exemplo 1). -/
theorem composicao_ex1 (x : ℝ) :
    ((3 * x - 2) ^ 2 + 1 = 9 * x ^ 2 - 12 * x + 5) ∧
    (3 * (x ^ 2 + 1) - 2 = 3 * x ^ 2 + 1) := by
  constructor <;> ring

/-- A composição de funções em geral não é comutativa: f(x) = x² + 1 e g(x) = 3x - 2
satisfazem f ∘ g ≠ g ∘ f (seção "Composição de funções", Exemplo 1). -/
theorem composicao_nao_comutativa :
    ((fun x : ℝ => x ^ 2 + 1) ∘ (fun x : ℝ => 3 * x - 2)) ≠
    ((fun x : ℝ => 3 * x - 2) ∘ (fun x : ℝ => x ^ 2 + 1)) := by
  intro h
  have h0 := congrFun h 0
  norm_num at h0

/-- Tripla composição com f(x) = 2x, g(x) = x + 1 e h(x) = x²
(seção "Composição de funções", Exemplo 5). -/
theorem tripla_composicao (x : ℝ) :
    ((fun u : ℝ => 2 * u) ∘ (fun u : ℝ => u + 1) ∘ (fun u : ℝ => u ^ 2)) x = 2 * x ^ 2 + 2 := by
  simp only [Function.comp_apply]
  ring

/-! ## Função inversa -/

/-- Inversa da função afim f(x) = 2x + 3 nos dois sentidos
(seção "Função inversa", Exemplo 1). -/
theorem inversa_afim (x : ℝ) :
    2 * ((x - 3) / 2) + 3 = x ∧ ((2 * x + 3) - 3) / 2 = x := by
  constructor <;> ring

/-- A função cúbica f(x) = x³ - 1 é bijetora de ℝ em ℝ, portanto admite inversa global
(seção "Função inversa", Exemplo 2). -/
theorem inversa_cubica_bijetora :
    Function.Bijective (fun x : ℝ => x ^ 3 - 1) := by
  constructor
  · intro a b hab
    have hcube : a ^ 3 = b ^ 3 := by linarith
    have hdiff : (a - b) * (a ^ 2 + a * b + b ^ 2) = 0 := by nlinarith
    rcases mul_eq_zero.mp hdiff with h1 | h2
    · linarith
    · have : (a + b / 2) ^ 2 + 3 / 4 * b ^ 2 = 0 := by nlinarith
      have hb : b = 0 := by nlinarith
      have ha : a = 0 := by nlinarith
      linarith
  · intro y
    by_cases hy : 0 ≤ y + 1
    · refine ⟨(y + 1) ^ ((1 : ℝ) / 3), ?_⟩
      have h3 : ((y + 1) ^ ((1 : ℝ) / 3)) ^ (3 : ℕ) = y + 1 := by
        rw [← Real.rpow_natCast, ← Real.rpow_mul hy]
        norm_num
      linarith
    · push Not at hy
      have hpos : 0 ≤ -(y + 1) := by linarith
      refine ⟨-(-(y + 1)) ^ ((1 : ℝ) / 3), ?_⟩
      have h3 : ((-(y + 1)) ^ ((1 : ℝ) / 3)) ^ (3 : ℕ) = -(y + 1) := by
        rw [← Real.rpow_natCast, ← Real.rpow_mul hpos]
        norm_num
      have hneg : (-(-(y + 1)) ^ ((1 : ℝ) / 3)) ^ (3 : ℕ) =
          -((-(y + 1)) ^ ((1 : ℝ) / 3)) ^ (3 : ℕ) := by
        ring
      linarith

/-- Involução f(x) = (x + 2)/(x - 1): para todo x ≠ 1, f(x) ≠ 1 e f(f(x)) = x
(seção "Função inversa", Exemplo 3). -/
theorem involucao_fracao (x : ℝ) (hx : x ≠ 1) :
    (x + 2) / (x - 1) ≠ 1 ∧
    (((x + 2) / (x - 1)) + 2) / (((x + 2) / (x - 1)) - 1) = x := by
  have h1 : x - 1 ≠ 0 := sub_ne_zero.mpr hx
  have hne : (x + 2) / (x - 1) ≠ 1 := by
    intro heq
    have : x + 2 = x - 1 := by
      have := (div_eq_iff h1).mp heq
      linarith
    linarith
  refine ⟨hne, ?_⟩
  have h2 : (x + 2) / (x - 1) - 1 ≠ 0 := sub_ne_zero.mpr hne
  field_simp [h1, h2]
  ring

/-- Inversa de f(x) = e^(x - 2): f⁻¹(x) = ln x + 2 para x > 0, nos dois sentidos
(seção "Função inversa", Exemplo 4). -/
theorem inversa_exponencial (x : ℝ) :
    Real.log (Real.exp (x - 2)) + 2 = x := by
  rw [Real.log_exp]
  ring

/-- Segundo sentido da inversa exponencial: para x > 0, e^((ln x + 2) - 2) = x
(seção "Função inversa", Exemplo 4). -/
theorem inversa_exponencial_dir (x : ℝ) (hx : 0 < x) :
    Real.exp ((Real.log x + 2) - 2) = x := by
  have : Real.log x + 2 - 2 = Real.log x := by ring
  rw [this, Real.exp_log hx]

/-- Inversa de f(x) = √(x - 1) (x ≥ 1): f⁻¹(x) = x² + 1 (x ≥ 0), nos dois sentidos
(seção "Função inversa", Exemplo 5). -/
theorem inversa_raiz_esq (x : ℝ) (hx : 1 ≤ x) :
    (Real.sqrt (x - 1)) ^ 2 + 1 = x := by
  rw [Real.sq_sqrt (by linarith)]
  ring

/-- Segundo sentido da inversa da raiz: exige x ≥ 0 (seção "Função inversa", Exemplo 5). -/
theorem inversa_raiz_dir (x : ℝ) (hx : 0 ≤ x) :
    Real.sqrt ((x ^ 2 + 1) - 1) = x := by
  have : x ^ 2 + 1 - 1 = x ^ 2 := by ring
  rw [this, Real.sqrt_sq hx]

/-! ## Funções pares e ímpares -/

/-- f(x) = x² + 4 é par (seção "Funções pares e ímpares", Exemplo 1). -/
theorem par_quadratica (x : ℝ) : (-x) ^ 2 + 4 = x ^ 2 + 4 := by
  ring

/-- f(x) = x³ - 2x é ímpar (seção "Funções pares e ímpares", Exemplo 2). -/
theorem impar_cubica (x : ℝ) : (-x) ^ 3 - 2 * (-x) = -(x ^ 3 - 2 * x) := by
  ring

/-- f(x) = x² + x não é par nem ímpar (seção "Funções pares e ímpares", Exemplo 3). -/
theorem nem_par_nem_impar :
    (¬ ∀ x : ℝ, (-x) ^ 2 + (-x) = x ^ 2 + x) ∧
    (¬ ∀ x : ℝ, (-x) ^ 2 + (-x) = -(x ^ 2 + x)) := by
  constructor
  · intro h
    have := h 1
    norm_num at this
  · intro h
    have := h 1
    norm_num at this

/-- cos x é par e sin x é ímpar (seção "Funções pares e ímpares", Exemplos 4 e 5). -/
theorem paridade_trig (x : ℝ) :
    Real.cos (-x) = Real.cos x ∧ Real.sin (-x) = -Real.sin x :=
  ⟨Real.cos_neg x, Real.sin_neg x⟩

/-! ## Funções por partes e módulo -/

/-- Para x > 1, |x² - 1| / (x + 1) = x - 1 (seção "Funções por partes", Exemplo 5). -/
theorem modulo_simplificacao_maior (x : ℝ) (hx : 1 < x) :
    |x ^ 2 - 1| / (x + 1) = x - 1 := by
  have hpos : 0 < x ^ 2 - 1 := by nlinarith
  have hden : x + 1 ≠ 0 := by linarith
  rw [abs_of_pos hpos]
  field_simp [hden]
  ring

/-- Para -1 < x < 1, |x² - 1| / (x + 1) = 1 - x (seção "Funções por partes", Exemplo 5). -/
theorem modulo_simplificacao_meio (x : ℝ) (h1 : -1 < x) (h2 : x < 1) :
    |x ^ 2 - 1| / (x + 1) = 1 - x := by
  have hneg : x ^ 2 - 1 < 0 := by nlinarith
  have hden : x + 1 ≠ 0 := by linarith
  rw [abs_of_neg hneg]
  field_simp [hden]
  ring

/-- Para x < -1, |x² - 1| / (x + 1) = x - 1 (seção "Funções por partes", Exemplo 5). -/
theorem modulo_simplificacao_menor (x : ℝ) (hx : x < -1) :
    |x ^ 2 - 1| / (x + 1) = x - 1 := by
  have hpos : 0 < x ^ 2 - 1 := by nlinarith
  have hden : x + 1 ≠ 0 := by linarith
  rw [abs_of_pos hpos]
  field_simp [hden]
  ring

/-! ## Famílias fundamentais -/

/-- Forma canônica da função quadrática ax² + bx + c (a ≠ 0), mostrando o vértice em
x_v = -b / (2a) (seção "Famílias fundamentais de funções no Cálculo"). -/
theorem quadratica_forma_canonica (a b c x : ℝ) (ha : a ≠ 0) :
    a * x ^ 2 + b * x + c = a * (x + b / (2 * a)) ^ 2 + (c - b ^ 2 / (4 * a)) := by
  field_simp [ha]
  ring

/-- Se a > 0, a função quadrática atinge mínimo global no vértice x_v = -b / (2a)
(seção "Famílias fundamentais de funções no Cálculo"). -/
theorem quadratica_minimo_vertice (a b c x : ℝ) (ha : 0 < a) :
    a * (-b / (2 * a)) ^ 2 + b * (-b / (2 * a)) + c ≤ a * x ^ 2 + b * x + c := by
  have h1 := quadratica_forma_canonica a b c x ha.ne'
  have h2 := quadratica_forma_canonica a b c (-b / (2 * a)) ha.ne'
  have hzero : -b / (2 * a) + b / (2 * a) = 0 := by ring
  rw [hzero] at h2
  have hsq : 0 ≤ (x + b / (2 * a)) ^ 2 := sq_nonneg _
  nlinarith

/-- Exponencial e logaritmo na base a > 0, a ≠ 1 são inversas entre si
(seção "Famílias fundamentais de funções no Cálculo"). -/
theorem log_exp_inversas {a : ℝ} (ha : 0 < a) (hne : a ≠ 1) :
    (∀ x : ℝ, Real.logb a (a ^ x) = x) ∧
    (∀ x : ℝ, 0 < x → a ^ (Real.logb a x) = x) := by
  constructor
  · intro x
    exact Real.logb_rpow ha hne
  · intro x hx
    exact Real.rpow_logb ha hne hx

end Provas.Funcoes
