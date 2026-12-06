import Mathlib

/-!
# Dízimas periódicas — a fração geratriz

Páginas: matematica-basica/dizimas.html e en/elementary-math/repeating-decimals.html.

Uma dízima com parte inteira I, anteperíodo A (a algarismos) e período P
(p algarismos, p ≥ 1) vale

  x = I + A/10^a + P/(10^a · (10^p − 1)),

porque o período repetido é a série geométrica P/10^(a+p) · (1 + 10^(−p) + …).
A conta da página (multiplicar por 10^(a+p) e por 10^a e subtrair) dá
(10^(a+p) − 10^a) · x = (I·10^(a+p) + A·10^p + P) − (I·10^a + A), que é o
"tudo até o fim do período, menos o que vem antes do período".
-/

namespace Provas.Dizimas

open Finset

/-! ## A série: o período repetido -/

/-- O bloco P repetido para sempre depois de a + p casas soma P/(10^a·(10^p − 1)). -/
theorem periodo_soma (P : ℝ) (a p : ℕ) (hp : 1 ≤ p) :
    HasSum (fun k : ℕ => P / 10 ^ a / 10 ^ (p * (k + 1))) (P / (10 ^ a * (10 ^ p - 1))) := by
  have h10 : (1 : ℝ) < 10 ^ p := one_lt_pow₀ (by norm_num) (by omega)
  have hr0 : (0 : ℝ) ≤ (1 / 10 ^ p) := by positivity
  have hr1 : (1 / 10 ^ p : ℝ) < 1 := by rw [div_lt_one (by positivity)]; exact h10
  have hg := hasSum_geometric_of_lt_one hr0 hr1
  have := hg.mul_left (P / 10 ^ a / 10 ^ p)
  convert this using 1
  · funext k
    rw [pow_mul, one_div_pow, pow_succ]
    field_simp
  · have hne : (10 : ℝ) ^ p - 1 ≠ 0 := by linarith
    field_simp

/-- O mesmo valor que a página obtém pela subtração: com x = I + A/10^a +
P/(10^a·(10^p − 1)), vale (10^(a+p) − 10^a)·x = (I·10^(a+p) + A·10^p + P) − (I·10^a + A). -/
theorem geratriz (I A P : ℝ) (a p : ℕ) (hp : 1 ≤ p) :
    (10 ^ (a + p) - 10 ^ a) * (I + A / 10 ^ a + P / (10 ^ a * (10 ^ p - 1))) =
      (I * 10 ^ (a + p) + A * 10 ^ p + P) - (I * 10 ^ a + A) := by
  have h10 : (1 : ℝ) < 10 ^ p := one_lt_pow₀ (by norm_num) (by omega)
  have hne : (10 : ℝ) ^ p - 1 ≠ 0 := by linarith
  have ha : (10 : ℝ) ^ a ≠ 0 := by positivity
  rw [pow_add]
  field_simp
  ring

/-! ## 0,999… = 1 -/

/-- 0,999… = 9/10 + 9/100 + 9/1000 + … = 1. -/
theorem noves : HasSum (fun k : ℕ => (9 : ℝ) / 10 ^ (k + 1)) 1 := by
  have := periodo_soma 9 0 1 le_rfl
  norm_num at this
  convert this using 1

/-- 0,4999… = 1/2: o decimal exato 0,5 tem uma segunda escrita. -/
theorem quatro_noves : (4 : ℝ) / 10 + 9 / (10 * (10 - 1)) = 1 / 2 := by norm_num

/-- A distância: para todo n, 1 − 0,99…9 (n noves) = 1/10^n, e 1/10^n fica menor
que qualquer número positivo quando n cresce. -/
theorem distancia (n : ℕ) : (1 : ℝ) - ∑ k ∈ range n, 9 / 10 ^ (k + 1) = 1 / 10 ^ n := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [sum_range_succ]
    have : (1 : ℝ) - (∑ k ∈ range n, 9 / 10 ^ (k + 1) + 9 / 10 ^ (n + 1)) =
        (1 - ∑ k ∈ range n, 9 / 10 ^ (k + 1)) - 9 / 10 ^ (n + 1) := by ring
    rw [this, ih]
    field_simp
    ring

theorem distancia_pequena (ε : ℝ) (hε : 0 < ε) : ∃ n : ℕ, (1 : ℝ) / 10 ^ n < ε := by
  obtain ⟨n, hn⟩ := exists_pow_lt_of_lt_one hε (by norm_num : (1 / 10 : ℝ) < 1)
  exact ⟨n, by simpa [one_div, inv_pow] using hn⟩

/-! ## Armadilhas -/

/-- 0,33 = 33/100 é menor que 1/3. -/
theorem arredondar_nao_e_igual : (33 : ℚ) / 100 < 1 / 3 := by norm_num

/-- 16/99 = 0,1616…, e não 0,1666… = 15/90 = 1/6. -/
theorem anteperiodo_muda : (16 : ℚ) / 99 ≠ 1 / 6 ∧ (16 - 1 : ℚ) / 90 = 1 / 6 := by norm_num

/-- π e √2 não são frações. -/
theorem pi_irracional : Irrational Real.pi := irrational_pi
theorem raiz2_irracional : Irrational (Real.sqrt 2) := irrational_sqrt_two

/-! ## Por que os restos se repetem -/

/-- Na divisão por d, o resto r de cada passo satisfaz r < d: só há d valores
(0 a d − 1), e, se o resto 0 não aparece, só d − 1. Por isso o período tem no
máximo d − 1 algarismos. -/
theorem resto_menor (n d : ℕ) (hd : 0 < d) : n % d < d := Nat.mod_lt n hd

/-! ## Números da página -/

/-- Geratrizes: 0,(3) = 1/3; 0,1(6) = 1/6; 0,(142857) = 1/7; 2,1(45) = 118/55;
0,58(3) = 7/12; 0,(7) = 7/9; 0,2(36) = 13/55. Cada uma pela fórmula
(tudo − antes)/(9…90…). -/
theorem ex_geratrizes :
    (3 - 0 : ℚ) / 9 = 1 / 3 ∧ (16 - 1 : ℚ) / 90 = 1 / 6 ∧ (142857 - 0 : ℚ) / 999999 = 1 / 7 ∧
      (2145 - 21 : ℚ) / 990 = 118 / 55 ∧ (583 - 58 : ℚ) / 900 = 7 / 12 ∧
      (7 - 0 : ℚ) / 9 = 7 / 9 ∧ (236 - 2 : ℚ) / 990 = 13 / 55 ∧ (9 - 0 : ℚ) / 9 = 1 := by
  norm_num

/-- Exemplo resolvido 2,1(45): 1000x − 10x = 2145,45… − 21,45… = 2124;
x = 2124/990 = 118/55 (MDC 18), e 118/55 = 2 + 8/55. -/
theorem ex_2_1_45 :
    (1000 : ℚ) - 10 = 990 ∧ (2145 : ℚ) - 21 = 2124 ∧ Nat.gcd 2124 990 = 18 ∧
      2124 / 18 = 118 ∧ 990 / 18 = 55 ∧ (118 : ℚ) / 55 = 2 + 8 / 55 := by
  refine ⟨by norm_num, by norm_num, by decide, by decide, by decide, by norm_num⟩

/-- O valor da série bate: 2 + 1/10 + 45/(10·99) = 118/55. -/
theorem ex_2_1_45_serie : (2 : ℚ) + 1 / 10 + 45 / (10 * 99) = 118 / 55 := by norm_num

/-- Exercício 3: 7/40 = 0,175; 5/12 = 0,41666…; 9/14 = 0,6428571…;
40 = 2³·5, 12 = 2²·3, 14 = 2·7. -/
theorem ex_exercicio3 :
    (7 : ℚ) / 40 = 175 / 1000 ∧ (5 : ℚ) / 12 = 41 / 100 + 6 / (100 * 9) ∧
      (9 : ℚ) / 14 = 6 / 10 + 428571 / (10 * 999999) ∧
      40 = 2 ^ 3 * 5 ∧ 12 = 2 ^ 2 * 3 ∧ 14 = 2 * 7 := by
  norm_num

/-- Exercício 4: 1/7 = 0,(142857) e 1/13 = 0,(076923): 6 algarismos; 10⁶ ≡ 1
nos dois casos, e nenhuma potência menor de 10 deixa resto 1. -/
theorem ex_exercicio4 :
    (1 : ℚ) / 7 = 142857 / 999999 ∧ (1 : ℚ) / 13 = 76923 / 999999 ∧
      10 ^ 6 % 7 = 1 ∧ 10 ^ 6 % 13 = 1 ∧
      (∀ k ∈ Finset.Icc 1 5, 10 ^ k % 7 ≠ 1) ∧ (∀ k ∈ Finset.Icc 1 5, 10 ^ k % 13 ≠ 1) := by
  refine ⟨by norm_num, by norm_num, by decide, by decide, by decide, by decide⟩

/-- Exercício 5: 1/3 + 2/3 = 1. -/
theorem ex_exercicio5 : (1 : ℚ) / 3 + 2 / 3 = 1 := by norm_num

/-- Conferência do exemplo: 118/55 = 2 + 8/55 e 8/55 = 0,1(45) = (145 − 1)/990;
na divisão de 8 por 55 os restos são 8, 25, 30, 25, 30… -/
theorem ex_conferencia :
    (8 : ℚ) / 55 = (145 - 1) / 990 ∧ 80 / 55 = 1 ∧ 80 % 55 = 25 ∧ 250 / 55 = 4 ∧
      250 % 55 = 30 ∧ 300 / 55 = 5 ∧ 300 % 55 = 25 ∧ 55 = 5 * 11 := by
  refine ⟨by norm_num, by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩

/-- Os exemplos dos nomes: 1/6 = 0,1(6); 1/3 = 0,(3); 3/8 = 0,375; e o
exercício 2: 1000x − 10x = 236 − 2 = 234, MDC(234, 990) = 18. -/
theorem ex_nomes_ex2 :
    (1 : ℚ) / 6 = (16 - 1) / 90 ∧ (1 : ℚ) / 3 = 3 / 9 ∧ (3 : ℚ) / 8 = 375 / 1000 ∧
      Nat.gcd 234 990 = 18 ∧ 234 / 18 = 13 ∧ 990 / 18 = 55 := by
  refine ⟨by norm_num, by norm_num, by norm_num, by decide, by decide, by decide⟩

/-- A série de 0,999…: (9/10)/(1 − 1/10) = 1; e 1 − 0,999 = 0,001. -/
theorem ex_noves_pg : ((9 : ℚ) / 10) / (1 - 1 / 10) = 1 ∧ (1 : ℚ) - 999 / 1000 = 1 / 1000 := by
  norm_num

end Provas.Dizimas
