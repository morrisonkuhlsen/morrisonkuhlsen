/* Página Minha conta / My account (_includes/minha-conta.html).
 * Depende de assets/js/progresso.js (window.Progresso), carregado antes.
 *
 * Sem Supabase configurado: mostra o aviso de modo local e a lista.
 * Com Supabase: entrar com e-mail e senha, criar conta (com confirmação do
 * e-mail), esqueci a senha, link por e-mail sem senha, provedores listados em
 * Progresso.PROVEDORES, trocar senha, sincronização, sair e apagar a conta.
 * Nenhuma ação destrutiva usa confirm(): a confirmação aparece na página.
 */
(() => {
  const P = window.Progresso;
  const raiz = document.querySelector("[data-conta]");
  if (!P || !raiz) return;
  // Proteção defensiva contra clickjacking em iframe (o GitHub Pages não
  // permite enviar X-Frame-Options nem frame-ancestors em CSP).
  if (window.self !== window.top) {
    raiz.hidden = true;
    return;
  }
  const { t } = P;
  const $ = sel => raiz.querySelector(sel);

  const estado = $("[data-conta-estado]");
  const local = $("[data-conta-local]");
  const form = $("[data-conta-entrar]");
  const novaSenha = $("[data-conta-nova-senha]");
  const logado = $("[data-conta-logado]");
  const entrada = $("[data-conta-entrada]");
  const acoes = $("[data-conta-acoes]");
  const titulo = $("[data-conta-titulo]");
  const formTermos = $("[data-conta-termos]");

  // Versão dos Termos de Uso = data da "Última atualização" de
  // pt/terms-of-use.md. Mudança importante nos termos: troque a data aqui e
  // lá, e todo mundo vê o cartão de aceite na próxima entrada.
  const TERMOS_VERSAO = "2026-12-20";
  const metaDe = u => (u && u.user_metadata) || {};
  const termosOk = u => Boolean(metaDe(u).termos && metaDe(u).termos.versao === TERMOS_VERSAO);
  const querNovidades = u => Boolean(metaDe(u).novidades && metaDe(u).novidades.ativo === true);
  // Histórico com a hora do servidor (tabela consentimentos, supabase/schema.sql).
  // Se a tabela ainda não existir, o aceite continua valendo pelo user_metadata.
  async function registrarConsentimento(c, linhas) {
    try { await c.from("consentimentos").insert(linhas); } catch (e) {}
  }
  // Conta, progresso e "Seus dados": só com login. Sem login, a página é só
  // a tela de entrada.
  const corpo = $("[data-conta-corpo]");
  // A mensagem de estado é uma só e muda de lugar: no cartão de entrada ou
  // no bloco da conta, conforme haja login.
  const lugarEstado = { fora: $("[data-estado-entrada]"), dentro: $("[data-estado-logado]") };
  const resumo = $("[data-conta-resumo]");
  const btApagar = $("[data-conta-apagar]");
  const confirmar = $("[data-conta-confirmar]");
  const confirmarTexto = $("[data-conta-confirmar-texto]");
  const itens = Array.from(raiz.querySelectorAll("li[data-pagina]"));

  const dataCurta = iso => new Intl.DateTimeFormat(P.EN ? "en-US" : "pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
  const dataDiaMes = ms => new Intl.DateTimeFormat(P.EN ? "en-US" : "pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(ms));
  const fmtPct = v => {
    const casas = v > 0 && v < 10 ? 1 : 0;
    return `${new Intl.NumberFormat(P.EN ? "en-US" : "pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(v)}%`;
  };
  const fmtDeltaPct = v => (v > 0 ? `+${fmtPct(v)}` : fmtPct(0));
  const fmtDec = v => new Intl.NumberFormat(P.EN ? "en-US" : "pt-BR", { maximumFractionDigits: 1 }).format(v);
  const dobrar = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const dizer = msg => { estado.textContent = msg; };

  // ─── Meta semanal (user_metadata.meta_semanal + localStorage) ────────────
  const CHAVE_META = "mk-meta";
  const PREFIXO_PROB = "/problema-semanal/";
  const metaValida = v => {
    const n = Number(v);
    return Number.isInteger(n) && n >= 0 && n <= 14 ? n : null;
  };
  const lerMeta = () => {
    try {
      const m = metaValida(localStorage.getItem(CHAVE_META));
      return m === null ? 0 : m;
    } catch (e) { return 0; }
  };
  const gravarMetaLocal = n => {
    try { localStorage.setItem(CHAVE_META, String(n)); } catch (e) {}
  };
  let metaSemanal = lerMeta();

  // Segunda-feira 00:00 da semana local que contém `d`.
  function inicioSemana(d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dia = x.getDay();
    x.setDate(x.getDate() + (dia === 0 ? -6 : 1 - dia));
    return x.getTime();
  }

  // Coleta todos os timestamps válidos de atividade (conclusões + revisões + problemas semanais).
  function timestampsAtividades(prog, rev) {
    const lista = [];
    const chaveDia = ms => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    const vistos = new Set();
    for (const [p, iso] of Object.entries(prog)) {
      const ms = Date.parse(iso);
      if (Number.isNaN(ms)) continue;
      vistos.add(`${p}|${chaveDia(ms)}`);
      lista.push(ms);
    }
    for (const [p, iso] of Object.entries(rev)) {
      const ms = Date.parse(iso);
      if (Number.isNaN(ms)) continue;
      const k = `${p}|${chaveDia(ms)}`;
      if (vistos.has(k)) continue;
      vistos.add(k);
      lista.push(ms);
    }
    return lista;
  }

  // ─── Gráficos de evolução (SVG puro, sem dependências externas) ──────────
  const SVG_NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs = {}) => {
    const e = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    return e;
  };
  let periodoEvolucao = "30";

  // Série acumulada por dia para uma lista de páginas, na janela escolhida.
  function serieEvolucao(prog, paginas, periodo) {
    const ts = [];
    for (const p of paginas) {
      if (!(p in prog)) continue;
      const ms = Date.parse(prog[p]);
      if (!Number.isNaN(ms)) ts.push(ms);
    }
    ts.sort((a, b) => a - b);

    const agora = new Date();
    const hoje0 = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime();
    const fim = hoje0 + 864e5 - 1;
    let dias;
    if (periodo === "tudo") {
      if (ts.length) {
        const prim = new Date(ts[0]);
        const prim0 = new Date(prim.getFullYear(), prim.getMonth(), prim.getDate()).getTime();
        dias = Math.max(14, Math.round((hoje0 - prim0) / 864e5) + 3);
      } else {
        dias = 30;
      }
    } else {
      dias = Number(periodo) || 30;
    }

    const inicio = hoje0 - (dias - 1) * 864e5;
    const nPontos = Math.min(dias, 45);
    const pontos = [];
    let j = 0;
    while (j < ts.length && ts[j] < inicio) j += 1;
    const antes = j;

    for (let i = 0; i < nPontos; i++) {
      const tPonto = nPontos === 1
        ? fim
        : Math.round(inicio + ((fim - inicio) * i) / (nPontos - 1));
      while (j < ts.length && ts[j] <= tPonto) j += 1;
      const pct = paginas.length ? (100 * j) / paginas.length : 0;
      pontos.push({ t: tPonto, n: j, pct });
    }
    const atual = pontos.length ? pontos[pontos.length - 1].n : 0;
    const atualPct = paginas.length ? (100 * atual) / paginas.length : 0;
    const antesPct = paginas.length ? (100 * antes) / paginas.length : 0;
    return {
      pontos,
      antes,
      atual,
      total: paginas.length,
      delta: atual - antes,
      atualPct,
      deltaPct: Math.max(0, atualPct - antesPct),
      inicio,
      fim,
    };
  }

  // Sparkline compacto estilo ticker (linha crescente + área suave + ponto final).
  function desenharSpark(el, serie, gradId) {
    if (!el) return;
    el.replaceChildren();
    const vb = (el.getAttribute("viewBox") || "0 0 96 34").split(/\s+/).map(Number);
    const W = vb[2] || 96, H = vb[3] || 34;
    const px = 3, py = 5, iw = W - 2 * px, ih = H - 2 * py;
    const pts = serie.pontos;
    const vals = pts.map(p => p.n);
    const min = Math.min(...vals);
    const max = Math.max(...vals);

    if (max === 0) {
      const y0 = H - py;
      el.append(
        svgEl("line", { x1: px, y1: y0, x2: W - px, y2: y0, class: "spark__base" }),
        svgEl("circle", { cx: W - px, cy: y0, r: 2.3, class: "spark__ponto spark__ponto--zero" })
      );
      return;
    }

    const span = Math.max(1, max - (min === max ? 0 : min));
    const baseMin = min === max ? 0 : min;
    const coords = pts.map((p, i) => [
      px + (pts.length > 1 ? (iw * i) / (pts.length - 1) : iw),
      py + ih - ((p.n - baseMin) / span) * ih,
    ]);

    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1" });
    grad.append(
      svgEl("stop", { offset: "0%", "stop-color": "var(--accent)", "stop-opacity": "0.28" }),
      svgEl("stop", { offset: "100%", "stop-color": "var(--accent)", "stop-opacity": "0" })
    );
    defs.append(grad);

    const linhaD = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(" ");
    const areaD = `${linhaD} L${coords[coords.length - 1][0].toFixed(1)} ${(H - py + 1).toFixed(1)} L${coords[0][0].toFixed(1)} ${(H - py + 1).toFixed(1)} Z`;
    const ult = coords[coords.length - 1];

    el.append(
      defs,
      svgEl("path", { d: areaD, fill: `url(#${gradId})` }),
      svgEl("path", { d: linhaD, class: "spark__linha" }),
      svgEl("circle", { cx: ult[0].toFixed(1), cy: ult[1].toFixed(1), r: 5, class: "spark__halo" }),
      svgEl("circle", { cx: ult[0].toFixed(1), cy: ult[1].toFixed(1), r: 2.5, class: "spark__ponto" })
    );
  }

  // Gráfico principal de evolução acumulada com eixo, grade e cursor interativo.
  function pintarEvolucao(prog) {
    const svg = $("[data-evolucao-svg]");
    if (!svg) return;
    const todas = itens.map(li => li.dataset.pagina);
    const serie = serieEvolucao(prog, todas, periodoEvolucao);

    const valorEl = $("[data-evolucao-valor]");
    const deltaEl = $("[data-evolucao-delta]");
    const leituraEl = $("[data-evolucao-leitura]");
    const legendaEl = $("[data-evolucao-legenda]");
    const vazioEl = $("[data-evolucao-vazio]");

    if (valorEl) valorEl.textContent = fmtPct(serie.atualPct);
    if (deltaEl) {
      const rotuloJanela = periodoEvolucao === "tudo"
        ? t("no total", "all time")
        : t(`em ${periodoEvolucao}d`, `in ${periodoEvolucao}d`);
      deltaEl.textContent = `${fmtDeltaPct(serie.deltaPct)} ${rotuloJanela}`;
      deltaEl.classList.toggle("is-positivo", serie.delta > 0);
    }

    const resumoPadrao = () => {
      if (!leituraEl) return;
      if (serie.atual === 0) {
        leituraEl.textContent = t("0 lições concluídas até agora", "0 lessons finished so far");
        return;
      }
      const dTxt = serie.delta === 1
        ? t("+1 lição", "+1 lesson")
        : t(`+${serie.delta} lições`, `+${serie.delta} lessons`);
      const per = periodoEvolucao === "tudo"
        ? t("desde o início", "since start")
        : t(`nos últimos ${periodoEvolucao} dias`, `in the last ${periodoEvolucao} days`);
      leituraEl.textContent = `${dTxt} ${per} · ${serie.atual}/${serie.total}`;
    };
    resumoPadrao();

    if (legendaEl) {
      const areas = Array.from(raiz.querySelectorAll("[data-area]"));
      const ativas = [];
      for (const area of areas) {
        const daArea = itens.filter(li => li.dataset.pagina.startsWith(area.dataset.area));
        const feitasArea = daArea.filter(li => li.dataset.pagina in prog).length;
        if (feitasArea > 0) {
          const nome = area.querySelector(".area__titulo").textContent.trim();
          ativas.push(`${nome}: ${feitasArea}/${daArea.length}`);
        }
      }
      legendaEl.textContent = ativas.length
        ? (ativas.length <= 3 ? ativas.join(" · ") : t(`${ativas.length} de ${areas.length} áreas em andamento`, `${ativas.length} of ${areas.length} areas in progress`))
        : t(`${areas.length} áreas disponíveis`, `${areas.length} areas available`);
    }
    if (vazioEl) vazioEl.hidden = serie.atual > 0;

    svg.replaceChildren();
    const W = 680, H = 190;
    const ml = 34, mr = 16, mt = 14, mb = 28;
    const iw = W - ml - mr, ih = H - mt - mb;
    const pts = serie.pontos;
    const maxN = Math.max(0, ...pts.map(p => p.n));
    const yMax = maxN <= 4 ? 4 : maxN <= 10 ? Math.ceil(maxN * 1.25) : Math.min(serie.total, Math.ceil((maxN * 1.15) / 5) * 5);

    const xOf = i => ml + (pts.length > 1 ? (iw * i) / (pts.length - 1) : iw);
    const yOf = n => mt + ih - (n / yMax) * ih;

    // Grade horizontal e rótulos do eixo Y (3 marcas limpas: 0, meio, topo).
    const marcasY = [0, Math.round(yMax / 2), yMax];
    for (const v of marcasY) {
      const y = yOf(v);
      svg.append(svgEl("line", { x1: ml, y1: y.toFixed(1), x2: W - mr, y2: y.toFixed(1), class: v === 0 ? "ev__eixo" : "ev__grade" }));
      const txt = svgEl("text", { x: ml - 8, y: (y + 3.5).toFixed(1), class: "ev__rotulo ev__rotulo--y" });
      txt.textContent = String(v);
      svg.append(txt);
    }

    // Rótulos do eixo X (início, meio e hoje).
    const idxsX = [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
    for (const idx of idxsX) {
      const x = xOf(idx);
      const anc = idx === 0 ? "start" : idx === pts.length - 1 ? "end" : "middle";
      const txt = svgEl("text", { x: x.toFixed(1), y: H - 6, "text-anchor": anc, class: "ev__rotulo" });
      txt.textContent = idx === pts.length - 1 ? t("Hoje", "Today") : dataDiaMes(pts[idx].t);
      svg.append(txt);
    }

    // Área em degradê e curva principal.
    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: "mk-ev-grad", x1: "0", y1: "0", x2: "0", y2: "1" });
    grad.append(
      svgEl("stop", { offset: "0%", "stop-color": "var(--accent)", "stop-opacity": "0.24" }),
      svgEl("stop", { offset: "100%", "stop-color": "var(--accent)", "stop-opacity": "0" })
    );
    defs.append(grad);
    svg.append(defs);

    const coords = pts.map((p, i) => [xOf(i), yOf(p.n)]);
    const linhaD = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(" ");
    const areaD = `${linhaD} L${coords[coords.length - 1][0].toFixed(1)} ${yOf(0).toFixed(1)} L${coords[0][0].toFixed(1)} ${yOf(0).toFixed(1)} Z`;

    if (maxN > 0) svg.append(svgEl("path", { d: areaD, fill: "url(#mk-ev-grad)" }));
    svg.append(svgEl("path", { d: linhaD, class: maxN > 0 ? "ev__linha" : "ev__linha ev__linha--zero" }));

    // Pontos discretos nos dias em que houve avanço.
    for (let i = 0; i < pts.length; i++) {
      const subiu = i === 0 ? pts[i].n > serie.antes : pts[i].n > pts[i - 1].n;
      if (subiu) {
        svg.append(svgEl("circle", { cx: coords[i][0].toFixed(1), cy: coords[i][1].toFixed(1), r: 3.2, class: "ev__marco" }));
      }
    }

    const ult = coords[coords.length - 1];
    svg.append(
      svgEl("circle", { cx: ult[0].toFixed(1), cy: ult[1].toFixed(1), r: 6.5, class: maxN > 0 ? "ev__halo" : "ev__halo ev__halo--zero" }),
      svgEl("circle", { cx: ult[0].toFixed(1), cy: ult[1].toFixed(1), r: 3.5, class: maxN > 0 ? "ev__ponto" : "ev__ponto ev__ponto--zero" })
    );

    // Cursor interativo ao passar o ponteiro sobre o gráfico.
    const guia = svgEl("line", { x1: ml, y1: mt, x2: ml, y2: mt + ih, class: "ev__cursor", hidden: "" });
    const foco = svgEl("circle", { cx: ml, cy: yOf(0), r: 4.5, class: "ev__foco", hidden: "" });
    const alvo = svgEl("rect", { x: ml, y: mt, width: iw, height: ih, fill: "transparent", class: "ev__hit" });
    alvo.addEventListener("pointermove", e => {
      const r = svg.getBoundingClientRect();
      if (!r.width) return;
      const sx = ((e.clientX - r.left) / r.width) * W;
      const frac = Math.max(0, Math.min(1, (sx - ml) / iw));
      const idx = Math.round(frac * (pts.length - 1));
      const p = pts[idx];
      const [cx, cy] = coords[idx];
      guia.setAttribute("x1", cx.toFixed(1));
      guia.setAttribute("x2", cx.toFixed(1));
      guia.removeAttribute("hidden");
      foco.setAttribute("cx", cx.toFixed(1));
      foco.setAttribute("cy", cy.toFixed(1));
      foco.removeAttribute("hidden");
      if (leituraEl) {
        const lTxt = p.n === 1 ? t("1 lição", "1 lesson") : t(`${p.n} lições`, `${p.n} lessons`);
        leituraEl.textContent = `${dataCurta(p.t)} · ${lTxt} (${fmtPct(p.pct)})`;
      }
    });
    alvo.addEventListener("pointerleave", () => {
      guia.setAttribute("hidden", "");
      foco.setAttribute("hidden", "");
      resumoPadrao();
    });
    svg.append(guia, foco, alvo);
  }

  for (const b of raiz.querySelectorAll("[data-periodo]")) {
    b.addEventListener("click", () => {
      periodoEvolucao = b.dataset.periodo;
      for (const o of raiz.querySelectorAll("[data-periodo]")) o.setAttribute("aria-pressed", String(o === b));
      pintarEvolucao(P.ler());
    });
  }

  // ─── Problema Semanal (sincronizado via /problema-semanal/<id>) ──────────
  function pintarProblemasSemanais(prog) {
    const bloco = $("[data-problemas-semanais]");
    if (!bloco) return;
    const paginas = Object.keys(prog).filter(p => p.startsWith(PREFIXO_PROB));
    const n = paginas.length;
    const conta = bloco.querySelector("[data-problemas-conta]");
    if (conta) {
      conta.textContent = n === 0
        ? t("Nenhum resolvido ainda · sincronizado", "None solved yet · synced")
        : P.EN
          ? `${n} problem${n === 1 ? "" : "s"} solved · synced`
          : `${n} ${n === 1 ? "problema resolvido" : "problemas resolvidos"} · sincronizado`;
    }
    const serie = serieEvolucao(prog, paginas, 30);
    const deltaEl = bloco.querySelector("[data-problemas-delta]");
    if (deltaEl) {
      deltaEl.textContent = serie.delta > 0 ? `+${serie.delta}` : "";
      deltaEl.classList.toggle("is-positivo", serie.delta > 0);
    }
    desenharSpark(bloco.querySelector("[data-problemas-spark]"), serie, "mk-spark-prob");
  }

  // ─── Heatmap de consistência (12 semanas) + ritmo médio e estimativa ─────
  function pintarHeatmapERitmo(prog, rev) {
    const grade = $("[data-conta-heatmap]");
    const leitura = $("[data-heatmap-leitura]");
    const velEl = $("[data-ritmo-velocidade]");
    const semEl = $("[data-ritmo-semanas]");
    const recEl = $("[data-ritmo-recorde]");
    const estEl = $("[data-ritmo-estimativa]");
    const diasBarras = $("[data-dias-barras]");
    const diasResumo = $("[data-dias-resumo]");
    if (!grade) return;

    const agora = new Date();
    const hoje0 = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime();
    const semAtual = inicioSemana(agora);
    const semInicio = semAtual - 11 * 7 * 864e5; // 12 semanas completas (segunda a domingo)

    const porDia = new Map();
    const chaveDeMs = ms => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    const atividades = timestampsAtividades(prog, rev);
    for (const ms of atividades) {
      const k = chaveDeMs(ms);
      porDia.set(k, (porDia.get(k) || 0) + 1);
    }

    let semanasAtivas = 0;
    const celulas = [];
    for (let s = 0; s < 12; s++) {
      let teveNaSemana = false;
      for (let d = 0; d < 7; d++) {
        const diaMs = semInicio + (s * 7 + d) * 864e5;
        const futuro = diaMs > hoje0;
        const n = futuro ? 0 : (porDia.get(chaveDeMs(diaMs)) || 0);
        if (n > 0) teveNaSemana = true;
        const nivel = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : 3;
        const cell = document.createElement("span");
        cell.className = `hm__cel hm-${nivel}${futuro ? " is-futuro" : ""}`;
        if (!futuro) {
          const rotulo = n === 0
            ? t(`${dataCurta(diaMs)} · sem atividade`, `${dataCurta(diaMs)} · no activity`)
            : n === 1
              ? t(`${dataCurta(diaMs)} · 1 atividade`, `${dataCurta(diaMs)} · 1 activity`)
              : t(`${dataCurta(diaMs)} · ${n} atividades`, `${dataCurta(diaMs)} · ${n} activities`);
          cell.title = rotulo;
          cell.addEventListener("pointerenter", () => { if (leitura) leitura.textContent = rotulo; });
        }
        celulas.push(cell);
      }
      if (teveNaSemana) semanasAtivas += 1;
    }
    grade.replaceChildren(...celulas);

    const textoPadrao = semanasAtivas === 0
      ? t("nenhuma semana ativa", "no active weeks yet")
      : semanasAtivas === 1
        ? t("1 semana ativa", "1 active week")
        : t(`${semanasAtivas} semanas ativas`, `${semanasAtivas} active weeks`);
    if (leitura) leitura.textContent = textoPadrao;
    grade.onpointerleave = () => { if (leitura) leitura.textContent = textoPadrao; };

    // Ritmo recente: lições curriculares concluídas nos últimos 28 dias (4 semanas).
    const licoes = itens.map(li => li.dataset.pagina);
    const feitas = licoes.filter(p => p in prog).length;
    const faltam = Math.max(0, licoes.length - feitas);
    const ha28d = hoje0 - 27 * 864e5;
    let recentes = 0;
    let primRecente = Infinity;
    for (const p of licoes) {
      if (!(p in prog)) continue;
      const ms = Date.parse(prog[p]);
      if (!Number.isNaN(ms) && ms >= ha28d) {
        recentes += 1;
        if (ms < primRecente) primRecente = ms;
      }
    }
    const semanasJanela = recentes > 0 ? Math.max(1, Math.min(4, Math.ceil((hoje0 - primRecente + 864e5) / (7 * 864e5)))) : 4;
    const ritmo = recentes / semanasJanela;

    if (velEl) {
      velEl.textContent = ritmo > 0
        ? t(`${fmtDec(ritmo)} lições/sem`, `${fmtDec(ritmo)} lessons/wk`)
        : "—";
    }
    if (semEl) semEl.textContent = `${semanasAtivas} / 12`;

    // Melhor semana (recorde de atividades numa única semana) + distribuição Seg–Dom.
    const porSemana = new Map();
    const porDiaSem = [0, 0, 0, 0, 0, 0, 0];
    for (const ms of atividades) {
      const dObj = new Date(ms);
      const s0 = inicioSemana(dObj);
      porSemana.set(s0, (porSemana.get(s0) || 0) + 1);
      porDiaSem[(dObj.getDay() + 6) % 7] += 1;
    }
    const maxSemana = porSemana.size ? Math.max(...porSemana.values()) : 0;
    if (recEl) {
      recEl.textContent = maxSemana > 0
        ? (maxSemana === 1 ? t("1 atividade", "1 activity") : t(`${maxSemana} ativ.`, `${maxSemana} acts`))
        : "—";
    }
    if (diasBarras) {
      const rotCurto = P.EN ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
      const rotLongo = P.EN
        ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        : ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
      const pico = Math.max(...porDiaSem);
      diasBarras.replaceChildren(...porDiaSem.map((v, i) => {
        const col = document.createElement("div");
        col.className = `dias__col${pico > 0 && v === pico ? " is-pico" : ""}`;
        col.title = `${rotLongo[i]}: ${v}`;
        const trilha = document.createElement("div");
        trilha.className = "dias__trilha";
        const barra = document.createElement("span");
        barra.style.height = pico > 0 ? `${Math.max(v > 0 ? 18 : 0, Math.round((100 * v) / pico))}%` : "0%";
        trilha.appendChild(barra);
        const lbl = document.createElement("span");
        lbl.className = "dias__lbl";
        lbl.textContent = rotCurto[i];
        col.append(trilha, lbl);
        return col;
      }));
      if (diasResumo) {
        if (pico === 0) {
          diasResumo.textContent = t("ainda sem dados", "no data yet");
        } else {
          const iPico = porDiaSem.indexOf(pico);
          diasResumo.textContent = t(`mais ativo: ${rotLongo[iPico]} (${pico})`, `most active: ${rotLongo[iPico]} (${pico})`);
        }
      }
    }
    if (estEl) {
      if (faltam === 0 && licoes.length > 0) {
        estEl.textContent = t("Tudo concluído!", "All finished!");
      } else if (ritmo > 0) {
        const semRestantes = Math.max(1, Math.ceil(faltam / ritmo));
        estEl.textContent = semRestantes === 1
          ? t("~1 semana", "~1 week")
          : t(`~${semRestantes} semanas`, `~${semRestantes} weeks`);
      } else {
        estEl.textContent = "—";
      }
    }
  }

  // ─── Meta semanal ────────────────────────────────────────────────────────
  function pintarMetaSemanal(prog, rev) {
    const texto = $("[data-meta-texto]");
    const btn = $("[data-meta-editar]");
    const barra = $("[data-meta-barra]");
    const opcoes = $("[data-meta-opcoes]");
    if (!texto || !btn) return;

    const sem0 = inicioSemana(new Date());
    const naSemana = timestampsAtividades(prog, rev).filter(ms => ms >= sem0).length;

    if (metaSemanal <= 0) {
      texto.textContent = t("Meta semanal: desligada", "Weekly goal: off");
      texto.classList.remove("is-cumprida");
      btn.textContent = t("Definir", "Set");
      if (barra) barra.hidden = true;
    } else {
      const cumpriu = naSemana >= metaSemanal;
      texto.textContent = cumpriu
        ? t(`✓ ${naSemana}/${metaSemanal} esta semana`, `✓ ${naSemana}/${metaSemanal} this week`)
        : t(`Meta: ${naSemana}/${metaSemanal} esta semana`, `Goal: ${naSemana}/${metaSemanal} this week`);
      texto.classList.toggle("is-cumprida", cumpriu);
      btn.textContent = t("Alterar", "Edit");
      if (barra) {
        barra.hidden = false;
        barra.firstElementChild.style.width = `${Math.min(100, Math.round((100 * naSemana) / metaSemanal))}%`;
        barra.classList.toggle("is-cumprida", cumpriu);
      }
    }
    if (opcoes) {
      for (const o of opcoes.querySelectorAll("[data-meta-valor]")) {
        o.setAttribute("aria-pressed", String(Number(o.dataset.metaValor) === metaSemanal));
      }
    }
  }

  {
    const btnMeta = $("[data-meta-editar]");
    const opcoesMeta = $("[data-meta-opcoes]");
    if (btnMeta && opcoesMeta) {
      btnMeta.addEventListener("click", () => {
        const abrir = opcoesMeta.hidden;
        opcoesMeta.hidden = !abrir;
        btnMeta.setAttribute("aria-expanded", String(abrir));
      });
      for (const b of opcoesMeta.querySelectorAll("[data-meta-valor]")) {
        b.addEventListener("click", async () => {
          const novo = metaValida(b.dataset.metaValor);
          if (novo === null) return;
          metaSemanal = novo;
          gravarMetaLocal(novo);
          opcoesMeta.hidden = true;
          btnMeta.setAttribute("aria-expanded", "false");
          pintarMetaSemanal(P.ler(), P.lerRevisoes());
          if (usuarioAtual && P.configurado()) {
            try {
              const c = await P.cliente();
              if (c) await c.auth.updateUser({ data: { meta_semanal: novo } });
            } catch (e) {}
          }
        });
      }
    }
  }

  // ─── Retomar leitura (última lição aberta) ───────────────────────────────
  function pintarRetomar() {
    const link = $("[data-conta-retomar]");
    if (!link || !P.lerUltima) return;
    const u = P.lerUltima();
    if (!u || !P.paginaValida(u.url)) { link.hidden = true; return; }
    const item = itens.find(li => li.dataset.pagina === u.url);
    const nome = (item ? item.querySelector("a").textContent.split(" — ")[0] : u.titulo) || u.url;
    link.href = u.y > 0.05 ? `${u.url}?retomar=1` : u.url;
    link.textContent = t(`Retomar: ${nome}`, `Resume: ${nome}`);
    link.hidden = false;
  }

  // ─── Preferências sincronizadas (user_metadata.prefs + localStorage) ────
  const TEMAS_OK = ["light", "dark"];
  const CODIGOS_OK = ["julia", "r", "python"];
  const ESCALAS_OK = [0, 1, 2, 3];

  function lerPrefsLocais() {
    let tema = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    let codigo = "julia";
    let escala = 1;
    try {
      const tm = localStorage.getItem("mk-theme");
      if (TEMAS_OK.includes(tm)) tema = tm;
      const cd = localStorage.getItem("mk-code-lang");
      if (CODIGOS_OK.includes(cd)) codigo = cd;
      const es = parseInt(localStorage.getItem("mk-prose-scale"), 10);
      if (ESCALAS_OK.includes(es)) escala = es;
    } catch (e) {}
    return { tema, codigo, escala };
  }

  function pintarPrefs(prefs) {
    for (const b of raiz.querySelectorAll("[data-pref-tema]")) {
      b.setAttribute("aria-pressed", String(b.dataset.prefTema === prefs.tema));
    }
    for (const b of raiz.querySelectorAll("[data-pref-codigo]")) {
      b.setAttribute("aria-pressed", String(b.dataset.prefCodigo === prefs.codigo));
    }
    for (const b of raiz.querySelectorAll("[data-pref-escala]")) {
      b.setAttribute("aria-pressed", String(Number(b.dataset.prefEscala) === prefs.escala));
    }
  }

  function aplicarPrefsLocais(prefs) {
    const root = document.documentElement;
    if (TEMAS_OK.includes(prefs.tema)) {
      if (prefs.tema === "dark") root.dataset.theme = "dark";
      else delete root.dataset.theme;
      root.classList.toggle("dark-mode", prefs.tema === "dark");
      const btTopo = document.querySelector("[data-theme-toggle]");
      if (btTopo) btTopo.setAttribute("aria-pressed", String(prefs.tema === "dark"));
      try { localStorage.setItem("mk-theme", prefs.tema); } catch (e) {}
    }
    if (CODIGOS_OK.includes(prefs.codigo)) {
      try { localStorage.setItem("mk-code-lang", prefs.codigo); } catch (e) {}
    }
    if (ESCALAS_OK.includes(prefs.escala)) {
      try { localStorage.setItem("mk-prose-scale", String(prefs.escala)); } catch (e) {}
    }
    pintarPrefs(lerPrefsLocais());
  }

  async function salvarPrefs(parcial) {
    const atual = { ...lerPrefsLocais(), ...parcial };
    aplicarPrefsLocais(atual);
    if (usuarioAtual && P.configurado()) {
      try {
        const c = await P.cliente();
        if (c) await c.auth.updateUser({ data: { prefs: atual } });
      } catch (e) {}
    }
  }

  for (const b of raiz.querySelectorAll("[data-pref-tema]")) {
    b.addEventListener("click", () => salvarPrefs({ tema: b.dataset.prefTema }));
  }
  for (const b of raiz.querySelectorAll("[data-pref-codigo]")) {
    b.addEventListener("click", () => salvarPrefs({ codigo: b.dataset.prefCodigo }));
  }
  for (const b of raiz.querySelectorAll("[data-pref-escala]")) {
    b.addEventListener("click", () => salvarPrefs({ escala: Number(b.dataset.prefEscala) }));
  }
  pintarPrefs(lerPrefsLocais());

  // E-mails de novidades: consentimento (LGPD art. 7º, I), só na conta, sem
  // cópia no navegador. Mudar a escolha grava o estado no user_metadata e
  // uma linha nova no histórico de consentimentos.
  function pintarNovidades(u) {
    const sim = querNovidades(u);
    for (const b of raiz.querySelectorAll("[data-pref-novidades]")) {
      b.setAttribute("aria-pressed", String((b.dataset.prefNovidades === "1") === sim));
    }
  }
  for (const b of raiz.querySelectorAll("[data-pref-novidades]")) {
    b.addEventListener("click", async () => {
      const ativo = b.dataset.prefNovidades === "1";
      if (!usuarioAtual || !P.configurado() || ativo === querNovidades(usuarioAtual)) return;
      try {
        const c = await P.cliente();
        const { data, error } = await c.auth.updateUser({ data: { novidades: { ativo, em: new Date().toISOString() } } });
        if (error) throw error;
        usuarioAtual = data.user;
        pintarNovidades(usuarioAtual);
        await registrarConsentimento(c, [{ tipo: "novidades", valor: ativo, origem: "preferencias" }]);
        dizer(ativo
          ? t("Pronto: você vai receber as novidades por e-mail.", "Done: you will get news by email.")
          : t("Pronto: você não vai mais receber e-mails de novidades.", "Done: you will no longer get news emails."));
      } catch (e) {
        dizer(t("Não foi possível salvar a escolha agora. Tente de novo.", "Could not save your choice now. Try again."));
      }
    });
  }

  if ("MutationObserver" in window) {
    new MutationObserver(() => pintarPrefs(lerPrefsLocais()))
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // ─── Treino rápido (5 flashcards do glossário) ──────────────────────────
  const CARDS_DATA = (() => {
    const el = $("[data-conta-cards]");
    if (!el) return { base: P.EN ? "/en/glossary" : "/pt/glossario", lista: [] };
    try {
      const arr = JSON.parse(el.textContent || "[]");
      return {
        base: el.dataset.glossarioBase || (P.EN ? "/en/glossary" : "/pt/glossario"),
        lista: Array.isArray(arr) ? arr.filter(x => x && typeof x.t === "string" && typeof x.d === "string") : [],
      };
    } catch (e) {
      return { base: P.EN ? "/en/glossary" : "/pt/glossario", lista: [] };
    }
  })();

  function embaralhar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ─── Repetição espaçada (Leitner leve: localStorage + user_metadata.cards)
  const CHAVE_CARDS = "mk-cards";
  const SLUGS_VALIDOS = new Set(CARDS_DATA.lista.map(c => c.s).filter(Boolean));
  const limparSlugs = arr => Array.isArray(arr) ? [...new Set(arr.filter(s => typeof s === "string" && SLUGS_VALIDOS.has(s)))].slice(0, 350) : [];
  function lerMemoriaCards() {
    try {
      const m = JSON.parse(localStorage.getItem(CHAVE_CARDS) || "{}");
      const r = limparSlugs(m && m.r);
      const d = limparSlugs(m && m.d).filter(s => !r.includes(s));
      return { r, d };
    } catch (e) {
      return { r: [], d: [] };
    }
  }
  function gravarMemoriaCardsLocal(mem) {
    try { localStorage.setItem(CHAVE_CARDS, JSON.stringify({ r: mem.r, d: mem.d })); } catch (e) {}
  }
  let memCards = lerMemoriaCards();
  let atualizarStatsCards = () => {};

  function mesclarMemoriaCardsRemota(rem) {
    if (!rem || typeof rem !== "object") return;
    const rr = limparSlugs(rem.r);
    const rd = limparSlugs(rem.d);
    const revSet = new Set([...memCards.r, ...rr]);
    const domSet = new Set([...memCards.d, ...rd]);
    for (const s of revSet) domSet.delete(s);
    memCards = { r: [...revSet].slice(0, 350), d: [...domSet].slice(0, 350) };
    gravarMemoriaCardsLocal(memCards);
    atualizarStatsCards();
  }

  async function sincronizarMemoriaCards() {
    gravarMemoriaCardsLocal(memCards);
    atualizarStatsCards();
    if (usuarioAtual && P.configurado()) {
      try {
        const c = await P.cliente();
        if (c) await c.auth.updateUser({ data: { cards: { r: memCards.r, d: memCards.d } } });
      } catch (e) {}
    }
  }

  {
    const secaoC = $("[data-conta-flashcards]");
    const introC = $("[data-cards-intro]");
    const palcoC = $("[data-cards-palco]");
    const origemC = $("[data-cards-origem]");
    const statsC = $("[data-cards-stats]");
    const pontosC = $("[data-cards-pontos]");
    const contC = $("[data-cards-contador]");
    const cartaC = $("[data-cards-carta]");
    const termoC = $("[data-cards-termo]");
    const versoC = $("[data-cards-verso]");
    const defC = $("[data-cards-def]");
    const linkC = $("[data-cards-link]");
    const acFrente = $("[data-cards-acoes-frente]");
    const acVerso = $("[data-cards-acoes-verso]");
    const fimC = $("[data-cards-fim]");
    const resC = $("[data-cards-resultado]");

    if (secaoC && CARDS_DATA.lista.length === 0) secaoC.hidden = true;

    let baralho = [];
    let idxCard = 0;
    let acertos = 0;
    let notasCards = [];

    atualizarStatsCards = () => {
      if (!statsC) return;
      const dom = memCards.d.length;
      const rev = memCards.r.length;
      if (dom === 0 && rev === 0) {
        statsC.textContent = t(`${CARDS_DATA.lista.length} termos no banco de revisão`, `${CARDS_DATA.lista.length} terms in the review deck`);
        return;
      }
      const pDom = dom === 1 ? t("1 dominado", "1 mastered") : t(`${dom} dominados`, `${dom} mastered`);
      const pRev = rev === 0 ? "" : (rev === 1 ? t(" · 1 para rever", " · 1 to review") : t(` · ${rev} para rever`, ` · ${rev} to review`));
      statsC.textContent = `${pDom}${pRev}`;
    };

    function atualizarOrigemCards(prog) {
      if (!origemC) return;
      const relacionados = CARDS_DATA.lista.filter(c => Array.isArray(c.u) && c.u.some(u => u in prog));
      origemC.textContent = memCards.r.length > 0
        ? t("Conceitos marcados para rever voltam primeiro, seguidos das lições estudadas.",
            "Cards marked for review come back first, followed by lessons you studied.")
        : relacionados.length >= 3
          ? t(`Priorizando ${relacionados.length} conceitos ligados às lições que você já estudou.`,
              `Prioritizing ${relacionados.length} concepts linked to lessons you already studied.`)
          : t("Teste a memória com 5 termos aleatórios de matemática e estatística.",
              "Test your recall with 5 random math and statistics terms.");
      atualizarStatsCards();
    }

    function montarBaralho() {
      const prog = P.ler();
      const setRev = new Set(memCards.r);
      const setDom = new Set(memCards.d);
      const filaRev = embaralhar(CARDS_DATA.lista.filter(c => setRev.has(c.s)));
      const filaRel = embaralhar(CARDS_DATA.lista.filter(c => !setRev.has(c.s) && !setDom.has(c.s) && Array.isArray(c.u) && c.u.some(u => u in prog)));
      const filaNovos = embaralhar(CARDS_DATA.lista.filter(c => !setRev.has(c.s) && !setDom.has(c.s) && !filaRel.includes(c)));
      const filaDom = embaralhar(CARDS_DATA.lista.filter(c => setDom.has(c.s)));
      baralho = filaRev.concat(filaRel, filaNovos, filaDom).slice(0, 5);
      idxCard = 0;
      acertos = 0;
      notasCards = [];
    }

    function pintarPontos() {
      if (!pontosC) return;
      pontosC.replaceChildren(...baralho.map((_, i) => {
        const s = document.createElement("span");
        const st = notasCards[i];
        s.className = `cards__ponto${st === true ? " is-ok" : st === false ? " is-rever" : i === idxCard ? " is-atual" : ""}`;
        return s;
      }));
    }

    function mostrarCard() {
      if (idxCard >= baralho.length) {
        if (cartaC) cartaC.hidden = true;
        if (acFrente) acFrente.hidden = true;
        if (acVerso) acVerso.hidden = true;
        if (fimC) fimC.hidden = false;
        if (contC) contC.textContent = `${baralho.length} / ${baralho.length}`;
        if (resC) {
          resC.textContent = t(`Rodada concluída: ${acertos} de ${baralho.length} lembrados.`,
            `Round finished: ${acertos} of ${baralho.length} recalled.`);
        }
        pintarPontos();
        sincronizarMemoriaCards();
        return;
      }
      const c = baralho[idxCard];
      if (cartaC) cartaC.hidden = false;
      if (fimC) fimC.hidden = true;
      if (versoC) versoC.hidden = true;
      if (acFrente) acFrente.hidden = false;
      if (acVerso) acVerso.hidden = true;
      if (termoC) termoC.textContent = c.t;
      if (defC) defC.textContent = c.d;
      if (linkC) linkC.href = `${CARDS_DATA.base}#${encodeURIComponent(c.s || "")}`;
      if (contC) contC.textContent = `${idxCard + 1} / ${baralho.length}`;
      pintarPontos();
    }

    function iniciarRodada() {
      montarBaralho();
      if (!baralho.length) return;
      if (introC) introC.hidden = true;
      if (palcoC) palcoC.hidden = false;
      mostrarCard();
    }

    function fecharRodada() {
      if (palcoC) palcoC.hidden = true;
      if (introC) introC.hidden = false;
      atualizarOrigemCards(P.ler());
    }

    function virarCard() {
      if (!versoC || !versoC.hidden) return;
      versoC.hidden = false;
      if (acFrente) acFrente.hidden = true;
      if (acVerso) acVerso.hidden = false;
    }

    function registrarCard(lembrou) {
      const atual = baralho[idxCard];
      if (atual && atual.s && SLUGS_VALIDOS.has(atual.s)) {
        memCards.r = memCards.r.filter(s => s !== atual.s);
        memCards.d = memCards.d.filter(s => s !== atual.s);
        if (lembrou) memCards.d.push(atual.s);
        else memCards.r.push(atual.s);
        gravarMemoriaCardsLocal(memCards);
      }
      if (lembrou) acertos += 1;
      notasCards[idxCard] = lembrou;
      idxCard += 1;
      mostrarCard();
    }

    $("[data-cards-iniciar]")?.addEventListener("click", iniciarRodada);
    $("[data-cards-nova]")?.addEventListener("click", iniciarRodada);
    $("[data-cards-fechar]")?.addEventListener("click", fecharRodada);
    $("[data-cards-fechar-fim]")?.addEventListener("click", fecharRodada);
    $("[data-cards-virar]")?.addEventListener("click", virarCard);
    $("[data-cards-lembrei]")?.addEventListener("click", () => registrarCard(true));
    $("[data-cards-rever]")?.addEventListener("click", () => registrarCard(false));

    // Atalhos de teclado: nos flashcards (Espaço/←/→/Esc) e `f` para buscar lições.
    document.addEventListener("keydown", e => {
      const tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (palcoC && !palcoC.hidden) {
        if (e.key === "Escape") { e.preventDefault(); fecharRodada(); return; }
        if (idxCard < baralho.length) {
          if (versoC && versoC.hidden && (e.key === " " || e.key === "Enter")) {
            e.preventDefault(); virarCard(); return;
          }
          if (versoC && !versoC.hidden) {
            if (e.key === "ArrowLeft" || e.key === "1") { e.preventDefault(); registrarCard(false); return; }
            if (e.key === "ArrowRight" || e.key === "2") { e.preventDefault(); registrarCard(true); return; }
          }
        }
        return;
      }
      if (e.key === "f" && !corpo.hidden && campoBusca) {
        e.preventDefault();
        campoBusca.focus();
      }
    });

    // Atualiza texto de origem conforme o progresso muda.
    document.addEventListener("mk-progresso", () => atualizarOrigemCards(P.ler()));
    atualizarOrigemCards(P.ler());
  }

  // ─── Timer de foco Brai.la integrado (compartilha braila.timer.v1 e braila.stats.v1 com /braila/)
  const CHAVE_BRAILA = "braila.timer.v1";
  const CHAVE_BRAILA_STATS = "braila.stats.v1";
  let mesclarBrailaRemoto = () => {};
  {
    const box = $("[data-braila]");
    if (box) {
      const disp = $("[data-braila-display]");
      const barra = $("[data-braila-barra]");
      const faseBox = $("[data-braila-fase]");
      const faseTxt = $("[data-braila-fase-txt]");
      const btPlay = $("[data-braila-toggle]");
      const btStop = $("[data-braila-stop]");
      const btReset = $("[data-braila-reset]");
      const btMute = $("[data-braila-mute]");
      const ciclosEl = $("[data-braila-ciclos]");
      const btCfg = $("[data-braila-cfg-btn]");
      const cfgBox = $("[data-braila-cfg]");
      const inEstudo = $("[data-braila-estudo]");
      const valEstudo = $("[data-braila-estudo-val]");
      const inPausa = $("[data-braila-pausa]");
      const valPausa = $("[data-braila-pausa-val]");
      const tituloOriginal = document.title;

      const clampInt = (v, lo, hi, fb) => {
        const n = parseInt(v, 10);
        return Number.isNaN(n) ? fb : Math.min(hi, Math.max(lo, n));
      };
      const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;
      const diaHojeStr = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      };
      function sanitizarBrailaStats(bruto) {
        const res = { s: 0, b: 0, sc: 0, bc: 0, d: {} };
        if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return res;
        if (bruto.d && typeof bruto.d === "object" && !Array.isArray(bruto.d)) {
          for (const k of Object.keys(bruto.d).filter(x => DIA_RE.test(x)).sort().slice(-30)) {
            const a = bruto.d[k];
            if (!Array.isArray(a)) continue;
            const s = clampInt(a[0], 0, 86400, 0);
            const b = clampInt(a[1], 0, 86400, 0);
            const c = clampInt(a[2], 0, 500, 0);
            if (s > 0 || b > 0 || c > 0) res.d[k] = [s, b, c];
          }
        }
        let ss = 0, sb = 0, sc = 0;
        for (const [s, b, c] of Object.values(res.d)) { ss += s; sb += b; sc += c; }
        res.s = Math.max(clampInt(bruto.s, 0, 1e9, 0), ss);
        res.b = Math.max(clampInt(bruto.b, 0, 1e9, 0), sb);
        res.sc = Math.max(clampInt(bruto.sc, 0, 1e6, 0), sc);
        res.bc = clampInt(bruto.bc, 0, 1e6, 0);
        return res;
      }
      function mesclarBrailaStats(a, b) {
        const x = sanitizarBrailaStats(a);
        const y = sanitizarBrailaStats(b);
        const ks = [...new Set([...Object.keys(x.d), ...Object.keys(y.d)])].sort().slice(-30);
        const d = {};
        let ss = 0, sb = 0, sc = 0;
        for (const k of ks) {
          const xa = x.d[k] || [0, 0, 0];
          const ya = y.d[k] || [0, 0, 0];
          const s = Math.max(xa[0], ya[0]);
          const br = Math.max(xa[1], ya[1]);
          const c = Math.max(xa[2], ya[2]);
          if (s > 0 || br > 0 || c > 0) { d[k] = [s, br, c]; ss += s; sb += br; sc += c; }
        }
        return { s: Math.max(x.s, y.s, ss), b: Math.max(x.b, y.b, sb), sc: Math.max(x.sc, y.sc, sc), bc: Math.max(x.bc, y.bc), d };
      }
      function lerBrailaStatsLocal() {
        try { return sanitizarBrailaStats(JSON.parse(localStorage.getItem(CHAVE_BRAILA_STATS) || "{}")); }
        catch (e) { return sanitizarBrailaStats(null); }
      }
      function salvarBrailaStatsLocal(obj) {
        try { localStorage.setItem(CHAVE_BRAILA_STATS, JSON.stringify(obj)); } catch (e) {}
      }
      function registrarTempoBraila(isBreak, segs, cicloConcluido = false) {
        if (segs <= 0 && !cicloConcluido) return;
        const cur = lerBrailaStatsLocal();
        const k = diaHojeStr();
        if (!cur.d[k]) cur.d[k] = [0, 0, 0];
        if (segs > 0) {
          if (isBreak) { cur.b += segs; cur.d[k][1] += segs; }
          else { cur.s += segs; cur.d[k][0] += segs; }
        }
        if (cicloConcluido) {
          if (isBreak) cur.bc += 1;
          else { cur.sc += 1; cur.d[k][2] += 1; }
        }
        const ks = Object.keys(cur.d).sort();
        while (ks.length > 30) delete cur.d[ks.shift()];
        salvarBrailaStatsLocal(cur);
      }

      const st = {
        studyTimeMin: 30,
        breakTimeMin: 10,
        cyclesCompleted: 0,
        muted: false,
        notificationsEnabled: false,
        running: false,
        paused: false,
        isBreak: false,
        remMs: 30 * 60 * 1000,
        endAt: 0,
        lastStatsAt: 0,
        tickId: 0,
      };

      const sons = {
        wolf: new Audio("/braila/assets/wolf-DeRfEwxl.mp3"),
        beep: new Audio("/braila/assets/beep-BjcmDGxU.mp3"),
      };
      function tocarSom(nome) {
        if (st.muted) return;
        try {
          const a = sons[nome];
          if (!a) return;
          a.currentTime = 0;
          a.play().catch(() => {});
        } catch (e) {}
      }

      function lerBrailaLocal() {
        try {
          const raw = JSON.parse(localStorage.getItem(CHAVE_BRAILA) || "null");
          if (!raw || typeof raw !== "object") return;
          st.studyTimeMin = clampInt(raw.studyTimeMin, 1, 60, st.studyTimeMin);
          st.breakTimeMin = clampInt(raw.breakTimeMin, 1, 30, st.breakTimeMin);
          st.cyclesCompleted = clampInt(raw.cyclesCompleted, 0, 9999, st.cyclesCompleted);
          if (typeof raw.muted === "boolean") st.muted = raw.muted;
          if (typeof raw.notificationsEnabled === "boolean") st.notificationsEnabled = raw.notificationsEnabled;
        } catch (e) {}
      }

      function salvarBrailaLocal() {
        try {
          localStorage.setItem(CHAVE_BRAILA, JSON.stringify({
            studyTimeMin: st.studyTimeMin,
            breakTimeMin: st.breakTimeMin,
            cyclesCompleted: st.cyclesCompleted,
            muted: st.muted,
            notificationsEnabled: st.notificationsEnabled,
          }));
        } catch (e) {}
      }

      async function sincronizarBrailaConta() {
        if (!usuarioAtual || !P.configurado()) return;
        try {
          const c = await P.cliente();
          if (c) {
            const bs = lerBrailaStatsLocal();
            await c.auth.updateUser({
              data: {
                braila: {
                  studyTimeMin: st.studyTimeMin,
                  breakTimeMin: st.breakTimeMin,
                  cyclesCompleted: st.cyclesCompleted,
                  s: bs.s,
                  b: bs.b,
                  sc: bs.sc,
                  bc: bs.bc,
                  d: bs.d,
                },
              },
            });
          }
        } catch (e) {}
      }

      function fmtRelogio(ms) {
        const totS = Math.max(0, Math.ceil(ms / 1000));
        const m = Math.floor(totS / 60);
        const s = totS % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      }

      function pintarBraila() {
        const totalMs = (st.isBreak ? st.breakTimeMin : st.studyTimeMin) * 60 * 1000;
        const rel = fmtRelogio(st.remMs);
        if (disp) disp.textContent = rel;
        if (barra) {
          const frac = totalMs > 0 ? Math.max(0, Math.min(100, ((totalMs - st.remMs) / totalMs) * 100)) : 0;
          barra.style.width = `${frac.toFixed(1)}%`;
        }
        if (faseBox) {
          faseBox.classList.toggle("is-pausa", st.isBreak);
          faseBox.classList.toggle("is-ativo", st.running);
          faseBox.classList.toggle("is-pausado", st.paused);
        }
        if (faseTxt) {
          faseTxt.textContent = st.paused
            ? (st.isBreak ? t("Pausa pausada", "Break paused") : t("Pausado", "Paused"))
            : (st.isBreak ? t("Hora da pausa", "Break time") : t("Sessão de estudo", "Study session"));
        }
        if (btPlay) btPlay.textContent = st.running ? t("Pausar", "Pause") : (st.paused ? t("Retomar", "Resume") : t("Iniciar", "Start"));
        if (btStop) btStop.disabled = !st.running && !st.paused;
        if (btMute) {
          btMute.setAttribute("aria-pressed", String(st.muted));
          btMute.classList.toggle("is-mudo", st.muted);
        }
        if (ciclosEl) ciclosEl.textContent = t(`Ciclos concluídos: ${st.cyclesCompleted}`, `Completed cycles: ${st.cyclesCompleted}`);
        if (inEstudo) inEstudo.value = String(st.studyTimeMin);
        if (valEstudo) valEstudo.textContent = `${st.studyTimeMin} min`;
        if (inPausa) inPausa.value = String(st.breakTimeMin);
        if (valPausa) valPausa.textContent = `${st.breakTimeMin} min`;
        document.title = st.running || st.paused
          ? `${rel} · ${st.isBreak ? t("Pausa", "Break") : t("Foco", "Focus")} — ${tituloOriginal}`
          : tituloOriginal;
      }

      function limparTick() {
        if (st.tickId) { clearInterval(st.tickId); st.tickId = 0; }
      }

      function drenarTempoStats(forcar = false) {
        if (!st.lastStatsAt) return;
        if (!forcar && document.visibilityState !== "visible") {
          st.lastStatsAt = Date.now();
          return;
        }
        const agora = Date.now();
        const segs = Math.floor((agora - st.lastStatsAt) / 1000);
        if (segs >= (forcar ? 1 : 10)) {
          st.lastStatsAt += segs * 1000;
          registrarTempoBraila(st.isBreak, Math.min(segs, 7200), false);
        }
      }

      function salvarRunWidget() {
        const br = P.braila;
        if (!br) return;
        if (!st.running && !st.paused) {
          br.limparRun();
          return;
        }
        const agora = Date.now();
        br.gravarRun({
          status: st.running ? "running" : "paused",
          isBreak: st.isBreak,
          studyTimeMin: st.studyTimeMin,
          breakTimeMin: st.breakTimeMin,
          endAt: st.running ? st.endAt : 0,
          remMs: st.running ? Math.max(0, st.endAt - agora) : st.remMs,
          lastAccountedAt: st.lastStatsAt || agora,
        });
      }

      function iniciarTimer(semGravar = false, endAtFixo = 0) {
        limparTick();
        if (st.remMs <= 0) st.remMs = (st.isBreak ? st.breakTimeMin : st.studyTimeMin) * 60 * 1000;
        st.endAt = endAtFixo > Date.now() ? endAtFixo : (Date.now() + st.remMs);
        st.lastStatsAt = Date.now();
        st.running = true;
        st.paused = false;
        if (!semGravar) salvarRunWidget();
        st.tickId = setInterval(() => {
          const left = st.endAt - Date.now();
          if (left <= 0) {
            // Se esta aba está em segundo plano (ex.: usuário abriu /braila/ em outra aba),
            // evita duplicar ciclo, som e gravação de storage.
            if (document.visibilityState !== "visible") {
              st.isBreak = !st.isBreak;
              st.remMs = (st.isBreak ? st.breakTimeMin : st.studyTimeMin) * 60 * 1000;
              st.endAt = Date.now() + st.remMs;
              st.lastStatsAt = Date.now();
              pintarBraila();
              return;
            }
            drenarTempoStats(true);
            const eraPausa = st.isBreak;
            registrarTempoBraila(eraPausa, 0, true);
            st.isBreak = !st.isBreak;
            if (st.isBreak) {
              st.cyclesCompleted += 1;
              salvarBrailaLocal();
              sincronizarBrailaConta();
              tocarSom("wolf");
            } else {
              sincronizarBrailaConta();
              tocarSom("beep");
            }
            st.remMs = (st.isBreak ? st.breakTimeMin : st.studyTimeMin) * 60 * 1000;
            st.endAt = Date.now() + st.remMs;
            st.lastStatsAt = Date.now();
            salvarRunWidget();
            pintarBraila();
            return;
          }
          drenarTempoStats(false);
          st.remMs = left;
          pintarBraila();
        }, 250);
        pintarBraila();
      }

      function pausarTimer() {
        drenarTempoStats(true);
        st.lastStatsAt = 0;
        limparTick();
        st.remMs = Math.max(0, st.endAt - Date.now());
        st.running = false;
        st.paused = true;
        salvarRunWidget();
        sincronizarBrailaConta();
        pintarBraila();
      }

      function pararTimer() {
        drenarTempoStats(true);
        st.lastStatsAt = 0;
        limparTick();
        st.running = false;
        st.paused = false;
        st.isBreak = false;
        st.remMs = st.studyTimeMin * 60 * 1000;
        salvarRunWidget();
        sincronizarBrailaConta();
        pintarBraila();
      }

      function restaurarRunWidget(deEventoStorage = false) {
        const br = P.braila;
        if (!br) return false;
        const res = br.avancarRun(Date.now(), {
          persistir: false,
          creditar: !deEventoStorage && document.visibilityState === "visible",
        });
        lerBrailaLocal();
        if (!res || !res.run) {
          if (st.running || st.paused) {
            limparTick();
            st.running = false;
            st.paused = false;
            st.isBreak = false;
            st.lastStatsAt = 0;
            st.remMs = st.studyTimeMin * 60 * 1000;
            pintarBraila();
          }
          return false;
        }
        const r = res.run;
        const mesmoEstado =
          (r.status === "running") === st.running &&
          (r.status === "paused") === st.paused &&
          Boolean(r.isBreak) === st.isBreak &&
          (r.status !== "running" || Math.abs(r.endAt - st.endAt) < 2500);
        if (deEventoStorage && mesmoEstado) {
          pintarBraila();
          return true;
        }
        st.isBreak = Boolean(r.isBreak);
        st.remMs = r.status === "running" ? Math.max(1000, r.endAt - Date.now()) : r.remMs;
        if (r.status === "running") {
          iniciarTimer(true, r.endAt);
        } else {
          limparTick();
          st.running = false;
          st.paused = true;
          st.lastStatsAt = 0;
          pintarBraila();
        }
        return true;
      }

      btPlay?.addEventListener("click", () => (st.running ? pausarTimer() : iniciarTimer()));
      btStop?.addEventListener("click", pararTimer);
      btReset?.addEventListener("click", () => {
        pararTimer();
        st.cyclesCompleted = 0;
        salvarBrailaLocal();
        sincronizarBrailaConta();
        pintarBraila();
      });
      btMute?.addEventListener("click", () => {
        st.muted = !st.muted;
        salvarBrailaLocal();
        pintarBraila();
      });
      btCfg?.addEventListener("click", () => {
        if (!cfgBox) return;
        const abrir = cfgBox.hidden;
        cfgBox.hidden = !abrir;
        btCfg.setAttribute("aria-expanded", String(abrir));
      });
      const aoMudarTempos = () => {
        st.studyTimeMin = clampInt(inEstudo && inEstudo.value, 1, 60, 30);
        st.breakTimeMin = clampInt(inPausa && inPausa.value, 1, 30, 10);
        if (!st.running && !st.paused) st.remMs = st.studyTimeMin * 60 * 1000;
        salvarBrailaLocal();
        if (st.running || st.paused) salvarRunWidget();
        pintarBraila();
      };
      inEstudo?.addEventListener("input", aoMudarTempos);
      inPausa?.addEventListener("input", aoMudarTempos);
      inEstudo?.addEventListener("change", sincronizarBrailaConta);
      inPausa?.addEventListener("change", sincronizarBrailaConta);

      window.addEventListener("pagehide", () => {
        if (st.running) {
          drenarTempoStats(true);
          salvarRunWidget();
        }
      });

      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          if (st.running) drenarTempoStats(true);
        } else {
          restaurarRunWidget(true);
        }
      });

      window.addEventListener("storage", e => {
        if (e.key === CHAVE_BRAILA) {
          lerBrailaLocal();
          if (!st.running && !st.paused) st.remMs = st.studyTimeMin * 60 * 1000;
          pintarBraila();
        } else if (e.key === "braila.run.v1") {
          restaurarRunWidget(true);
        }
      });

      mesclarBrailaRemoto = rem => {
        if (!rem || typeof rem !== "object") return;
        st.studyTimeMin = clampInt(rem.studyTimeMin, 1, 60, st.studyTimeMin);
        st.breakTimeMin = clampInt(rem.breakTimeMin, 1, 30, st.breakTimeMin);
        const cRem = clampInt(rem.cyclesCompleted, 0, 9999, 0);
        if (cRem > st.cyclesCompleted) st.cyclesCompleted = cRem;
        if (!st.running && !st.paused) st.remMs = st.studyTimeMin * 60 * 1000;
        const mesclado = mesclarBrailaStats(lerBrailaStatsLocal(), rem);
        salvarBrailaStatsLocal(mesclado);
        salvarBrailaLocal();
        pintarBraila();
      };

      lerBrailaLocal();
      st.remMs = st.studyTimeMin * 60 * 1000;
      if (!restaurarRunWidget()) pintarBraila();
    }
  }

  // ─── Lista ───────────────────────────────────────────────────────────────
  function pintarLista() {
    const prog = P.ler();
    const rev = P.lerRevisoes();
    let feitas = 0;
    for (const li of itens) {
      const d = prog[li.dataset.pagina];
      const dr = d && rev[li.dataset.pagina];
      li.classList.toggle("is-feita", Boolean(d));
      // Leitor de tela: o ✓ é decorativo, então o estado vai em texto.
      li.querySelector(".conta__data").textContent = d
        ? `${t("concluída em", "finished on")} ${dataCurta(d)}${dr ? ` · ${t("revisada em", "reviewed on")} ${dataCurta(dr)}` : ""}`
        : "";
      if (d) feitas += 1;
    }
    const n = itens.length;
    resumo.textContent = P.EN
      ? `${feitas} of ${n} lesson${n === 1 ? "" : "s"} finished.`
      : `${feitas} de ${n} ${n === 1 ? "lição concluída" : "lições concluídas"}.`;

    // Painel: ticker geral de evolução nos últimos 30 dias.
    const serieGeral = serieEvolucao(prog, itens.map(li => li.dataset.pagina), 30);
    const pctEl = $("[data-conta-pct]");
    const deltaEl = $("[data-conta-delta]");
    if (pctEl) pctEl.textContent = fmtPct(serieGeral.atualPct);
    if (deltaEl) {
      deltaEl.textContent = fmtDeltaPct(serieGeral.deltaPct);
      deltaEl.classList.toggle("is-positivo", serieGeral.delta > 0);
    }
    desenharSpark($("[data-conta-spark]"), serieGeral, "mk-spark-geral");

    // Um cartão por área: quantas feitas, sparkline da área, barra e a
    // próxima lição não feita (na ordem do índice).
    let areaIdx = 0;
    for (const area of raiz.querySelectorAll("[data-area]")) {
      const daArea = itens.filter(li => li.dataset.pagina.startsWith(area.dataset.area));
      const feitasArea = daArea.filter(li => li.classList.contains("is-feita")).length;
      const tot = daArea.length;
      const p = tot ? Math.floor((100 * feitasArea) / tot) : 0;
      area.querySelector("[data-area-conta]").textContent = P.EN
        ? `${feitasArea} of ${tot} finished`
        : `${feitasArea} de ${tot} ${tot === 1 ? "concluída" : "concluídas"}`;

      const serieArea = serieEvolucao(prog, daArea.map(li => li.dataset.pagina), 30);
      const areaPct = area.querySelector("[data-area-pct]");
      const areaDelta = area.querySelector("[data-area-delta]");
      if (areaPct) areaPct.textContent = fmtPct(serieArea.atualPct);
      if (areaDelta) {
        areaDelta.textContent = serieArea.delta > 0 ? fmtDeltaPct(serieArea.deltaPct) : "";
        areaDelta.classList.toggle("is-positivo", serieArea.delta > 0);
      }
      desenharSpark(area.querySelector("[data-area-spark]"), serieArea, `mk-spark-area-${areaIdx++}`);

      const barra = area.querySelector("[data-area-barra]");
      barra.setAttribute("aria-valuenow", String(p));
      barra.firstElementChild.style.width = `${p}%`;
      const proxima = daArea.find(li => !li.classList.contains("is-feita"));
      const seguir = area.querySelector("[data-area-seguir]");
      const alvo = (proxima || daArea[0]);
      if (alvo) {
        const a = alvo.querySelector("a");
        seguir.href = a.getAttribute("href");
        const titulo = a.textContent.split(" — ")[0];
        seguir.textContent = !proxima
          ? t(`Revisar: ${titulo}`, `Review: ${titulo}`)
          : feitasArea === 0 ? t(`Começar: ${titulo}`, `Start: ${titulo}`) : t(`Continuar: ${titulo}`, `Continue: ${titulo}`);
      }
      // Caminho sugerido: as três lições não feitas que vêm depois da
      // indicada no botão, na ordem do índice da área.
      const caminho = area.querySelector("[data-area-caminho]");
      const depois = proxima ? daArea.filter(li => !li.classList.contains("is-feita") && li !== proxima).slice(0, 3) : [];
      const ol = caminho.querySelector("ol");
      ol.replaceChildren(...depois.map(li => {
        const item = document.createElement("li");
        const a = document.createElement("a");
        a.href = li.querySelector("a").getAttribute("href");
        a.textContent = li.querySelector("a").textContent.split(" — ")[0];
        item.appendChild(a);
        return item;
      }));
      caminho.hidden = depois.length === 0;
    }
    pintarRetomar();
    pintarProblemasSemanais(prog);
    pintarEvolucao(prog);
    pintarHeatmapERitmo(prog, rev);
    pintarMetaSemanal(prog, rev);
    const corrigidas = pintarCorrecoes(prog, rev);
    pintarRevisar(prog, rev, corrigidas);
    aplicarFiltro();
  }

  // ─── Correções e revisão ─────────────────────────────────────────────────
  // Correções de _data/erratas.yml (bloco JSON da página) das lições desta
  // língua. Aparece a de uma lição concluída quando a correção é do mesmo dia
  // ou posterior à última vez que o leitor a estudou (conclusão ou revisão).
  const ERRATAS = (() => {
    try {
      const d = JSON.parse(($("[data-conta-erratas]") || {}).textContent || "[]");
      return Array.isArray(d) ? d.filter(e => e && typeof e.url === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.data) && Array.isArray(e.itens)) : [];
    } catch (e) {
      return [];
    }
  })();
  const DIA = 864e5;
  // Dia local (AAAA-MM-DD) de uma data ISO, para comparar com a data da errata.
  const diaLocal = iso => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const dataDoDia = dia => dataCurta(`${dia}T12:00:00`);
  const ultimoEstudo = (prog, rev, p) => (rev[p] && Date.parse(rev[p]) > Date.parse(prog[p]) ? rev[p] : prog[p]);
  const tituloDe = p => {
    const li = itens.find(x => x.dataset.pagina === p);
    return li ? li.querySelector("a").textContent.split(" — ")[0] : p;
  };

  function botaoRevisei(pagina) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn--outline";
    b.textContent = t("Já revisei", "I reviewed it");
    b.addEventListener("click", async () => {
      b.disabled = true;
      try {
        await P.revisar(pagina);
        dizer(t(`Revisão de “${tituloDe(pagina)}” registrada.`, `Review of “${tituloDe(pagina)}” saved.`));
      } catch (e) {
        dizer(e && e.message === "local"
          ? t("Não deu para salvar neste navegador.", "Could not save in this browser.")
          : t("Revisão salva neste navegador, mas a conta não respondeu. Ela vai na próxima sincronização.", "Review saved in this browser, but your account did not respond. It will go at the next sync."));
      }
      b.disabled = false;
      pintarLista();
    });
    return b;
  }

  function linkLicao(pagina, texto) {
    const a = document.createElement("a");
    a.className = "btn btn--primary";
    a.href = pagina;
    a.textContent = texto;
    return a;
  }

  function pintarCorrecoes(prog, rev) {
    const secao = $("[data-conta-correcoes]");
    const lista = $("[data-conta-correcoes-lista]");
    const porPagina = new Map();
    for (const e of ERRATAS) {
      if (!(e.url in prog) || !itens.some(li => li.dataset.pagina === e.url)) continue;
      if (e.data < diaLocal(ultimoEstudo(prog, rev, e.url))) continue;
      if (!porPagina.has(e.url)) porPagina.set(e.url, []);
      porPagina.get(e.url).push(e);
    }
    lista.replaceChildren(...[...porPagina].map(([pagina, lista]) => {
      const art = document.createElement("article");
      art.className = "correcao";
      const h = document.createElement("h3");
      h.className = "correcao__titulo";
      h.textContent = tituloDe(pagina);
      const quando = document.createElement("p");
      quando.className = "correcao__quando";
      const datas = [...new Set(lista.map(e => e.data))].map(dataDoDia).join(", ");
      quando.textContent = t(`Você estudou em ${dataCurta(ultimoEstudo(prog, rev, pagina))}. Corrigida em ${datas}.`,
        `You studied it on ${dataCurta(ultimoEstudo(prog, rev, pagina))}. Corrected on ${datas}.`);
      const ul = document.createElement("ul");
      ul.className = "correcao__itens";
      for (const e of lista) for (const item of e.itens) {
        const li = document.createElement("li");
        li.textContent = String(item);
        ul.appendChild(li);
      }
      const acoes = document.createElement("div");
      acoes.className = "conta__linha";
      acoes.append(linkLicao(pagina, t("Rever a lição", "Go to the lesson")), botaoRevisei(pagina));
      art.append(h, quando, ul, acoes);
      return art;
    }));
    secao.hidden = porPagina.size === 0;
    return new Set(porPagina.keys());
  }

  // Concluídas ou revisadas há mais de 30 dias, das mais antigas; até 5.
  // As que já estão em "Correções" não se repetem aqui.
  function pintarRevisar(prog, rev, corrigidas) {
    const secao = $("[data-conta-revisar]");
    const ul = $("[data-conta-revisar-lista]");
    const agora = Date.now();
    const velhas = itens
      .map(li => li.dataset.pagina)
      .filter(p => p in prog && !corrigidas.has(p))
      .map(p => ({ p, quando: ultimoEstudo(prog, rev, p) }))
      .filter(x => agora - Date.parse(x.quando) > 30 * DIA)
      .sort((a, b) => Date.parse(a.quando) - Date.parse(b.quando))
      .slice(0, 5);
    ul.replaceChildren(...velhas.map(({ p, quando }) => {
      const li = document.createElement("li");
      li.className = "revisar";
      const texto = document.createElement("div");
      const a = document.createElement("a");
      a.href = p;
      a.textContent = tituloDe(p);
      const dias = Math.floor((agora - Date.parse(quando)) / DIA);
      const quandoEl = document.createElement("span");
      quandoEl.className = "conta__data";
      quandoEl.textContent = t(`estudada há ${dias} dias`, `studied ${dias} days ago`);
      texto.append(a, quandoEl);
      li.append(texto, botaoRevisei(p));
      return li;
    }));
    secao.hidden = velhas.length === 0;
  }

  // ─── Filtro e busca da lista (Todas / Concluídas / A fazer + texto) ──────
  let filtro = "todas";
  let termoBusca = "";
  const textosItens = new Map(itens.map(li => [li, dobrar(li.querySelector("a").textContent)]));
  const campoBusca = $("[data-conta-busca]");
  const btLimparBusca = $("[data-conta-busca-limpar]");

  function aplicarFiltro() {
    const termos = dobrar(termoBusca).split(/\s+/).filter(Boolean);
    let visiveis = 0;
    for (const li of itens) {
      const feita = li.classList.contains("is-feita");
      const passaEstado = filtro === "todas" || (filtro === "feitas" ? feita : !feita);
      const passaTexto = !termos.length || termos.every(tk => textosItens.get(li).includes(tk));
      const mostra = passaEstado && passaTexto;
      li.hidden = !mostra;
      if (mostra) visiveis += 1;
    }
    // Título da área some quando a lista dela fica vazia.
    for (const ul of raiz.querySelectorAll(".painel__lista")) {
      const vazia = !ul.querySelector("li:not([hidden])");
      ul.hidden = vazia;
      if (ul.previousElementSibling) ul.previousElementSibling.hidden = vazia;
    }
    const vazio = $("[data-filtro-vazio]");
    if (vazio) vazio.hidden = visiveis > 0;
    if (btLimparBusca) btLimparBusca.hidden = termoBusca.length === 0;
  }
  for (const b of raiz.querySelectorAll("[data-filtro]")) {
    b.addEventListener("click", () => {
      filtro = b.dataset.filtro;
      for (const o of raiz.querySelectorAll("[data-filtro]")) o.setAttribute("aria-pressed", String(o === b));
      aplicarFiltro();
    });
  }
  if (campoBusca) {
    campoBusca.addEventListener("input", () => {
      termoBusca = campoBusca.value;
      aplicarFiltro();
    });
    campoBusca.addEventListener("keydown", e => {
      if (e.key === "Escape" && campoBusca.value) {
        campoBusca.value = "";
        termoBusca = "";
        aplicarFiltro();
      }
    });
  }
  if (btLimparBusca && campoBusca) {
    btLimparBusca.addEventListener("click", () => {
      campoBusca.value = "";
      termoBusca = "";
      aplicarFiltro();
      campoBusca.focus();
    });
  }

  // ─── Conta ───────────────────────────────────────────────────────────────
  let usuarioAtual = null;

  function mostrarConta(u) {
    usuarioAtual = u;
    if (telaRecuperacao && u) return;
    // Logado sem ter aceitado a versão atual dos termos: fica no cartão de
    // entrada, com o aceite no lugar do formulário, até aceitar ou sair.
    const pendente = Boolean(u) && !termosOk(u);
    form.hidden = Boolean(u);
    formTermos.hidden = !pendente;
    entrada.hidden = Boolean(u) && !pendente;
    corpo.hidden = !u || pendente;
    logado.hidden = !u || pendente;
    if (pendente) {
      titulo.textContent = t("Falta um passo", "One more step");
      $("[data-conta-intro]").textContent = u.email || "";
    } else if (!u) {
      irPara(form.dataset.modo || "entrar");
    }
    pintarNovidades(u);
    // O link do topo do site troca "Entrar" por "Minha conta" na hora.
    const topo = document.querySelector("[data-conta-topo] .topbar-conta__rotulo");
    const rotulo = document.querySelector("[data-conta-topo]");
    if (topo && rotulo) {
      const txtTopo = u ? rotulo.dataset.rotuloLogado : t("Entrar", "Sign in");
      topo.textContent = txtTopo;
      rotulo.title = txtTopo;
    }
    acoes.hidden = false;
    (u && !pendente ? lugarEstado.dentro : lugarEstado.fora).appendChild(estado);
    btApagar.hidden = !u;
    if (!u) novaSenha.hidden = true;
    // O desafio anti-robô só é carregado quando o formulário aparece.
    if (!u) iniciarRobo();
    // O e-mail fica no topo do painel; a linha de estado é para avisos.
    const emailEl = $("[data-conta-email]");
    if (emailEl) emailEl.textContent = u ? u.email : "";
    if (u && u.user_metadata && metaValida(u.user_metadata.meta_semanal) !== null) {
      metaSemanal = metaValida(u.user_metadata.meta_semanal);
      gravarMetaLocal(metaSemanal);
      pintarMetaSemanal(P.ler(), P.lerRevisoes());
    }
    if (u && u.user_metadata && u.user_metadata.prefs && typeof u.user_metadata.prefs === "object") {
      const rp = u.user_metadata.prefs;
      const limpo = {};
      if (TEMAS_OK.includes(rp.tema)) limpo.tema = rp.tema;
      if (CODIGOS_OK.includes(rp.codigo)) limpo.codigo = rp.codigo;
      if (ESCALAS_OK.includes(Number(rp.escala))) limpo.escala = Number(rp.escala);
      if (Object.keys(limpo).length) aplicarPrefsLocais(limpo);
    }
    if (u && u.user_metadata && u.user_metadata.cards) {
      mesclarMemoriaCardsRemota(u.user_metadata.cards);
    }
    if (u && u.user_metadata && u.user_metadata.braila) {
      mesclarBrailaRemoto(u.user_metadata.braila);
    }
    if (u) dizer("");
    // Sem login, o cartão já diz o que fazer; a mensagem fica para avisos e erros.
    else dizer("");
  }

  async function sincronizar(silencioso) {
    try {
      const r = await P.sincronizar();
      if (r.conectado && !silencioso) dizer(t(`Sincronizado: ${r.total} lições na conta.`, `Synced: ${r.total} lessons in your account.`));
    } catch (e) {
      dizer(t("Não foi possível falar com a conta agora. O progresso deste navegador continua salvo.", "Could not reach your account now. This browser's progress is still saved."));
    }
  }

  // ─── Senha ───────────────────────────────────────────────────────────────
  // A mesma regra configurada no painel do Supabase (Authentication → Sign In /
  // Providers → Email): 8 caracteres ou mais, "Letters and digits". O
  // servidor confere de novo; esta conferência só poupa uma ida e volta.
  // Acima de 72 bytes o bcrypt do Supabase ignora o resto, por isso o teto.
  function problemaSenha(senha) {
    if (senha.length < 8) return t("A senha precisa ter pelo menos 8 caracteres.", "The password needs at least 8 characters.");
    if (new TextEncoder().encode(senha).length > 72) return t("A senha pode ter no máximo 72 caracteres.", "The password can have at most 72 characters.");
    // O Supabase só conta letras de a a z (sem acento): "çççç1234" é recusada.
    if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return t("A senha precisa ter pelo menos uma letra de a a z (sem acento) e um número.", "The password needs at least one letter from a to z and one number.");
    return null;
  }

  // Mensagem para o leitor a partir do erro do Supabase (error.code, da
  // auth-js). Erro sem código conhecido cai na mensagem genérica.
  function mensagemErro(error, generica) {
    const m = {
      invalid_credentials: t("E-mail ou senha incorretos.", "Wrong email or password."),
      email_not_confirmed: t("Confirme o seu e-mail antes de entrar: abra o link que mandamos no cadastro.", "Confirm your email before signing in: open the link we sent when you signed up."),
      weak_password: t("Senha fraca: use pelo menos 8 caracteres, com uma letra de a a z e um número.", "Weak password: use at least 8 characters, with a letter from a to z and a number."),
      same_password: t("A nova senha precisa ser diferente da atual.", "The new password must differ from the current one."),
      over_email_send_rate_limit: t("Muitos e-mails pedidos seguidos. Espere alguns minutos e tente de novo.", "Too many emails requested. Wait a few minutes and try again."),
      over_request_rate_limit: t("Muitas tentativas seguidas. Espere alguns minutos e tente de novo.", "Too many attempts. Wait a few minutes and try again."),
      email_address_not_authorized: t("Por enquanto o site ainda não consegue mandar e-mail para este endereço.", "For now the site cannot send email to this address yet."),
      email_address_invalid: t("Este endereço de e-mail não é aceito.", "This email address is not accepted."),
      signup_disabled: t("O cadastro de contas novas está fechado no momento.", "New sign-ups are closed at the moment."),
      captcha_failed: t("A verificação anti-robô falhou ou venceu. Espere ela terminar de novo e tente outra vez.", "The anti-bot check failed or expired. Wait for it to finish again and retry."),
      reauthentication_needed: t("Por segurança, saia e entre de novo antes de trocar a senha.", "For security, sign out and in again before changing the password."),
    };
    if (error && m[error.code]) return m[error.code];
    if (error && error.status === 429) return m.over_request_rate_limit;
    return generica;
  }

  // ─── Modos do formulário ─────────────────────────────────────────────────
  const MODOS = {
    entrar: { senha: true, senha2: false, auto: "current-password", botao: t("Entrar", "Sign in"),
      titulo: t("Entre na sua conta", "Sign in to your account"),
      intro: t("Use o e-mail e a senha da sua conta.", "Use your account's email and password.") },
    criar: { senha: true, senha2: true, auto: "new-password", botao: t("Criar conta", "Create account"),
      titulo: t("Crie sua conta", "Create your account"),
      intro: t("Vamos mandar um link para confirmar o e-mail. Só para quem tem 13 anos ou mais.", "We will email you a link to confirm the address. For people aged 13 or over.") },
    link: { senha: false, senha2: false, botao: t("Enviar link", "Send link"),
      titulo: t("Entrar sem senha", "Sign in without a password"),
      intro: t("Sem senha: mandamos um link de acesso para o seu e-mail.", "No password: we email you a sign-in link.") },
    esqueci: { senha: false, senha2: false, botao: t("Enviar link para nova senha", "Send new-password link"),
      titulo: t("Esqueceu a senha?", "Forgot your password?"),
      intro: t("Mandamos um link para o seu e-mail; ao abri-lo, você escolhe uma senha nova.", "We email you a link; when you open it, you choose a new password.") },
  };

  function irPara(modo) {
    const cfg = MODOS[modo];
    form.dataset.modo = modo;
    $("[data-campo-senha]").hidden = !cfg.senha;
    $("[data-campo-senha2]").hidden = !cfg.senha2;
    $("[data-regra-senha]").hidden = !cfg.senha2;
    if (cfg.senha) form.senha.autocomplete = cfg.auto;
    $("[data-conta-enviar]").textContent = cfg.botao;
    $("[data-conta-intro]").textContent = cfg.intro;
    titulo.textContent = cfg.titulo;
    form.querySelectorAll(".conta__modos [data-modo-ir]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.modoIr === modo)));
    // Partes que só valem em alguns modos (atalhos, "ou", troca entrar/criar).
    form.querySelectorAll("[data-so-modos]").forEach(el => {
      el.hidden = !el.dataset.soModos.split(" ").includes(modo);
    });
  }

  // Volta do link de nova senha: o Supabase já abriu uma sessão (só quem
  // está logado troca a senha), mas o leitor vê só o cartão "Crie uma nova
  // senha", no lugar do de entrada. O painel aparece depois de salvar;
  // "Cancelar" encerra a sessão.
  const casaNovaSenha = { pai: novaSenha.parentNode, depois: novaSenha.nextSibling };
  const CHAVE_RECUP = "mk-recuperacao";
  const temRecup = () => { try { return sessionStorage.getItem(CHAVE_RECUP) === "1"; } catch (e) { return false; } };
  const setRecup = v => { try { if (v) sessionStorage.setItem(CHAVE_RECUP, "1"); else sessionStorage.removeItem(CHAVE_RECUP); } catch (e) {} };
  let telaRecuperacao = false;
  function abrirRecuperacao(u) {
    telaRecuperacao = true;
    setRecup(true);
    entrada.hidden = false;
    corpo.hidden = true;
    logado.hidden = true;
    form.hidden = true;
    const topo = document.querySelector("[data-conta-topo] .topbar-conta__rotulo");
    if (topo) topo.textContent = t("Entrar", "Sign in");
    titulo.textContent = t("Crie uma nova senha", "Choose a new password");
    $("[data-conta-intro]").textContent = u && u.email
      ? t(`Para a conta ${u.email}. Depois de salvar, você já entra com ela.`, `For the account ${u.email}. Once saved, you are signed in with it.`)
      : "";
    lugarEstado.fora.after(novaSenha);
    novaSenha.classList.add("conta__form--cartao");
    lugarEstado.fora.appendChild(estado);
    novaSenha.reset();
    novaSenha.hidden = false;
    dizer("");
    novaSenha.nova.focus();
  }
  function fecharRecuperacao() {
    telaRecuperacao = false;
    setRecup(false);
    novaSenha.classList.remove("conta__form--cartao");
    casaNovaSenha.pai.insertBefore(novaSenha, casaNovaSenha.depois);
    novaSenha.hidden = true;
    irPara("entrar");
  }

  function abrirNovaSenha(texto, recuperacao) {
    if (recuperacao) return abrirRecuperacao(usuarioAtual);
    novaSenha.hidden = false;
    form.hidden = true;
    entrada.hidden = true;
    corpo.hidden = false;
    logado.hidden = false;
    acoes.hidden = true;
    lugarEstado.dentro.appendChild(estado);
    novaSenha.reset();
    if (texto) dizer(texto);
    novaSenha.nova.focus();
  }

  // ─── Cloudflare Turnstile (anti-robô) ────────────────────────────────────
  // O Supabase confere o token no servidor (captchaToken); cada token vale
  // para um só pedido, então o widget é reiniciado depois de cada envio.
  const robo = { id: null, token: "", pronto: null };
  function iniciarRobo() {
    if (!P.TURNSTILE_SITEKEY) return null;
    if (robo.pronto) return robo.pronto;
    const caixa = $("[data-conta-robo]");
    caixa.hidden = false;
    robo.pronto = new Promise((ok, falha) => {
      window.mkTurnstilePronto = ok;
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=mkTurnstilePronto";
      s.async = true;
      s.onerror = falha;
      document.head.appendChild(s);
    }).then(() => {
      robo.id = window.turnstile.render(caixa, {
        sitekey: P.TURNSTILE_SITEKEY,
        language: t("pt-br", "en"),
        theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
        size: "flexible",
        callback: tk => { robo.token = tk; },
        "expired-callback": () => { robo.token = ""; },
        "error-callback": () => { robo.token = ""; },
      });
    });
    robo.pronto.catch(() => dizer(t("Não foi possível carregar a verificação anti-robô. Confira a conexão e recarregue a página.", "Could not load the anti-bot check. Check your connection and reload the page.")));
    return robo.pronto;
  }
  function tokenRobo() {
    if (!P.TURNSTILE_SITEKEY) return undefined;
    return robo.token || null;
  }
  function reiniciarRobo() {
    if (robo.id === null || !window.turnstile) return;
    robo.token = "";
    window.turnstile.reset(robo.id);
  }

  async function iniciarConta() {
    local.hidden = true;
    const q = new URLSearchParams(location.search);
    const erroUrl = q.get("error_description");
    const temErro = q.has("error");
    const temCodigo = q.has("code");
    // Volta do link de "Esqueci minha senha": a marca vem no redirectTo (fluxo PKCE).
    const voltouRecuperacao = q.has("nova-senha");
    const tokenHash = q.get("token_hash");
    const tipoLink = q.get("type");
    // Limpa ?token_hash, erros e marcas da barra de endereço antes mesmo de
    // baixar o SDK ou falar com a rede (só mantém ?code= até o SDK lê-lo).
    if ((tokenHash || erroUrl || temErro || voltouRecuperacao) && !temCodigo) {
      history.replaceState(null, "", location.pathname);
    }

    let c;
    try {
      c = await P.cliente();
    } catch (e) {
      dizer(t("Não foi possível carregar o login. Tente recarregar a página.", "Could not load sign-in. Try reloading the page."));
      return;
    }

    // Escuta antes de esperar a sessão: o SDK pode emitir PASSWORD_RECOVERY
    // ao trocar o ?code= do endereço pela sessão.
    let recuperando = temRecup();
    c.auth.onAuthStateChange((evento, sessao) => {
      if (evento === "PASSWORD_RECOVERY") { recuperando = true; setRecup(true); }
      const u = (sessao && sessao.user) || null;
      if ((u && u.id) !== (usuarioAtual && usuarioAtual.id)) {
        mostrarConta(u);
        if (u) sincronizar(true);
      }
      if (recuperando && u) abrirNovaSenha("", true);
    });

    // Links dos e-mails: ?token_hash=…&type=… (modelos em supabase/emails/).
    // O código é conferido no servidor e vale uma vez só; ao contrário do
    // ?code= do PKCE, funciona em qualquer navegador ou aparelho.
    const TIPOS = ["email", "signup", "magiclink", "recovery", "email_change"];
    let falhaLink = false;
    if (tokenHash && TIPOS.includes(tipoLink)) {
      if (tipoLink === "recovery") { recuperando = true; setRecup(true); }
      const { error } = await c.auth.verifyOtp({ token_hash: tokenHash, type: tipoLink });
      if (error) { falhaLink = true; recuperando = false; setRecup(false); }
    }

    const { data } = await c.auth.getSession();
    const sessao = data && data.session;
    if (!sessao) setRecup(false);
    mostrarConta((sessao && sessao.user) || null);
    // ?code= que não virou sessão: o link (formato antigo, ou login social)
    // foi aberto num navegador diferente daquele em que foi pedido.
    const codigoPerdido = temCodigo && !sessao;
    const pediuSenha = tipoLink === "recovery" || voltouRecuperacao;
    if (falhaLink || erroUrl || codigoPerdido) {
      dizer(codigoPerdido
        ? t("Este link foi aberto num navegador diferente daquele em que foi pedido. Peça outro aqui.", "This link was opened in a different browser from the one where it was requested. Ask for another here.")
        : t("O link não funcionou: ele vale uma vez só e por 1 hora, e um pedido novo cancela o anterior. Peça outro.", "The link did not work: it can be used once, for 1 hour, and a new request cancels the previous one. Ask for another."));
    }
    // Troca de e-mail: cada endereço recebe um link; o primeiro aberto só
    // registra a confirmação, e a troca vale depois do segundo.
    if (tipoLink === "email_change" && tokenHash && !falhaLink) {
      dizer(t("Link de troca de e-mail aceito. Se o e-mail da conta ainda não mudou, abra também o link enviado ao outro endereço.",
        "Email change link accepted. If your account email has not changed yet, also open the link sent to the other address."));
    }
    // Tira o ?code= do endereço, para não ficar no histórico.
    if (temCodigo) history.replaceState(null, "", location.pathname);
    if (sessao) await sincronizar(true);
    if (sessao && ((voltouRecuperacao && temCodigo) || recuperando)) abrirNovaSenha("", true);

    // Provedores OAuth configurados.
    const caixa = $("[data-conta-provedores]");
    const nomes = { google: "Google", github: "GitHub" };
    for (const p of P.PROVEDORES) {
      if (!nomes[p]) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn--outline";
      b.textContent = t(`Entrar com ${nomes[p]}`, `Sign in with ${nomes[p]}`);
      b.addEventListener("click", async () => {
        const { error } = await c.auth.signInWithOAuth({ provider: p, options: { redirectTo: location.origin + location.pathname } });
        if (error) dizer(t("Não foi possível abrir o login.", "Could not open sign-in."));
      });
      caixa.appendChild(b);
    }

    form.querySelectorAll("[data-modo-ir]").forEach(b => b.addEventListener("click", () => {
      irPara(b.dataset.modoIr);
      dizer("");
      form.email.focus();
    }));
    raiz.querySelectorAll("[data-ver-senha]").forEach(b => b.addEventListener("click", () => {
      const campo = document.getElementById(b.dataset.verSenha);
      const ver = campo.type === "password";
      campo.type = ver ? "text" : "password";
      b.setAttribute("aria-pressed", String(ver));
      b.textContent = ver ? t("Ocultar", "Hide") : t("Mostrar", "Show");
    }));
    // Link de nova senha que falhou: já abre em "Esqueceu a senha?".
    if (!telaRecuperacao) irPara((falhaLink || erroUrl || codigoPerdido) && pediuSenha ? "esqueci" : "entrar");

    const volta = location.origin + location.pathname;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const modo = form.dataset.modo;
      const email = form.email.value.trim();
      // A validação de verdade é a do Supabase; esta só evita envios inúteis.
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        dizer(t("Escreva um e-mail válido, como nome@exemplo.com.", "Enter a valid email, like name@example.com."));
        form.email.focus();
        return;
      }
      const senha = form.senha.value;
      if (modo === "entrar" && !senha) {
        dizer(t("Escreva a sua senha.", "Enter your password."));
        form.senha.focus();
        return;
      }
      if (modo === "criar") {
        const p = problemaSenha(senha);
        if (p) { dizer(p); form.senha.focus(); return; }
        if (senha !== form.senha2.value) {
          dizer(t("As duas senhas não são iguais.", "The two passwords do not match."));
          form.senha2.focus();
          return;
        }
        if (!form.termos.checked) {
          dizer(t("Para criar a conta, marque que você leu e aceita os Termos de Uso e a Política de Privacidade.",
            "To create the account, tick that you have read and accept the Terms of Use and the Privacy Policy."));
          form.termos.focus();
          return;
        }
      }

      const captchaToken = tokenRobo();
      if (captchaToken === null) {
        dizer(t("Espere a verificação anti-robô, logo acima do botão, terminar e tente de novo.", "Wait for the anti-bot check, just above the button, to finish and try again."));
        return;
      }

      const bt = $("[data-conta-enviar]");
      bt.disabled = true;
      try {
        if (modo === "entrar") {
          const { error } = await c.auth.signInWithPassword({ email, password: senha, options: { captchaToken } });
          if (error) dizer(mensagemErro(error, t("Não foi possível entrar agora. Tente de novo.", "Could not sign in now. Try again.")));
          else form.reset();
          // Com sucesso, o onAuthStateChange mostra a conta e sincroniza.
        } else if (modo === "criar") {
          // O aceite vai no user_metadata; o gatilho consentimentos_do_cadastro
          // (supabase/schema.sql) copia para o histórico com a hora do servidor.
          const agora = new Date().toISOString();
          const metaCadastro = {
            idioma: P.EN ? "en" : "pt",
            termos: { versao: TERMOS_VERSAO, aceito_em: agora },
            novidades: { ativo: form.novidades.checked, em: agora },
          };
          const { data: d, error } = await c.auth.signUp({ email, password: senha, options: { emailRedirectTo: volta, captchaToken, data: metaCadastro } });
          if (error) dizer(mensagemErro(error, t("Não foi possível criar a conta agora. Tente de novo.", "Could not create the account now. Try again.")));
          else if (d && d.session) form.reset(); // confirmação de e-mail desligada no painel
          else {
            // O Supabase responde igual quando o e-mail já tem conta (para não
            // revelar quem é cadastrado); a frase cobre os dois casos.
            form.reset();
            irPara("entrar");
            dizer(t(`Se ${email} ainda não tinha conta, mandamos um link de confirmação para lá. Abra-o e depois entre com a senha.`,
              `If ${email} did not have an account yet, we sent a confirmation link there. Open it, then sign in with your password.`));
          }
        } else if (modo === "link") {
          const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: volta, captchaToken, data: { idioma: P.EN ? "en" : "pt" } } });
          dizer(error
            ? mensagemErro(error, t("Não foi possível enviar o link. Confira o e-mail e tente de novo.", "Could not send the link. Check the email and try again."))
            : t(`Link enviado para ${email}. Abra o e-mail e use o botão para entrar.`, `Link sent to ${email}. Open the email and use the button to sign in.`));
        } else if (modo === "esqueci") {
          const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: `${volta}?nova-senha=1`, captchaToken });
          dizer(error
            ? mensagemErro(error, t("Não foi possível enviar o link. Tente de novo.", "Could not send the link. Try again."))
            : t(`Se ${email} tem conta, mandamos um link para criar uma senha nova. Use o link do e-mail mais recente.`, `If ${email} has an account, we sent a link to set a new password. Use the link in the most recent email.`));
        }
      } catch (err) {
        dizer(t("Não foi possível falar com o servidor. Confira a conexão e tente de novo.", "Could not reach the server. Check your connection and try again."));
      } finally {
        bt.disabled = false;
        reiniciarRobo();
      }
    });

    novaSenha.addEventListener("submit", async e => {
      e.preventDefault();
      const nova = novaSenha.nova.value;
      const p = problemaSenha(nova);
      if (p) { dizer(p); novaSenha.nova.focus(); return; }
      if (nova !== novaSenha.nova2.value) {
        dizer(t("As duas senhas não são iguais.", "The two passwords do not match."));
        novaSenha.nova2.focus();
        return;
      }
      const bt = novaSenha.querySelector("button[type=submit]");
      bt.disabled = true;
      const { error } = await c.auth.updateUser({ password: nova }).catch(() => ({ error: {} }));
      bt.disabled = false;
      if (error) {
        dizer(mensagemErro(error, t("Não foi possível salvar a senha. Tente de novo.", "Could not save the password. Try again.")));
        return;
      }
      const eraRecuperacao = telaRecuperacao;
      recuperando = false;
      if (eraRecuperacao) fecharRecuperacao();
      novaSenha.hidden = true;
      mostrarConta(usuarioAtual);
      dizer(t("Senha nova salva. Use-a da próxima vez que entrar.", "New password saved. Use it next time you sign in."));
    });
    $("[data-nova-cancelar]").addEventListener("click", async () => {
      recuperando = false;
      if (telaRecuperacao) {
        // Desistiu da senha nova: encerra só a sessão deste navegador, sem derrubar outros aparelhos.
        fecharRecuperacao();
        await c.auth.signOut({ scope: "local" }).catch(() => {});
        mostrarConta(null);
        dizer(t("Nada mudou: a senha continua a antiga.", "Nothing changed: your password is still the old one."));
        return;
      }
      novaSenha.hidden = true;
      mostrarConta(usuarioAtual);
    });
    $("[data-conta-trocar-senha]").addEventListener("click", () => abrirNovaSenha(""));

    $("[data-conta-sincronizar]").addEventListener("click", () => sincronizar(false));

    formTermos.addEventListener("submit", async e => {
      e.preventDefault();
      if (!formTermos.termos.checked) {
        dizer(t("Marque que você leu e aceita os Termos de Uso e a Política de Privacidade.",
          "Tick that you have read and accept the Terms of Use and the Privacy Policy."));
        formTermos.termos.focus();
        return;
      }
      const bt = formTermos.querySelector("[type=submit]");
      bt.disabled = true;
      try {
        const agora = new Date().toISOString();
        const novidades = formTermos.novidades.checked;
        const { data, error } = await c.auth.updateUser({ data: {
          termos: { versao: TERMOS_VERSAO, aceito_em: agora },
          novidades: { ativo: novidades, em: agora },
        } });
        if (error) throw error;
        await registrarConsentimento(c, [
          { tipo: "termos", valor: true, versao: TERMOS_VERSAO, origem: "painel" },
          { tipo: "novidades", valor: novidades, origem: "painel" },
        ]);
        formTermos.reset();
        mostrarConta(data.user);
      } catch (err) {
        dizer(t("Não foi possível salvar o aceite agora. Tente de novo.", "Could not save your acceptance now. Try again."));
      } finally {
        bt.disabled = false;
      }
    });
    $("[data-termos-sair]").addEventListener("click", async () => {
      await c.auth.signOut({ scope: "local" }).catch(() => {});
      mostrarConta(null);
    });

    $("[data-conta-sair]").addEventListener("click", async () => {
      // scope "local": sai só deste navegador; outros aparelhos continuam logados.
      setRecup(false);
      await c.auth.signOut({ scope: "local" });
      mostrarConta(null);
    });

    // Sair de todos os aparelhos: scope "global" revoga todas as sessões da
    // conta no servidor. Um aparelho já aberto percebe quando o token de
    // acesso dele vence (até 1 hora).
    const sairTodos = $("[data-sair-todos-confirmar]");
    $("[data-conta-sair-todos]").addEventListener("click", () => {
      sairTodos.hidden = false;
      $("[data-sair-todos-nao]").focus();
    });
    $("[data-sair-todos-nao]").addEventListener("click", () => { sairTodos.hidden = true; });
    $("[data-sair-todos-sim]").addEventListener("click", async () => {
      sairTodos.hidden = true;
      const { error } = await c.auth.signOut({ scope: "global" }).catch(() => ({ error: {} }));
      if (error) {
        dizer(t("Não foi possível encerrar as sessões agora. Tente de novo.", "Could not end the sessions now. Try again."));
        return;
      }
      setRecup(false);
      mostrarConta(null);
      dizer(t("Sessão encerrada em todos os aparelhos.", "Signed out on every device."));
    });

    // Trocar e-mail: o Supabase manda um link ao endereço atual e outro ao
    // novo ("Secure email change"); a troca só vale depois dos dois.
    const novoEmail = $("[data-conta-novo-email]");
    $("[data-conta-trocar-email]").addEventListener("click", () => {
      novoEmail.reset();
      novoEmail.hidden = false;
      novoEmail.email.focus();
    });
    $("[data-email-cancelar]").addEventListener("click", () => { novoEmail.hidden = true; });
    novoEmail.addEventListener("submit", async e => {
      e.preventDefault();
      const email = novoEmail.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        dizer(t("Digite um endereço de e-mail válido.", "Enter a valid email address."));
        novoEmail.email.focus();
        return;
      }
      if (usuarioAtual && email.toLowerCase() === String(usuarioAtual.email || "").toLowerCase()) {
        dizer(t("Esse já é o e-mail da conta.", "That is already your account's email."));
        return;
      }
      const bt = novoEmail.querySelector("button[type=submit]");
      bt.disabled = true;
      const { error } = await c.auth.updateUser({ email }, { emailRedirectTo: volta }).catch(() => ({ error: {} }));
      bt.disabled = false;
      if (error) {
        dizer(mensagemErro(error, t("Não foi possível pedir a troca agora. Tente de novo.", "Could not request the change now. Try again.")));
        return;
      }
      novoEmail.hidden = true;
      dizer(t(`Mandamos um link para ${usuarioAtual ? usuarioAtual.email : "o e-mail atual"} e outro para ${email}. Abra os dois para concluir a troca.`,
        `We sent a link to ${usuarioAtual ? usuarioAtual.email : "your current email"} and another to ${email}. Open both to finish the change.`));
    });
  }

  // ─── Confirmação na página ───────────────────────────────────────────────
  let acaoPendente = null;
  function pedirConfirmacao(texto, acao) {
    confirmarTexto.textContent = texto;
    acaoPendente = acao;
    confirmar.hidden = false;
    $("[data-conta-confirmar-nao]").focus();
  }
  function fecharConfirmacao() {
    confirmar.hidden = true;
    acaoPendente = null;
  }
  $("[data-conta-confirmar-nao]").addEventListener("click", fecharConfirmacao);
  $("[data-conta-confirmar-sim]").addEventListener("click", async () => {
    const acao = acaoPendente;
    fecharConfirmacao();
    if (acao) await acao();
  });

  $("[data-conta-limpar]").addEventListener("click", () => {
    pedirConfirmacao(
      usuarioAtual
        ? t("Apagar as marcações deste navegador? As da conta continuam lá e voltam na próxima sincronização.", "Erase the marks in this browser? Those in your account stay there and come back at the next sync.")
        : t("Apagar todas as marcações deste navegador? Não dá para desfazer, a não ser que você tenha exportado antes.", "Erase all marks in this browser? This cannot be undone unless you exported first."),
      async () => {
        P.gravarRevisoes({});
        P.gravar({});
        dizer(t("Progresso deste navegador apagado.", "This browser's progress was erased."));
      });
  });

  btApagar.addEventListener("click", () => {
    pedirConfirmacao(
      t("Apagar a conta e todo o progresso guardado nela? Não dá para desfazer. O progresso deste navegador fica.", "Delete your account and all progress stored in it? This cannot be undone. This browser's progress stays."),
      async () => {
        const c = await P.cliente();
        const { error } = await c.rpc("apagar_conta");
        if (error) {
          dizer(t("Não foi possível apagar a conta agora. Tente de novo ou escreva pela página de contato.", "Could not delete the account now. Try again or write through the contact page."));
          return;
        }
        // O usuário já não existe no servidor: a sessão guardada sai daqui
        // mesmo que o pedido de logout responda com erro.
        await c.auth.signOut({ scope: "local" }).catch(() => {});
        setRecup(false);
        try { localStorage.removeItem("mk-sessao"); } catch (e) {}
        mostrarConta(null);
        dizer(t("Conta apagada.", "Account deleted."));
      });
  });

  // ─── Exportar cartão resumo editorial (SVG 1200×630) ────────────────────
  const escXml = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  $("[data-conta-cartao-svg]")?.addEventListener("click", () => {
    const prog = P.ler();
    const escuro = document.documentElement.dataset.theme === "dark";
    const C = escuro
      ? { bg: "#14161c", bg2: "#1c1f27", line: "#2b2f3a", ink: "#e8eaf0", soft: "#a8aebd", faint: "#757c8c", acc: "#8ba4ff", ok: "#4ade80" }
      : { bg: "#ffffff", bg2: "#f5f6f8", line: "#e2e5ea", ink: "#14161c", soft: "#575d6b", faint: "#8b91a0", acc: "#2540d8", ok: "#15803d" };

    const todas = itens.map(li => li.dataset.pagina);
    const serie = serieEvolucao(prog, todas, 30);
    const areasInfo = Array.from(raiz.querySelectorAll("[data-area]")).map(a => {
      const da = itens.filter(li => li.dataset.pagina.startsWith(a.dataset.area));
      const f = da.filter(li => li.dataset.pagina in prog).length;
      return { nome: a.querySelector(".area__titulo").textContent.trim(), f, tot: da.length, p: da.length ? Math.round((100 * f) / da.length) : 0 };
    });

    // Curva de 30 dias em 500×130
    const pts = serie.pontos;
    const maxN = Math.max(1, ...pts.map(p => p.n));
    const gx = 640, gy = 185, gw = 490, gh = 135;
    const coords = pts.map((p, i) => [gx + (pts.length > 1 ? (gw * i) / (pts.length - 1) : gw), gy + gh - (p.n / maxN) * gh]);
    const pathD = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(" ");
    const areaD = `${pathD} L${coords[coords.length - 1][0].toFixed(1)} ${(gy + gh).toFixed(1)} L${coords[0][0].toFixed(1)} ${(gy + gh).toFixed(1)} Z`;
    const ult = coords[coords.length - 1];

    const barrasSvg = areasInfo.map((a, i) => {
      const y = 215 + i * 58;
      const bw = 510;
      const fillW = Math.round((bw * a.p) / 100);
      return `<text x="70" y="${y}" fill="${C.ink}" font-family="'JetBrains Mono', monospace" font-size="17" font-weight="700">${escXml(a.nome)}</text>`
        + `<text x="580" y="${y}" text-anchor="end" fill="${C.soft}" font-family="'JetBrains Mono', monospace" font-size="15">${a.f}/${a.tot} (${a.p}%)</text>`
        + `<rect x="70" y="${y + 12}" width="${bw}" height="8" rx="4" fill="${C.bg2}" stroke="${C.line}" stroke-width="1"/>`
        + (fillW > 0 ? `<rect x="70" y="${y + 12}" width="${fillW}" height="8" rx="4" fill="${C.acc}"/>` : "");
    }).join("\n");

    const hojeTxt = dataCurta(new Date().toISOString());
    const tituloCard = escXml(t("Resumo de estudos", "Study summary"));
    const subCard = escXml(P.EN ? `${serie.atual} of ${serie.total} lessons finished` : `${serie.atual} de ${serie.total} lições concluídas`);
    const deltaTxt = escXml(`${fmtDeltaPct(serie.deltaPct)} (30d)`);
    const probN = Object.keys(prog).filter(p => p.startsWith(PREFIXO_PROB)).length;
    const rodapeCard = escXml(t(
      `morrisonkuhlsen.com · ${probN} problemas semanais · ${memCards.d.length} termos dominados · gerado em ${hojeTxt}`,
      `morrisonkuhlsen.com · ${probN} weekly problems · ${memCards.d.length} terms mastered · generated ${hojeTxt}`
    ));

    const svgStr = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.acc}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${C.acc}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="${C.bg}"/>
  <rect x="28" y="28" width="1144" height="574" rx="20" fill="${C.bg}" stroke="${C.line}" stroke-width="1.5"/>
  <text x="70" y="92" fill="${C.acc}" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2">MORRISONKÜHLSEN · ${escXml(t("MINHA CONTA", "MY ACCOUNT"))}</text>
  <text x="70" y="142" fill="${C.ink}" font-family="'JetBrains Mono', monospace" font-size="38" font-weight="700">${tituloCard}</text>
  <text x="640" y="102" fill="${C.faint}" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="1.5">${escXml(t("EVOLUÇÃO · 30 DIAS", "PROGRESS · 30 DAYS"))}</text>
  <text x="640" y="146" fill="${C.ink}" font-family="'JetBrains Mono', monospace" font-size="36" font-weight="700">${escXml(fmtPct(serie.atualPct))}</text>
  <text x="765" y="144" fill="${serie.delta > 0 ? C.ok : C.faint}" font-family="'JetBrains Mono', monospace" font-size="20" font-weight="700">${deltaTxt}</text>
  <text x="1130" y="144" text-anchor="end" fill="${C.soft}" font-family="'Source Sans 3', sans-serif" font-size="18">${subCard}</text>
  <rect x="640" y="170" width="490" height="170" rx="12" fill="${C.bg2}" stroke="${C.line}" stroke-width="1"/>
  <path d="${areaD}" fill="url(#g)"/>
  <path d="${pathD}" fill="none" stroke="${C.acc}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="${ult[0].toFixed(1)}" cy="${ult[1].toFixed(1)}" r="5" fill="${C.acc}"/>
  ${barrasSvg}
  <line x1="70" y1="548" x2="1130" y2="548" stroke="${C.line}" stroke-width="1"/>
  <text x="70" y="578" fill="${C.faint}" font-family="'JetBrains Mono', monospace" font-size="14">${rodapeCard}</text>
</svg>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" }));
    a.download = "morrisonkuhlsen-resumo.svg";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // ─── Exportar e importar ─────────────────────────────────────────────────
  $("[data-conta-exportar]").addEventListener("click", () => {
    const corpo = JSON.stringify({ site: "morrisonkuhlsen.com", versao: 2, exportado_em: new Date().toISOString(), progresso: P.ler(), revisoes: P.lerRevisoes() }, null, 2);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([corpo], { type: "application/json" }));
    a.download = "morrisonkuhlsen-progresso.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $("[data-conta-importar]").addEventListener("change", async e => {
    const arquivo = e.target.files[0];
    e.target.value = "";
    if (!arquivo) return;
    // 1 MB é muito mais do que o progresso de todas as lições ocupa.
    if (arquivo.size > 1024 * 1024) {
      dizer(t("Arquivo grande demais para ser um progresso exportado daqui.", "File too large to be progress exported from here."));
      return;
    }
    let dados;
    try {
      dados = JSON.parse(await arquivo.text());
    } catch (err) {
      dizer(t("O arquivo não é um JSON válido.", "The file is not valid JSON."));
      return;
    }
    const bruto = dados && typeof dados.progresso === "object" && !Array.isArray(dados.progresso) ? dados.progresso : null;
    if (!bruto) {
      dizer(t("O arquivo não tem o formato do progresso exportado por esta página.", "The file does not have the format exported by this page."));
      return;
    }
    const novo = {};
    let ignoradas = 0;
    for (const [p, d] of Object.entries(bruto)) {
      if (P.paginaValida(p) && P.dataValida(d) && Date.parse(d) <= Date.now() + 864e5) novo[p] = new Date(d).toISOString();
      else ignoradas += 1;
    }
    // Revisões (arquivo da versão 2): só de lições concluídas.
    const juntos = P.unir(P.ler(), novo);
    const revBruto = dados && typeof dados.revisoes === "object" && !Array.isArray(dados.revisoes) ? dados.revisoes : {};
    const revNovo = {};
    for (const [p, d] of Object.entries(revBruto)) {
      if (p in juntos && P.paginaValida(p) && P.dataValida(d) && Date.parse(d) <= Date.now() + 864e5) revNovo[p] = new Date(d).toISOString();
    }
    P.gravarRevisoes(P.unirRevisoes(P.lerRevisoes(), revNovo));
    P.gravar(juntos);
    const n = Object.keys(novo).length;
    const pt = `${n === 1 ? "Importada 1 marcação" : `Importadas ${n} marcações`}${ignoradas ? ` (${ignoradas === 1 ? "1 ignorada" : `${ignoradas} ignoradas`} por formato inválido)` : ""}.`;
    const en = `Imported ${n} mark${n === 1 ? "" : "s"}${ignoradas ? ` (${ignoradas} skipped, invalid format)` : ""}.`;
    dizer(t(pt, en));
    if (usuarioAtual) await sincronizar(true);
  });

  // ─── Início ──────────────────────────────────────────────────────────────
  window.addEventListener("storage", e => { if (e.key === "mk-progresso" || e.key === "mk-revisoes") pintarLista(); });
  document.addEventListener("mk-progresso", pintarLista);
  pintarLista();

  if (P.configurado()) {
    iniciarConta();
  } else {
    local.hidden = false;
    corpo.hidden = false;
    dizer(t("Modo local: sem login.", "Local mode: no sign-in."));
  }
})();
