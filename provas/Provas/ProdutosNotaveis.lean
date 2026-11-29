import Mathlib

/-!
# Produtos notáveis

Identidades algébricas que o site afirma valerem para quaisquer números.
Valem em qualquer anel comutativo, o que inclui inteiros, racionais e reais.

Páginas: /binomio-quadrado/, /binomial-squared/ e matematica-basica/produtos-notaveis.html.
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

end Provas.ProdutosNotaveis
