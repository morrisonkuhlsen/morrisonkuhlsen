import Mathlib

/-!
# Produtos notáveis

Identidades algébricas que o site afirma valerem para quaisquer números.
Valem em qualquer anel comutativo, o que inclui inteiros, racionais e reais.

Páginas: /binomio-quadrado/, /binomial-squared/, matematica-basica/produtos-notaveis.html
e en/elementary-math/special-products.html.
-/

namespace Provas.ProdutosNotaveis

/-- Binômio ao quadrado: (a + b)² = a² + 2ab + b².
Página: /binomio-quadrado/ (e matematica-basica/produtos-notaveis.html). -/
theorem binomio_quadrado {R : Type*} [CommRing R] (a b : R) :
    (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by
  ring

/-- Quadrado da diferença: (a − b)² = a² − 2ab + b².
Página: /binomio-quadrado/ (e matematica-basica/produtos-notaveis.html). -/
theorem quadrado_diferenca {R : Type*} [CommRing R] (a b : R) :
    (a - b) ^ 2 = a ^ 2 - 2 * a * b + b ^ 2 := by
  ring

/-- Produto da soma pela diferença: (a + b)(a − b) = a² − b².
Página: /binomio-quadrado/ (e matematica-basica/produtos-notaveis.html). -/
theorem soma_vezes_diferenca {R : Type*} [CommRing R] (a b : R) :
    (a + b) * (a - b) = a ^ 2 - b ^ 2 := by
  ring

/-- Cubo da soma: (a + b)³ = a³ + 3a²b + 3ab² + b³.
Página: /binomio-quadrado/ (Exercício resolvido e Exemplo 4). -/
theorem cubo_soma {R : Type*} [CommRing R] (a b : R) :
    (a + b) ^ 3 = a ^ 3 + 3 * a ^ 2 * b + 3 * a * b ^ 2 + b ^ 3 := by
  ring

/-- Soma de cubos em função da soma e do produto: a³ + b³ = (a + b)³ − 3ab(a + b).
Página: /binomio-quadrado/ (Exercício resolvido). -/
theorem soma_cubos_por_soma_produto {R : Type*} [CommRing R] (a b : R) :
    a ^ 3 + b ^ 3 = (a + b) ^ 3 - 3 * a * b * (a + b) := by
  ring

/-- Fatoração da soma de cubos: a³ + b³ = (a + b)(a² − ab + b²).
Página: /binomio-quadrado/ (Exemplo 11). -/
theorem soma_cubos_fatorada {R : Type*} [CommRing R] (a b : R) :
    a ^ 3 + b ^ 3 = (a + b) * (a ^ 2 - a * b + b ^ 2) := by
  ring

/-- Exercício resolvido: se a + b = 1 e a² + b² = 2 em ℝ, então ab = −1/2 e a³ + b³ = 5/2.
Página: /binomio-quadrado/ (Exercício resolvido). -/
theorem exercicio_soma_cubos {a b : ℝ} (h1 : a + b = 1) (h2 : a ^ 2 + b ^ 2 = 2) :
    a * b = -(1 / 2 : ℝ) ∧ a ^ 3 + b ^ 3 = (5 / 2 : ℝ) := by
  have hab : a * b = -(1 / 2 : ℝ) := by
    have hsq : (a + b) ^ 2 = a ^ 2 + b ^ 2 + 2 * (a * b) := by ring
    rw [h1, h2] at hsq
    linarith
  refine ⟨hab, ?_⟩
  have hcub : a ^ 3 + b ^ 3 = (a + b) ^ 3 - 3 * (a * b) * (a + b) := by ring
  rw [h1, hab] at hcub
  linarith

/-- Relações de Girard (Viète) no grau 2: (x − r₁)(x − r₂) = x² − (r₁ + r₂)x + r₁r₂.
Página: /binomio-quadrado/ (Relações de Girard). -/
theorem relacoes_girard_grau2 {R : Type*} [CommRing R] (x r₁ r₂ : R) :
    (x - r₁) * (x - r₂) = x ^ 2 - (r₁ + r₂) * x + r₁ * r₂ := by
  ring

/-- Completar quadrados: x² + bx = (x + b/2)² − (b/2)² para todo x, b ∈ ℝ.
Página: /binomio-quadrado/ (Casos de uso no Cálculo). -/
theorem completar_quadrado (x b : ℝ) :
    x ^ 2 + b * x = (x + b / 2) ^ 2 - (b / 2) ^ 2 := by
  ring

/-- Diferença entre quadrado da soma e quadrado da diferença: (a + b)² − (a − b)² = 4ab.
No Exemplo 5, com a = 3x e b = 1, resulta em 12x.
Página: /binomio-quadrado/ (Exemplo 5). -/
theorem diferenca_quadrados_conjugados {R : Type*} [CommRing R] (a b : R) :
    (a + b) ^ 2 - (a - b) ^ 2 = 4 * a * b := by
  ring

/-- Quando vale (a + b)² = a² + b² em ℝ: se e somente se a = 0 ou b = 0.
Página: /binomio-quadrado/ (O erro mais comum). -/
theorem erro_comum_soma_quadrados (a b : ℝ) :
    (a + b) ^ 2 = a ^ 2 + b ^ 2 ↔ a = 0 ∨ b = 0 := by
  constructor
  · intro h
    have hmul : a * b = 0 := by linarith [binomio_quadrado a b]
    exact mul_eq_zero.mp hmul
  · rintro (rfl | rfl) <;> ring

/-- Identidades dos Exemplos 6 a 12 de fatoração algébrica.
Página: /binomio-quadrado/ (Fatoração algébrica). -/
theorem fatoracoes_exemplos {R : Type*} [CommRing R] (x : R) :
    6 * x ^ 2 + 9 * x = 3 * x * (2 * x + 3) ∧
    x ^ 2 + 10 * x + 25 = (x + 5) ^ 2 ∧
    4 * x ^ 2 - 49 = (2 * x + 7) * (2 * x - 7) ∧
    x ^ 2 - 7 * x + 12 = (x - 3) * (x - 4) ∧
    2 * x ^ 2 + 7 * x + 3 = (2 * x + 1) * (x + 3) ∧
    x ^ 3 + 8 = (x + 2) * (x ^ 2 - 2 * x + 4) ∧
    3 * x ^ 3 - 12 * x = 3 * x * (x + 2) * (x - 2) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;> ring

/-! ## Lição "Produtos Notáveis e Fatoração"

Página: matematica-basica/produtos-notaveis.html (em inglês,
en/elementary-math/special-products.html). -/

/-- Quadrado de um número de dois algarismos: (10t + u)² = 100t² + 20tu + u².
Página: matematica-basica/produtos-notaveis.html (Contas de cabeça). -/
theorem quadrado_dois_algarismos {R : Type*} [CommRing R] (t u : R) :
    (10 * t + u) ^ 2 = 100 * t ^ 2 + 20 * t * u + u ^ 2 := by
  ring

/-- Vizinhos de um número redondo: (10t − u)(10t + u) = (10t)² − u².
Página: matematica-basica/produtos-notaveis.html (Contas de cabeça). -/
theorem vizinhos_numero_redondo {R : Type*} [CommRing R] (t u : R) :
    (10 * t - u) * (10 * t + u) = (10 * t) ^ 2 - u ^ 2 := by
  ring

/-- As contas de cabeça da página e do exercício 3: 49 × 51 = 2499, 31² = 961, 39 × 41 = 1599.
Página: matematica-basica/produtos-notaveis.html (Contas de cabeça, exercício 3). -/
theorem contas_de_cabeca :
    (49 : ℤ) * 51 = 50 ^ 2 - 1 ^ 2 ∧ (50 : ℤ) ^ 2 - 1 ^ 2 = 2499 ∧
    (31 : ℤ) ^ 2 = 900 + 60 + 1 ∧ (900 + 60 + 1 : ℤ) = 961 ∧
    (39 : ℤ) * 41 = 40 ^ 2 - 1 ∧ (40 : ℤ) ^ 2 - 1 = 1599 := by
  norm_num

/-- As quatro fatorações da seção "O caminho de volta".
Página: matematica-basica/produtos-notaveis.html (Fatoração). -/
theorem fatoracoes_da_licao {R : Type*} [CommRing R] (x : R) :
    6 * x ^ 2 + 9 * x = 3 * x * (2 * x + 3) ∧
    x ^ 2 - 49 = (x + 7) * (x - 7) ∧
    x ^ 2 + 6 * x + 9 = (x + 3) ^ 2 ∧
    x ^ 2 - 5 * x + 6 = (x - 2) * (x - 3) := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

/-- O quadrado de 2x é 4x², não 2x².
Página: matematica-basica/produtos-notaveis.html (Cuidados, exercício 2). -/
theorem quadrado_de_2x {R : Type*} [CommRing R] (x : R) : (2 * x) ^ 2 = 4 * x ^ 2 := by
  ring

/-- Quando vale (a − b)² = a² − b² em ℝ: só se b = 0 ou a = b.
Página: matematica-basica/produtos-notaveis.html (Cuidados). -/
theorem erro_quadrado_diferenca (a b : ℝ) :
    (a - b) ^ 2 = a ^ 2 - b ^ 2 ↔ b = 0 ∨ a = b := by
  constructor
  · intro h
    have h2 : b * (b - a) = 0 := by linarith [h]
    rcases mul_eq_zero.mp h2 with hb | hb
    · exact Or.inl hb
    · exact Or.inr (by linarith)
  · rintro (rfl | rfl) <;> ring

/-- Uma soma de quadrados como x² + 4 não vira produto (x + r)(x + s) com r, s reais.
Página: matematica-basica/produtos-notaveis.html (Cuidados). -/
theorem soma_quadrados_nao_fatora :
    ¬ ∃ r s : ℝ, ∀ x : ℝ, x ^ 2 + 4 = (x + r) * (x + s) := by
  rintro ⟨r, s, h⟩
  have := h (-r)
  nlinarith [sq_nonneg r]

/-- Respostas dos exercícios 1, 2 e 4.
Página: matematica-basica/produtos-notaveis.html (Teste você mesmo). -/
theorem exercicios_expandir_fatorar {R : Type*} [CommRing R] (x : R) :
    (x + 4) ^ 2 = x ^ 2 + 8 * x + 16 ∧
    (2 * x - 3) ^ 2 = 4 * x ^ 2 - 12 * x + 9 ∧
    x ^ 2 - 25 = (x + 5) * (x - 5) ∧
    4 * x ^ 2 + 4 * x + 1 = (2 * x + 1) ^ 2 := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;> ring

/-- Exercício 5: (x² − 9)/(x + 3) = x − 3 para x ≠ −3.
Página: matematica-basica/produtos-notaveis.html (Teste você mesmo). -/
theorem exercicio_simplificar (x : ℝ) (hx : x ≠ -3) : (x ^ 2 - 9) / (x + 3) = x - 3 := by
  have h : x + 3 ≠ 0 := fun h0 => hx (by linarith)
  rw [div_eq_iff h]
  ring

/-- Atalho da soma dos quadrados dos desvios: com n ≥ 1 valores e média x̄ = (Σxᵢ)/n,
Σ(xᵢ − x̄)² = Σxᵢ² − n·x̄².
Página: matematica-basica/produtos-notaveis.html (Na estatística). -/
theorem atalho_soma_quadrados {ι : Type*} (s : Finset ι) (x : ι → ℝ) (hs : s.Nonempty) :
    ∑ i ∈ s, (x i - (∑ j ∈ s, x j) / s.card) ^ 2
      = ∑ i ∈ s, x i ^ 2 - s.card * ((∑ j ∈ s, x j) / s.card) ^ 2 := by
  set m := (∑ j ∈ s, x j) / s.card with hm
  have hn : (s.card : ℝ) ≠ 0 := by exact_mod_cast hs.card_pos.ne'
  have hsum : ∑ j ∈ s, x j = s.card * m := by rw [hm]; field_simp
  have hexp : ∀ i ∈ s, (x i - m) ^ 2 = x i ^ 2 - 2 * m * x i + m ^ 2 := fun i _ => by ring
  rw [Finset.sum_congr rfl hexp, Finset.sum_add_distrib, Finset.sum_sub_distrib,
    ← Finset.mul_sum, hsum, Finset.sum_const, nsmul_eq_mul]
  ring

/-- Dividindo por n (população): a variância é a média dos quadrados menos o quadrado da média.
Página: matematica-basica/produtos-notaveis.html (Na estatística). -/
theorem variancia_populacional_atalho {ι : Type*} (s : Finset ι) (x : ι → ℝ) (hs : s.Nonempty) :
    (∑ i ∈ s, (x i - (∑ j ∈ s, x j) / s.card) ^ 2) / s.card
      = (∑ i ∈ s, x i ^ 2) / s.card - ((∑ j ∈ s, x j) / s.card) ^ 2 := by
  have hn : (s.card : ℝ) ≠ 0 := by exact_mod_cast hs.card_pos.ne'
  rw [atalho_soma_quadrados s x hs]
  field_simp

/-- Os exemplos numéricos do atalho: 2, 4, 6 (Σ(x − 4)² = 8 = 56 − 3·4²) e o exercício 6
com 1, 3, 5, 7 (Σ(x − 4)² = 20 = 84 − 4·4²).
Página: matematica-basica/produtos-notaveis.html (Na estatística, exercício 6). -/
theorem atalho_exemplos :
    ((2 : ℚ) - 4) ^ 2 + (4 - 4) ^ 2 + (6 - 4) ^ 2 = 8 ∧
    (2 : ℚ) ^ 2 + 4 ^ 2 + 6 ^ 2 - 3 * 4 ^ 2 = 8 ∧
    ((1 : ℚ) - 4) ^ 2 + (3 - 4) ^ 2 + (5 - 4) ^ 2 + (7 - 4) ^ 2 = 20 ∧
    (1 : ℚ) ^ 2 + 3 ^ 2 + 5 ^ 2 + 7 ^ 2 - 4 * 4 ^ 2 = 20 := by
  norm_num

end Provas.ProdutosNotaveis
