# Baixo peso ao nascer no Brasil, SINASC 2023: dados do dashboard.
#
# Fonte: SINASC (Sistema de Informações sobre Nascidos Vivos), arquivos DNRES por UF de
# residência, ftp://ftp.datasus.gov.br/dissemin/publicos/SINASC/1996_/Dados/DNRES/DNxx2023.dbc,
# baixados com MicroSUS.jl. Nomes dos municípios: API de localidades do IBGE (v1).
#
# Uso: julia scripts/dados/baixo-peso-sinasc-2023.jl
# Saída: assets/data/baixo-peso-sinasc-2023.json e assets/data/baixo-peso-sinasc-2023-municipios.csv
#
# Baixo peso ao nascer: peso < 2.500 g. Registros sem peso (PESO ausente ou 0) ficam fora do
# denominador; a quantidade excluída vai para o JSON.

using MicroSUS, Dates, Distributions, Downloads, JSON, Printf, Statistics

const ANO = 2023
const UFS = Dict(
    "11" => ("RO", "Norte"), "12" => ("AC", "Norte"), "13" => ("AM", "Norte"),
    "14" => ("RR", "Norte"), "15" => ("PA", "Norte"), "16" => ("AP", "Norte"),
    "17" => ("TO", "Norte"), "21" => ("MA", "Nordeste"), "22" => ("PI", "Nordeste"),
    "23" => ("CE", "Nordeste"), "24" => ("RN", "Nordeste"), "25" => ("PB", "Nordeste"),
    "26" => ("PE", "Nordeste"), "27" => ("AL", "Nordeste"), "28" => ("SE", "Nordeste"),
    "29" => ("BA", "Nordeste"), "31" => ("MG", "Sudeste"), "32" => ("ES", "Sudeste"),
    "33" => ("RJ", "Sudeste"), "35" => ("SP", "Sudeste"), "41" => ("PR", "Sul"),
    "42" => ("SC", "Sul"), "43" => ("RS", "Sul"), "50" => ("MS", "Centro-Oeste"),
    "51" => ("MT", "Centro-Oeste"), "52" => ("GO", "Centro-Oeste"), "53" => ("DF", "Centro-Oeste"))
const REGIOES = ["Norte", "Nordeste", "Sudeste", "Sul", "Centro-Oeste"]
# Faixas de peso (g): limites inferiores; a última é aberta.
const FAIXAS = [0, 1500, 2500, 3000, 4000]
const ROTULOS_FAIXAS = ["<1500", "1500–2499", "2500–2999", "3000–3999", "≥4000"]
const BIN_HIST = 250   # largura das classes do histograma (g)

faixa(p) = findlast(<=(p), FAIXAS)

# ------------------------------------------------------------------ leitura
total_registros = 0
sem_peso = 0
por_uf = Dict{String,Vector{Int}}()        # uf => [nascidos com peso, baixo peso]
por_mun = Dict{String,Vector{Int}}()       # código de 6 dígitos => [n, k]
por_mes = zeros(Int, 12, 2)
regiao_faixa = zeros(Int, length(REGIOES), length(FAIXAS))
hist = Dict{Int,Int}()
pesos = Int32[]
mun_ignorado = 0

for (cod_uf, (uf, regiao)) in sort(collect(UFS))
    caminho = baixar(:sinasc, uf; ano = ANO)
    t = materializar(ler(caminho; colunas = [:PESO, :CODMUNRES, :DTNASC]))
    ir = findfirst(==(regiao), REGIOES)
    for i in eachindex(t.PESO)
        global total_registros += 1
        p = t.PESO[i]
        if ismissing(p) || p <= 0
            global sem_peso += 1
            continue
        end
        baixo = p < 2500
        push!(pesos, p)
        v = get!(por_uf, uf, [0, 0]); v[1] += 1; v[2] += baixo
        mun = String(t.CODMUNRES[i])
        if length(mun) == 6 && !endswith(mun, "0000")
            w = get!(por_mun, mun, [0, 0]); w[1] += 1; w[2] += baixo
        else
            global mun_ignorado += 1
        end
        d = t.DTNASC[i]
        if !ismissing(d) && year(d) == ANO
            por_mes[month(d), 1] += 1; por_mes[month(d), 2] += baixo
        end
        regiao_faixa[ir, faixa(p)] += 1
        b = div(p, BIN_HIST) * BIN_HIST
        hist[b] = get(hist, b, 0) + 1
    end
    println(uf, ": ", length(t.PESO), " registros")
end

n_total = sum(v[1] for v in values(por_uf))
k_total = sum(v[2] for v in values(por_uf))
p_br = k_total / n_total

# ------------------------------------------------------------------ nomes dos municípios (IBGE)
nomes = Dict{String,String}()
let io = IOBuffer()
    Downloads.download("https://servicodados.ibge.gov.br/api/v1/localidades/municipios", io)
    for m in JSON.parse(String(take!(io)))
        nomes[string(m["id"])[1:6]] = m["nome"]
    end
end

# ------------------------------------------------------------------ gráfico de funil
# Limites de controle em torno da proporção nacional: quantis da Binomial(n, p_br),
# divididos por n. 95% (2,5% e 97,5%) e 99,8% (0,1% e 99,9%).
limite(n, q) = quantile(Binomial(n, p_br), q) / n
municipios = [(cod = c, n = v[1], k = v[2]) for (c, v) in por_mun]
sort!(municipios; by = m -> m.cod)
fora998 = filter(m -> m.k / m.n < limite(m.n, 0.001) || m.k / m.n > limite(m.n, 0.999), municipios)
fora95 = filter(m -> m.k / m.n < limite(m.n, 0.025) || m.k / m.n > limite(m.n, 0.975), municipios)

# Os 5% de municípios com as maiores taxas (e com as menores): quantos são pequenos?
ordenados = sort(municipios; by = m -> m.k / m.n)
n5 = round(Int, 0.05 * length(municipios))
mediana_n = median(m.n for m in municipios)
pequeno(m) = m.n < mediana_n
extremos = vcat(ordenados[1:n5], ordenados[end-n5+1:end])
grandes = filter(m -> m.n >= 10_000, municipios)

funil = [(n = mm.n, k = mm.k) for mm in municipios]
curva_n = unique(round.(Int, exp.(range(log(1), log(maximum(m.n for m in municipios)); length = 80))))
curva = [(n = n, l95 = limite(n, 0.025), u95 = limite(n, 0.975),
          l998 = limite(n, 0.001), u998 = limite(n, 0.999)) for n in curva_n]

mais_alta = ordenados[end]
descr(m) = (cod = m.cod, nome = get(nomes, m.cod, "?"), uf = UFS[m.cod[1:2]][1], n = m.n, k = m.k)

saida = Dict(
    "fonte" => "SINASC $(ANO), DNRES (UF de residência), DATASUS; nomes: API de localidades do IBGE",
    "gerado_em" => string(today()),
    "ano" => ANO,
    "total_registros" => total_registros,
    "sem_peso" => sem_peso,
    "mun_ignorado" => mun_ignorado,
    "n" => n_total, "k" => k_total, "p" => p_br,
    "uf" => [(uf = u, regiao = last(UFS[c]), n = por_uf[u][1], k = por_uf[u][2])
             for (c, (u, _)) in sort(collect(UFS))],
    "mes" => [(mes = m, n = por_mes[m, 1], k = por_mes[m, 2]) for m in 1:12],
    "regioes" => REGIOES, "faixas" => ROTULOS_FAIXAS, "regiao_faixa" => [regiao_faixa[i, :] for i in 1:5],
    "peso_media" => mean(pesos), "peso_mediana" => median(pesos),
    "peso_dp" => std(pesos),
    "hist" => [(g = b, n = hist[b]) for b in sort(collect(keys(hist)))],
    "municipios" => length(municipios),
    "mediana_n" => mediana_n,
    "fora95" => length(fora95), "fora998" => length(fora998),
    "extremos_total" => length(extremos), "extremos_pequenos" => count(pequeno, extremos),
    "grandes" => length(grandes), "grandes_fora998" => count(in(fora998), grandes),
    "mais_alta" => descr(mais_alta), "zero" => count(m -> m.k == 0, municipios),
    "acima20" => count(m -> m.k / m.n >= 0.2, municipios),
    "maior_n" => descr(argmax(m -> m.n, municipios)),
    "funil" => funil, "curva" => curva)

# CSV por município (usado pelos blocos de código do post)
csv = joinpath(@__DIR__, "..", "..", "assets", "data", "baixo-peso-sinasc-$(ANO)-municipios.csv")
open(csv, "w") do io
    println(io, "codigo,municipio,uf,nascidos,baixo_peso")
    for m in municipios
        nome = replace(get(nomes, m.cod, "?"), "\"" => "\"\"")
        println(io, m.cod, ",\"", nome, "\",", UFS[m.cod[1:2]][1], ",", m.n, ",", m.k)
    end
end

destino = joinpath(@__DIR__, "..", "..", "assets", "data", "baixo-peso-sinasc-$(ANO).json")
mkpath(dirname(destino))
open(io -> JSON.print(io, saida), destino, "w")

@printf("registros: %d; sem peso: %d; com peso: %d; baixo peso: %d; p = %.6f\n",
        total_registros, sem_peso, n_total, k_total, p_br)
@printf("municípios: %d (mediana de nascidos %.1f); fora 95%%: %d; fora 99,8%%: %d\n",
        length(municipios), mediana_n, length(fora95), length(fora998))
@printf("extremos 5%%+5%%: %d, pequenos (n < mediana): %d\n", length(extremos), count(pequeno, extremos))
println("mais alta: ", descr(mais_alta), "\nmaior: ", descr(argmax(m -> m.n, municipios)))
println("com 0%: ", count(m -> m.k == 0, municipios), "; ≥ 20%: ", count(m -> m.k / m.n >= 0.2, municipios))
println("grandes (n ≥ 10.000): ", length(grandes), ", fora 99,8%: ", count(in(fora998), grandes))
@printf("peso: média %.2f g, mediana %.1f g, desvio padrão %.2f g\n", mean(pesos), median(pesos), std(pesos))
println("saída: ", normpath(destino))
