# Playbook NEXUS — Agência Editorial e Técnica MorrisonKühlsen

Este playbook adapta a arquitetura **NEXUS** (*Network of EXperts, Unified in Strategy*, de `msitarzewski/agency-agents`) à realidade do site **morrisonkuhlsen.com**. Ele transforma personas isoladas em um pipeline coordenado com portões de qualidade rígidos, loops Produtor ↔ Verificador e rastreabilidade completa de evidências.

---

## Princípio Soberano

> **Nada é publicado sem ter sido verificado.** (`CLAUDE.md`)
> Todo agente trabalha sob uma regra de ouro: afirmação sem evidência executada (código rodado, prova compilada em Lean, fonte bibliográfica conferida, captura renderizada no navegador) não avança de fase.

---

## Mapa dos Setores (Divisions)

| Setor | Pasta | Agentes | Responsabilidade |
|---|---|---|---|
| **Estratégia** | `agents/estrategia/` | `orquestrador-agencia` | Decompor demandas, selecionar a equipe mínima, gerir handoffs e portões de qualidade |
| **Conteúdo & Rigor** | `agents/conteudo/` | `especialista-estatistica`, `provador-formal-lean`, `engenheiro-codigo-dados`, `editor-pedagogico`, `tradutor-bilingue` | Rigor estatístico, demonstrações formais Lean 4, código poliglota (Julia/R/Python) + dados reais, texto pedagógico + glossário, tradução PT ↔ EN |
| **Design & Visual** | `agents/design/` | `designer-da-page`, `criador-imagens-posts` | Design system (`_tokens.scss`), layout editorial, modo escuro, impressão, capas AVIF/JPG social e gráficos científicos reprodutíveis |
| **Engenharia** | `agents/engenharia/` | `engenheiro-paginas-interativas` | Calculadoras, 80+ fórmulas interativas, lições de Matemática/Cálculo, tabelas Z/t/F, validação numérica contra Julia |
| **SEO & Descoberta** | `agents/seo/` | `especialista-seo` | Intenção de busca, `title`/`description`, URLs imutáveis, `hreflang`/`canonical`, JSON-LD, OpenGraph 1200×630, `sitemap.xml`, `search.json`, links internos e fila Search Console |
| **Qualidade** | `agents/qualidade/` | `verificador-referencias`, `reality-checker` | Tolerância zero em bibliografia/citações/licenças e portão final adversarial (`PRECISA DE AJUSTES` por padrão) |

---

## Ciclo de Vida em 5 Fases (NEXUS Adaptado)

```mermaid
flowchart LR
    F0["Fase 0: Descoberta e Pauta\n(Orquestrador + Estatística)"]
    F1["Fase 1: Rigor e Provas\n(Estatística + Lean + Código/Dados)"]
    F2["Fase 2: Produção Editorial e Visual\n(Editor + Designer + Imagens + Interativo)"]
    F3["Fase 3: Localização, SEO e Integração\n(Tradutor PT-EN + SEO + Glossário + Standalone)"]
    F4["Fase 4: Endurecimento e Portão Final\n(Verificador de Referências + Auditoria SEO + Reality Checker)"]

    F0 --> F1 --> F2 --> F3 --> F4
    F4 -- "PRECISA DE AJUSTES\n(máx. 3 ciclos)" --> F2
    F4 -- "APROVADO" --> PUB["Pronto para revisão do autor\n(commit só sob pedido)"]
```

### Fase 0 — Descoberta, Escopo e Contrato
- **Quem atua:** `orquestrador-agencia` (+ `especialista-estatistica`, `especialista-seo` ou `designer-da-page` conforme o tipo).
- **Entregas:** Classificação do tipo de conteúdo (Post, Página de Área, Fórmula Interativa, Lição de Matemática/Cálculo, Revisão de Página, Redesign UI), lista de arquivos-alvo, intenção de busca/slugs/títulos (`especialista-seo`), URLs imutáveis (`CLAUDE.md §16`) e definição da equipe mínima.
- **Portão de saída:** Handoff inicial preenchido com critérios objetivos de aceitação.

### Fase 1 — Fundação Científica, Cálculos e Provas
- **Quem atua:** `especialista-estatistica`, `engenheiro-codigo-dados` e (quando houver propriedade/identidade geral) `provador-formal-lean`.
- **Entregas:**
  - Nível 1: todas as contas (finais e intermediárias) refeitas em código por dois caminhos independentes.
  - Nível 2: fórmulas/algoritmos novos testados contra força bruta ou simulação com bordas.
  - Nível 3: identidades gerais formalizadas em `provas/Provas/<Assunto>.lean` com `lake build` sem `sorry`.
  - Scripts poliglotas (Julia, R, Python) executados com saídas reais capturadas.
- **Portão de saída:** Pacote de Evidências Científicas sem discrepância numérica.

### Fase 2 — Produção Editorial, Design, Imagens e Interatividade
- **Quem atua (em paralelo quando independente):**
  - `editor-pedagogico`: redação na voz correta (`§17`), resolução à mão passo a passo (`§1.5`), novos verbetes em `_data/glossario.yml` + `CLAUDE.md §14`.
  - `criador-imagens-posts`: capas editoriais no estilo gravura/xilogravura monocromática (tinta preta + papel marfim, referência `agents/design/referencias/capa-estilo-gravura.jpg`) em AVIF + JPG social 1200×630 via `vips`, e figuras científicas em Julia/R/Python na paleta analítica do site (PT e EN).
  - `designer-da-page`: ajustes de CSS/HTML/tokens `--mk-*`, layout responsivo, modo claro/escuro e impressão.
  - `engenheiro-paginas-interativas`: páginas avulsas (`formulas/`, `matematica-basica/`, `calculo/`, painéis em `_includes/`), validadas em Node/Julia.
- **Portão de saída:** Artefatos prontos em PT com coerência numérica interna (`§1.6`).

### Fase 3 — Localização Bilíngue, SEO On-Page e Integração ao Site
- **Quem atua:** `tradutor-bilingue`, `especialista-seo` (e `engenheiro-paginas-interativas` se houver `gera-formulas-en.py` / `_data/standalone.yml`).
- **Entregas:**
  - Versão EN com mesmo `ref`, `lang: en`, `permalink: /en/...`, notação numérica em inglês, código/saídas/gráficos traduzidos.
  - Se o tradutor descobrir qualquer erro no original PT, corrige **nas duas línguas** e registra no handoff.
  - Revisão de `title` único, `description` (120–155 chars), `tags` (`related.html`), links internos bidirecionais e atualização de `_data/standalone.yml`, paginação de vizinhos e `_data/glossario.yml` (blocos `pt:` e `en:`).
- **Portão de saída:** Par PT ↔ EN sincronizado, on-page SEO fechado e links internos checados.

### Fase 4 — Endurecimento e Portão Adversarial (Qualidade)
- **Quem atua:** `verificador-referencias` + `especialista-seo` (auditoria técnica pós-build) → `reality-checker`.
- **Loop Produtor ↔ Verificador:**
  1. `verificador-referencias` audita toda bibliografia, citação literal, fato histórico, dado do mundo real e licença de imagem (`§5`, `§11`, `§12`).
  2. `especialista-seo` audita o HTML gerado em `_site/` (`canonical`, `hreflang`, `og:image` JPG 1200×630, JSON-LD, `sitemap.xml`, `search.json`, unicidade de títulos) e monta a fila priorizada do Google Search Console (≤ 11 URLs/24h).
  3. `reality-checker` executa o portão final adversarial (`§19`): `bundle exec jekyll build`, `lake build`, testes Node/Julia, verificação visual em Playwright (claro, escuro e mobile), coerência numérica ponta a ponta e consolidação das auditorias.
  4. Se o veredito for `PRECISA DE AJUSTES`, o Orquestrador devolve **exatamente os itens reprovados** ao setor responsável (limite de 3 iterações; após a 3ª, escalar ao usuário com diagnóstico transparente).
  5. Todo item não verificado por limitação de ambiente vai obrigatoriamente listado na seção `Não Verificado (§10)`.

---

## Fluxos Prontos por Tipo de Demanda

| Demanda | Sequência de Agentes (Equipe Mínima) |
|---|---|
| **Post novo (PT + EN)** | `orquestrador-agencia` (+ `especialista-seo` na pauta) → `especialista-estatistica` + `engenheiro-codigo-dados` (+ `provador-formal-lean` se houver identidade) → `editor-pedagogico` + `criador-imagens-posts` → `tradutor-bilingue` + `especialista-seo` → `verificador-referencias` → `reality-checker` |
| **Nova fórmula interativa** | `orquestrador-agencia` → `especialista-estatistica` (+ `provador-formal-lean`) → `engenheiro-paginas-interativas` + `designer-da-page` → `tradutor-bilingue` (`formulas_en_data.py` + `gera-formulas-en.py`) + `especialista-seo` → `reality-checker` |
| **Nova lição (Matemática/Cálculo)** | `orquestrador-agencia` → `especialista-estatistica` + `provador-formal-lean` → `editor-pedagogico` + `engenheiro-paginas-interativas` → `tradutor-bilingue` + `especialista-seo` → `reality-checker` |
| **Revisão de página existente (§18)** | `orquestrador-agencia` → `especialista-estatistica` + `engenheiro-codigo-dados` + `verificador-referencias` → `editor-pedagogico` + `tradutor-bilingue` + `especialista-seo` → `reality-checker` |
| **Auditoria / migração SEO ou redirects** | `orquestrador-agencia` → `especialista-seo` (+ `editor-pedagogico` se ajustar títulos/descriptions) → `reality-checker` |
| **Redesign / melhoria de UI ou tema escuro** | `orquestrador-agencia` → `designer-da-page` (+ `engenheiro-paginas-interativas` se mexer em JS) → `reality-checker` |
| **Nova capa ou lote de figuras** | `orquestrador-agencia` → `criador-imagens-posts` + `especialista-estatistica` (se gráfico) → `verificador-referencias` (licenças) → `reality-checker` |

---

## Regras de Escalada e Segurança Operacional

1. **Commit e push:** Nenhum agente faz `git commit` ou `git push` sem pedido explícito do usuário (`CLAUDE.md §9`).
2. **Arquivo proibido:** `assets/images/image-post.png` nunca entra em commit.
3. **URLs imutáveis:** Nenhuma URL já publicada pode mudar sem redirecionamento explícito (`§16`).
4. **Honestidade radical (`§10`):** Qualquer dúvida sobre conta, citação, fato histórico ou licença bloqueia a publicação e sobe ao usuário como pendência ou issue.
