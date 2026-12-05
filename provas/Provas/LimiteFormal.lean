import Mathlib

/-!
# Definição formal de limite (ε-δ)

Páginas: calculo/limite-formal.html e en/calculus/formal-limit.html.

`Lim f a L` é a definição da página: para todo ε > 0 existe δ > 0 tal que
0 < |x − a| < δ ⇒ |f x − L| < ε. As funções são de ℝ em ℝ; a "função com
buraco" (x² − 4)/(x − 2) em Lean vale 0 em x = 2 (divisão por zero dá 0), o
que só reforça que o valor em a não conta.

Também estão aqui os critérios exatos do simulador (quando um δ serve para
um ε) para 3x − 1, x², (x² − 4)/(x − 2) e o degrau.
-/

namespace Provas.LimiteFormal

/-- A definição da página. -/
def Lim (f : ℝ → ℝ) (a L : ℝ) : Prop :=
  ∀ ε > 0, ∃ δ > 0, ∀ x, 0 < |x - a| → |x - a| < δ → |f x - L| < ε

/-- "δ serve para ε": a garantia da definição para um par (ε, δ). -/
def Serve (f : ℝ → ℝ) (a L ε δ : ℝ) : Prop :=
  ∀ x, 0 < |x - a| → |x - a| < δ → |f x - L| < ε

/-- A definição da página é a do Mathlib: limite de f quando x → a com x ≠ a. -/
theorem lim_iff_tendsto (f : ℝ → ℝ) (a L : ℝ) :
    Lim f a L ↔ Filter.Tendsto f (nhdsWithin a {a}ᶜ) (nhds L) := by
  rw [Metric.tendsto_nhdsWithin_nhds]
  simp only [Lim, Real.dist_eq, Set.mem_compl_iff, Set.mem_singleton_iff]
  constructor
  · intro h ε hε
    obtain ⟨δ, hδ, h⟩ := h ε hε
    exact ⟨δ, hδ, fun {x} hx hxa => h x (abs_pos.mpr (sub_ne_zero.mpr hx)) hxa⟩
  · intro h ε hε
    obtain ⟨δ, hδ, h⟩ := h ε hε
    refine ⟨δ, hδ, fun x hx hxa => h ?_ hxa⟩
    intro hxa'
    rw [hxa', sub_self, abs_zero] at hx
    exact lt_irrefl 0 hx

/-- Um δ menor que um δ válido também é válido. -/
theorem serve_menor {f : ℝ → ℝ} {a L ε δ δ' : ℝ} (h : Serve f a L ε δ) (hδ : δ' ≤ δ) :
    Serve f a L ε δ' :=
  fun x h0 h1 => h x h0 (lt_of_lt_of_le h1 hδ)

/-- O valor em a não conta: funções iguais fora de a têm os mesmos limites em a. -/
theorem lim_ignora_a {f g : ℝ → ℝ} {a L : ℝ} (hfg : ∀ x, x ≠ a → f x = g x) :
    Lim f a L ↔ Lim g a L := by
  have key : ∀ {f g : ℝ → ℝ}, (∀ x, x ≠ a → f x = g x) → Lim f a L → Lim g a L := by
    intro f g hfg h ε hε
    obtain ⟨δ, hδ, h⟩ := h ε hε
    refine ⟨δ, hδ, fun x h0 h1 => ?_⟩
    have hx : x ≠ a := fun e => by rw [e, sub_self, abs_zero] at h0; exact lt_irrefl 0 h0
    rw [← hfg x hx]; exact h x h0 h1
  exact ⟨key hfg, key (fun x hx => (hfg x hx).symm)⟩

/-! ## A prova passo a passo: lim (3x − 1) = 5 quando x → 2 -/

/-- Passo 2: |(3x − 1) − 5| = 3|x − 2|. -/
theorem passo_algebra (x : ℝ) : |(3 * x - 1) - 5| = 3 * |x - 2| := by
  rw [show (3 * x - 1) - 5 = 3 * (x - 2) by ring, abs_mul]; norm_num

/-- Passos 3 e 4: δ = ε/3 serve. -/
theorem linear_serve (ε : ℝ) (_hε : 0 < ε) : Serve (fun x => 3 * x - 1) 2 5 ε (ε / 3) := by
  intro x _ h1
  simp only
  rw [passo_algebra]; linarith

/-- lim (3x − 1) = 5 quando x → 2. -/
theorem lim_linear : Lim (fun x => 3 * x - 1) 2 5 :=
  fun ε hε => ⟨ε / 3, by positivity, linear_serve ε hε⟩

/-- Critério do simulador para 3x − 1: δ > 0 serve para ε ⇔ 3δ ≤ ε
(e então ε/3 é o maior δ). -/
theorem linear_criterio (ε δ : ℝ) (hδ : 0 < δ) :
    Serve (fun x => 3 * x - 1) 2 5 ε δ ↔ 3 * δ ≤ ε := by
  constructor
  · intro h
    by_contra hc
    rw [not_le] at hc
    -- testemunha: x = 2 + ε/3 se ε > 0; senão, x = 2 + δ/2.
    rcases le_or_gt ε 0 with he | he
    · have := h (2 + δ / 2) (by rw [show 2 + δ / 2 - 2 = δ / 2 by ring, abs_of_pos (by linarith)]; linarith)
        (by rw [show 2 + δ / 2 - 2 = δ / 2 by ring, abs_of_pos (by linarith)]; linarith)
      have := abs_nonneg ((fun x => 3 * x - 1) (2 + δ / 2) - 5); linarith
    · have hx := h (2 + ε / 3) (by rw [show 2 + ε / 3 - 2 = ε / 3 by ring, abs_of_pos (by linarith)]; linarith)
        (by rw [show 2 + ε / 3 - 2 = ε / 3 by ring, abs_of_pos (by linarith)]; linarith)
      simp only at hx
      rw [passo_algebra, show 2 + ε / 3 - 2 = ε / 3 by ring, abs_of_pos (by linarith)] at hx
      linarith
  · intro h x _ h1
    simp only
    rw [passo_algebra]; linarith

/-! ## x² perto de 2 -/

/-- Critério do simulador para x²: δ > 0 serve para ε ⇔ δ² + 4δ ≤ ε. -/
theorem quad_criterio (ε δ : ℝ) (hδ : 0 < δ) :
    Serve (fun x => x ^ 2) 2 4 ε δ ↔ δ ^ 2 + 4 * δ ≤ ε := by
  constructor
  · intro h
    by_contra hc
    rw [not_le] at hc
    -- Pontos 2 + t, com t < δ perto de δ: (2 + t)² − 4 = t² + 4t, que se aproxima de δ² + 4δ.
    have hcont : ∀ t, 0 < t → t < δ → t ^ 2 + 4 * t < ε := by
      intro t ht htd
      have := h (2 + t) (by rw [show 2 + t - 2 = t by ring, abs_of_pos ht]; exact ht)
        (by rw [show 2 + t - 2 = t by ring, abs_of_pos ht]; exact htd)
      simp only at this
      rw [show (2 + t) ^ 2 - 4 = t ^ 2 + 4 * t by ring, abs_of_pos (by positivity)] at this
      exact this
    -- Escolha t = δ − s com s pequeno o bastante.
    set g := δ ^ 2 + 4 * δ - ε with hg
    have hgpos : 0 < g := by linarith
    set s := min (δ / 2) (g / (2 * δ + 4)) with hs
    have hs0 : 0 < s := lt_min (by linarith) (by positivity)
    have hs1 : s ≤ δ / 2 := min_le_left _ _
    have hs2 : s ≤ g / (2 * δ + 4) := min_le_right _ _
    have := hcont (δ - s) (by linarith) (by linarith)
    have h24 : s * (2 * δ + 4) ≤ g := by
      have := mul_le_mul_of_nonneg_right hs2 (show (0 : ℝ) ≤ 2 * δ + 4 by linarith)
      rwa [div_mul_cancel₀ _ (by positivity)] at this
    nlinarith [sq_nonneg s]
  · intro h x h0 h1
    simp only
    rw [show x ^ 2 - 4 = (x - 2) * (x + 2) by ring, abs_mul]
    have hx2 : |x + 2| ≤ |x - 2| + 4 := by
      calc |x + 2| = |(x - 2) + 4| := by ring_nf
        _ ≤ |x - 2| + |(4 : ℝ)| := abs_add_le _ _
        _ = |x - 2| + 4 := by norm_num
    have hnn := abs_nonneg (x + 2)
    calc |x - 2| * |x + 2| ≤ |x - 2| * (|x - 2| + 4) := mul_le_mul_of_nonneg_left hx2 h0.le
      _ < δ * (δ + 4) := by nlinarith
      _ = δ ^ 2 + 4 * δ := by ring
      _ ≤ ε := h

/-- δ² + 4δ ≤ ε ⇔ δ ≤ √(4 + ε) − 2 (o δ ideal do simulador), para δ > 0. -/
theorem quad_ideal (ε δ : ℝ) (hδ : 0 < δ) :
    δ ^ 2 + 4 * δ ≤ ε ↔ δ ≤ Real.sqrt (4 + ε) - 2 := by
  constructor
  · intro h
    have : (δ + 2) ^ 2 ≤ 4 + ε := by nlinarith
    have := Real.le_sqrt_of_sq_le this
    linarith
  · intro h
    have h2 : δ + 2 ≤ Real.sqrt (4 + ε) := by linarith
    have hpos : 0 ≤ 4 + ε := by
      by_contra hc; rw [not_le] at hc
      rw [Real.sqrt_eq_zero_of_nonpos hc.le] at h2; linarith
    have := pow_le_pow_left₀ (by linarith) h2 2
    rw [Real.sq_sqrt hpos] at this
    nlinarith

/-- lim x² = 4 quando x → 2. -/
theorem lim_quad : Lim (fun x => x ^ 2) 2 4 := by
  intro ε hε
  refine ⟨Real.sqrt (4 + ε) - 2, ?_, ?_⟩
  · have : (2 : ℝ) < Real.sqrt (4 + ε) := by
      rw [Real.lt_sqrt (by norm_num)]; linarith
    linarith
  · have hpos : 0 < Real.sqrt (4 + ε) - 2 := by
      have : (2 : ℝ) < Real.sqrt (4 + ε) := by
        rw [Real.lt_sqrt (by norm_num)]; linarith
      linarith
    exact (quad_criterio ε _ hpos).mpr ((quad_ideal ε _ hpos).mpr le_rfl)

/-- O δ mais simples: min(1, ε/5) também serve para x² em 2. -/
theorem quad_min (ε : ℝ) (hε : 0 < ε) : Serve (fun x => x ^ 2) 2 4 ε (min 1 (ε / 5)) := by
  have hδ : 0 < min 1 (ε / 5) := lt_min one_pos (by positivity)
  rw [quad_criterio ε _ hδ]
  have h1 : min 1 (ε / 5) ≤ 1 := min_le_left _ _
  have h2 : min 1 (ε / 5) ≤ ε / 5 := min_le_right _ _
  nlinarith

/-- Exercício 2: com ε = 0,41, o δ ideal é √4,41 − 2 = 0,1. -/
theorem ex2_ideal : Real.sqrt (4 + 0.41) - 2 = 0.1 := by
  rw [show (4 : ℝ) + 0.41 = 2.1 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]; norm_num

/-! ## O buraco: (x² − 4)/(x − 2) perto de 2 -/

/-- Fora de 2, (x² − 4)/(x − 2) = x + 2. -/
theorem buraco_simplifica (x : ℝ) (hx : x ≠ 2) : (x ^ 2 - 4) / (x - 2) = x + 2 := by
  have : x - 2 ≠ 0 := sub_ne_zero.mpr hx
  field_simp; ring

/-- Critério do simulador para o buraco: δ > 0 serve para ε ⇔ δ ≤ ε. -/
theorem buraco_criterio (ε δ : ℝ) (hδ : 0 < δ) :
    Serve (fun x => (x ^ 2 - 4) / (x - 2)) 2 4 ε δ ↔ δ ≤ ε := by
  have val : ∀ x : ℝ, 0 < |x - 2| → |(x ^ 2 - 4) / (x - 2) - 4| = |x - 2| := by
    intro x hx
    have : x ≠ 2 := fun e => by rw [e, sub_self, abs_zero] at hx; exact lt_irrefl 0 hx
    rw [buraco_simplifica x this]; ring_nf
  constructor
  · intro h
    by_contra hc; rw [not_le] at hc
    rcases le_or_gt ε 0 with he | he
    · have h0 : 0 < |(2 + δ / 2) - 2| := by rw [show (2 + δ / 2) - 2 = δ / 2 by ring, abs_of_pos (by linarith)]; linarith
      have := h _ h0 (by rw [show (2 + δ / 2) - 2 = δ / 2 by ring, abs_of_pos (by linarith)]; linarith)
      have := abs_nonneg (((2 + δ / 2) ^ 2 - 4) / ((2 + δ / 2) - 2) - 4); linarith
    · have h0 : 0 < |(2 + ε) - 2| := by rw [show (2 + ε) - 2 = ε by ring, abs_of_pos he]; exact he
      have := h _ h0 (by rw [show (2 + ε) - 2 = ε by ring, abs_of_pos he]; exact hc)
      simp only at this
      rw [val _ h0, show (2 + ε) - 2 = ε by ring, abs_of_pos he] at this
      exact lt_irrefl _ this
  · intro h x h0 h1
    simp only
    rw [val x h0]; linarith

/-- lim (x² − 4)/(x − 2) = 4 quando x → 2, embora a fórmula não dê 4 em 2. -/
theorem lim_buraco : Lim (fun x => (x ^ 2 - 4) / (x - 2)) 2 4 ∧
    (fun x : ℝ => (x ^ 2 - 4) / (x - 2)) 2 ≠ 4 := by
  refine ⟨fun ε hε => ⟨ε, hε, (buraco_criterio ε ε hε).mpr le_rfl⟩, ?_⟩
  norm_num

/-! ## O degrau: H(x) = 0 para x < 0 e 1 para x ≥ 0 -/

/-- O degrau. -/
noncomputable def H (x : ℝ) : ℝ := if x < 0 then 0 else 1

/-- Critério do simulador para o degrau: para δ > 0, δ serve para ε com alvo L
⇔ |0 − L| < ε e |1 − L| < ε (não depende de δ). -/
theorem degrau_criterio (L ε δ : ℝ) (hδ : 0 < δ) :
    Serve H 0 L ε δ ↔ |0 - L| < ε ∧ |1 - L| < ε := by
  constructor
  · intro h
    have hl := h (-(δ / 2)) (by rw [sub_zero, abs_neg, abs_of_pos (by linarith)]; linarith)
      (by rw [sub_zero, abs_neg, abs_of_pos (by linarith)]; linarith)
    have hr := h (δ / 2) (by rw [sub_zero, abs_of_pos (by linarith)]; linarith)
      (by rw [sub_zero, abs_of_pos (by linarith)]; linarith)
    have hneg : -(δ / 2) < 0 := by linarith
    have hnn : ¬ (δ / 2 < 0) := by linarith
    simp only [H, hneg, hnn, ↓reduceIte] at hl hr
    exact ⟨hl, hr⟩
  · rintro ⟨h0, h1⟩ x _ _
    unfold H
    split_ifs <;> assumption

/-- O degrau não tem limite em 0, para nenhum L. -/
theorem degrau_sem_limite (L : ℝ) : ¬ Lim H 0 L := by
  intro h
  obtain ⟨δ, hδ, hs⟩ := h (1 / 2) (by norm_num)
  obtain ⟨h0, h1⟩ := (degrau_criterio L (1 / 2) δ hδ).mp hs
  have := abs_sub_abs_le_abs_sub (0 - L) (1 - L)
  have e1 : |(0 - L) - (1 - L)| = 1 := by rw [show (0 - L) - (1 - L) = -1 by ring]; norm_num
  linarith [abs_nonneg (0 - L), abs_nonneg (1 - L),
    show |(0 - L) - (1 - L)| ≤ |0 - L| + |1 - L| from abs_sub _ _]

/-- Para qualquer L, a maior das distâncias |L| e |1 − L| é pelo menos 1/2. -/
theorem degrau_meio (L : ℝ) : 1 / 2 ≤ max |0 - L| |1 - L| := by
  have : |(0 - L) - (1 - L)| ≤ |0 - L| + |1 - L| := abs_sub _ _
  have e1 : |(0 - L) - (1 - L)| = 1 := by rw [show (0 - L) - (1 - L) = -1 by ring]; norm_num
  rcases le_total |0 - L| |1 - L| with hle | hle
  · rw [max_eq_right hle]; linarith
  · rw [max_eq_left hle]; linarith

/-! ## A ordem dos quantificadores -/

/-- A versão trocada (∃δ ∀ε) obriga f(x) = L em toda a faixa. -/
theorem trocada_constante (f : ℝ → ℝ) (a L : ℝ)
    (h : ∃ δ > 0, ∀ ε > 0, ∀ x, 0 < |x - a| → |x - a| < δ → |f x - L| < ε) :
    ∃ δ > 0, ∀ x, 0 < |x - a| → |x - a| < δ → f x = L := by
  obtain ⟨δ, hδ, h⟩ := h
  refine ⟨δ, hδ, fun x h0 h1 => ?_⟩
  by_contra hne
  have hp : 0 < |f x - L| := abs_pos.mpr (sub_ne_zero.mpr hne)
  have := h (|f x - L|) hp x h0 h1
  exact lt_irrefl _ this

/-- x² tem limite 4 em 2, mas a versão trocada falha para x². -/
theorem trocada_falha_quad :
    ¬ ∃ δ > 0, ∀ ε > 0, ∀ x, 0 < |x - 2| → |x - 2| < δ → |(fun x : ℝ => x ^ 2) x - 4| < ε := by
  intro h
  obtain ⟨δ, hδ, hc⟩ := trocada_constante _ 2 4 h
  set t := min (δ / 2) 1
  have ht : 0 < t := lt_min (by linarith) one_pos
  have := hc (2 + t) (by rw [show 2 + t - 2 = t by ring, abs_of_pos ht]; exact ht)
    (by rw [show 2 + t - 2 = t by ring, abs_of_pos ht]; exact lt_of_le_of_lt (min_le_left _ _) (by linarith))
  nlinarith

/-! ## Variações (cards) -/

/-- Limite lateral à direita: lim √x = 0 quando x → 0⁺, com δ = ε². -/
theorem raiz_direita (ε : ℝ) (hε : 0 < ε) :
    ∀ x, 0 < x - 0 → x - 0 < ε ^ 2 → |Real.sqrt x - 0| < ε := by
  intro x h0 h1
  rw [sub_zero] at h0 h1
  rw [sub_zero, abs_of_nonneg (Real.sqrt_nonneg x)]
  calc Real.sqrt x < Real.sqrt (ε ^ 2) := Real.sqrt_lt_sqrt h0.le h1
    _ = ε := Real.sqrt_sq hε.le

/-- Limite lateral à esquerda: o degrau vale 0 à esquerda de 0 (qualquer δ serve). -/
theorem degrau_esquerda (ε δ : ℝ) (hε : 0 < ε) :
    ∀ x, -δ < x - 0 → x - 0 < 0 → |H x - 0| < ε := by
  intro x _ h1
  rw [sub_zero] at h1
  simp [H, h1, hε]

/-- Limite lateral à direita do degrau: 1. -/
theorem degrau_direita (ε δ : ℝ) (hε : 0 < ε) :
    ∀ x, 0 < x - 0 → x - 0 < δ → |H x - 1| < ε := by
  intro x h0 _
  rw [sub_zero] at h0
  simp [H, not_lt.mpr h0.le, hε]

/-- O limite bilateral vale L ⇔ os dois laterais valem L. -/
theorem bilateral_iff (f : ℝ → ℝ) (a L : ℝ) :
    Lim f a L ↔
      (∀ ε > 0, ∃ δ > 0, ∀ x, 0 < x - a → x - a < δ → |f x - L| < ε) ∧
      (∀ ε > 0, ∃ δ > 0, ∀ x, -δ < x - a → x - a < 0 → |f x - L| < ε) := by
  constructor
  · intro h
    constructor
    · intro ε hε
      obtain ⟨δ, hδ, h⟩ := h ε hε
      exact ⟨δ, hδ, fun x h0 h1 => h x (by rw [abs_of_pos h0]; exact h0) (by rw [abs_of_pos h0]; exact h1)⟩
    · intro ε hε
      obtain ⟨δ, hδ, h⟩ := h ε hε
      exact ⟨δ, hδ, fun x h0 h1 => h x (by rw [abs_of_neg h1]; linarith) (by rw [abs_of_neg h1]; linarith)⟩
  · rintro ⟨hd, he⟩ ε hε
    obtain ⟨δ1, hδ1, h1⟩ := hd ε hε
    obtain ⟨δ2, hδ2, h2⟩ := he ε hε
    refine ⟨min δ1 δ2, lt_min hδ1 hδ2, fun x h0 hx => ?_⟩
    rcases lt_or_gt_of_ne (show x - a ≠ 0 from abs_pos.mp h0) with hn | hp
    · apply h2 x _ hn
      have := lt_of_lt_of_le hx (min_le_right _ _)
      rw [abs_of_neg hn] at this; linarith
    · apply h1 x hp
      have := lt_of_lt_of_le hx (min_le_left _ _)
      rwa [abs_of_pos hp] at this

/-- Limite no infinito: lim 1/x = 0 quando x → +∞, com N = 1/ε. -/
theorem inverso_infinito (ε : ℝ) (hε : 0 < ε) : ∀ x, 1 / ε < x → |1 / x - 0| < ε := by
  intro x hx
  have hx0 : 0 < x := lt_trans (by positivity) hx
  rw [sub_zero, abs_of_pos (by positivity), div_lt_iff₀ hx0]
  rw [div_lt_iff₀ hε] at hx
  linarith

/-- Limite infinito: lim 1/x² = +∞ quando x → 0, com δ = 1/√M. -/
theorem inverso_quadrado (M : ℝ) (hM : 0 < M) :
    ∀ x, 0 < |x - 0| → |x - 0| < 1 / Real.sqrt M → M < 1 / x ^ 2 := by
  intro x h0 h1
  rw [sub_zero] at h0 h1
  have hs : 0 < Real.sqrt M := Real.sqrt_pos.mpr hM
  have hx2 : 0 < x ^ 2 := by rw [← sq_abs]; positivity
  have : |x| * Real.sqrt M < 1 := by rwa [lt_div_iff₀ hs] at h1
  have hsq : x ^ 2 * M < 1 := by
    have h := mul_lt_mul'' this this (by positivity) (by positivity)
    rw [one_mul] at h
    calc x ^ 2 * M = (|x| * Real.sqrt M) * (|x| * Real.sqrt M) := by
          rw [show (|x| * Real.sqrt M) * (|x| * Real.sqrt M) = |x| ^ 2 * (Real.sqrt M * Real.sqrt M) by ring,
            Real.mul_self_sqrt hM.le, sq_abs]
      _ < 1 := h
  rw [lt_div_iff₀ hx2]; linarith

/-! ## Números da página -/

/-- Anatomia e prova: f(2,05) = 5,15, f(2,09) = 5,27, e as distâncias a 5. -/
theorem numeros_anatomia :
    3 * (2.05 : ℝ) - 1 = 5.15 ∧ |(5.15 : ℝ) - 5| = 0.15 ∧ 3 * (2.09 : ℝ) - 1 = 5.27 ∧
      |(5.27 : ℝ) - 5| = 0.27 ∧ |(2.05 : ℝ) - 2| = 0.05 ∧ |(2.1 : ℝ) - 2| = 0.1 ∧
      (0.3 : ℝ) / 3 = 0.1 ∧ 3 * (0.09 : ℝ) = 0.27 := by
  norm_num [abs_of_pos]

/-- Quiz 1: f(x) = 5x + 2, a = 1, L = 7: |f(x) − 7| = 5|x − 1|, e δ serve para
ε = 0,1 ⇔ δ ≤ 0,02. -/
theorem quiz1 (δ : ℝ) (_hδ : 0 < δ) :
    (∀ x, 0 < |x - 1| → |x - 1| < δ → |(5 * x + 2) - 7| < 0.1) ↔ δ ≤ 0.02 := by
  have alg : ∀ x : ℝ, |(5 * x + 2) - 7| = 5 * |x - 1| := by
    intro x; rw [show (5 * x + 2) - 7 = 5 * (x - 1) by ring, abs_mul]; norm_num
  constructor
  · intro h
    by_contra hc; rw [not_le] at hc
    have := h 1.02 (by norm_num) (by norm_num; linarith)
    rw [alg] at this; norm_num at this
  · intro h x _ h1
    rw [alg]; linarith

/-- Exercício 1: lim (5 − 2x) = 3 quando x → 1, com δ = ε/2. -/
theorem ex1 : Lim (fun x => 5 - 2 * x) 1 3 := by
  intro ε hε
  refine ⟨ε / 2, by positivity, fun x _ h1 => ?_⟩
  simp only
  rw [show 5 - 2 * x - 3 = -2 * (x - 1) by ring, abs_mul]
  norm_num; linarith

/-- Exercício 3: com ε = 0,001, N = 1.000; e x = 2.000 dá 1/x = 0,0005. -/
theorem ex3 : 1 / (0.001 : ℝ) = 1000 ∧ 1 / (2000 : ℝ) = 0.0005 ∧ (0.0005 : ℝ) < 0.001 := by
  norm_num

/-- Cards: ε = 0,1 → δ = ε² = 0,01; ε = 0,01 → N = 100; M = 10.000 → δ = 1/√M = 0,01. -/
theorem numeros_cards : (0.1 : ℝ) ^ 2 = 0.01 ∧ 1 / (0.01 : ℝ) = 100 ∧
    1 / Real.sqrt 10000 = 0.01 := by
  refine ⟨by norm_num, by norm_num, ?_⟩
  rw [show (10000 : ℝ) = 100 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]; norm_num

end Provas.LimiteFormal
