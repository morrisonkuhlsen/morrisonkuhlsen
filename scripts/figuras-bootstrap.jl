# Figuras científicas do post sobre Bootstrap (paleta analítica do site).
# Uso: julia scripts/figuras-bootstrap.jl
# Gera versões em português e inglês em assets/images/.

using Plots, Statistics, Random, Printf

const SAIDA    = joinpath(@__DIR__, "..", "assets", "images")
const AZUL     = colorant"#2540d8"
const LARANJA  = colorant"#d9631e"
const CINZA    = colorant"#8b91a0"
const VERMELHO = colorant"#c62828"

gr()
default(
    fontfamily = "sans-serif",
    framestyle = :axes,
    grid = :y,
    gridalpha = 0.15,
    legend = false,
    titlefontsize = 11,
    guidefontsize = 10,
    tickfontsize = 9,
    dpi = 200,
    left_margin = 5Plots.mm,
    bottom_margin = 5Plots.mm,
    top_margin = 4Plots.mm,
    right_margin = 4Plots.mm,
)

salva(p, nome) = (savefig(p, joinpath(SAIDA, nome)); println("ok  ", nome))

fmt_pt(v, d) = replace(Printf.format(Printf.Format("%.$(d)f"), v), "." => ",")
ticks_fmt(vals, d, lang) = (vals, [lang == :pt ? fmt_pt(v, d) : Printf.format(Printf.Format("%.$(d)f"), v) for v in vals])

# ─── Figura 1: Distribuição exata (n = 4, 256 reamostras) + simulada (n = 20, B = 10.000) ─
function figura_mediana(lang::Symbol)
    # Painel A: distribuição exata da mediana de [2, 4, 6, 20]
    meds = [2, 3, 4, 5, 6, 11, 12, 13, 20]
    probs = [13, 30, 55, 54, 37, 6, 18, 30, 13] ./ 256

    t1 = lang == :pt ? "A) Bootstrap exato (n = 4, 256 reamostras)" :
                       "A) Exact bootstrap (n = 4, 256 resamples)"
    x1 = lang == :pt ? "Mediana da reamostra (min)" : "Resample median (min)"
    y1 = lang == :pt ? "Probabilidade exata" : "Exact probability"
    lbl_obs1 = lang == :pt ? "Mediana original (5)" : "Original median (5)"
    lbl_esp1 = lang == :pt ? "Média bootstrap (6,88)" : "Bootstrap mean (6.88)"

    p1 = bar(
        meds, probs;
        bar_width = 0.72,
        color = AZUL,
        fillalpha = 0.85,
        linecolor = :white,
        linewidth = 0.6,
        xlims = (0.5, 21.5),
        ylims = (0, 0.265),
        xticks = ([2, 4, 6, 11, 13, 20], string.([2, 4, 6, 11, 13, 20])),
        yticks = ticks_fmt(0.0:0.05:0.25, 2, lang),
        xlabel = x1,
        ylabel = y1,
        title = t1,
        legend = :topright,
        legendfontsize = 8,
        label = "",
    )
    vline!(p1, [5.0]; color = LARANJA, linewidth = 2.0, linestyle = :solid, label = lbl_obs1)
    vline!(p1, [6.875]; color = VERMELHO, linewidth = 1.8, linestyle = :dash, label = lbl_esp1)

    # Painel B: distribuição bootstrap simulada da mediana (n = 20, B = 10.000)
    tempos = [11, 14, 15, 16, 17, 18, 18, 19, 20, 21,
              22, 24, 25, 27, 29, 33, 38, 45, 62, 96]
    Random.seed!(123)
    B = 10_000
    med_boot = [median(rand(tempos, length(tempos))) for _ in 1:B]
    ic = quantile(med_boot, [0.025, 0.975])

    # Frequências em passos de 0,5 min (os valores possíveis da mediana de 20 inteiros)
    vals = sort(unique(med_boot))
    freqs = [count(==(v), med_boot) / B for v in vals]
    cores = [ic[1] <= v <= ic[2] ? AZUL : CINZA for v in vals]

    t2 = lang == :pt ? "B) Mediana de 20 tempos (B = 10.000)" :
                       "B) Median of 20 delivery times (B = 10,000)"
    x2 = lang == :pt ? "Mediana bootstrap (min)" : "Bootstrap median (min)"
    y2 = lang == :pt ? "Proporção das reamostras" : "Share of resamples"
    lbl_obs2 = lang == :pt ? "Mediana original (21,5)" : "Original median (21.5)"
    lbl_ic2  = lang == :pt ? "IC 95% percentil [18; 28]" : "95% percentile CI [18, 28]"

    p2 = bar(
        vals, freqs;
        bar_width = 0.44,
        color = cores,
        fillalpha = 0.88,
        linecolor = :white,
        linewidth = 0.4,
        xlims = (13.5, 34.5),
        ylims = (0, 0.165),
        yticks = ticks_fmt(0.0:0.05:0.15, 2, lang),
        xlabel = x2,
        ylabel = y2,
        title = t2,
        legend = :topright,
        legendfontsize = 8,
        label = "",
    )
    vline!(p2, [21.5]; color = LARANJA, linewidth = 2.0, label = lbl_obs2)
    vline!(p2, [ic[1], ic[2]]; color = VERMELHO, linewidth = 1.6, linestyle = :dash, label = [lbl_ic2 ""])

    p = plot(p1, p2; layout = (1, 2), size = (960, 420))
    salva(p, lang == :pt ? "bootstrap-mediana-pt.png" : "bootstrap-mediana-en.png")
end

# ─── Figura 2: Falha do bootstrap no máximo de Uniforme(0, 1), n = 50 ────────────────────
function figura_falha_maximo(lang::Symbol)
    Random.seed!(123)
    n = 50
    B = 10_000
    u = rand(n)
    m_obs = maximum(u)
    max_boot = [maximum(rand(u, n)) for _ in 1:B]

    # Densidade teórica do máximo de n ~ Uniforme(0, 1): f(x) = n * x^(n - 1)
    xs = range(0.86, 1.0; length = 400)
    dens_real = n .* (xs .^ (n - 1))

    t1 = lang == :pt ? "Distribuição verdadeira do máximo (Uniforme(0, 1), n = 50)" :
                       "True distribution of the maximum (Uniform(0, 1), n = 50)"
    x1 = lang == :pt ? "Máximo da amostra" : "Sample maximum"
    y1 = lang == :pt ? "Densidade" : "Density"
    lbl_obs = lang == :pt ? @sprintf("Máximo observado (0,9914)") : @sprintf("Observed max (0.9914)")
    lbl_acima = lang == :pt ? "35,1% acima do observado" : "35.1% above observed"

    p1 = plot(
        xs, dens_real;
        color = AZUL,
        linewidth = 2.2,
        fillrange = 0,
        fillalpha = 0.16,
        fillcolor = AZUL,
        xlims = (0.86, 1.005),
        ylims = (0, 56),
        xticks = ticks_fmt([0.875, 0.900, 0.925, 0.950, 0.975, 1.000], 3, lang),
        xlabel = x1,
        ylabel = y1,
        title = t1,
        legend = :topleft,
        legendfontsize = 8,
        label = lang == :pt ? "Densidade real: 50·x⁴⁹" : "True density: 50·x⁴⁹",
    )
    xs_hi = range(m_obs, 1.0; length = 120)
    plot!(p1, xs_hi, n .* (xs_hi .^ (n - 1));
          color = LARANJA, linewidth = 0, fillrange = 0, fillalpha = 0.42, fillcolor = LARANJA,
          label = lbl_acima)
    vline!(p1, [m_obs]; color = VERMELHO, linewidth = 1.8, linestyle = :dash, label = lbl_obs)

    # Painel B: distribuição bootstrap discreta do máximo (massa de 64,1% em m_obs)
    vals = sort(unique(max_boot))
    probs = [count(==(v), max_boot) / B for v in vals]
    cores = [v == m_obs ? VERMELHO : AZUL for v in vals]

    t2 = lang == :pt ? "Distribuição bootstrap do máximo (B = 10.000)" :
                       "Bootstrap distribution of the maximum (B = 10,000)"
    x2 = lang == :pt ? "Máximo da reamostra" : "Resample maximum"
    y2 = lang == :pt ? "Proporção das reamostras" : "Share of resamples"
    lbl_pico = lang == :pt ? "64,1% presos no máximo (0% acima)" : "64.1% stuck at max (0% above)"

    p2 = plot(
        xlims = (0.86, 1.005),
        ylims = (0, 0.74),
        xticks = ticks_fmt([0.875, 0.900, 0.925, 0.950, 0.975, 1.000], 3, lang),
        yticks = ticks_fmt(0.0:0.2:0.6, 1, lang),
        xlabel = x2,
        ylabel = y2,
        title = t2,
        legend = :topleft,
        legendfontsize = 8,
    )
    for (v, pr, c) in zip(vals, probs, cores)
        plot!(p2, [v, v], [0.0, pr]; color = c, linewidth = (v == m_obs ? 4.0 : 2.2), label = "")
    end
    scatter!(p2, [m_obs], [probs[end]]; color = VERMELHO, markersize = 5, label = lbl_pico)
    vline!(p2, [1.0]; color = CINZA, linewidth = 1.2, linestyle = :dot,
           label = lang == :pt ? "Limite real (1,0)" : "True upper bound (1.0)")

    p = plot(p1, p2; layout = (1, 2), size = (960, 420))
    salva(p, lang == :pt ? "bootstrap-falha-maximo-pt.png" : "bootstrap-falha-maximo-en.png")
end

figura_mediana(:pt)
figura_mediana(:en)
figura_falha_maximo(:pt)
figura_falha_maximo(:en)
