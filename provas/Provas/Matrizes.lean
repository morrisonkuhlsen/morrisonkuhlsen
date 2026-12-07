import Mathlib

/-!
# Matrizes

Páginas: matematica-basica/matrizes.html e en/elementary-math/matrices.html.
-/

namespace Provas.Matrizes

open Matrix

/-! ## Identidade e ordem do produto -/

/-- A identidade não muda nada: A · I = I · A = A (A quadrada). -/
theorem identidade {n : ℕ} (A : Matrix (Fin n) (Fin n) ℝ) : A * 1 = A ∧ 1 * A = A :=
  ⟨Matrix.mul_one A, Matrix.one_mul A⟩

/-- Exercício 3 e o exemplo "AB ≠ BA": B = (0 1 / 1 0) troca as colunas de A
(em AB) e as linhas de A (em BA). -/
theorem ab : !![(1 : ℤ), 2; 3, 4] * !![0, 1; 1, 0] = !![2, 1; 4, 3] := by
  simp
theorem ba : !![(0 : ℤ), 1; 1, 0] * !![1, 2; 3, 4] = !![3, 4; 1, 2] := by
  simp
theorem ab_ne_ba : !![(1 : ℤ), 2; 3, 4] * !![0, 1; 1, 0] ≠ !![0, 1; 1, 0] * !![1, 2; 3, 4] := by
  rw [ab, ba]; intro h; have := congrFun (congrFun h 0) 0; simp at this

/-! ## (A + B)² -/

/-- Sempre: (A + B)² = A² + AB + BA + B². -/
theorem quadrado_soma {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    (A + B) ^ 2 = A ^ 2 + A * B + B * A + B ^ 2 := by noncomm_ring

/-- A fórmula dos números, A² + 2AB + B², vale exatamente quando AB = BA. -/
theorem quadrado_soma_iff {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    (A + B) ^ 2 = A ^ 2 + 2 • (A * B) + B ^ 2 ↔ A * B = B * A := by
  rw [quadrado_soma]
  constructor
  · intro h
    rw [two_smul] at h
    have h2 : A * B + B * A = A * B + A * B := by
      have := congrArg (fun M => M - A ^ 2 - B ^ 2) h
      convert this using 1 <;> abel
    exact (add_left_cancel h2).symm
  · intro h; rw [two_smul, ← h]; abel

/-- Contraexemplo com as matrizes do exercício 3. -/
theorem quadrado_falha :
    (!![(1 : ℤ), 2; 3, 4] + !![0, 1; 1, 0]) ^ 2 ≠
      !![(1 : ℤ), 2; 3, 4] ^ 2 + 2 • (!![(1 : ℤ), 2; 3, 4] * !![0, 1; 1, 0]) + !![(0 : ℤ), 1; 1, 0] ^ 2 := by
  intro h
  have := congrFun (congrFun h 0) 0
  simp [sq, Matrix.add_apply] at this

/-! ## Determinante e inversa 2 × 2 -/

/-- Com ad − bc ≠ 0, a matriz (1/(ad − bc))·(d −b / −c a) é inversa dos dois lados. -/
theorem inversa (a b c d : ℝ) (h : a * d - b * c ≠ 0) :
    !![a, b; c, d] * !![d / (a * d - b * c), -b / (a * d - b * c); -c / (a * d - b * c), a / (a * d - b * c)] = 1 ∧
    !![d / (a * d - b * c), -b / (a * d - b * c); -c / (a * d - b * c), a / (a * d - b * c)] * !![a, b; c, d] = 1 := by
  have h1 : d * a - b * c ≠ 0 := by intro e; apply h; linarith
  have h2 : -(c * b) + a * d ≠ 0 := by intro e; apply h; linarith
  constructor <;>
  · rw [Matrix.mul_fin_two, Matrix.one_fin_two]
    ext i j; fin_cases i <;> fin_cases j <;> simp <;>
      first | linear_combination mul_inv_cancel₀ h2 | (field_simp; ring)

/-- Com ad − bc = 0 não há inversa: nenhuma B dá A · B = I. -/
theorem sem_inversa (a b c d : ℝ) (h : a * d - b * c = 0) (B : Matrix (Fin 2) (Fin 2) ℝ) :
    !![a, b; c, d] * B ≠ 1 := by
  intro hB
  have := congrArg Matrix.det hB
  rw [Matrix.det_mul, Matrix.det_one, Matrix.det_fin_two_of, h, zero_mul] at this
  exact zero_ne_one this

/-- Determinante zero: uma linha é a outra multiplicada por um número. -/
theorem linhas_proporcionais (a b c d : ℝ) (h : a * d - b * c = 0) :
    (∃ k : ℝ, a = k * c ∧ b = k * d) ∨ (∃ k : ℝ, c = k * a ∧ d = k * b) := by
  by_cases hc : c = 0
  · by_cases hd : d = 0
    · right; exact ⟨0, by simp [hc], by simp [hd]⟩
    · left; refine ⟨b / d, ?_, ?_⟩
      · subst hc; field_simp; nlinarith [h]
      · field_simp
  · left; refine ⟨a / c, ?_, ?_⟩
    · field_simp
    · field_simp; linarith

/-! ## Exemplos da página -/

/-- Pedidos × preços: (2 1 0 / 1 3 2) · (4, 5, 7) = (13, 33); o terceiro pedido (0 2 1) dá 17. -/
theorem pedidos :
    (2 * 4 + 1 * 5 + 0 * 7 : ℤ) = 13 ∧ (1 * 4 + 3 * 5 + 2 * 7 : ℤ) = 33 ∧ (0 * 4 + 2 * 5 + 1 * 7 : ℤ) = 17 := by
  norm_num

/-- Exemplo resolvido: o sistema 2x + y = 5, 5x + 3y = 13 pela inversa. -/
theorem exemplo_det : (2 : ℝ) * 3 - 1 * 5 = 1 := by norm_num
theorem exemplo_inversa : !![(2 : ℝ), 1; 5, 3] * !![3, -1; -5, 2] = 1 := by
  rw [Matrix.mul_fin_two, Matrix.one_fin_two]; norm_num
theorem exemplo_solucao : (3 * 5 + (-1) * 13 : ℝ) = 2 ∧ ((-5) * 5 + 2 * 13 : ℝ) = 1 := by norm_num
/-- Com o lado direito (6, 16), a mesma inversa dá (2, 2). -/
theorem exemplo_outro_lado : (3 * 6 - 16 : ℝ) = 2 ∧ (-5 * 6 + 2 * 16 : ℝ) = 2 ∧
    (2 * 2 + 2 : ℝ) = 6 ∧ (5 * 2 + 3 * 2 : ℝ) = 16 := by norm_num
theorem exemplo_sistema (x y : ℝ) : (2 * x + y = 5 ∧ 5 * x + 3 * y = 13) ↔ (x = 2 ∧ y = 1) := by
  constructor
  · rintro ⟨h1, h2⟩; constructor <;> linarith
  · rintro ⟨rfl, rfl⟩; norm_num

/-- Regressão: com X = (1 1 / 1 2 / 1 3) e y = (2, 3, 5), XᵀX = (3 6 / 6 14) e Xᵀy = (10, 23). -/
theorem normais :
    (1 * 1 + 1 * 1 + 1 * 1 : ℝ) = 3 ∧ (1 * 1 + 1 * 2 + 1 * 3 : ℝ) = 6 ∧ (1 * 1 + 2 * 2 + 3 * 3 : ℝ) = 14 ∧
    (1 * 2 + 1 * 3 + 1 * 5 : ℝ) = 10 ∧ (1 * 2 + 2 * 3 + 3 * 5 : ℝ) = 23 := by norm_num
theorem normais_inversa : !![(3 : ℝ), 6; 6, 14] * !![14 / 6, -1; -1, 1 / 2] = 1 := by
  rw [Matrix.mul_fin_two, Matrix.one_fin_two]; norm_num
theorem normais_solucao : (14 / 6 * 10 + (-1) * 23 : ℝ) = 1 / 3 ∧ ((-1) * 10 + 1 / 2 * 23 : ℝ) = 3 / 2 := by
  norm_num

/-! ## Exercícios -/

theorem ex2 : !![(1 : ℤ), 2; 3, 4] * !![5, 6; 7, 8] = !![19, 22; 43, 50] := by
  simp
theorem ex4 : !![(3 : ℝ), 1; 4, 2] * !![1, -1 / 2; -2, 3 / 2] = 1 ∧
    !![(1 : ℝ), -1 / 2; -2, 3 / 2] * !![3, 1; 4, 2] = 1 := by
  constructor <;> (rw [Matrix.mul_fin_two, Matrix.one_fin_two]; norm_num)
theorem ex5 : (2 : ℝ) * 2 - 4 * 1 = 0 := by norm_num

/-! ## Versões gerais (de antes desta revisão): a inversa em qualquer corpo, o
determinante 2 × 2 e um par que não comuta -/

/-- A inversa 2 × 2: se ad − bc ≠ 0, a matriz
(1/(ad − bc)) · [[d, −b], [−c, a]] desfaz A pelos dois lados.
A hipótese ad − bc ≠ 0 é a que a página chama de "quando existe". -/
theorem inversa_2x2 {K : Type*} [Field K] (a b c d : K) (h : a * d - b * c ≠ 0) :
    !![a, b; c, d] * ((a * d - b * c)⁻¹ • !![d, -b; -c, a]) = 1 ∧
    ((a * d - b * c)⁻¹ • !![d, -b; -c, a]) * !![a, b; c, d] = 1 := by
  -- O mesmo caminho da página: A vezes [[d, −b], [−c, a]] dá (ad − bc)·I,
  -- e o fator 1/(ad − bc) cancela o determinante.
  have hAB : !![a, b; c, d] * !![d, -b; -c, a] =
      (a * d - b * c) • (1 : Matrix (Fin 2) (Fin 2) K) := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two] <;> ring
  have hBA : !![d, -b; -c, a] * !![a, b; c, d] =
      (a * d - b * c) • (1 : Matrix (Fin 2) (Fin 2) K) := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two] <;> ring
  constructor
  · rw [Matrix.mul_smul, hAB, smul_smul, inv_mul_cancel₀ h, one_smul]
  · rw [Matrix.smul_mul, hBA, smul_smul, inv_mul_cancel₀ h, one_smul]

/-- O determinante 2 × 2 é ad − bc. -/
theorem det_2x2 {R : Type*} [CommRing R] (a b c d : R) :
    (!![a, b; c, d]).det = a * d - b * c := by
  simp [Matrix.det_fin_two]

/-- A ordem importa: existem matrizes 2 × 2 com AB ≠ BA. -/
theorem produto_nao_comuta :
    ∃ A B : Matrix (Fin 2) (Fin 2) ℤ, A * B ≠ B * A := by
  refine ⟨!![0, 1; 0, 0], !![0, 0; 1, 0], ?_⟩
  decide

end Provas.Matrizes
