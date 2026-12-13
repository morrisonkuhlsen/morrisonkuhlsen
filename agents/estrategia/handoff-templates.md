# Templates de Handoff e Veredito QA — MorrisonKühlsen

Inspirado em `strategy/coordination/handoff-templates.md` de `msitarzewski/agency-agents`.
No trabalho multiagente, falhas quase sempre nascem da **perda de contexto entre setores**. Todo repasse entre agentes deve usar um dos templates abaixo — nunca um resumo solto de uma linha.

---

## 1. Handoff Padrão entre Setores

```markdown
## HANDOFF: [Agente Origem] → [Agente Destino]

- **Demanda:** [Nome curto da tarefa / página / post]
- **Fase NEXUS:** [0 | 1 | 2 | 3 | 4]
- **Tipo de conteúdo:** [Post | Página de Área | Fórmula | Lição | Revisão | UI/Design]
- **Arquivos tocados:**
  - `caminho/arquivo-1`
  - `caminho/arquivo-2`
- **O que foi concluído (com evidência):**
  - [Item concluído + comando executado / saída observada]
- **Decisões tomadas e restrições herdadas:**
  - [Ex.: parametrização adotada, método de quartil tipo 7, `ref: nome-do-ref`, URL imutável]
- **O que o próximo agente precisa entregar (Critérios de Aceitação):**
  - [ ] [Critério objetivo 1]
  - [ ] [Critério objetivo 2]
- **Pendências / Não verificado nesta etapa (§10):**
  - [Lista honesta do que ainda falta conferir]
```

---

## 2. Pacote de Evidências Científicas (Estatística / Código / Lean → Editor & QA)

```markdown
## PACOTE DE EVIDÊNCIAS CIENTÍFICAS

- **Página / Assunto:** [Título e URL relativa]
- **Nível 1 — Recálculo independente:**
  - Linguagem/script usado: [Julia / Python / Node]
  - Segundo caminho de conferência: [ex.: fórmula fechada × simulação Monte Carlo / fração Rational × decimal]
  - Valores finais e intermediários conferidos: [tabela curta ou resumo com casas decimais]
- **Nível 2 — Teste de fórmula / bordas (se aplicável):**
  - Casos de borda testados: [0, 1, n pequeno, negativo, denominador → 0]
  - Resultado: [PASSOU / FALHOU]
- **Nível 3 — Prova formal em Lean 4 (se aplicável):**
  - Arquivo: `provas/Provas/<Assunto>.lean`
  - Teoremas provados: [lista]
  - Comando: `cd provas && lake build` → [sem erros, zero `sorry`]
  - Hipóteses exigidas pela prova que o texto DEVE declarar: [ex.: `n ≥ 1`, `P(B) > 0`, independência]
- **Parametrizações e convenções fixadas:**
  - [Ex.: `Exponential(θ)` escala θ=1/λ em Julia, `ddof=1` em NumPy, quartil tipo 7]
- **Alertas de interpretação ("o que o número NÃO diz"):**
  - [Ex.: IC 95% é sobre o método, não sobre μ; p-valor não é P(H₀)]
```

---

## 3. Briefing Visual (Orquestrador / Editor → Criador de Imagens / Designer)

```markdown
## BRIEFING VISUAL

- **Destino:** [Post / Página / Componente UI]
- **Peças solicitadas:**
  - [ ] Capa AVIF (`assets/images/capa-<slug>.avif`) + JPG social 1200×630 (`assets/images/social/capa-<slug>.jpg`)
  - [ ] Gráfico científico PT (`assets/images/<nome>.png`) + EN (`assets/images/<nome>_en.png`)
  - [ ] Ajuste de layout / componente / tema escuro
- **Conceito editorial / dados do gráfico:**
  - [O que o leitor deve enxergar de imediato; se gráfico, link para o script e números exatos do Pacote Científico]
- **Idiomas necessários:** [PT | PT + EN]
- **Requisitos obrigatórios:**
  - **Capas de posts:** estilo gravura/xilogravura monocromática (tinta preta `#111210` + papel marfim `#EDE8DC`, hachuras/pontilhismo, dois planos, zero cor vibrante, zero 3D), fiel à referência `agents/design/referencias/capa-estilo-gravura.jpg`, com área central segura para crop `1200×630`
  - **Gráficos científicos internos:** paleta analítica oficial (`#2540d8`, `#d9631e`, `#8b91a0`, `#c62828`) gerada por script versionado em PT e EN
  - **UI/Layout:** tokens de `_sass/_tokens.scss` (`--mk-*`) com contraste WCAG ≥ 4,5:1 (claro e escuro)
  - Sem imitar artista vivo, sem marcas/logotipos/pessoas vivas reais (capas IA)
  - `alt` descritivo e legenda dizendo o que observar (nos dois idiomas)
```

---

## 4. Relatório de Auditoria Bibliográfica e Licenças (`verificador-referencias`)

```markdown
## AUDITORIA DE REFERÊNCIAS, DADOS E DIREITOS AUTORAIS

- **Alvo:** [Arquivos auditados]
- **Veredito:** [APROVADO | BLOQUEADO]
- **Referências verificadas:**
  - [Referência] — **Fonte de conferência:** [DOI / editora / catálogo / URL oficial] — **Sustenta a afirmação?** [Sim / Não]
- **Citações literais e fatos históricos:**
  - [Trecho / fato] — **Status:** [Confirmado na fonte | Convertido para paráfrase sem aspas | Removido | Pendente]
- **Dados do mundo real (§11):**
  - [Indicador] — **Base, tabela, período, filtros, data de acesso e script reprodutível:** [OK / Falta]
- **Imagens e licenças (§12):**
  - [Arquivo] — **Origem e licença:** [Própria / Gerada por script / CC / Domínio público + crédito]
- **Itens bloqueantes para correção:**
  1. [Item específico com linha/arquivo e ação exata]
- **Não verificado por falta de acesso na sessão (§10):**
  - [Listar — estes itens NÃO podem ir publicados]
```

---

## 5. Relatório de SEO Técnico e Descoberta (`especialista-seo`)

```markdown
## AUDITORIA SEO E INDEXAÇÃO

- **Alvo:** [URLs / arquivos PT e EN]
- **Veredito:** [APROVADO | PRECISA DE AJUSTES]
- **Metadados On-Page:**
  - `title` único no site: [OK / Duplicado] — PT: "[...]" | EN: "[...]"
  - `description` (120–155 chars): PT ([N] chars) | EN ([N] chars)
  - URLs/âncoras publicadas preservadas (ou redirect oficial criado): [OK / Falta]
- **SEO Técnico em `_site/`:**
  - `canonical` e `hreflang` (`pt-BR`, `en`, `x-default` via `ref`): [OK / N/A / Erro]
  - `og:image` e `twitter:image` resolvendo para `/assets/images/social/<NOME>.jpg`: [OK / Caiu no card genérico]
  - JSON-LD (`WebSite`, `Article`, `BreadcrumbList`, `DefinedTermSet`): [Válido / Erro]
  - Presente em `_site/sitemap.xml` e `_site/search.json`: [OK / Falta]
- **Malha Interna e `tags`:**
  - Links internos (glossário, áreas, artigos relacionados via `tags`): [OK / Sugestões]
- **Fila Priorizada do Google Search Console (cota ≤ 11 pedidos / 24h):**
  1. [URL principal PT]
  2. [URL principal EN]
```

---

## 6. Veredito Final do Reality Checker (Portão de Publicação)

```markdown
## VEREDITO DO REALITY CHECKER

- **Alvo:** [Página(s) / PR / conjunto de arquivos]
- **Ciclo de revisão:** [1/3 | 2/3 | 3/3]
- **Status Final:** `PRECISA DE AJUSTES` | `APROVADO`

### Evidências Executadas
| Verificação | Comando / Método | Resultado |
|---|---|---|
| Build Jekyll | `bundle exec jekyll build` | [OK / ERRO] |
| Código Julia / R / Python | [comandos executados] | [OK / N/A / ERRO] |
| Provas Lean 4 | `cd provas && lake build` | [OK / N/A / ERRO] |
| Validação numérica JS | `node ...` / `scripts/validacao/` | [OK / N/A / ERRO] |
| Renderização Playwright | Desktop claro, Desktop escuro, Mobile | [OK / N/A / ERRO] |
| Coerência numérica (§1.6) | Texto × tabela × gráfico × código × EN | [OK / ERRO] |
| Referências e licenças (§5, §12) | Relatório `verificador-referencias` | [OK / ERRO] |
| SEO, URLs, sitemap, search.json (§16) | Conferência em `_site/` | [OK / ERRO] |

### Falhas Bloqueantes (se `PRECISA DE AJUSTES`)
1. **[Setor responsável]** — `[arquivo:linha]` — [Descrição objetiva do defeito + evidência + correção esperada]

### Verbetes de Glossário Criados (§14)
- [Lista de termos adicionados a `_data/glossario.yml` e `CLAUDE.md`, ou "Nenhum"]

### O que NÃO foi verificado (§10 — obrigatório)
- [Listar honestamente tudo que não pôde ser executado, aberto ou conferido e o motivo; se tudo foi verificado, declarar explicitamente quais checagens cobriram o escopo]
```
