# Harness de Agentes — MorrisonKühlsen

Arquitetura multiagente por **setor** construída para o site **morrisonkuhlsen.com**, baseada nas técnicas do repositório [`msitarzewski/agency-agents`](https://github.com/msitarzewski/agency-agents):

- **Separação por setores (*Divisions*):** cada especialista vive no seu domínio sem poluir o contexto dos demais.
- **Anatomia declarativa padronizada:** YAML frontmatter (`name`, `description`, `color`, `emoji`, `vibe`, `division`, `triggers`) + 7 seções fixas (*Identidade e Memória*, *Missão Central*, *Regras Críticas*, *Entregas Técnicas e Templates*, *Processo de Trabalho*, *Estilo de Comunicação*, *Métricas de Sucesso*).
- **Orquestração NEXUS em 5 fases** ([playbook-nexus.md](estrategia/playbook-nexus.md)) com **handoffs estruturados** ([handoff-templates.md](estrategia/handoff-templates.md)) contra perda de contexto.
- **Portão final adversarial (*Reality Checker*):** parte do veredito padrão `PRECISA DE AJUSTES` e exige evidência executada para cada item do checklist `CLAUDE.md §19`.
- **Portabilidade multi-ferramenta:** scripts automatizados (`agents/scripts/install.sh` e `agents/scripts/validate.py`) que sincronizam os agentes para Claude Code (`.claude/agents/`), Cursor (`.cursor/rules/`) e Gemini/Antigravity (`.gemini/agents/`).

---

## Catálogo de Agentes por Setor

### 1. Estratégia e Orquestração (`agents/estrategia/`)

| Agente | Emoji | Especialidade | Arquivo |
|---|---|---|---|
| **Orquestrador da Agência** | 🎛️ | Classifica a demanda, convoca a equipe mínima, gerencia handoffs NEXUS e coordena loops de QA | [orquestrador-agencia.md](estrategia/orquestrador-agencia.md) |

Documentos de coordenação:
- [playbook-nexus.md](estrategia/playbook-nexus.md) — Ciclo em 5 fases e receitas prontas por tipo de demanda.
- [handoff-templates.md](estrategia/handoff-templates.md) — Templates obrigatórios de handoff, pacote científico, briefing visual, auditoria bibliográfica e veredito QA.

### 2. Conteúdo e Rigor Científico (`agents/conteudo/`)

| Agente | Emoji | Especialidade | Arquivo |
|---|---|---|---|
| **Especialista em Estatística e Matemática** | 📊 | Recálculo por 2 caminhos, rigor de parametrizações, resoluções passo a passo (`§1.5`), interpretações sem falácias (`§2–§3`, `§15`) | [especialista-estatistica.md](conteudo/especialista-estatistica.md) |
| **Provador Formal em Lean 4** | 📐 | Provas em `provas/Provas/*.lean` + Mathlib (`§1.2–§1.3`), zero `sorry`, detecção de hipóteses omitidas | [provador-formal-lean.md](conteudo/provador-formal-lean.md) |
| **Engenheiro de Código e Dados Reais** | 💻 | Blocos poliglotas `code-tabs` (Julia, R, Python) executados com saídas reais (`§4.1`) e scripts reprodutíveis em `scripts/dados/` (`§11`) | [engenheiro-codigo-dados.md](conteudo/engenheiro-codigo-dados.md) |
| **Editor Pedagógico e Glossário** | ✍️ | Voz por tipo de conteúdo (`§17`), arco didático (`§6`), criação imediata de verbetes PT/EN em `_data/glossario.yml` + `CLAUDE.md §14` | [editor-pedagogico.md](conteudo/editor-pedagogico.md) |
| **Tradutor Bilíngue (PT ↔ EN)** | 🌐 | Paridade PT/EN, `ref`/`hreflang`, código/saídas traduzidos, `scripts/gera-formulas-en.py` e revisão ativa do original (`§7`) | [tradutor-bilingue.md](conteudo/tradutor-bilingue.md) |

### 3. Design e Visual (`agents/design/`)

| Agente | Emoji | Especialidade | Arquivo |
|---|---|---|---|
| **Designer da Page** | 🎨 | UI/UX em Jekyll puro, tokens `_sass/_tokens.scss` e `--mk-*`, modo claro/escuro sem flash, impressão, WCAG ≥ 4,5:1 e inspeção Playwright | [designer-da-page.md](design/designer-da-page.md) |
| **Criador de Imagens dos Posts** | 🖼️ | Capas no estilo gravura/xilogravura monocromática (tinta preta + papel marfim, ref. [capa-estilo-gravura.jpg](design/referencias/capa-estilo-gravura.jpg)) em AVIF + JPG social 1200×630 via `vips` (`§8`), gráficos científicos reprodutíveis PT/EN e licenças (`§12`) | [criador-imagens-posts.md](design/criador-imagens-posts.md) |

### 4. Engenharia Interativa (`agents/engenharia/`)

| Agente | Emoji | Especialidade | Arquivo |
|---|---|---|---|
| **Engenheiro de Páginas Interativas** | ⚙️ | `formulas/`, `matematica-basica/`, `calculo/`, tabelas Z/t/F, `stat-calc-core.js`, validação em Node/Julia (`scripts/validacao/`), bordas e acessibilidade (`§13`) | [engenheiro-paginas-interativas.md](engenharia/engenheiro-paginas-interativas.md) |

### 5. SEO e Descoberta Orgânica (`agents/seo/`)

| Agente | Emoji | Especialidade | Arquivo |
|---|---|---|---|
| **Especialista em SEO** | 🔎 | `title` único, `description` (120–155 chars), URLs imutáveis/redirects, `hreflang`/`canonical`, JSON-LD, OpenGraph 1200×630, `sitemap.xml`, `search.json`, links internos e fila Search Console (`§9, §16`) | [especialista-seo.md](seo/especialista-seo.md) |

### 6. Qualidade e Publicação (`agents/qualidade/`)

| Agente | Emoji | Especialidade | Arquivo |
|---|---|---|---|
| **Verificador de Referências e Licenças** | 📚 | Tolerância zero em bibliografia, citações literais, fatos históricos, dados reais e direitos autorais/licenças (`§5, §11, §12`) | [verificador-referencias.md](qualidade/verificador-referencias.md) |
| **Reality Checker** | 🛡️ | Portão final adversarial (`PRECISA DE AJUSTES` por padrão), exige evidência executada de `CLAUDE.md §19` e relatório honesto `§10` | [reality-checker.md](qualidade/reality-checker.md) |

---

## Arquitetura do Fluxo

```mermaid
flowchart TD
    U["Demanda do Autor"] --> O["🎛️ Orquestrador da Agência"]
    O --> F1["Fase 1: Rigor Científico\n📊 Estatística · 📐 Lean 4 · 💻 Código/Dados"]
    F1 --> F2["Fase 2: Produção\n✍️ Editor · 🎨 Designer · 🖼️ Imagens · ⚙️ Interativo"]
    F2 --> F3["Fase 3: Localização & SEO\n🌐 Tradutor PT↔EN · 🔎 SEO · Glossário · Standalone"]
    F3 --> F4["Fase 4: Portão de Qualidade\n📚 Referências · 🔎 Auditoria SEO → 🛡️ Reality Checker"]
    F4 -- "PRECISA DE AJUSTES" --> F2
    F4 -- "APROVADO" --> FIM["Pronto para revisão e commit sob pedido"]
```

---

## Como Usar o Harness

### 1. Instalar / sincronizar nas ferramentas de IA

```bash
# Instalar no projeto para Claude Code (.claude/agents/) — já sincronizado
bash agents/scripts/install.sh --tool claude-project

# Instalar globalmente no Claude Code (~/.claude/agents/ com prefixo mk-)
bash agents/scripts/install.sh --tool claude-global

# Gerar regras para Cursor (.cursor/rules/mk-*.mdc)
bash agents/scripts/install.sh --tool cursor

# Gerar agentes para Gemini / Antigravity (.gemini/agents/)
bash agents/scripts/install.sh --tool gemini

# Listar todos os agentes descobertos
bash agents/scripts/install.sh --list
```

### 2. Validar integridade do harness

```bash
python3 agents/scripts/validate.py
```

Verifica YAML frontmatter, convenção de nomes/pastas, todas as 7 seções da anatomia `agency-agents`, exclusão no `_config.yml` do Jekyll e sincronia com `.claude/agents/`.

### 3. Exemplos de invocação

- **Fluxo completo de post novo:**
  > *"Ative `orquestrador-agencia` seguindo `agents/estrategia/playbook-nexus.md` para criar o post sobre distribuição de Poisson (PT e EN) com exemplos em Julia/R/Python, capa AVIF + JPG social e provas em Lean."*
- **Chamada direta a um setor específico:**
  > *"Ative `especialista-estatistica` para revisar todas as contas e interpretações de `pt/inferencia-estatistica/testes-hipotese.md`."*
  > *"Ative `designer-da-page` para melhorar o contraste das tabelas no modo escuro em `_sass/_prose.scss` e conferir no Playwright."*
  > *"Ative `criador-imagens-posts` para criar a capa no estilo gravura monocromática (`agents/design/referencias/capa-estilo-gravura.jpg`) com JPG social 1200×630 e gerar as figuras PT/EN do post."*
  > *"Ative `especialista-seo` para auditar `title`, `description`, `hreflang`, `og:image`, JSON-LD, `sitemap.xml` e montar a fila do Search Console."*
  > *"Ative `reality-checker` para auditar as mudanças atuais contra o checklist `CLAUDE.md §19`."*
