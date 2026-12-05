import Mathlib
import Provas.LimiteFormal

/-!
# Limite — chegar perto sem chegar

Páginas: calculo/limite.html e en/calculus/limit.html.

Os limites da página, os critérios do desafio do ε (o maior δ do buraco, o δ = π
de sen x / x com ε = 1, nenhum δ no salto) e as respostas dos exercícios.
"x → a" é o filtro `𝓝[≠] a` (x perto de a, com x ≠ a), que é a definição
ε-δ da página (ver `Provas.LimiteFormal.lim_iff_tendsto`).

O maior δ de sen x / x para ε < 1 (a raiz de sen δ / δ = 1 − ε) é um valor
numérico: foi conferido por bisseção em BigFloat e por força bruta, não aqui.
-/

open Filter Topology Real

namespace Provas.Limite

open Provas.LimiteFormal (Serve)

/-! ## Aproximando dos dois lados -/

/-- /calculo/limite.html#aproximar — (x² − 1)/(x − 1) → 2 quando x → 1. -/
theorem lim_buraco : Tendsto (fun x : ℝ => (x ^ 2 - 1) / (x - 1)) (𝓝[≠] 1) (𝓝 2) := by
  have h : Tendsto (fun x : ℝ => x + 1) (𝓝[≠] 1) (𝓝 2) := by
    exact ((by fun_prop : Continuous fun x : ℝ => x + 1).tendsto' 1 2
      (by norm_num)).mono_left nhdsWithin_le_nhds
  refine h.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with x hx
  have hx1 : x - 1 ≠ 0 := sub_ne_zero.mpr hx
  rw [eq_div_iff hx1]
  ring

/-- /calculo/limite.html#aproximar — para x ≠ 1, (x² − 1)/(x − 1) = x + 1. -/
theorem buraco_simplifica (x : ℝ) (hx : x ≠ 1) : (x ^ 2 - 1) / (x - 1) = x + 1 := by
  have hx1 : x - 1 ≠ 0 := sub_ne_zero.mpr hx
  rw [div_eq_iff hx1]
  ring

/-- /calculo/limite.html#aproximar — sen x / x → 1 quando x → 0. -/
theorem lim_sinc : Tendsto (fun x : ℝ => sin x / x) (𝓝[≠] 0) (𝓝 1) :=
  Real.tendsto_sin_div_nhdsNE_zero

/-- /calculo/limite.html#quando — x/|x| → −1 pela esquerda. -/
theorem salto_esquerda : Tendsto (fun x : ℝ => x / |x|) (𝓝[<] 0) (𝓝 (-1)) := by
  refine tendsto_const_nhds.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with x hx
  have hx : x < 0 := hx
  rw [abs_of_neg hx, div_neg_self hx.ne]

/-- /calculo/limite.html#quando — x/|x| → 1 pela direita. -/
theorem salto_direita : Tendsto (fun x : ℝ => x / |x|) (𝓝[>] 0) (𝓝 1) := by
  refine tendsto_const_nhds.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with x hx
  have hx : 0 < x := hx
  rw [abs_of_pos hx, div_self hx.ne']

theorem esq_sub : Set.Iio (0 : ℝ) ⊆ {0}ᶜ := fun _ hx => (Set.mem_Iio.mp hx).ne
theorem dir_sub : Set.Ioi (0 : ℝ) ⊆ {0}ᶜ := fun _ hx => (Set.mem_Ioi.mp hx).ne'

/-- /calculo/limite.html#quando — o limite de x/|x| em 0 não existe. -/
theorem salto_sem_limite (L : ℝ) : ¬ Tendsto (fun x : ℝ => x / |x|) (𝓝[≠] 0) (𝓝 L) := by
  intro h
  have hl := h.mono_left (nhdsWithin_mono _ esq_sub)
  have hr := h.mono_left (nhdsWithin_mono _ dir_sub)
  have e1 : L = -1 := tendsto_nhds_unique hl salto_esquerda
  have e2 : L = 1 := tendsto_nhds_unique hr salto_direita
  linarith

/-- x² vai a 0 por valores positivos quando x → 0 com x ≠ 0. -/
theorem sq_tende_zero_pos : Tendsto (fun x : ℝ => x ^ 2) (𝓝[≠] 0) (𝓝[>] 0) := by
  refine tendsto_nhdsWithin_iff.mpr ⟨?_, ?_⟩
  · have := ((continuous_pow 2).tendsto (0 : ℝ)).mono_left (nhdsWithin_le_nhds (s := {0}ᶜ))
    simpa using this
  · filter_upwards [self_mem_nhdsWithin] with x hx
    exact lt_of_le_of_ne (sq_nonneg x) (Ne.symm (pow_ne_zero 2 hx))

/-- /calculo/limite.html#quando — 1/x² → ∞ quando x → 0. -/
theorem lim_explosao : Tendsto (fun x : ℝ => 1 / x ^ 2) (𝓝[≠] 0) atTop := by
  simp only [one_div]
  exact tendsto_inv_nhdsGT_zero.comp sq_tende_zero_pos

/-- /calculo/limite.html#aproximar — os números do texto de 1/x²:
com h = 0,01, f = 1/0,0001 = 10.000; com h = 0,0001, 100 milhões. -/
theorem explosao_numeros : (1 : ℝ) / (0.01 : ℝ) ^ 2 = 10000 ∧ (1 : ℝ) / (0.0001 : ℝ) ^ 2 = 100000000 := by
  norm_num

/-- Uma sequência que vai a 0 por valores positivos, com sen(1/uₙ) fixo:
uₙ = 1/(c + n·2π), com c > 0. -/
theorem seq_tende (c : ℝ) (hc : 0 < c) :
    Tendsto (fun n : ℕ => 1 / (c + n * (2 * π))) atTop (𝓝[≠] 0) := by
  have hinf : Tendsto (fun n : ℕ => c + n * (2 * π)) atTop atTop :=
    tendsto_atTop_add_const_left _ _
      (tendsto_natCast_atTop_atTop.atTop_mul_const (by positivity))
  refine tendsto_nhdsWithin_iff.mpr ⟨?_, ?_⟩
  · simp only [one_div]
    exact tendsto_inv_atTop_zero.comp hinf
  · filter_upwards with n
    have : 0 < c + n * (2 * π) := by positivity
    exact (one_div_pos.mpr this).ne'

/-- /calculo/limite.html#quando — o limite de sen(1/x) em 0 não existe:
perto de 0 há pontos onde ela vale 1 e pontos onde vale −1. -/
theorem oscila_sem_limite (L : ℝ) : ¬ Tendsto (fun x : ℝ => sin (1 / x)) (𝓝[≠] 0) (𝓝 L) := by
  intro h
  have h1 := h.comp (seq_tende (π / 2) (by positivity))
  have h2 := h.comp (seq_tende (π / 2 + π) (by positivity))
  have c1 : (fun x : ℝ => sin (1 / x)) ∘ (fun n : ℕ => 1 / (π / 2 + n * (2 * π))) = fun _ => 1 := by
    funext n
    simp only [Function.comp, one_div_one_div, Real.sin_add_nat_mul_two_pi, Real.sin_pi_div_two]
  have c2 : (fun x : ℝ => sin (1 / x)) ∘ (fun n : ℕ => 1 / (π / 2 + π + n * (2 * π))) = fun _ => -1 := by
    funext n
    simp only [Function.comp, one_div_one_div, Real.sin_add_nat_mul_two_pi, Real.sin_add_pi,
      Real.sin_pi_div_two]
  rw [c1] at h1
  rw [c2] at h2
  have e1 : L = 1 := tendsto_nhds_unique h1 tendsto_const_nhds
  have e2 : L = -1 := tendsto_nhds_unique h2 tendsto_const_nhds
  linarith

/-! ## O desafio do ε -/

/-- /calculo/limite.html#epsilon — no buraco, δ = ε serve e é o maior δ:
qualquer δ maior que ε falha (em x = 1 + ε). -/
theorem buraco_maior_delta (ε : ℝ) (hε : 0 < ε) :
    Serve (fun x => (x ^ 2 - 1) / (x - 1)) 1 2 ε ε ∧
      ∀ δ > ε, ¬ Serve (fun x => (x ^ 2 - 1) / (x - 1)) 1 2 ε δ := by
  constructor
  · intro x hx hxd
    have hx1 : x ≠ 1 := fun h => by rw [h, sub_self, abs_zero] at hx; exact lt_irrefl 0 hx
    simp only
    rw [buraco_simplifica x hx1, show x + 1 - 2 = x - 1 by ring]
    exact hxd
  · intro δ hδ hs
    have h := hs (1 + ε) (by rw [add_sub_cancel_left, abs_of_pos hε]; exact hε)
      (by rw [add_sub_cancel_left, abs_of_pos hε]; exact hδ)
    have hne : (1 + ε) ≠ 1 := by linarith
    simp only at h
    rw [buraco_simplifica _ hne, show 1 + ε + 1 - 2 = ε by ring, abs_of_pos hε] at h
    exact lt_irrefl ε h

/-- Entre 0 e π, sen y / y fica entre 0 e 1. -/
theorem sinc_entre (y : ℝ) (h0 : 0 < y) (hπ : y < π) : 0 < sin y / y ∧ sin y / y < 1 :=
  ⟨div_pos (sin_pos_of_pos_of_lt_pi h0 hπ) h0, (div_lt_one h0).mpr (sin_lt h0)⟩

/-- /calculo/limite.html#epsilon — sen x / x com ε = 1: δ = π serve, e
nenhum δ maior serve (logo depois de π a função fica negativa). -/
theorem sinc_eps_um :
    Serve (fun x => sin x / x) 0 1 1 π ∧ ∀ δ > π, ¬ Serve (fun x => sin x / x) 0 1 1 δ := by
  constructor
  · intro x hx hxd
    simp only [sub_zero] at hx hxd ⊢
    -- sen x / x = sen |x| / |x|, porque seno e x trocam de sinal juntos.
    have hs : sin x / x = sin |x| / |x| := by
      rcases le_or_gt 0 x with h | h
      · rw [abs_of_nonneg h]
      · rw [abs_of_neg h, sin_neg, neg_div_neg_eq]
    obtain ⟨a, b⟩ := sinc_entre |x| hx hxd
    rw [hs, abs_sub_lt_iff]
    constructor <;> linarith
  · intro δ hδ hs
    set x := π + min (δ - π) π / 2 with hxdef
    have hm : 0 < min (δ - π) π := lt_min (by linarith) pi_pos
    have hm2 : min (δ - π) π ≤ δ - π := min_le_left _ _
    have hm3 : min (δ - π) π ≤ π := min_le_right _ _
    have hx0 : 0 < x := by rw [hxdef]; linarith [pi_pos]
    have hsin : sin x < 0 := by
      have : 0 < sin (x - π) := sin_pos_of_pos_of_lt_pi (by rw [hxdef]; linarith) (by rw [hxdef]; linarith)
      rw [Real.sin_sub_pi] at this
      linarith
    have h := hs x (by rw [sub_zero, abs_of_pos hx0]; exact hx0)
      (by rw [sub_zero, abs_of_pos hx0, hxdef]; linarith)
    simp only at h
    have hneg : sin x / x < 0 := div_neg_of_neg_of_pos hsin hx0
    rw [abs_sub_lt_iff] at h
    linarith [h.2]

/-- /calculo/limite.html#epsilon — no salto, com ε ≤ 1, nenhum δ serve,
qualquer que seja o candidato L: −1 e 1 ficam a 2 de distância. -/
theorem salto_nenhum_delta (L ε δ : ℝ) (hε : ε ≤ 1) (hδ : 0 < δ) :
    ¬ Serve (fun x => x / |x|) 0 L ε δ := by
  intro hs
  have hp : (0 : ℝ) < δ / 2 := by linarith
  have h1 := hs (δ / 2) (by rw [sub_zero, abs_of_pos hp]; exact hp)
    (by rw [sub_zero, abs_of_pos hp]; linarith)
  have h2 := hs (-(δ / 2)) (by rw [sub_zero, abs_neg, abs_of_pos hp]; exact hp)
    (by rw [sub_zero, abs_neg, abs_of_pos hp]; linarith)
  simp only at h1 h2
  rw [abs_of_pos hp, div_self hp.ne'] at h1
  rw [abs_neg, abs_of_pos hp, neg_div, div_self hp.ne'] at h2
  rw [abs_sub_lt_iff] at h1 h2
  linarith [h1.1, h2.2]

/-! ## Continuidade e limites no infinito -/

/-- /calculo/limite.html#continuidade — f é contínua em a exatamente quando
o limite de f(x) quando x → a é f(a) (é a definição do Mathlib). -/
theorem continua_iff (f : ℝ → ℝ) (a : ℝ) : ContinuousAt f a ↔ Tendsto f (𝓝 a) (𝓝 (f a)) :=
  Iff.rfl

/-- /calculo/limite.html#infinito — 1/x → 0 quando x → ∞. -/
theorem lim_inverso_infinito : Tendsto (fun x : ℝ => 1 / x) atTop (𝓝 0) := by
  simp only [one_div]
  exact tendsto_inv_atTop_zero

/-- /calculo/limite.html#infinito — (1 + 1/n)ⁿ → e. -/
theorem lim_numero_e : Tendsto (fun n : ℕ => (1 + 1 / (n : ℝ)) ^ n) atTop (𝓝 (exp 1)) :=
  Real.tendsto_one_add_div_pow_exp 1

/-- /calculo/limite.html#infinito — 1/2 + 1/4 + 1/8 + … = 1. -/
theorem soma_pg : ∑' k : ℕ, (1 : ℝ) / 2 ^ (k + 1) = 1 := by
  have h := tsum_geometric_two' 1
  convert h using 2 with k
  funext k
  ring

/-! ## Exercícios -/

/-- Exercício 1 — (x² − 9)/(x − 3) → 6 quando x → 3. -/
theorem ex1 : Tendsto (fun x : ℝ => (x ^ 2 - 9) / (x - 3)) (𝓝[≠] 3) (𝓝 6) := by
  have h : Tendsto (fun x : ℝ => x + 3) (𝓝[≠] 3) (𝓝 6) := by
    exact ((by fun_prop : Continuous fun x : ℝ => x + 3).tendsto' 3 6
      (by norm_num)).mono_left nhdsWithin_le_nhds
  refine h.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with x hx
  have hx3 : x - 3 ≠ 0 := sub_ne_zero.mpr hx
  rw [eq_div_iff hx3]
  ring

/-- Exercício 2 — 2x + 1 é contínua, e o limite em 4 é f(4) = 9. -/
theorem ex2 : Tendsto (fun x : ℝ => 2 * x + 1) (𝓝 4) (𝓝 9) := by
  exact (by fun_prop : Continuous fun x : ℝ => 2 * x + 1).tendsto' 4 9 (by norm_num)

/-- Exercício 3 — 1/x em 0: vai a +∞ pela direita, a −∞ pela esquerda,
e o limite não existe. -/
theorem ex3 :
    Tendsto (fun x : ℝ => 1 / x) (𝓝[>] 0) atTop ∧
      Tendsto (fun x : ℝ => 1 / x) (𝓝[<] 0) atBot ∧
      ∀ L : ℝ, ¬ Tendsto (fun x : ℝ => 1 / x) (𝓝[≠] 0) (𝓝 L) := by
  have hr : Tendsto (fun x : ℝ => 1 / x) (𝓝[>] 0) atTop := by
    simp only [one_div]; exact tendsto_inv_nhdsGT_zero
  refine ⟨hr, by simp only [one_div]; exact tendsto_inv_nhdsLT_zero, fun L h => ?_⟩
  have h' := h.mono_left (nhdsWithin_mono _ dir_sub)
  exact not_tendsto_nhds_of_tendsto_atTop hr L h'

/-- Exercício 4 — com n = 10, (1 + 1/n)ⁿ = 2,5937424601 (≈ 2,594). -/
theorem ex4 : (1 + 1 / (10 : ℝ)) ^ 10 = 2.5937424601 := by
  norm_num

/-- 3x vai a 0 sem passar por 0 quando x → 0 com x ≠ 0. -/
theorem triplo_tende : Tendsto (fun x : ℝ => 3 * x) (𝓝[≠] 0) (𝓝[≠] 0) := by
  refine tendsto_nhdsWithin_iff.mpr ⟨?_, ?_⟩
  · exact ((by fun_prop : Continuous fun x : ℝ => 3 * x).tendsto' 0 0
      (by norm_num)).mono_left nhdsWithin_le_nhds
  · filter_upwards [self_mem_nhdsWithin] with x hx
    exact mul_ne_zero (by norm_num) hx

/-- Exercício 5 — sen(3x)/x → 3 quando x → 0. -/
theorem ex5 : Tendsto (fun x : ℝ => sin (3 * x) / x) (𝓝[≠] 0) (𝓝 3) := by
  have h := (lim_sinc.comp triplo_tende).const_mul 3
  rw [mul_one] at h
  refine h.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with x hx
  simp only [Function.comp]
  field_simp

/-! ## Cuidados -/

/-- /calculo/limite.html#continuidade — polinômios, exponencial, seno e
cosseno são contínuos em todo ponto (o exemplo de polinômio é 2x³ − x + 5). -/
theorem continuas :
    Continuous (fun x : ℝ => 2 * x ^ 3 - x + 5) ∧ Continuous Real.exp ∧
      Continuous Real.sin ∧ Continuous Real.cos :=
  ⟨by fun_prop, Real.continuous_exp, Real.continuous_sin, Real.continuous_cos⟩

/-- /calculo/limite.html#cuidados — a tabela engana: sen(π/x) vale 0 em
x = 1/10, 1/100, 1/1000, … (sen(10ᵏ·π) = 0). -/
theorem tabela_engana (k : ℕ) : sin (π / (1 / (10 : ℝ) ^ k)) = 0 := by
  rw [div_div_eq_mul_div, div_one, mul_comm]
  exact_mod_cast Real.sin_nat_mul_pi (10 ^ k)

/-- Uma sequência que vai a 0 por valores positivos, com sen(π/xₙ) fixo:
xₙ = π/(c + n·2π), com c > 0. -/
theorem seq_pi_tende (c : ℝ) (hc : 0 < c) :
    Tendsto (fun n : ℕ => π / (c + n * (2 * π))) atTop (𝓝[≠] 0) := by
  have hinf : Tendsto (fun n : ℕ => c + n * (2 * π)) atTop atTop :=
    tendsto_atTop_add_const_left _ _
      (tendsto_natCast_atTop_atTop.atTop_mul_const (by positivity))
  refine tendsto_nhdsWithin_iff.mpr ⟨?_, ?_⟩
  · have h := (tendsto_inv_atTop_zero.comp hinf).const_mul π
    rw [mul_zero] at h
    exact h.congr (fun n => by simp only [Function.comp, div_eq_mul_inv])
  · filter_upwards with n
    have : 0 < c + n * (2 * π) := by positivity
    exact (div_pos pi_pos this).ne'

/-- /calculo/limite.html#cuidados — mesmo assim, o limite de sen(π/x) em 0
não existe: perto de 0 ela também vale 1 e −1. -/
theorem oscila_pi_sem_limite (L : ℝ) : ¬ Tendsto (fun x : ℝ => sin (π / x)) (𝓝[≠] 0) (𝓝 L) := by
  intro h
  have h1 := h.comp (seq_pi_tende (π / 2) (by positivity))
  have h2 := h.comp (seq_pi_tende (π / 2 + π) (by positivity))
  have c1 : (fun x : ℝ => sin (π / x)) ∘ (fun n : ℕ => π / (π / 2 + n * (2 * π))) = fun _ => 1 := by
    funext n
    simp only [Function.comp, div_div_cancel₀ pi_ne_zero, Real.sin_add_nat_mul_two_pi,
      Real.sin_pi_div_two]
  have c2 : (fun x : ℝ => sin (π / x)) ∘ (fun n : ℕ => π / (π / 2 + π + n * (2 * π))) = fun _ => -1 := by
    funext n
    simp only [Function.comp, div_div_cancel₀ pi_ne_zero, Real.sin_add_nat_mul_two_pi, Real.sin_add_pi,
      Real.sin_pi_div_two]
  rw [c1] at h1
  rw [c2] at h2
  have e1 : L = 1 := tendsto_nhds_unique h1 tendsto_const_nhds
  have e2 : L = -1 := tendsto_nhds_unique h2 tendsto_const_nhds
  linarith

/-- x/2 vai a 0 sem passar por 0 quando x → 0 com x ≠ 0. -/
theorem metade_tende : Tendsto (fun x : ℝ => x / 2) (𝓝[≠] 0) (𝓝[≠] 0) := by
  refine tendsto_nhdsWithin_iff.mpr ⟨?_, ?_⟩
  · exact ((by fun_prop : Continuous fun x : ℝ => x / 2).tendsto' 0 0
      (by norm_num)).mono_left nhdsWithin_le_nhds
  · filter_upwards [self_mem_nhdsWithin] with x hx
    exact div_ne_zero hx two_ne_zero

/-- /calculo/limite.html#cuidados — (1 − cos x)/x² → 1/2 quando x → 0
(o computador, com x = 10⁻⁸, dá 0: a conta perde todos os algarismos). -/
theorem lim_um_menos_cos : Tendsto (fun x : ℝ => (1 - cos x) / x ^ 2) (𝓝[≠] 0) (𝓝 (1 / 2)) := by
  have h := ((lim_sinc.comp metade_tende).pow 2).const_mul (1 / 2)
  rw [one_pow, mul_one] at h
  refine h.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with x hx
  have hx : x ≠ 0 := hx
  have hc : cos x = 1 - 2 * sin (x / 2) ^ 2 := by
    have h2 := Real.cos_two_mul (x / 2)
    rw [show 2 * (x / 2) = x by ring] at h2
    nlinarith [sin_sq_add_cos_sq (x / 2)]
  simp only [Function.comp]
  rw [hc]
  field_simp
  ring

end Provas.Limite
