/* Página Minha conta / My account (_includes/minha-conta.html).
 * Depende de assets/js/progresso.js (window.Progresso), carregado antes.
 *
 * Modos:
 * - Sem login: tela de entrada com opção "Ver o progresso deste navegador sem
 *   entrar" (modo local completo, sem criar conta).
 * - Com login (Supabase): sincronização de lições, revisões, meta semanal,
 *   preferências, flashcards e estatísticas do Brai.la entre aparelhos.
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
  const toastEl = $("[data-conta-toast]");
  const local = $("[data-conta-local]");
  const form = $("[data-conta-entrar]");
  const novaSenha = $("[data-conta-nova-senha]");
  const logado = $("[data-conta-logado]");
  const entrada = $("[data-conta-entrada]");
  const titulo = $("[data-conta-titulo]");
  const saudacao = $("[data-conta-saudacao]");
  const formTermos = $("[data-conta-termos]");
  const bannerLocal = $("[data-conta-banner-local]");
  const blocoOnline = $("[data-bloco-conta-online]");
  const blocoNovidades = $("[data-pref-novidades-bloco]");

  // Versão dos Termos de Uso = data da "Última atualização" de
  // pt/terms-of-use.md. Mudança importante nos termos: troque a data aqui e
  // lá, e todo mundo vê o cartão de aceite na próxima entrada.
  const TERMOS_VERSAO = "2026-12-20";
  const metaDe = u => (u && u.user_metadata) || {};
  const termosOk = u => Boolean(metaDe(u).termos && metaDe(u).termos.versao === TERMOS_VERSAO);
  const querNovidades = u => Boolean(metaDe(u).novidades && metaDe(u).novidades.ativo === true);
  async function registrarConsentimento(c, linhas) {
    try { await c.from("consentimentos").insert(linhas); } catch (e) {}
  }

  const corpo = $("[data-conta-corpo]");
  const lugarEstado = { fora: $("[data-estado-entrada]"), dentro: $("[data-estado-logado]") };
  const resumo = $("[data-conta-resumo]");
  const btApagar = $("[data-conta-apagar]");
  const confirmar = $("[data-conta-confirmar]");
  const confirmarTexto = $("[data-conta-confirmar-texto]");
  const itens = Array.from(raiz.querySelectorAll("li[data-pagina]"));
  const campoBusca = $("[data-conta-busca]");
  const btLimparBusca = $("[data-conta-busca-limpar]");

  // ─── Espelhamento PT <-> EN (_data/pares.yml) ────────────────────────────
  const PARES = (() => {
    const mapa = new Map();
    try {
      const bruto = JSON.parse(($("[data-conta-pares]") || {}).textContent || "{}");
      if (bruto && typeof bruto === "object") {
        for (const [ptU, enU] of Object.entries(bruto)) {
          if (P.paginaValida(ptU) && P.paginaValida(enU)) {
            mapa.set(ptU, enU);
            mapa.set(enU, ptU);
          }
        }
      }
    } catch (e) {}
    return mapa;
  })();
  const parDe = u => PARES.get(u) || null;

  // Retorna uma visão do progresso/revisões em que cada lição desta língua
  // herda a conclusão/revisão da versão equivalente na outra língua.
  function progressoEfetivo(prog) {
    const out = { ...prog };
    for (const li of itens) {
      const u = li.dataset.pagina;
      const alt = parDe(u);
      if (!alt || !(alt in prog)) continue;
      if (!(u in out) || Date.parse(prog[alt]) < Date.parse(out[u])) {
        out[u] = prog[alt];
      }
    }
    return out;
  }
  function revisoesEfetivas(rev) {
    const out = { ...rev };
    for (const li of itens) {
      const u = li.dataset.pagina;
      const alt = parDe(u);
      if (!alt || !(alt in rev)) continue;
      if (!(u in out) || Date.parse(rev[alt]) > Date.parse(out[u])) {
        out[u] = rev[alt];
      }
    }
    return out;
  }

  const dataCurta = iso => new Intl.DateTimeFormat(P.EN ? "en-US" : "pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
  const dataDiaMes = ms => new Intl.DateTimeFormat(P.EN ? "en-US" : "pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(ms));
  const mesCurto = ms => new Intl.DateTimeFormat(P.EN ? "en-US" : "pt-BR", { month: "short" }).format(new Date(ms)).replace(/\.$/, "");
  const fmtPct = v => {
    const casas = v > 0 && v < 10 ? 1 : 0;
    return `${new Intl.NumberFormat(P.EN ? "en-US" : "pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(v)}%`;
  };
  const fmtDeltaPct = v => (v > 0 ? `+${fmtPct(v)}` : fmtPct(0));
  const fmtDec = v => new Intl.NumberFormat(P.EN ? "en-US" : "pt-BR", { maximumFractionDigits: 1 }).format(v);
  const dobrar = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // ─── Mensagens de estado (inline na entrada; toast único no painel) ───────
  let toastTimer = 0;
  function dizer(msg, tipo = "") {
    const noPainel = !corpo.hidden;
    estado.textContent = noPainel ? "" : msg;
    estado.classList.toggle("is-ok", !noPainel && tipo === "ok");
    estado.classList.toggle("is-erro", !noPainel && tipo === "erro");
    estado.classList.toggle("is-aviso", !noPainel && tipo === "aviso");
    if (!toastEl) return;
    clearTimeout(toastTimer);
    if (!msg || !noPainel) {
      toastEl.hidden = true;
      toastEl.classList.remove("is-visivel", "is-ok", "is-erro", "is-aviso");
      return;
    }
    toastEl.textContent = msg;
    toastEl.classList.toggle("is-ok", tipo === "ok");
    toastEl.classList.toggle("is-erro", tipo === "erro");
    toastEl.classList.toggle("is-aviso", tipo === "aviso");
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-visivel"));
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visivel");
      setTimeout(() => { if (!toastEl.classList.contains("is-visivel")) toastEl.hidden = true; }, 220);
    }, tipo === "erro" ? 5500 : 3600);
  }
  toastEl?.addEventListener("click", () => {
    clearTimeout(toastTimer);
    toastEl.classList.remove("is-visivel");
    toastEl.hidden = true;
  });

  // ─── Abas do painel (Estudo | Conta e configurações) ──────────────────────
  const CHAVE_ABA = "mk-conta-aba";
  const abasBts = Array.from(raiz.querySelectorAll("[data-painel-aba]"));
  const abasSecoes = Array.from(raiz.querySelectorAll("[data-painel-secao]"));
  function irParaAba(nome, salvar = true) {
    const alvo = abasSecoes.some(s => s.dataset.painelSecao === nome) ? nome : "estudo";
    for (const b of abasBts) {
      const ativa = b.dataset.painelAba === alvo;
      b.setAttribute("aria-selected", String(ativa));
      b.tabIndex = ativa ? 0 : -1;
    }
    for (const s of abasSecoes) {
      s.hidden = s.dataset.painelSecao !== alvo;
    }
    if (salvar) {
      try { sessionStorage.setItem(CHAVE_ABA, alvo); } catch (e) {}
    }
  }
  for (const b of abasBts) {
    b.addEventListener("click", () => irParaAba(b.dataset.painelAba));
    b.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const idx = abasBts.indexOf(b);
      const prox = abasBts[(idx + (e.key === "ArrowRight" ? 1 : -1) + abasBts.length) % abasBts.length];
      irParaAba(prox.dataset.painelAba);
      prox.focus();
    });
  }
  $("[data-ir-config]")?.addEventListener("click", () => {
    irParaAba("config");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  try {
    const abaSalva = sessionStorage.getItem(CHAVE_ABA);
    if (abaSalva) irParaAba(abaSalva, false);
  } catch (e) {}

  // ─── Modo local (ver progresso do navegador sem login) ───────────────────
  const CHAVE_MODO_LOCAL = "mk-conta-local";
  let modoLocal = false;
  try { modoLocal = sessionStorage.getItem(CHAVE_MODO_LOCAL) === "1"; } catch (e) {}
  function setModoLocal(v) {
    modoLocal = Boolean(v);
    try {
      if (modoLocal) sessionStorage.setItem(CHAVE_MODO_LOCAL, "1");
      else sessionStorage.removeItem(CHAVE_MODO_LOCAL);
    } catch (e) {}
  }
  $("[data-conta-usar-local]")?.addEventListener("click", () => {
    setModoLocal(true);
    mostrarConta(null);
    garantirCardsCarregados();
  });
  $("[data-conta-ir-login]")?.addEventListener("click", () => {
    setModoLocal(false);
    mostrarConta(null);
  });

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

  function inicioSemana(d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dia = x.getDay();
    x.setDate(x.getDate() + (dia === 0 ? -6 : 1 - dia));
    return x.getTime();
  }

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

  // ─── Gráficos de evolução (SVG puro, acessível por ponteiro, toque e teclado)
  const SVG_NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs = {}) => {
    const e = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    return e;
  };
  let periodoEvolucao = "30";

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
    const ux = ult[0].toFixed(1);
    const uy = ult[1].toFixed(1);

    // Chama de pólvora na ponta ativa: halo incandescente + núcleo pulsante + faíscas voando
    const chama = svgEl("g", {
      class: "spark__chama",
      transform: `translate(${ux} ${uy})`,
    });
    const faiscas = [
      { dx: 7.5, dy: -8.5, d: "0.78s", del: "0s", w: 1.2 },
      { dx: -6.0, dy: -9.5, d: "0.92s", del: "0.14s", w: 1.0 },
      { dx: 10.5, dy: -2.0, d: "0.68s", del: "0.28s", w: 1.1 },
      { dx: 4.0, dy: -11.5, d: "0.85s", del: "0.41s", w: 0.95 },
      { dx: -8.0, dy: -4.0, d: "0.74s", del: "0.53s", w: 0.9 },
      { dx: 8.5, dy: 4.5, d: "0.88s", del: "0.22s", w: 0.95 },
      { dx: 1.5, dy: -7.0, d: "0.62s", del: "0.66s", w: 1.15 },
    ];
    chama.append(
      svgEl("circle", { cx: 0, cy: 0, r: 7.2, class: "spark__ember-aura" }),
      svgEl("circle", { cx: 0, cy: 0, r: 4.2, class: "spark__halo" }),
      svgEl("path", { d: "M0,-4.4 C1.9,-2.4 2.4,-0.3 0,2.2 C-2.4,-0.3 -1.9,-2.4 0,-4.4 Z", class: "spark__lingua" })
    );
    for (const f of faiscas) {
      const sp = svgEl("circle", { cx: 0, cy: 0, r: f.w, class: "spark__faisca" });
      sp.style.setProperty("--fx", `${f.dx}px`);
      sp.style.setProperty("--fy", `${f.dy}px`);
      sp.style.setProperty("--fd", f.d);
      sp.style.setProperty("--fdel", f.del);
      chama.appendChild(sp);
    }
    chama.append(
      svgEl("circle", { cx: 0, cy: 0, r: 2.3, class: "spark__ponto" }),
      svgEl("circle", { cx: 0, cy: 0, r: 1.1, class: "spark__nucleo" })
    );

    el.append(
      defs,
      svgEl("path", { d: areaD, fill: `url(#${gradId})` }),
      svgEl("path", { d: linhaD, class: "spark__linha" }),
      chama
    );
  }

  let ultimasMetricasRitmo = { semanasAtivas: 0, ritmo: 0, maxSemana: 0, faltam: 0 };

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

    const marcasY = [0, Math.round(yMax / 2), yMax];
    for (const v of marcasY) {
      const y = yOf(v);
      svg.append(svgEl("line", { x1: ml, y1: y.toFixed(1), x2: W - mr, y2: y.toFixed(1), class: v === 0 ? "ev__eixo" : "ev__grade" }));
      const txt = svgEl("text", { x: ml - 8, y: (y + 3.5).toFixed(1), class: "ev__rotulo ev__rotulo--y" });
      txt.textContent = String(v);
      svg.append(txt);
    }

    const idxsX = [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
    for (const idx of idxsX) {
      const x = xOf(idx);
      const anc = idx === 0 ? "start" : idx === pts.length - 1 ? "end" : "middle";
      const txt = svgEl("text", { x: x.toFixed(1), y: H - 6, "text-anchor": anc, class: "ev__rotulo" });
      txt.textContent = idx === pts.length - 1 ? t("Hoje", "Today") : dataDiaMes(pts[idx].t);
      svg.append(txt);
    }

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

    const guia = svgEl("line", { x1: ml, y1: mt, x2: ml, y2: mt + ih, class: "ev__cursor", hidden: "" });
    const foco = svgEl("circle", { cx: ml, cy: yOf(0), r: 4.5, class: "ev__foco", hidden: "" });
    const alvo = svgEl("rect", { x: ml, y: mt, width: iw, height: ih, fill: "transparent", class: "ev__hit" });

    let idxAtivo = pts.length - 1;
    const mostrarPonto = idx => {
      idxAtivo = Math.max(0, Math.min(pts.length - 1, idx));
      const p = pts[idxAtivo];
      const [cx, cy] = coords[idxAtivo];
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
    };
    const esconderPonto = () => {
      guia.setAttribute("hidden", "");
      foco.setAttribute("hidden", "");
      resumoPadrao();
    };
    const apontar = e => {
      const r = svg.getBoundingClientRect();
      if (!r.width) return;
      const sx = ((e.clientX - r.left) / r.width) * W;
      const frac = Math.max(0, Math.min(1, (sx - ml) / iw));
      mostrarPonto(Math.round(frac * (pts.length - 1)));
    };
    alvo.addEventListener("pointermove", apontar);
    alvo.addEventListener("pointerdown", apontar);
    alvo.addEventListener("pointerleave", esconderPonto);
    svg.onkeydown = e => {
      if (e.key === "ArrowLeft") { e.preventDefault(); mostrarPonto(idxAtivo - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); mostrarPonto(idxAtivo + 1); }
      else if (e.key === "Home") { e.preventDefault(); mostrarPonto(0); }
      else if (e.key === "End") { e.preventDefault(); mostrarPonto(pts.length - 1); }
      else if (e.key === "Escape") { esconderPonto(); }
    };
    svg.onblur = esconderPonto;
    svg.append(guia, foco, alvo);
  }

  for (const b of raiz.querySelectorAll("[data-periodo]")) {
    b.addEventListener("click", () => {
      periodoEvolucao = b.dataset.periodo;
      for (const o of raiz.querySelectorAll("[data-periodo]")) o.setAttribute("aria-pressed", String(o === b));
      pintarEvolucao(progressoEfetivo(P.ler()));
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
        ? t("Nenhum resolvido ainda", "None solved yet")
        : P.EN
          ? `${n} problem${n === 1 ? "" : "s"} solved`
          : `${n} ${n === 1 ? "problema resolvido" : "problemas resolvidos"}`;
    }
    const serie = serieEvolucao(prog, paginas, 30);
    const deltaEl = bloco.querySelector("[data-problemas-delta]");
    if (deltaEl) {
      deltaEl.textContent = serie.delta > 0 ? `+${serie.delta}` : "";
      deltaEl.classList.toggle("is-positivo", serie.delta > 0);
    }
    desenharSpark(bloco.querySelector("[data-problemas-spark]"), serie, "mk-spark-prob");

    const btToggle = bloco.querySelector("[data-problemas-toggle]");
    const listaEl = bloco.querySelector("[data-problemas-lista]");
    if (btToggle && listaEl) {
      btToggle.hidden = n === 0;
      if (n === 0) {
        listaEl.hidden = true;
        btToggle.setAttribute("aria-expanded", "false");
      } else {
        const ordenadas = paginas
          .map(p => ({ p, id: p.slice(PREFIXO_PROB.length).toUpperCase(), d: prog[p] }))
          .sort((a, b) => Date.parse(b.d) - Date.parse(a.d));
        listaEl.replaceChildren(...ordenadas.map(item => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = `/problema-semanal/#${encodeURIComponent(item.id)}`;
          a.textContent = item.id;
          const dt = document.createElement("span");
          dt.textContent = dataCurta(item.d);
          li.append(a, dt);
          return li;
        }));
      }
    }
  }
  $("[data-problemas-toggle]")?.addEventListener("click", e => {
    const bt = e.currentTarget;
    const lista = $("[data-problemas-lista]");
    if (!lista) return;
    const abrir = lista.hidden;
    lista.hidden = !abrir;
    bt.setAttribute("aria-expanded", String(abrir));
  });

  // ─── Heatmap de consistência (12 semanas) + ritmo médio e estimativa ─────
  let modoHeatmap = "tudo"; // tudo | licoes | foco
  for (const b of raiz.querySelectorAll("[data-heatmap-modo]")) {
    b.addEventListener("click", () => {
      modoHeatmap = b.dataset.heatmapModo;
      for (const o of raiz.querySelectorAll("[data-heatmap-modo]")) {
        o.setAttribute("aria-pressed", String(o === b));
      }
      pintarHeatmapERitmo(progressoEfetivo(P.ler()), revisoesEfetivas(P.lerRevisoes()));
    });
  }

  function pintarHeatmapERitmo(prog, rev) {
    const grade = $("[data-conta-heatmap]");
    const mesesEl = $("[data-heatmap-meses]");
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
    const semInicio = semAtual - 11 * 7 * 864e5;

    const porDiaLicoes = new Map();
    const chaveDeMs = ms => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    const atividades = timestampsAtividades(prog, rev);
    for (const ms of atividades) {
      const k = chaveDeMs(ms);
      porDiaLicoes.set(k, (porDiaLicoes.get(k) || 0) + 1);
    }

    const brailaDias = (BR && BR.lerStats().d) || {};

    let semanasAtivas = 0;
    const celulas = [];
    const rotMeses = [];
    let ultimoMes = -1;

    for (let s = 0; s < 12; s++) {
      let teveNaSemana = false;
      const segMs = semInicio + s * 7 * 864e5;
      const mSeg = new Date(segMs).getMonth();
      const spanM = document.createElement("span");
      if (mSeg !== ultimoMes) {
        spanM.textContent = mesCurto(segMs);
        ultimoMes = mSeg;
      }
      rotMeses.push(spanM);

      for (let d = 0; d < 7; d++) {
        const diaMs = semInicio + (s * 7 + d) * 864e5;
        const futuro = diaMs > hoje0;
        const chave = chaveDeMs(diaMs);
        const nLic = futuro ? 0 : (porDiaLicoes.get(chave) || 0);
        const segFoco = futuro ? 0 : ((brailaDias[chave] && brailaDias[chave][0]) || 0);

        let nivel = 0;
        let rotulo = "";
        if (!futuro) {
          if (modoHeatmap === "licoes") {
            nivel = nLic === 0 ? 0 : nLic === 1 ? 1 : nLic === 2 ? 2 : 3;
            rotulo = nLic === 0
              ? t(`${dataCurta(diaMs)} · sem lições`, `${dataCurta(diaMs)} · no lessons`)
              : nLic === 1
                ? t(`${dataCurta(diaMs)} · 1 atividade`, `${dataCurta(diaMs)} · 1 activity`)
                : t(`${dataCurta(diaMs)} · ${nLic} atividades`, `${dataCurta(diaMs)} · ${nLic} activities`);
          } else if (modoHeatmap === "foco") {
            const min = Math.round(segFoco / 60);
            nivel = segFoco === 0 ? 0 : min < 25 ? 1 : min < 60 ? 2 : 3;
            rotulo = segFoco === 0
              ? t(`${dataCurta(diaMs)} · sem foco`, `${dataCurta(diaMs)} · no focus`)
              : t(`${dataCurta(diaMs)} · ${BR.formatarDuracao(segFoco, true)} de foco`, `${dataCurta(diaMs)} · ${BR.formatarDuracao(segFoco, true)} focus`);
          } else {
            const pesoFoco = segFoco === 0 ? 0 : segFoco < 1500 ? 1 : segFoco < 3600 ? 2 : 3;
            const total = nLic + pesoFoco;
            nivel = total === 0 ? 0 : total === 1 ? 1 : total === 2 ? 2 : 3;
            const partes = [];
            if (nLic > 0) partes.push(nLic === 1 ? t("1 atividade", "1 activity") : t(`${nLic} atividades`, `${nLic} activities`));
            if (segFoco > 0 && BR) partes.push(t(`${BR.formatarDuracao(segFoco, true)} de foco`, `${BR.formatarDuracao(segFoco, true)} focus`));
            rotulo = partes.length
              ? `${dataCurta(diaMs)} · ${partes.join(" · ")}`
              : t(`${dataCurta(diaMs)} · sem atividade`, `${dataCurta(diaMs)} · no activity`);
          }
          if (nivel > 0) teveNaSemana = true;
        }

        const cell = document.createElement("span");
        cell.className = `hm__cel hm-${nivel}${futuro ? " is-futuro" : ""}`;
        if (!futuro) {
          cell.title = rotulo;
          cell.tabIndex = 0;
          cell.setAttribute("role", "button");
          cell.setAttribute("aria-label", rotulo);
          const anunciar = () => { if (leitura) leitura.textContent = rotulo; };
          cell.addEventListener("pointerenter", anunciar);
          cell.addEventListener("click", anunciar);
          cell.addEventListener("focus", anunciar);
        }
        celulas.push(cell);
      }
      if (teveNaSemana) semanasAtivas += 1;
    }
    grade.replaceChildren(...celulas);
    if (mesesEl) mesesEl.replaceChildren(...rotMeses);

    const textoPadrao = semanasAtivas === 0
      ? t("nenhuma semana ativa", "no active weeks yet")
      : semanasAtivas === 1
        ? t("1 semana ativa", "1 active week")
        : t(`${semanasAtivas} semanas ativas`, `${semanasAtivas} active weeks`);
    if (leitura) leitura.textContent = textoPadrao;
    grade.onpointerleave = () => { if (leitura) leitura.textContent = textoPadrao; };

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

    const porSemana = new Map();
    const porDiaSem = [0, 0, 0, 0, 0, 0, 0];
    if (modoHeatmap !== "foco") {
      for (const ms of atividades) {
        const dObj = new Date(ms);
        const s0 = inicioSemana(dObj);
        porSemana.set(s0, (porSemana.get(s0) || 0) + 1);
        porDiaSem[(dObj.getDay() + 6) % 7] += 1;
      }
    } else {
      for (const [k, v] of Object.entries(brailaDias)) {
        const seg = (v && v[0]) || 0;
        if (seg <= 0) continue;
        const dObj = new Date(`${k}T12:00:00`);
        if (Number.isNaN(dObj.getTime())) continue;
        porDiaSem[(dObj.getDay() + 6) % 7] += Math.max(1, Math.round(seg / 60));
      }
    }
    if (modoHeatmap === "tudo") {
      for (const [k, v] of Object.entries(brailaDias)) {
        const seg = (v && v[0]) || 0;
        if (seg <= 0 || porDiaLicoes.has(k)) continue;
        const dObj = new Date(`${k}T12:00:00`);
        if (Number.isNaN(dObj.getTime())) continue;
        porDiaSem[(dObj.getDay() + 6) % 7] += 1;
      }
    }

    const maxSemana = porSemana.size ? Math.max(...porSemana.values()) : 0;
    ultimasMetricasRitmo = { semanasAtivas, ritmo, maxSemana, faltam };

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
      const unidadeDia = modoHeatmap === "foco" ? " min" : "";
      diasBarras.replaceChildren(...porDiaSem.map((v, i) => {
        const col = document.createElement("div");
        col.className = `dias__col${pico > 0 && v === pico ? " is-pico" : ""}`;
        col.title = `${rotLongo[i]}: ${v}${unidadeDia}`;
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
          diasResumo.textContent = t(`mais ativo: ${rotLongo[iPico]} (${pico}${unidadeDia})`, `most active: ${rotLongo[iPico]} (${pico}${unidadeDia})`);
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
        invalidarConsentimentosCache();
        dizer(ativo
          ? t("Novidades por e-mail ativadas.", "Email updates enabled.")
          : t("Novidades por e-mail desativadas.", "Email updates disabled."), "ok");
      } catch (e) {
        dizer(t("Não foi possível salvar a escolha agora. Tente de novo.", "Could not save your choice now. Try again."), "erro");
      }
    });
  }

  if ("MutationObserver" in window) {
    new MutationObserver(() => pintarPrefs(lerPrefsLocais()))
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // ─── Treino rápido: 5 flashcards do glossário (carregamento sob demanda) ──
  const secaoCards = $("[data-conta-flashcards]");
  const CARDS_DATA = {
    url: (secaoCards && secaoCards.dataset.cardsUrl) || (P.EN ? "/assets/data/glossario-en.json" : "/assets/data/glossario-pt.json"),
    base: (secaoCards && secaoCards.dataset.glossarioBase) || (P.EN ? "/en/glossary" : "/pt/glossario"),
    lista: [],
    carregado: false,
    promessa: null,
  };
  let SLUGS_VALIDOS = null;

  function embaralhar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Repetição espaçada Leitner (caixas 0..5 -> 0, 1, 3, 7, 21, 60 dias).
  // Retrocompatível com o formato antigo { r, d, t }.
  const CHAVE_CARDS = "mk-cards";
  const INTERVALOS_LEITNER = [0, 1, 3, 7, 21, 60];
  const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,99}$/i;
  const slugOk = s => typeof s === "string" && SLUG_RE.test(s) && (!SLUGS_VALIDOS || SLUGS_VALIDOS.has(s));
  const limparSlugs = arr => Array.isArray(arr) ? [...new Set(arr.filter(slugOk))].slice(0, 350) : [];

  function sanitizarMemoriaCards(m) {
    if (!m || typeof m !== "object" || Array.isArray(m)) return { r: [], d: [], t: {}, b: {}, n: {} };
    const r = limparSlugs(m.r);
    const d = limparSlugs(m.d).filter(s => !r.includes(s));
    const permitidos = new Set([...r, ...d]);
    const ts = {}, bs = {}, ns = {};
    if (m.t && typeof m.t === "object" && !Array.isArray(m.t)) {
      for (const [s, v] of Object.entries(m.t)) {
        const n = Math.floor(Number(v));
        if (permitidos.has(s) && Number.isFinite(n) && n > 0) ts[s] = n;
      }
    }
    if (m.b && typeof m.b === "object" && !Array.isArray(m.b)) {
      for (const [s, v] of Object.entries(m.b)) {
        const n = Math.floor(Number(v));
        if (permitidos.has(s) && Number.isFinite(n) && n >= 0 && n <= 5) bs[s] = n;
      }
    }
    if (m.n && typeof m.n === "object" && !Array.isArray(m.n)) {
      for (const [s, v] of Object.entries(m.n)) {
        const n = Math.floor(Number(v));
        if (permitidos.has(s) && Number.isFinite(n) && n > 0) ns[s] = n;
      }
    }
    return { r, d, t: ts, b: bs, n: ns };
  }
  function lerMemoriaCards() {
    try { return sanitizarMemoriaCards(JSON.parse(localStorage.getItem(CHAVE_CARDS) || "{}")); }
    catch (e) { return { r: [], d: [], t: {}, b: {}, n: {} }; }
  }
  function gravarMemoriaCardsLocal(mem) {
    try { localStorage.setItem(CHAVE_CARDS, JSON.stringify({ r: mem.r, d: mem.d, t: mem.t, b: mem.b, n: mem.n })); } catch (e) {}
  }
  let memCards = lerMemoriaCards();
  let atualizarStatsCards = () => {};
  let atualizarOrigemCards = () => {};

  const cardVencido = (slug, agoraSec) => {
    const prox = memCards.n && memCards.n[slug];
    return typeof prox === "number" && prox > 0 && prox <= agoraSec;
  };
  const contarVencidos = (agoraSec = Math.floor(Date.now() / 1000)) =>
    memCards.d.filter(s => cardVencido(s, agoraSec)).length;

  function mesclarMemoriaCardsRemota(rem) {
    if (!rem || typeof rem !== "object") return false;
    const loc = sanitizarMemoriaCards(memCards);
    const rObj = sanitizarMemoriaCards(rem);
    const todos = new Set([...loc.r, ...loc.d, ...rObj.r, ...rObj.d]);
    const rNovo = [], dNovo = [], tNovo = {}, bNovo = {}, nNovo = {};
    for (const s of todos) {
      const emLocR = loc.r.includes(s), emLocD = loc.d.includes(s);
      const emRemR = rObj.r.includes(s), emRemD = rObj.d.includes(s);
      const tLoc = loc.t[s] || 0;
      const tRem = rObj.t[s] || 0;
      let venceuLoc = true;
      let estadoFinal;
      if ((emLocR || emLocD) && (emRemR || emRemD)) {
        if (tLoc !== tRem) {
          venceuLoc = tLoc > tRem;
          estadoFinal = venceuLoc ? (emLocD ? "d" : "r") : (emRemD ? "d" : "r");
        } else {
          venceuLoc = emLocR || !emRemR;
          estadoFinal = (emLocR || emRemR) ? "r" : "d";
        }
      } else {
        venceuLoc = emLocR || emLocD;
        estadoFinal = (emLocD || emRemD) ? "d" : "r";
      }
      if (estadoFinal === "d") dNovo.push(s);
      else rNovo.push(s);
      const maxT = Math.max(tLoc, tRem);
      if (maxT > 0) tNovo[s] = maxT;
      const src = venceuLoc ? loc : rObj;
      if (s in src.b) bNovo[s] = src.b[s];
      if (s in src.n) nNovo[s] = src.n[s];
    }
    const antes = JSON.stringify({ r: loc.r, d: loc.d, t: loc.t, b: loc.b, n: loc.n });
    memCards = { r: rNovo.slice(0, 350), d: dNovo.slice(0, 350), t: tNovo, b: bNovo, n: nNovo };
    gravarMemoriaCardsLocal(memCards);
    atualizarOrigemCards(progressoEfetivo(P.ler()));
    return antes !== JSON.stringify(memCards);
  }

  async function sincronizarMemoriaCards() {
    gravarMemoriaCardsLocal(memCards);
    atualizarOrigemCards(progressoEfetivo(P.ler()));
    if (usuarioAtual && P.configurado() && P.dados) {
      try {
        await P.dados.gravarNuvem({ cards: { r: memCards.r, d: memCards.d, t: memCards.t, b: memCards.b, n: memCards.n } });
      } catch (e) {}
    }
  }

  function garantirCardsCarregados() {
    if (CARDS_DATA.carregado) return Promise.resolve(CARDS_DATA.lista);
    if (!CARDS_DATA.promessa) {
      CARDS_DATA.promessa = fetch(CARDS_DATA.url, { credentials: "same-origin" })
        .then(r => { if (!r.ok) throw new Error("http"); return r.json(); })
        .then(arr => {
          CARDS_DATA.lista = Array.isArray(arr)
            ? arr.filter(x => x && typeof x.t === "string" && typeof x.d === "string")
            : [];
          SLUGS_VALIDOS = new Set(CARDS_DATA.lista.map(c => c.s).filter(Boolean));
          CARDS_DATA.carregado = true;
          memCards = sanitizarMemoriaCards(memCards);
          if (secaoCards && CARDS_DATA.lista.length === 0) secaoCards.hidden = true;
          atualizarOrigemCards(P.ler());
          return CARDS_DATA.lista;
        })
        .catch(() => {
          CARDS_DATA.promessa = null;
          return [];
        });
    }
    return CARDS_DATA.promessa;
  }

  {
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
    const licoesC = $("[data-cards-licoes]");
    const acFrente = $("[data-cards-acoes-frente]");
    const acVerso = $("[data-cards-acoes-verso]");
    const fimC = $("[data-cards-fim]");
    const resC = $("[data-cards-resultado]");
    const btIniciar = $("[data-cards-iniciar]");
    const btZerarCards = $("[data-cards-zerar]");
    const filtrosCards = Array.from(raiz.querySelectorAll("[data-cards-modo]"));

    let modoCards = "auto"; // auto | rever | estudadas
    let baralho = [];
    let idxCard = 0;
    let acertos = 0;
    let notasCards = [];
    let confirmandoZerarCards = false;
    let zerarCardsTimer = 0;

    atualizarStatsCards = () => {
      if (!statsC) return;
      const dom = memCards.d.length;
      const rev = memCards.r.length;
      const venc = contarVencidos();
      if (btZerarCards) btZerarCards.hidden = dom === 0 && rev === 0;
      if (dom === 0 && rev === 0) {
        statsC.textContent = CARDS_DATA.carregado
          ? t(`${CARDS_DATA.lista.length} termos no banco de revisão`, `${CARDS_DATA.lista.length} terms in the review deck`)
          : t("Flashcards do glossário prontos para revisão", "Glossary flashcards ready to drill");
        return;
      }
      const partes = [dom === 1 ? t("1 dominado", "1 mastered") : t(`${dom} dominados`, `${dom} mastered`)];
      if (venc > 0) partes.push(venc === 1 ? t("1 vencido hoje", "1 due today") : t(`${venc} vencidos hoje`, `${venc} due today`));
      if (rev > 0) partes.push(rev === 1 ? t("1 para rever", "1 to review") : t(`${rev} para rever`, `${rev} to review`));
      statsC.textContent = partes.join(" · ");
    };

    btZerarCards?.addEventListener("click", async () => {
      if (!confirmandoZerarCards) {
        confirmandoZerarCards = true;
        btZerarCards.classList.add("is-confirmar");
        btZerarCards.textContent = t("Confirmar?", "Confirm?");
        clearTimeout(zerarCardsTimer);
        zerarCardsTimer = setTimeout(() => {
          confirmandoZerarCards = false;
          btZerarCards.classList.remove("is-confirmar");
          btZerarCards.textContent = t("Zerar progresso", "Reset deck");
        }, 4000);
        return;
      }
      confirmandoZerarCards = false;
      clearTimeout(zerarCardsTimer);
      btZerarCards.classList.remove("is-confirmar");
      btZerarCards.textContent = t("Zerar progresso", "Reset deck");
      memCards = { r: [], d: [], t: {}, b: {}, n: {} };
      await sincronizarMemoriaCards();
      dizer(t("Progresso dos flashcards zerado.", "Flashcard progress reset."), "ok");
    });

    atualizarOrigemCards = prog => {
      if (!origemC) return;
      const relacionados = CARDS_DATA.lista.filter(c => Array.isArray(c.u) && c.u.some(u => u in prog));
      const nVencidos = memCards.r.length + contarVencidos();
      if (modoCards === "rever") {
        origemC.textContent = nVencidos > 0
          ? t(`Focando nos ${nVencidos} termos vencidos ou marcados para rever.`, `Focusing on the ${nVencidos} due or review cards.`)
          : t("Nenhum termo vencido agora — o treino usará o modo recomendado.", "No cards due right now — drill will use smart mode.");
      } else if (modoCards === "estudadas") {
        origemC.textContent = relacionados.length > 0
          ? t(`Focando nos ${relacionados.length} conceitos ligados às lições concluídas.`, `Focusing on the ${relacionados.length} concepts from finished lessons.`)
          : t("Conclua lições para filtrar por estudadas — usando termos gerais por enquanto.", "Finish lessons to drill studied concepts — using general terms for now.");
      } else {
        origemC.textContent = nVencidos > 0
          ? t("Termos vencidos e marcados para rever voltam primeiro (intervalos 1d → 3d → 7d → 21d).", "Due and review cards come back first (1d → 3d → 7d → 21d intervals).")
          : relacionados.length >= 3
            ? t(`Priorizando ${relacionados.length} conceitos ligados às lições que você já estudou.`, `Prioritizing ${relacionados.length} concepts linked to lessons you already studied.`)
            : t("Teste a memória com 5 termos de matemática e estatística.", "Test your recall with 5 math and statistics terms.");
      }
      atualizarStatsCards();
    };

    for (const b of filtrosCards) {
      b.addEventListener("click", () => {
        modoCards = b.dataset.cardsModo;
        for (const o of filtrosCards) o.setAttribute("aria-pressed", String(o === b));
        atualizarOrigemCards(progressoEfetivo(P.ler()));
      });
    }

    function montarBaralho() {
      const prog = progressoEfetivo(P.ler());
      const agoraSec = Math.floor(Date.now() / 1000);
      const setRev = new Set(memCards.r);
      const setDom = new Set(memCards.d);
      const filaRev = embaralhar(CARDS_DATA.lista.filter(c => setRev.has(c.s)));
      const filaVencidos = CARDS_DATA.lista
        .filter(c => setDom.has(c.s) && cardVencido(c.s, agoraSec))
        .sort((a, b) => (memCards.n[a.s] || 0) - (memCards.n[b.s] || 0));
      const filaEstudadas = embaralhar(CARDS_DATA.lista.filter(c => Array.isArray(c.u) && c.u.some(u => u in prog)));
      const filaRel = filaEstudadas.filter(c => !setRev.has(c.s) && !setDom.has(c.s));
      const filaNovos = embaralhar(CARDS_DATA.lista.filter(c => !setRev.has(c.s) && !setDom.has(c.s) && !filaRel.includes(c)));
      const filaFuturos = CARDS_DATA.lista
        .filter(c => setDom.has(c.s) && !cardVencido(c.s, agoraSec))
        .sort((a, b) => (memCards.n[a.s] || Infinity) - (memCards.n[b.s] || Infinity));

      if (modoCards === "rever" && (filaRev.length + filaVencidos.length) > 0) {
        baralho = filaRev.concat(filaVencidos).slice(0, 5);
      } else if (modoCards === "estudadas" && filaEstudadas.length > 0) {
        const revEst = filaEstudadas.filter(c => setRev.has(c.s) || cardVencido(c.s, agoraSec));
        const outrasEst = filaEstudadas.filter(c => !setRev.has(c.s) && !cardVencido(c.s, agoraSec));
        baralho = revEst.concat(outrasEst).slice(0, 5);
      } else {
        baralho = filaRev.concat(filaVencidos, filaRel, filaNovos, filaFuturos).slice(0, 5);
      }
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
      if (licoesC) {
        const relUrls = Array.isArray(c.u) ? c.u.filter(u => itens.some(li => li.dataset.pagina === u)).slice(0, 3) : [];
        if (relUrls.length) {
          licoesC.replaceChildren(...relUrls.map(u => {
            const a = document.createElement("a");
            a.className = "cards__licao-pill";
            a.href = u;
            a.textContent = tituloDe(u);
            return a;
          }));
          licoesC.hidden = false;
        } else {
          licoesC.replaceChildren();
          licoesC.hidden = true;
        }
      }
      if (contC) contC.textContent = `${idxCard + 1} / ${baralho.length}`;
      pintarPontos();
    }

    async function iniciarRodada() {
      if (!CARDS_DATA.carregado) {
        if (btIniciar) btIniciar.disabled = true;
        await garantirCardsCarregados();
        if (btIniciar) btIniciar.disabled = false;
      }
      montarBaralho();
      if (!baralho.length) {
        dizer(t("Não foi possível carregar os flashcards agora.", "Could not load flashcards right now."), "erro");
        return;
      }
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
      if (atual && atual.s && slugOk(atual.s)) {
        const agoraSec = Math.floor(Date.now() / 1000);
        memCards.r = memCards.r.filter(s => s !== atual.s);
        memCards.d = memCards.d.filter(s => s !== atual.s);
        if (lembrou) {
          memCards.d.push(atual.s);
          const proxCaixa = Math.min(INTERVALOS_LEITNER.length - 1, (memCards.b[atual.s] || 0) + 1);
          memCards.b[atual.s] = proxCaixa;
          memCards.n[atual.s] = agoraSec + INTERVALOS_LEITNER[proxCaixa] * 86400;
        } else {
          memCards.r.push(atual.s);
          memCards.b[atual.s] = 0;
          memCards.n[atual.s] = agoraSec;
        }
        memCards.t[atual.s] = agoraSec;
        gravarMemoriaCardsLocal(memCards);
      }
      if (lembrou) acertos += 1;
      notasCards[idxCard] = lembrou;
      idxCard += 1;
      mostrarCard();
    }

    btIniciar?.addEventListener("click", iniciarRodada);
    $("[data-cards-nova]")?.addEventListener("click", iniciarRodada);
    $("[data-cards-fechar]")?.addEventListener("click", fecharRodada);
    $("[data-cards-fechar-fim]")?.addEventListener("click", fecharRodada);
    $("[data-cards-virar]")?.addEventListener("click", virarCard);
    $("[data-cards-lembrei]")?.addEventListener("click", () => registrarCard(true));
    $("[data-cards-rever]")?.addEventListener("click", () => registrarCard(false));

    // Atalhos de teclado: nos flashcards (Espaço/←/→/Esc) e `/` ou `f` para buscar lições.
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
      if ((e.key === "/" || e.key === "f") && !corpo.hidden && campoBusca) {
        e.preventDefault();
        irParaAba("estudo");
        campoBusca.focus();
      }
    });

    document.addEventListener("mk-progresso", () => atualizarOrigemCards(progressoEfetivo(P.ler())));
    atualizarOrigemCards(progressoEfetivo(P.ler()));
  }

  // ─── Timer de foco Brai.la (reutiliza Progresso.braila) ──────────────────
  const BR = P.braila;
  let mesclarBrailaRemoto = () => false;
  let pintarBrailaStatsResumo = () => {};
  let sincronizarBrailaContaRef = async () => {};
  {
    const box = $("[data-braila]");
    if (box && BR) {
      const disp = $("[data-braila-display]");
      const barra = $("[data-braila-barra]");
      const faseBox = $("[data-braila-fase]");
      const faseTxt = $("[data-braila-fase-txt]");
      const btPlay = $("[data-braila-toggle]");
      const btStop = $("[data-braila-stop]");
      const btReset = $("[data-braila-reset]");
      const btMute = $("[data-braila-mute]");
      const ciclosEl = $("[data-braila-ciclos]");
      const hojeEl = $("[data-braila-hoje]");
      const semanaEl = $("[data-braila-semana]");
      const ciclosNumEl = $("[data-braila-ciclos-num]");
      const metaFocoTxt = $("[data-braila-meta-txt]");
      const metaFocoBtn = $("[data-braila-meta-btn]");
      const metaFocoBarra = $("[data-braila-meta-barra]");
      const metaFocoOpcoes = $("[data-braila-meta-opcoes]");
      const topicosBox = $("[data-braila-topicos]");
      const topicosConta = $("[data-braila-topicos-conta]");
      const topicosLista = $("[data-braila-topicos-lista]");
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
      const diaOffsetStr = offsetDias => {
        const d = new Date();
        d.setDate(d.getDate() - offsetDias);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      };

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
        wolf: new Audio(BR.SONS.wolf),
        beep: new Audio(BR.SONS.beep),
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
        const raw = BR.lerTimer();
        st.studyTimeMin = raw.studyTimeMin;
        st.breakTimeMin = raw.breakTimeMin;
        st.cyclesCompleted = raw.cyclesCompleted;
        st.muted = raw.muted;
        st.notificationsEnabled = raw.notificationsEnabled;
      }

      function salvarBrailaLocal() {
        BR.gravarTimer({
          studyTimeMin: st.studyTimeMin,
          breakTimeMin: st.breakTimeMin,
          cyclesCompleted: st.cyclesCompleted,
          muted: st.muted,
          notificationsEnabled: st.notificationsEnabled,
        });
      }

      async function sincronizarBrailaConta() {
        if (!usuarioAtual || !P.configurado() || !P.dados) return;
        try {
          const bs = BR.lerStats();
          await P.dados.gravarNuvem({
            braila: {
              studyTimeMin: st.studyTimeMin,
              breakTimeMin: st.breakTimeMin,
              cyclesCompleted: st.cyclesCompleted,
              s: bs.s, b: bs.b, sc: bs.sc, bc: bs.bc, d: bs.d, h: bs.h, hd: bs.hd, tp: bs.tp,
              theme: BR.lerTema ? BR.lerTema() : "forest",
              goalM: BR.lerMetaFoco ? BR.lerMetaFoco() : 0,
            },
          });
        } catch (e) {}
      }
      sincronizarBrailaContaRef = sincronizarBrailaConta;

      function fmtRelogio(ms) {
        const totS = Math.max(0, Math.ceil(ms / 1000));
        const m = Math.floor(totS / 60);
        const s = totS % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      }

      pintarBrailaStatsResumo = () => {
        const bs = BR.lerStats();
        const hojeK = diaOffsetStr(0);
        const hojeSeg = (bs.d[hojeK] && bs.d[hojeK][0]) || 0;
        let semSeg = 0;
        for (let i = 0; i < 7; i++) {
          const v = bs.d[diaOffsetStr(i)];
          if (v) semSeg += v[0];
        }
        if (hojeEl) hojeEl.textContent = BR.formatarDuracao(hojeSeg, true);
        if (semanaEl) semanaEl.textContent = BR.formatarDuracao(semSeg, true);
        if (ciclosNumEl) ciclosNumEl.textContent = String(st.cyclesCompleted);
        if (ciclosEl) ciclosEl.textContent = t(`Foco total: ${BR.formatarDuracao(bs.s, true)}`, `Total focus: ${BR.formatarDuracao(bs.s, true)}`);

        // Meta semanal de foco (segunda-feira a hoje)
        if (metaFocoTxt && BR.lerMetaFoco && BR.focoSemanaAtual) {
          const goalM = BR.lerMetaFoco();
          const focoSem = BR.focoSemanaAtual(bs);
          if (goalM > 0) {
            const pct = Math.min(100, Math.round((focoSem / (goalM * 60)) * 100));
            metaFocoTxt.textContent = t(
              `Meta: ${BR.formatarDuracao(focoSem, true)} / ${goalM / 60}h (${pct}%)`,
              `Goal: ${BR.formatarDuracao(focoSem, true)} / ${goalM / 60}h (${pct}%)`
            );
            if (metaFocoBarra) {
              metaFocoBarra.hidden = false;
              const fill = metaFocoBarra.firstElementChild;
              if (fill) fill.style.width = `${pct}%`;
            }
          } else {
            metaFocoTxt.textContent = t("Meta semanal de foco: desligada", "Weekly focus goal: off");
            if (metaFocoBarra) metaFocoBarra.hidden = true;
          }
          if (metaFocoOpcoes) {
            for (const b of metaFocoOpcoes.querySelectorAll("[data-braila-meta-val]")) {
              b.setAttribute("aria-pressed", String(Number(b.dataset.brailaMetaVal) === goalM));
            }
          }
        }

        // Tópicos livres do Brai.la e retenção estimada (Ebbinghaus)
        if (topicosBox && topicosLista && BR.calcularRetencaoTopicos) {
          const lista = BR.calcularRetencaoTopicos(bs.tp);
          topicosBox.hidden = lista.length === 0;
          if (lista.length > 0) {
            const paraRev = lista.filter(x => x.precisaRevisar).length;
            if (topicosConta) {
              topicosConta.textContent = paraRev > 0
                ? t(`${paraRev} para revisar`, `${paraRev} to review`)
                : `${lista.length}`;
            }
            topicosLista.textContent = "";
            for (const tp of lista.slice(0, 5)) {
              const li = document.createElement("li");
              const a = document.createElement("a");
              a.className = "braila-card__topico" + (tp.precisaRevisar ? " is-revisar" : "");
              a.href = "/braila/";
              a.target = "_blank";
              a.rel = "noopener";
              a.title = t(`Estudar “${tp.nome}” no Brai.la`, `Study “${tp.nome}” in Brai.la`);
              a.addEventListener("click", () => {
                try { localStorage.setItem("braila.topic.v1", tp.chave); } catch (e) {}
              });

              const linha = document.createElement("span");
              linha.className = "braila-card__topico-linha";
              const nome = document.createElement("span");
              nome.className = "braila-card__topico-nome";
              nome.textContent = tp.nome;
              const pct = document.createElement("span");
              pct.className = "braila-card__topico-pct";
              pct.textContent = tp.precisaRevisar
                ? `${tp.retPct}% · ${t("revisar", "review")}`
                : `${tp.retPct}%`;
              linha.append(nome, pct);

              const bar = document.createElement("span");
              bar.className = "braila-card__topico-bar";
              const fill = document.createElement("span");
              fill.style.width = `${tp.retPct}%`;
              bar.appendChild(fill);

              const meta = document.createElement("span");
              meta.className = "braila-card__topico-meta";
              meta.textContent = `${BR.formatarDuracao(tp.s, true)} · ${tp.d}${t("d espaçados", "d spaced")} · S=${tp.S}d`;

              a.append(linha, bar, meta);
              li.appendChild(a);
              topicosLista.appendChild(li);
            }
          }
        }
      };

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
        if (inEstudo) inEstudo.value = String(st.studyTimeMin);
        if (valEstudo) valEstudo.textContent = `${st.studyTimeMin} min`;
        if (inPausa) inPausa.value = String(st.breakTimeMin);
        if (valPausa) valPausa.textContent = `${st.breakTimeMin} min`;
        pintarBrailaStatsResumo();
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
          BR.creditarStats(st.isBreak, Math.min(segs, 7200), false);
          pintarBrailaStatsResumo();
        }
      }

      function salvarRunWidget() {
        if (!st.running && !st.paused) {
          BR.limparRun();
          return;
        }
        const agora = Date.now();
        BR.gravarRun({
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
            BR.creditarStats(eraPausa, 0, true);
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
        const res = BR.avancarRun(Date.now(), {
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
          } else {
            pintarBrailaStatsResumo();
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
      metaFocoBtn?.addEventListener("click", () => {
        if (!metaFocoOpcoes) return;
        const abrir = metaFocoOpcoes.hidden;
        metaFocoOpcoes.hidden = !abrir;
        metaFocoBtn.setAttribute("aria-expanded", String(abrir));
      });
      if (metaFocoOpcoes && BR.gravarMetaFoco) {
        for (const b of metaFocoOpcoes.querySelectorAll("[data-braila-meta-val]")) {
          b.addEventListener("click", () => {
            BR.gravarMetaFoco(Number(b.dataset.brailaMetaVal));
            metaFocoOpcoes.hidden = true;
            if (metaFocoBtn) metaFocoBtn.setAttribute("aria-expanded", "false");
            pintarBrailaStatsResumo();
            sincronizarBrailaConta();
          });
        }
      }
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
        if (e.key === BR.CHAVE_TIMER) {
          lerBrailaLocal();
          if (!st.running && !st.paused) st.remMs = st.studyTimeMin * 60 * 1000;
          pintarBraila();
        } else if (e.key === BR.CHAVE_STATS || e.key === BR.CHAVE_META_FOCO) {
          pintarBrailaStatsResumo();
          pintarHeatmapERitmo(P.ler(), P.lerRevisoes());
        } else if (e.key === BR.CHAVE_RUN) {
          restaurarRunWidget(true);
        }
      });

      mesclarBrailaRemoto = rem => {
        if (!rem || typeof rem !== "object") return false;
        const localStats = BR.lerStats();
        const remStats = BR.sanitizarStats(rem);
        const mesclado = BR.mesclarStats(localStats, remStats);
        if (BR.TEMAS && BR.TEMAS.includes(rem.theme) && !localStorage.getItem(BR.CHAVE_TEMA)) {
          BR.gravarTema(rem.theme);
        }
        if (typeof rem.goalM === "number" && localStorage.getItem(BR.CHAVE_META_FOCO) === null) {
          BR.gravarMetaFoco(rem.goalM);
        }
        const mudouRemoto = JSON.stringify(mesclado) !== JSON.stringify(remStats)
          || st.cyclesCompleted > clampInt(rem.cyclesCompleted, 0, 9999, 0);

        st.studyTimeMin = clampInt(rem.studyTimeMin, 1, 60, st.studyTimeMin);
        st.breakTimeMin = clampInt(rem.breakTimeMin, 1, 30, st.breakTimeMin);
        const cRem = clampInt(rem.cyclesCompleted, 0, 9999, 0);
        if (cRem > st.cyclesCompleted) st.cyclesCompleted = cRem;
        if (!st.running && !st.paused) st.remMs = st.studyTimeMin * 60 * 1000;
        BR.gravarStats(mesclado);
        salvarBrailaLocal();
        pintarBraila();
        return mudouRemoto;
      };

      lerBrailaLocal();
      st.remMs = st.studyTimeMin * 60 * 1000;
      if (!restaurarRunWidget()) pintarBraila();
    }
  }

  // ─── Lista e marcação direta de lições ───────────────────────────────────
  for (const li of itens) {
    const bt = li.querySelector("[data-marcar-licao]");
    if (!bt) continue;
    bt.addEventListener("click", async () => {
      const pagina = li.dataset.pagina;
      const alt = parDe(pagina);
      const marcarAgora = !li.classList.contains("is-feita");
      bt.disabled = true;
      try {
        await P.marcar(pagina, marcarAgora);
        if (!marcarAgora && alt && (alt in P.ler())) await P.marcar(alt, false);
        dizer(
          marcarAgora
            ? t(`“${tituloDe(pagina)}” marcada como concluída.`, `“${tituloDe(pagina)}” marked as finished.`)
            : t(`Marcação de “${tituloDe(pagina)}” retirada.`, `Removed mark from “${tituloDe(pagina)}”.`),
          "ok"
        );
      } catch (e) {
        dizer(
          e && e.message === "local"
            ? t("Não deu para salvar neste navegador.", "Could not save in this browser.")
            : t("Salvo neste navegador, mas a conta não respondeu. Vai na próxima sincronização.", "Saved in this browser, but your account did not respond. It will sync next time."),
          "aviso"
        );
      } finally {
        bt.disabled = false;
      }
      pintarLista();
    });
  }

  function pintarSalvos() {
    const secao = $("[data-conta-salvos]");
    const lista = $("[data-conta-salvos-lista]");
    const totalEl = $("[data-salvos-total]");
    if (!secao || !lista || !P.lerSalvos) return;
    const salvos = P.lerSalvos();
    const entradas = Object.entries(salvos).sort((a, b) => Date.parse(b[1].em) - Date.parse(a[1].em));
    if (totalEl) totalEl.textContent = entradas.length ? String(entradas.length) : "";
    lista.replaceChildren(...entradas.map(([url, info]) => {
      const li = document.createElement("li");
      li.className = "salvo";
      const box = document.createElement("div");
      const a = document.createElement("a");
      a.href = url;
      a.textContent = info.t || url;
      const dt = document.createElement("span");
      dt.className = "conta__data";
      dt.textContent = t(`salvo em ${dataCurta(info.em)}`, `saved on ${dataCurta(info.em)}`);
      box.append(a, dt);
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "salvo__remover";
      rm.textContent = "×";
      rm.setAttribute("aria-label", t(`Remover ${info.t || url} dos salvos`, `Remove ${info.t || url} from saved`));
      rm.title = t("Remover dos salvos", "Remove from saved");
      rm.addEventListener("click", async () => {
        rm.disabled = true;
        try {
          await P.alternarSalvo(url);
          dizer(t("Removido dos salvos.", "Removed from saved."), "ok");
        } catch (e) {
          dizer(t("Não foi possível remover agora.", "Could not remove right now."), "erro");
        }
        pintarSalvos();
      });
      li.append(box, rm);
      return li;
    }));
    secao.hidden = entradas.length === 0;
  }

  function pintarLista() {
    const progBruto = P.ler();
    const revBruto = P.lerRevisoes();
    const prog = progressoEfetivo(progBruto);
    const rev = revisoesEfetivas(revBruto);
    let feitas = 0;
    for (const li of itens) {
      const d = prog[li.dataset.pagina];
      const dr = d && rev[li.dataset.pagina];
      const feita = Boolean(d);
      li.classList.toggle("is-feita", feita);
      const bt = li.querySelector("[data-marcar-licao]");
      if (bt) {
        bt.setAttribute("aria-pressed", String(feita));
        const nomeLicao = li.querySelector("a").textContent.trim();
        bt.setAttribute("aria-label", feita
          ? t(`Desmarcar ${nomeLicao}`, `Unmark ${nomeLicao}`)
          : t(`Marcar ${nomeLicao} como concluída`, `Mark ${nomeLicao} as finished`));
      }
      li.querySelector(".conta__data").textContent = d
        ? `${t("concluída em", "finished on")} ${dataCurta(d)}${dr ? ` · ${t("revisada em", "reviewed on")} ${dataCurta(dr)}` : ""}`
        : "";
      if (d) feitas += 1;
    }
    const n = itens.length;
    resumo.textContent = P.EN
      ? `${feitas} of ${n} lesson${n === 1 ? "" : "s"} finished.`
      : `${feitas} de ${n} ${n === 1 ? "lição concluída" : "lições concluídas"}.`;

    const serieGeral = serieEvolucao(prog, itens.map(li => li.dataset.pagina), 30);
    const pctEl = $("[data-conta-pct]");
    const deltaEl = $("[data-conta-delta]");
    if (pctEl) pctEl.textContent = fmtPct(serieGeral.atualPct);
    if (deltaEl) {
      deltaEl.textContent = fmtDeltaPct(serieGeral.deltaPct);
      deltaEl.classList.toggle("is-positivo", serieGeral.delta > 0);
    }
    desenharSpark($("[data-conta-spark]"), serieGeral, "mk-spark-geral");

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
        const tituloA = a.textContent.split(" — ")[0];
        seguir.textContent = !proxima
          ? t(`Revisar: ${tituloA}`, `Review: ${tituloA}`)
          : feitasArea === 0 ? t(`Começar: ${tituloA}`, `Start: ${tituloA}`) : t(`Continuar: ${tituloA}`, `Continue: ${tituloA}`);
      }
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
    pintarSalvos();
    pintarProblemasSemanais(progBruto);
    pintarEvolucao(prog);
    pintarHeatmapERitmo(prog, rev);
    pintarMetaSemanal(progBruto, revBruto);
    const corrigidas = pintarCorrecoes(prog, rev);
    pintarRevisar(prog, rev, corrigidas);
    aplicarFiltro();
  }

  // ─── Correções e revisão ─────────────────────────────────────────────────
  const ERRATAS = (() => {
    try {
      const d = JSON.parse(($("[data-conta-erratas]") || {}).textContent || "[]");
      return Array.isArray(d) ? d.filter(e => e && typeof e.url === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.data) && Array.isArray(e.itens)) : [];
    } catch (e) {
      return [];
    }
  })();
  const DIA = 864e5;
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
        const bruto = P.ler();
        const alt = parDe(pagina);
        const alvo = (pagina in bruto) ? pagina : (alt && (alt in bruto) ? alt : pagina);
        await P.revisar(alvo);
        dizer(t(`Revisão de “${tituloDe(pagina)}” registrada.`, `Review of “${tituloDe(pagina)}” saved.`), "ok");
      } catch (e) {
        dizer(e && e.message === "local"
          ? t("Não deu para salvar neste navegador.", "Could not save in this browser.")
          : t("Revisão salva neste navegador, mas a conta não respondeu. Ela vai na próxima sincronização.", "Review saved in this browser, but your account did not respond. It will go at the next sync."), "aviso");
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
    lista.replaceChildren(...[...porPagina].map(([pagina, listaE]) => {
      const art = document.createElement("article");
      art.className = "correcao";
      const h = document.createElement("h3");
      h.className = "correcao__titulo";
      h.textContent = tituloDe(pagina);
      const quando = document.createElement("p");
      quando.className = "correcao__quando";
      const datas = [...new Set(listaE.map(e => e.data))].map(dataDoDia).join(", ");
      quando.textContent = t(`Você estudou em ${dataCurta(ultimoEstudo(prog, rev, pagina))}. Corrigida em ${datas}.`,
        `You studied it on ${dataCurta(ultimoEstudo(prog, rev, pagina))}. Corrected on ${datas}.`);
      const ul = document.createElement("ul");
      ul.className = "correcao__itens";
      for (const e of listaE) for (const item of e.itens) {
        const li = document.createElement("li");
        li.textContent = String(item);
        ul.appendChild(li);
      }
      const acoesEl = document.createElement("div");
      acoesEl.className = "conta__linha";
      acoesEl.append(linkLicao(pagina, t("Rever a lição", "Go to the lesson")), botaoRevisei(pagina));
      art.append(h, quando, ul, acoesEl);
      return art;
    }));
    secao.hidden = porPagina.size === 0;
    return new Set(porPagina.keys());
  }

  // ─── Hora de revisar (prazo configurável: 14d / 30d / 60d + "Ver todas")
  const CHAVE_REV_DIAS = "mk-revisar-dias";
  const DIAS_REV_OK = [14, 30, 60];
  let diasRevisao = 30;
  try {
    const savedRev = Number(localStorage.getItem(CHAVE_REV_DIAS));
    if (DIAS_REV_OK.includes(savedRev)) diasRevisao = savedRev;
  } catch (e) {}
  let mostrarTodasRevisar = false;
  let usuarioTrocouPrazoRev = false;

  for (const b of raiz.querySelectorAll("[data-revisar-dias]")) {
    b.setAttribute("aria-pressed", String(Number(b.dataset.revisarDias) === diasRevisao));
    b.addEventListener("click", () => {
      const novo = Number(b.dataset.revisarDias);
      if (!DIAS_REV_OK.includes(novo)) return;
      diasRevisao = novo;
      mostrarTodasRevisar = false;
      usuarioTrocouPrazoRev = true;
      try { localStorage.setItem(CHAVE_REV_DIAS, String(novo)); } catch (e) {}
      for (const o of raiz.querySelectorAll("[data-revisar-dias]")) {
        o.setAttribute("aria-pressed", String(Number(o.dataset.revisarDias) === novo));
      }
      pintarLista();
    });
  }
  $("[data-revisar-mais]")?.addEventListener("click", () => {
    mostrarTodasRevisar = !mostrarTodasRevisar;
    pintarLista();
  });

  function pintarRevisar(prog, rev, corrigidas) {
    const secao = $("[data-conta-revisar]");
    const ul = $("[data-conta-revisar-lista]");
    const totalEl = $("[data-revisar-total]");
    const textoEl = $("[data-revisar-texto]");
    const vazioEl = $("[data-revisar-vazio]");
    const maisWrap = $("[data-revisar-mais-wrap]");
    const maisBtn = $("[data-revisar-mais]");
    const agora = Date.now();
    const todasVelhas = itens
      .map(li => li.dataset.pagina)
      .filter(p => p in prog && !corrigidas.has(p))
      .map(p => ({ p, quando: ultimoEstudo(prog, rev, p) }))
      .filter(x => agora - Date.parse(x.quando) > diasRevisao * DIA)
      .sort((a, b) => Date.parse(a.quando) - Date.parse(b.quando));
    const visiveis = mostrarTodasRevisar ? todasVelhas : todasVelhas.slice(0, 5);

    if (textoEl) {
      textoEl.textContent = t(
        `Lições que você concluiu ou revisou há mais de ${diasRevisao} dias, das mais antigas para as mais recentes. Voltar a um assunto depois de um tempo ajuda a fixá-lo.`,
        `Lessons you finished or last reviewed more than ${diasRevisao} days ago, oldest first. Coming back to a topic after a while helps it stick.`
      );
    }
    if (totalEl) {
      totalEl.textContent = todasVelhas.length > 0
        ? (visiveis.length < todasVelhas.length
          ? t(`${visiveis.length} de ${todasVelhas.length}`, `${visiveis.length} of ${todasVelhas.length}`)
          : String(todasVelhas.length))
        : "";
    }
    ul.replaceChildren(...visiveis.map(({ p, quando }) => {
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
    if (vazioEl) vazioEl.hidden = todasVelhas.length > 0;
    if (maisWrap && maisBtn) {
      maisWrap.hidden = todasVelhas.length <= 5;
      maisBtn.textContent = mostrarTodasRevisar
        ? t("Mostrar menos", "Show less")
        : t(`Ver todas (${todasVelhas.length})`, `Show all (${todasVelhas.length})`);
    }
    const algumaCom14d = itens.some(li => {
      const p = li.dataset.pagina;
      return p in prog && !corrigidas.has(p) && (agora - Date.parse(ultimoEstudo(prog, rev, p)) > 14 * DIA);
    });
    secao.hidden = todasVelhas.length === 0 && !(usuarioTrocouPrazoRev && algumaCom14d);
  }

  // ─── Filtro e busca da lista (Todas / Concluídas / A fazer + texto) ──────
  let filtro = "todas";
  let termoBusca = "";
  const textosItens = new Map(itens.map(li => [li, dobrar(li.querySelector("a").textContent)]));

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

  // ─── Histórico de consentimentos (LGPD, tabela public.consentimentos) ───
  const detConsent = $("[data-conta-consentimentos]");
  const consentEstado = $("[data-consentimentos-estado]");
  const consentLista = $("[data-consentimentos-lista]");
  const contaCriadaEl = $("[data-conta-criada]");
  let consentimentosCache = null;

  function invalidarConsentimentosCache() {
    consentimentosCache = null;
    if (detConsent && detConsent.open) carregarConsentimentos();
  }

  async function buscarConsentimentos() {
    if (!usuarioAtual || !P.configurado()) return [];
    if (consentimentosCache) return consentimentosCache;
    try {
      const c = await P.cliente();
      if (!c) return [];
      const { data, error } = await c
        .from("consentimentos")
        .select("tipo, valor, versao, origem, criado_em")
        .order("criado_em", { ascending: false })
        .limit(50);
      if (error || !Array.isArray(data)) return [];
      consentimentosCache = data;
      return data;
    } catch (e) {
      return [];
    }
  }

  async function carregarConsentimentos() {
    if (!consentLista || !consentEstado) return;
    consentEstado.textContent = t("Carregando…", "Loading…");
    consentLista.replaceChildren();
    const linhas = await buscarConsentimentos();
    if (!linhas.length) {
      consentEstado.textContent = t("Nenhum registro encontrado ainda.", "No records found yet.");
      return;
    }
    consentEstado.textContent = "";
    const origens = {
      cadastro: t("cadastro", "sign-up"),
      painel: t("painel", "account"),
      preferencias: t("preferências", "preferences"),
      email: t("link no e-mail", "email link"),
    };
    consentLista.replaceChildren(...linhas.map(r => {
      const li = document.createElement("li");
      const dt = document.createElement("span");
      dt.className = "consentimentos__data";
      dt.textContent = dataCurta(r.criado_em);
      const desc = document.createElement("span");
      if (r.tipo === "termos") {
        desc.textContent = t(
          `Termos de Uso${r.versao ? ` (v. ${r.versao})` : ""}: aceito · ${origens[r.origem] || r.origem}`,
          `Terms of Use${r.versao ? ` (v. ${r.versao})` : ""}: accepted · ${origens[r.origem] || r.origem}`
        );
      } else {
        desc.textContent = t(
          `Novidades por e-mail: ${r.valor ? "ativadas" : "desativadas"} · ${origens[r.origem] || r.origem}`,
          `News emails: ${r.valor ? "enabled" : "disabled"} · ${origens[r.origem] || r.origem}`
        );
      }
      li.append(dt, desc);
      return li;
    }));
  }
  detConsent?.addEventListener("toggle", () => {
    if (detConsent.open) carregarConsentimentos();
  });

  // ─── Conta ───────────────────────────────────────────────────────────────
  let usuarioAtual = null;

  function aplicarMetadadosUsuario(u) {
    if (!u || !u.user_metadata) return;
    const md = u.user_metadata;
    if (metaValida(md.meta_semanal) !== null) {
      metaSemanal = metaValida(md.meta_semanal);
      gravarMetaLocal(metaSemanal);
      pintarMetaSemanal(P.ler(), P.lerRevisoes());
    }
    if (md.prefs && typeof md.prefs === "object") {
      const rp = md.prefs;
      const limpo = {};
      if (TEMAS_OK.includes(rp.tema)) limpo.tema = rp.tema;
      if (CODIGOS_OK.includes(rp.codigo)) limpo.codigo = rp.codigo;
      if (ESCALAS_OK.includes(Number(rp.escala))) limpo.escala = Number(rp.escala);
      if (Object.keys(limpo).length) aplicarPrefsLocais(limpo);
    }
    if (md.cards) mesclarMemoriaCardsRemota(md.cards);
    if (md.braila) mesclarBrailaRemoto(md.braila);
    if (md.salvos && P.mesclarSalvos) {
      P.gravarSalvos(P.mesclarSalvos(P.lerSalvos(), md.salvos));
      pintarSalvos();
    }
  }

  function mostrarConta(u) {
    usuarioAtual = u;
    if (telaRecuperacao && u) return;
    if (u) setModoLocal(false);
    const pendente = Boolean(u) && !termosOk(u);
    const mostrarPainel = (Boolean(u) && !pendente) || (!u && modoLocal);

    form.hidden = Boolean(u);
    formTermos.hidden = !pendente;
    entrada.hidden = mostrarPainel;
    corpo.hidden = !mostrarPainel;
    logado.hidden = !mostrarPainel;
    if (bannerLocal) bannerLocal.hidden = Boolean(u) || !modoLocal;
    if (blocoOnline) blocoOnline.hidden = !u;
    if (blocoNovidades) blocoNovidades.hidden = !u;

    if (saudacao) {
      saudacao.textContent = u
        ? t("Que bom ver você de novo", "Welcome back")
        : t("Seu progresso neste navegador", "Your progress in this browser");
    }

    if (pendente) {
      titulo.textContent = t("Falta um passo", "One more step");
      $("[data-conta-intro]").textContent = u.email || "";
    } else if (!u && !modoLocal) {
      irPara(form.dataset.modo || "entrar");
    }

    pintarNovidades(u);
    const topo = document.querySelector("[data-conta-topo] .topbar-conta__rotulo");
    const rotulo = document.querySelector("[data-conta-topo]");
    if (topo && rotulo) {
      const txtTopo = u ? rotulo.dataset.rotuloLogado : t("Entrar", "Sign in");
      topo.textContent = txtTopo;
      rotulo.title = txtTopo;
    }

    (mostrarPainel ? lugarEstado.dentro : lugarEstado.fora).appendChild(estado);
    btApagar.hidden = !u;
    if (!u) fecharSubformsSeguranca();
    if (!u && !modoLocal) iniciarRobo();

    const emailEl = $("[data-conta-email]");
    if (emailEl) emailEl.textContent = u ? u.email : "";

    consentimentosCache = null;
    if (detConsent) {
      detConsent.hidden = !u;
      detConsent.open = false;
    }
    if (contaCriadaEl) {
      if (u && u.created_at) {
        contaCriadaEl.textContent = t(`Conta criada em ${dataCurta(u.created_at)}.`, `Account created on ${dataCurta(u.created_at)}.`);
        contaCriadaEl.hidden = false;
      } else {
        contaCriadaEl.textContent = "";
        contaCriadaEl.hidden = true;
      }
    }

    if (u) aplicarMetadadosUsuario(u);
    if (mostrarPainel) garantirCardsCarregados();
    dizer("");
  }

  async function sincronizar(silencioso) {
    const btSync = $("[data-conta-sincronizar]");
    if (btSync) btSync.disabled = true;
    try {
      const r = await P.sincronizar();
      if (r.conectado) {
        // Também rebusca e concilia user_metadata (meta, preferências, flashcards, Brai.la).
        const c = await P.cliente();
        if (c) {
          const { data: uData } = await c.auth.getUser().catch(() => ({ data: null }));
          const u = uData && uData.user;
          if (u) {
            usuarioAtual = u;
            const md = u.user_metadata || {};
            const enviarMeta = {};
            if (metaValida(md.meta_semanal) !== null && metaSemanal === 0) {
              metaSemanal = metaValida(md.meta_semanal);
              gravarMetaLocal(metaSemanal);
            } else if (metaSemanal !== metaValida(md.meta_semanal)) {
              enviarMeta.meta_semanal = metaSemanal;
            }
            if (md.prefs && typeof md.prefs === "object") {
              const limpo = {};
              if (TEMAS_OK.includes(md.prefs.tema)) limpo.tema = md.prefs.tema;
              if (CODIGOS_OK.includes(md.prefs.codigo)) limpo.codigo = md.prefs.codigo;
              if (ESCALAS_OK.includes(Number(md.prefs.escala))) limpo.escala = Number(md.prefs.escala);
              if (Object.keys(limpo).length) aplicarPrefsLocais(limpo);
            }
            // Preferências leves ficam no user_metadata; dados maiores (cards, salvos, braila)
            // vão para public.dados_usuario (via P.dados, com fallback automático).
            const nuvem = P.dados ? await P.dados.lerNuvem(u) : null;
            const enviarDados = {};
            const remCards = (nuvem && nuvem.cards) || md.cards;
            const mudouCards = remCards ? mesclarMemoriaCardsRemota(remCards) : (memCards.r.length > 0 || memCards.d.length > 0);
            if (mudouCards || (nuvem && nuvem.legadoJwt && remCards)) {
              enviarDados.cards = { r: memCards.r, d: memCards.d, t: memCards.t, b: memCards.b, n: memCards.n };
            }
            if (P.lerSalvos && P.mesclarSalvos) {
              const salvosLoc = P.lerSalvos();
              const salvosRem = P.sanitizarSalvos((nuvem && nuvem.salvos) || md.salvos || {});
              const salvosJuntos = P.mesclarSalvos(salvosLoc, salvosRem);
              P.gravarSalvos(salvosJuntos);
              if (JSON.stringify(salvosJuntos) !== JSON.stringify(salvosRem) || (nuvem && nuvem.legadoJwt && Object.keys(salvosJuntos).length)) {
                enviarDados.salvos = salvosJuntos;
              }
            }
            const remBraila = (nuvem && nuvem.braila) || md.braila;
            const mudouBraila = remBraila ? mesclarBrailaRemoto(remBraila) : (BR && BR.lerStats().s > 0);
            if (Object.keys(enviarMeta).length) {
              await c.auth.updateUser({ data: enviarMeta }).catch(() => {});
            }
            if (Object.keys(enviarDados).length && P.dados) {
              await P.dados.gravarNuvem(enviarDados).catch(() => {});
            }
            if (mudouBraila || (nuvem && nuvem.legadoJwt && remBraila)) await sincronizarBrailaContaRef();
            pintarNovidades(u);
          }
        }
        pintarLista();
        if (!silencioso) {
          dizer(t(`Sincronizado · ${r.total} lições.`, `Synced · ${r.total} lessons.`), "ok");
        }
      }
    } catch (e) {
      dizer(t("Não foi possível falar com a conta agora. O progresso deste navegador continua salvo.", "Could not reach your account now. This browser's progress is still saved."), "erro");
    } finally {
      if (btSync) btSync.disabled = false;
    }
  }

  // ─── Senha ───────────────────────────────────────────────────────────────
  function problemaSenha(senha) {
    if (senha.length < 8) return t("A senha precisa ter pelo menos 8 caracteres.", "The password needs at least 8 characters.");
    if (new TextEncoder().encode(senha).length > 72) return t("A senha pode ter no máximo 72 caracteres.", "The password can have at most 72 characters.");
    if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return t("A senha precisa ter pelo menos uma letra de a a z (sem acento) e um número.", "The password needs at least one letter from a to z and one number.");
    return null;
  }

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
    form.querySelectorAll("[data-so-modos]").forEach(el => {
      el.hidden = !el.dataset.soModos.split(" ").includes(modo);
    });
  }

  const novoEmail = $("[data-conta-novo-email]");
  const sairTodos = $("[data-sair-todos-confirmar]");
  function fecharSubformsSeguranca() {
    if (novaSenha) novaSenha.hidden = true;
    if (novoEmail) novoEmail.hidden = true;
    if (sairTodos) sairTodos.hidden = true;
  }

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
    fecharSubformsSeguranca();
    irParaAba("config");
    novaSenha.hidden = false;
    form.hidden = true;
    entrada.hidden = true;
    corpo.hidden = false;
    logado.hidden = false;
    lugarEstado.dentro.appendChild(estado);
    novaSenha.reset();
    if (texto) dizer(texto);
    novaSenha.nova.focus();
  }

  // ─── Cloudflare Turnstile (anti-robô) ────────────────────────────────────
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
    robo.pronto.catch(() => dizer(t("Não foi possível carregar a verificação anti-robô. Confira a conexão e recarregue a página.", "Could not load the anti-bot check. Check your connection and reload the page."), "erro"));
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
    const voltouRecuperacao = q.has("nova-senha");
    const tokenHash = q.get("token_hash");
    const tipoLink = q.get("type");
    if ((tokenHash || erroUrl || temErro || voltouRecuperacao) && !temCodigo) {
      history.replaceState(null, "", location.pathname);
    }

    let c;
    try {
      c = await P.cliente();
    } catch (e) {
      dizer(t("Não foi possível carregar o login. Tente recarregar a página.", "Could not load sign-in. Try reloading the page."), "erro");
      return;
    }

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

    const codigoPerdido = temCodigo && !sessao;
    const pediuSenha = tipoLink === "recovery" || voltouRecuperacao;
    if (falhaLink || erroUrl || codigoPerdido) {
      setModoLocal(false);
      mostrarConta((sessao && sessao.user) || null);
      dizer(codigoPerdido
        ? t("Este link foi aberto num navegador diferente daquele em que foi pedido. Peça outro aqui.", "This link was opened in a different browser from the one where it was requested. Ask for another here.")
        : t("O link não funcionou: ele vale uma vez só e por 1 hora, e um pedido novo cancela o anterior. Peça outro.", "The link did not work: it can be used once, for 1 hour, and a new request cancels the previous one. Ask for another."), "erro");
    }
    if (tipoLink === "email_change" && tokenHash && !falhaLink) {
      dizer(t("Link de troca de e-mail aceito. Se o e-mail da conta ainda não mudou, abra também o link enviado ao outro endereço.",
        "Email change link accepted. If your account email has not changed yet, also open the link sent to the other address."), "ok");
    }
    if (temCodigo) history.replaceState(null, "", location.pathname);
    if (sessao) await sincronizar(true);
    if (sessao && ((voltouRecuperacao && temCodigo) || recuperando)) abrirNovaSenha("", true);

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
        if (error) dizer(t("Não foi possível abrir o login.", "Could not open sign-in."), "erro");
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
    if (!telaRecuperacao) irPara((falhaLink || erroUrl || codigoPerdido) && pediuSenha ? "esqueci" : "entrar");

    const volta = location.origin + location.pathname;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const modo = form.dataset.modo;
      const email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        dizer(t("Escreva um e-mail válido, como nome@exemplo.com.", "Enter a valid email, like name@example.com."), "erro");
        form.email.focus();
        return;
      }
      const senha = form.senha.value;
      if (modo === "entrar" && !senha) {
        dizer(t("Escreva a sua senha.", "Enter your password."), "erro");
        form.senha.focus();
        return;
      }
      if (modo === "criar") {
        const p = problemaSenha(senha);
        if (p) { dizer(p, "erro"); form.senha.focus(); return; }
        if (senha !== form.senha2.value) {
          dizer(t("As duas senhas não são iguais.", "The two passwords do not match."), "erro");
          form.senha2.focus();
          return;
        }
        if (!form.termos.checked) {
          dizer(t("Para criar a conta, marque que você leu e aceita os Termos de Uso e a Política de Privacidade.",
            "To create the account, tick that you have read and accept the Terms of Use and the Privacy Policy."), "erro");
          form.termos.focus();
          return;
        }
      }

      const captchaToken = tokenRobo();
      if (captchaToken === null) {
        dizer(t("Espere a verificação anti-robô, logo acima do botão, terminar e tente de novo.", "Wait for the anti-bot check, just above the button, to finish and try again."), "aviso");
        return;
      }

      const bt = $("[data-conta-enviar]");
      bt.disabled = true;
      try {
        if (modo === "entrar") {
          const { error } = await c.auth.signInWithPassword({ email, password: senha, options: { captchaToken } });
          if (error) dizer(mensagemErro(error, t("Não foi possível entrar agora. Tente de novo.", "Could not sign in now. Try again.")), "erro");
          else form.reset();
        } else if (modo === "criar") {
          const agora = new Date().toISOString();
          const metaCadastro = {
            idioma: P.EN ? "en" : "pt",
            termos: { versao: TERMOS_VERSAO, aceito_em: agora },
            novidades: { ativo: form.novidades.checked, em: agora },
          };
          const { data: d, error } = await c.auth.signUp({ email, password: senha, options: { emailRedirectTo: volta, captchaToken, data: metaCadastro } });
          if (error) dizer(mensagemErro(error, t("Não foi possível criar a conta agora. Tente de novo.", "Could not create the account now. Try again.")), "erro");
          else if (d && d.session) form.reset();
          else {
            form.reset();
            irPara("entrar");
            dizer(t(`Se ${email} ainda não tinha conta, mandamos um link de confirmação para lá. Abra-o e depois entre com a senha.`,
              `If ${email} did not have an account yet, we sent a confirmation link there. Open it, then sign in with your password.`), "ok");
          }
        } else if (modo === "link") {
          const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: volta, captchaToken, data: { idioma: P.EN ? "en" : "pt" } } });
          dizer(error
            ? mensagemErro(error, t("Não foi possível enviar o link. Confira o e-mail e tente de novo.", "Could not send the link. Check the email and try again."))
            : t(`Link enviado para ${email}. Abra o e-mail e use o botão para entrar.`, `Link sent to ${email}. Open the email and use the button to sign in.`),
          error ? "erro" : "ok");
        } else if (modo === "esqueci") {
          const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: `${volta}?nova-senha=1`, captchaToken });
          dizer(error
            ? mensagemErro(error, t("Não foi possível enviar o link. Tente de novo.", "Could not send the link. Try again."))
            : t(`Se ${email} tem conta, mandamos um link para criar uma senha nova. Use o link do e-mail mais recente.`, `If ${email} has an account, we sent a link to set a new password. Use the link in the most recent email.`),
          error ? "erro" : "ok");
        }
      } catch (err) {
        dizer(t("Não foi possível falar com o servidor. Confira a conexão e tente de novo.", "Could not reach the server. Check your connection and try again."), "erro");
      } finally {
        bt.disabled = false;
        reiniciarRobo();
      }
    });

    novaSenha.addEventListener("submit", async e => {
      e.preventDefault();
      const nova = novaSenha.nova.value;
      const p = problemaSenha(nova);
      if (p) { dizer(p, "erro"); novaSenha.nova.focus(); return; }
      if (nova !== novaSenha.nova2.value) {
        dizer(t("As duas senhas não são iguais.", "The two passwords do not match."), "erro");
        novaSenha.nova2.focus();
        return;
      }
      const bt = novaSenha.querySelector("button[type=submit]");
      bt.disabled = true;
      const { error } = await c.auth.updateUser({ password: nova }).catch(() => ({ error: {} }));
      bt.disabled = false;
      if (error) {
        dizer(mensagemErro(error, t("Não foi possível salvar a senha. Tente de novo.", "Could not save the password. Try again.")), "erro");
        return;
      }
      const eraRecuperacao = telaRecuperacao;
      recuperando = false;
      if (eraRecuperacao) fecharRecuperacao();
      novaSenha.hidden = true;
      mostrarConta(usuarioAtual);
      dizer(t("Senha nova salva. Use-a da próxima vez que entrar.", "New password saved. Use it next time you sign in."), "ok");
    });
    $("[data-nova-cancelar]").addEventListener("click", async () => {
      recuperando = false;
      if (telaRecuperacao) {
        fecharRecuperacao();
        await c.auth.signOut({ scope: "local" }).catch(() => {});
        mostrarConta(null);
        dizer(t("Nada mudou: a senha continua a antiga.", "Nothing changed: your password is still the old one."));
        return;
      }
      novaSenha.hidden = true;
    });
    $("[data-conta-trocar-senha]").addEventListener("click", () => abrirNovaSenha(""));

    $("[data-conta-sincronizar]").addEventListener("click", () => sincronizar(false));

    formTermos.addEventListener("submit", async e => {
      e.preventDefault();
      if (!formTermos.termos.checked) {
        dizer(t("Marque que você leu e aceita os Termos de Uso e a Política de Privacidade.",
          "Tick that you have read and accept the Terms of Use and the Privacy Policy."), "erro");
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
        dizer(t("Não foi possível salvar o aceite agora. Tente de novo.", "Could not save your acceptance now. Try again."), "erro");
      } finally {
        bt.disabled = false;
      }
    });
    $("[data-termos-sair]").addEventListener("click", async () => {
      await c.auth.signOut({ scope: "local" }).catch(() => {});
      mostrarConta(null);
    });

    $("[data-conta-sair]").addEventListener("click", async () => {
      setRecup(false);
      setModoLocal(false);
      await c.auth.signOut({ scope: "local" });
      mostrarConta(null);
    });

    $("[data-conta-sair-todos]").addEventListener("click", () => {
      fecharSubformsSeguranca();
      sairTodos.hidden = false;
      $("[data-sair-todos-nao]").focus();
    });
    $("[data-sair-todos-nao]").addEventListener("click", () => { sairTodos.hidden = true; });
    $("[data-sair-todos-sim]").addEventListener("click", async () => {
      sairTodos.hidden = true;
      const { error } = await c.auth.signOut({ scope: "global" }).catch(() => ({ error: {} }));
      if (error) {
        dizer(t("Não foi possível encerrar as sessões agora. Tente de novo.", "Could not end the sessions now. Try again."), "erro");
        return;
      }
      setRecup(false);
      setModoLocal(false);
      mostrarConta(null);
      dizer(t("Sessão encerrada em todos os aparelhos.", "Signed out on every device."), "ok");
    });

    $("[data-conta-trocar-email]").addEventListener("click", () => {
      fecharSubformsSeguranca();
      novoEmail.reset();
      novoEmail.hidden = false;
      novoEmail.email.focus();
    });
    $("[data-email-cancelar]").addEventListener("click", () => { novoEmail.hidden = true; });
    novoEmail.addEventListener("submit", async e => {
      e.preventDefault();
      const email = novoEmail.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        dizer(t("Digite um endereço de e-mail válido.", "Enter a valid email address."), "erro");
        novoEmail.email.focus();
        return;
      }
      if (usuarioAtual && email.toLowerCase() === String(usuarioAtual.email || "").toLowerCase()) {
        dizer(t("Esse já é o e-mail da conta.", "That is already your account's email."), "aviso");
        return;
      }
      const bt = novoEmail.querySelector("button[type=submit]");
      bt.disabled = true;
      const { error } = await c.auth.updateUser({ email }, { emailRedirectTo: volta }).catch(() => ({ error: {} }));
      bt.disabled = false;
      if (error) {
        dizer(mensagemErro(error, t("Não foi possível pedir a troca agora. Tente de novo.", "Could not request the change now. Try again.")), "erro");
        return;
      }
      novoEmail.hidden = true;
      dizer(t(`Mandamos um link para ${usuarioAtual ? usuarioAtual.email : "o e-mail atual"} e outro para ${email}. Abra os dois para concluir a troca.`,
        `We sent a link to ${usuarioAtual ? usuarioAtual.email : "your current email"} and another to ${email}. Open both to finish the change.`), "ok");
    });
  }

  // ─── Confirmação na página (com dupla confirmação para apagar conta) ─────
  const confirmarCheck = $("[data-conta-confirmar-check]");
  const confirmarRotulo = $("[data-conta-confirmar-rotulo]");
  const confirmarInput = $("[data-conta-confirmar-input]");
  const btConfirmarSim = $("[data-conta-confirmar-sim]");
  let acaoPendente = null;
  let textoExigido = "";

  function atualizarBotaoConfirmar() {
    if (!btConfirmarSim) return;
    if (!textoExigido) {
      btConfirmarSim.disabled = false;
      return;
    }
    const digitado = (confirmarInput && confirmarInput.value || "").trim().toLowerCase();
    btConfirmarSim.disabled = digitado !== textoExigido.toLowerCase();
  }

  confirmarInput?.addEventListener("input", atualizarBotaoConfirmar);

  function pedirConfirmacao(texto, acao, opcoes = {}) {
    confirmarTexto.textContent = texto;
    acaoPendente = acao;
    textoExigido = opcoes.exigirTexto || "";
    if (confirmarCheck && confirmarInput && confirmarRotulo) {
      if (textoExigido) {
        confirmarRotulo.textContent = t(`Digite ${textoExigido} para confirmar:`, `Type ${textoExigido} to confirm:`);
        confirmarInput.value = "";
        confirmarInput.placeholder = textoExigido;
        confirmarCheck.hidden = false;
      } else {
        confirmarCheck.hidden = true;
        confirmarInput.value = "";
      }
    }
    atualizarBotaoConfirmar();
    confirmar.hidden = false;
    (textoExigido && confirmarInput ? confirmarInput : $("[data-conta-confirmar-nao]")).focus();
  }
  function fecharConfirmacao() {
    confirmar.hidden = true;
    if (confirmarCheck) confirmarCheck.hidden = true;
    if (confirmarInput) confirmarInput.value = "";
    textoExigido = "";
    acaoPendente = null;
    if (btConfirmarSim) btConfirmarSim.disabled = false;
  }
  $("[data-conta-confirmar-nao]").addEventListener("click", fecharConfirmacao);
  btConfirmarSim?.addEventListener("click", async () => {
    if (textoExigido && ((confirmarInput && confirmarInput.value) || "").trim().toLowerCase() !== textoExigido.toLowerCase()) return;
    const acao = acaoPendente;
    fecharConfirmacao();
    if (acao) await acao();
  });

  $("[data-conta-limpar]").addEventListener("click", () => {
    pedirConfirmacao(
      usuarioAtual
        ? t("Apagar os dados salvos neste navegador (marcações, flashcards, meta e estatísticas locais do Brai.la)? Os dados da conta voltam na próxima sincronização.", "Erase data stored in this browser (marks, flashcards, goal and local Brai.la stats)? Account data returns on the next sync.")
        : t("Apagar todos os dados de estudo deste navegador? Não dá para desfazer, a não ser que você tenha exportado antes.", "Erase all study data in this browser? This cannot be undone unless you exported first."),
      async () => {
        P.gravarRemovidas({});
        P.gravarSincronizadas([]);
        P.gravarRevisoes({});
        P.gravar({});
        if (P.gravarSalvos) P.gravarSalvos({});
        metaSemanal = 0;
        memCards = { r: [], d: [], t: {}, b: {}, n: {} };
        try {
          localStorage.removeItem("mk-ultima");
          localStorage.removeItem(CHAVE_META);
          localStorage.removeItem(CHAVE_CARDS);
          if (BR) {
            localStorage.removeItem(BR.CHAVE_STATS);
            BR.limparRun();
          }
        } catch (e) {}
        pintarBrailaStatsResumo();
        atualizarOrigemCards({});
        pintarLista();
        dizer(t("Dados locais deste navegador apagados.", "This browser's local data was erased."), "ok");
      });
  });

  btApagar.addEventListener("click", () => {
    pedirConfirmacao(
      t("Apagar a conta e todo o progresso guardado nela? Não dá para desfazer. O progresso deste navegador fica.", "Delete your account and all progress stored in it? This cannot be undone. This browser's progress stays."),
      async () => {
        const c = await P.cliente();
        const { error } = await c.rpc("apagar_conta");
        if (error) {
          dizer(t("Não foi possível apagar a conta agora. Tente de novo ou escreva pela página de contato.", "Could not delete the account now. Try again or write through the contact page."), "erro");
          return;
        }
        await c.auth.signOut({ scope: "local" }).catch(() => {});
        setRecup(false);
        setModoLocal(false);
        try { localStorage.removeItem("mk-sessao"); } catch (e) {}
        mostrarConta(null);
        dizer(t("Conta apagada.", "Account deleted."), "ok");
      },
      { exigirTexto: (usuarioAtual && usuarioAtual.email) || t("APAGAR", "DELETE") });
  });

  // ─── Cartão resumo editorial (1200×630: SVG e PNG 2× via Canvas) ─────────
  const escXml = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function coletarDadosCartao() {
    const progBruto = P.ler();
    const prog = progressoEfetivo(progBruto);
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
    const probN = Object.keys(progBruto).filter(p => p.startsWith(PREFIXO_PROB)).length;
    const bs = BR ? BR.lerStats() : { s: 0 };
    const focoTxt = BR ? BR.formatarDuracao(bs.s, true) : "0m";
    const kpis = [
      { k: t("SEMANAS ATIVAS (12S)", "ACTIVE WEEKS (12W)"), v: `${ultimasMetricasRitmo.semanasAtivas} / 12` },
      { k: t("RITMO RECENTE", "RECENT PACE"), v: ultimasMetricasRitmo.ritmo > 0 ? t(`${fmtDec(ultimasMetricasRitmo.ritmo)} lições/sem`, `${fmtDec(ultimasMetricasRitmo.ritmo)} /wk`) : "—" },
      { k: t("FOCO BRAI.LA", "BRAI.LA FOCUS"), v: focoTxt },
      { k: t("FLASHCARDS DOMINADOS", "CARDS MASTERED"), v: String(memCards.d.length) },
    ];
    return {
      C, serie, areasInfo, probN, kpis,
      hojeTxt: dataCurta(new Date().toISOString()),
      eyebrow: `MORRISONKÜHLSEN · ${t("MINHA CONTA", "MY ACCOUNT")}`,
      tituloCard: t("Resumo de estudos", "Study summary"),
      subCard: P.EN ? `${serie.atual} of ${serie.total} lessons finished` : `${serie.atual} de ${serie.total} lições concluídas`,
      evTitulo: t("EVOLUÇÃO · 30 DIAS", "PROGRESS · 30 DAYS"),
      pctTxt: fmtPct(serie.atualPct),
      deltaTxt: `${fmtDeltaPct(serie.deltaPct)} (30d)`,
      rodapeCard: t(
        `morrisonkuhlsen.com · ${probN} problemas semanais · gerado em ${dataCurta(new Date().toISOString())}`,
        `morrisonkuhlsen.com · ${probN} weekly problems · generated ${dataCurta(new Date().toISOString())}`
      ),
    };
  }

  $("[data-conta-cartao-svg]")?.addEventListener("click", () => {
    const D = coletarDadosCartao();
    const { C, serie, areasInfo, kpis } = D;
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

    const kpisSvg = kpis.map((item, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 640 + col * 252, y = 362 + row * 84;
      return `<rect x="${x}" y="${y}" width="238" height="72" rx="10" fill="${C.bg2}" stroke="${C.line}" stroke-width="1"/>`
        + `<text x="${x + 16}" y="${y + 26}" fill="${C.faint}" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="0.8">${escXml(item.k)}</text>`
        + `<text x="${x + 16}" y="${y + 54}" fill="${C.ink}" font-family="'JetBrains Mono', monospace" font-size="20" font-weight="700">${escXml(item.v)}</text>`;
    }).join("\n");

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
  <text x="70" y="90" fill="${C.acc}" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2">${escXml(D.eyebrow)}</text>
  <text x="70" y="138" fill="${C.ink}" font-family="'JetBrains Mono', monospace" font-size="36" font-weight="700">${escXml(D.tituloCard)}</text>
  <text x="70" y="168" fill="${C.soft}" font-family="'Source Sans 3', sans-serif" font-size="18">${escXml(D.subCard)}</text>
  <text x="640" y="90" fill="${C.faint}" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="1.5">${escXml(D.evTitulo)}</text>
  <text x="640" y="142" fill="${C.ink}" font-family="'JetBrains Mono', monospace" font-size="36" font-weight="700">${escXml(D.pctTxt)}</text>
  <text x="1130" y="140" text-anchor="end" fill="${serie.delta > 0 ? C.ok : C.faint}" font-family="'JetBrains Mono', monospace" font-size="19" font-weight="700">${escXml(D.deltaTxt)}</text>
  <rect x="640" y="168" width="490" height="172" rx="12" fill="${C.bg2}" stroke="${C.line}" stroke-width="1"/>
  <path d="${areaD}" fill="url(#g)"/>
  <path d="${pathD}" fill="none" stroke="${C.acc}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="${ult[0].toFixed(1)}" cy="${ult[1].toFixed(1)}" r="5" fill="${C.acc}"/>
  ${barrasSvg}
  ${kpisSvg}
  <line x1="70" y1="548" x2="1130" y2="548" stroke="${C.line}" stroke-width="1"/>
  <text x="70" y="578" fill="${C.faint}" font-family="'JetBrains Mono', monospace" font-size="14">${escXml(D.rodapeCard)}</text>
</svg>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" }));
    a.download = "morrisonkuhlsen-resumo.svg";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $("[data-conta-cartao-png]")?.addEventListener("click", async () => {
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch (e) {}
    const D = coletarDadosCartao();
    const { C, serie, areasInfo, kpis } = D;
    const S = 2;
    const canvas = document.createElement("canvas");
    canvas.width = 1200 * S;
    canvas.height = 630 * S;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(S, S);

    const rr = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, 1200, 630);
    rr(28, 28, 1144, 574, 20);
    ctx.fillStyle = C.bg;
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const mono = (sz, wt = 700) => `${wt} ${sz}px "JetBrains Mono", ui-monospace, monospace`;
    const sans = (sz, wt = 400) => `${wt} ${sz}px "Source Sans 3", system-ui, sans-serif`;

    ctx.fillStyle = C.acc;
    ctx.font = mono(14);
    ctx.fillText(D.eyebrow, 70, 90);

    ctx.fillStyle = C.ink;
    ctx.font = mono(36);
    ctx.fillText(D.tituloCard, 70, 138);

    ctx.fillStyle = C.soft;
    ctx.font = sans(18);
    ctx.fillText(D.subCard, 70, 168);

    ctx.fillStyle = C.faint;
    ctx.font = mono(13);
    ctx.fillText(D.evTitulo, 640, 90);

    ctx.fillStyle = C.ink;
    ctx.font = mono(36);
    ctx.fillText(D.pctTxt, 640, 142);

    ctx.fillStyle = serie.delta > 0 ? C.ok : C.faint;
    ctx.font = mono(19);
    ctx.textAlign = "right";
    ctx.fillText(D.deltaTxt, 1130, 140);
    ctx.textAlign = "left";

    // Curva 30d
    rr(640, 168, 490, 172, 12);
    ctx.fillStyle = C.bg2;
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.stroke();

    const pts = serie.pontos;
    const maxN = Math.max(1, ...pts.map(p => p.n));
    const gx = 656, gy = 188, gw = 458, gh = 132;
    const coords = pts.map((p, i) => [gx + (pts.length > 1 ? (gw * i) / (pts.length - 1) : gw), gy + gh - (p.n / maxN) * gh]);
    if (coords.length > 1) {
      const grad = ctx.createLinearGradient(0, gy, 0, gy + gh);
      grad.addColorStop(0, C.acc + "44");
      grad.addColorStop(1, C.acc + "00");
      ctx.beginPath();
      ctx.moveTo(coords[0][0], coords[0][1]);
      for (let i = 1; i < coords.length; i++) ctx.lineTo(coords[i][0], coords[i][1]);
      ctx.lineTo(coords[coords.length - 1][0], gy + gh);
      ctx.lineTo(coords[0][0], gy + gh);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(coords[0][0], coords[0][1]);
      for (let i = 1; i < coords.length; i++) ctx.lineTo(coords[i][0], coords[i][1]);
      ctx.strokeStyle = C.acc;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    const ult = coords[coords.length - 1];
    if (ult) {
      ctx.beginPath();
      ctx.arc(ult[0], ult[1], 5, 0, Math.PI * 2);
      ctx.fillStyle = C.acc;
      ctx.fill();
    }

    // Barras por área
    areasInfo.forEach((a, i) => {
      const y = 215 + i * 58;
      const bw = 510;
      const fillW = Math.round((bw * a.p) / 100);
      ctx.fillStyle = C.ink;
      ctx.font = mono(17);
      ctx.fillText(a.nome, 70, y);

      ctx.fillStyle = C.soft;
      ctx.font = mono(15, 500);
      ctx.textAlign = "right";
      ctx.fillText(`${a.f}/${a.tot} (${a.p}%)`, 580, y);
      ctx.textAlign = "left";

      rr(70, y + 12, bw, 8, 4);
      ctx.fillStyle = C.bg2;
      ctx.fill();
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (fillW > 0) {
        rr(70, y + 12, Math.max(8, fillW), 8, 4);
        ctx.fillStyle = C.acc;
        ctx.fill();
      }
    });

    // KPIs à direita
    kpis.forEach((item, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 640 + col * 252, y = 362 + row * 84;
      rr(x, y, 238, 72, 10);
      ctx.fillStyle = C.bg2;
      ctx.fill();
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = C.faint;
      ctx.font = mono(11);
      ctx.fillText(item.k, x + 16, y + 26);

      ctx.fillStyle = C.ink;
      ctx.font = mono(20);
      ctx.fillText(item.v, x + 16, y + 54);
    });

    // Rodapé
    ctx.beginPath();
    ctx.moveTo(70, 548);
    ctx.lineTo(1130, 548);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = C.faint;
    ctx.font = mono(14, 500);
    ctx.fillText(D.rodapeCard, 70, 578);

    canvas.toBlob(blob => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "morrisonkuhlsen-resumo.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  });

  // ─── Exportar e importar JSON (v3 completo, compatível com v1/v2) ────────
  $("[data-conta-exportar]").addEventListener("click", async () => {
    const consentimentos = usuarioAtual ? await buscarConsentimentos() : [];
    const corpoJson = JSON.stringify({
      site: "morrisonkuhlsen.com",
      versao: 3,
      exportado_em: new Date().toISOString(),
      conta: usuarioAtual ? { email: usuarioAtual.email, criada_em: usuarioAtual.created_at || null } : null,
      progresso: P.ler(),
      revisoes: P.lerRevisoes(),
      salvos: P.lerSalvos ? P.lerSalvos() : {},
      meta_semanal: metaSemanal,
      prefs: lerPrefsLocais(),
      cards: memCards,
      braila: BR ? { ...BR.lerTimer(), ...BR.lerStats() } : null,
      consentimentos,
    }, null, 2);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([corpoJson], { type: "application/json" }));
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
    if (arquivo.size > 1024 * 1024) {
      dizer(t("Arquivo grande demais para ser um progresso exportado daqui.", "File too large to be progress exported from here."), "erro");
      return;
    }
    let dados;
    try {
      dados = JSON.parse(await arquivo.text());
    } catch (err) {
      dizer(t("O arquivo não é um JSON válido.", "The file is not valid JSON."), "erro");
      return;
    }
    const bruto = dados && typeof dados.progresso === "object" && !Array.isArray(dados.progresso) ? dados.progresso : null;
    if (!bruto) {
      dizer(t("O arquivo não tem o formato do progresso exportado por esta página.", "The file does not have the format exported by this page."), "erro");
      return;
    }
    const novo = {};
    let ignoradas = 0;
    for (const [p, d] of Object.entries(bruto)) {
      if (P.paginaValida(p) && P.dataValida(d) && Date.parse(d) <= Date.now() + 864e5) novo[p] = new Date(d).toISOString();
      else ignoradas += 1;
    }
    const juntos = P.unir(P.ler(), novo);
    const revBruto = dados && typeof dados.revisoes === "object" && !Array.isArray(dados.revisoes) ? dados.revisoes : {};
    const revNovo = {};
    for (const [p, d] of Object.entries(revBruto)) {
      if (p in juntos && P.paginaValida(p) && P.dataValida(d) && Date.parse(d) <= Date.now() + 864e5) revNovo[p] = new Date(d).toISOString();
    }
    P.gravarRevisoes(P.unirRevisoes(P.lerRevisoes(), revNovo));
    P.gravar(juntos);

    // Campos extras da v3 (opcionais).
    if (metaValida(dados.meta_semanal) !== null) {
      metaSemanal = metaValida(dados.meta_semanal);
      gravarMetaLocal(metaSemanal);
    }
    if (dados.prefs && typeof dados.prefs === "object") {
      const limpo = {};
      if (TEMAS_OK.includes(dados.prefs.tema)) limpo.tema = dados.prefs.tema;
      if (CODIGOS_OK.includes(dados.prefs.codigo)) limpo.codigo = dados.prefs.codigo;
      if (ESCALAS_OK.includes(Number(dados.prefs.escala))) limpo.escala = Number(dados.prefs.escala);
      if (Object.keys(limpo).length) aplicarPrefsLocais(limpo);
    }
    if (dados.cards && typeof dados.cards === "object") mesclarMemoriaCardsRemota(dados.cards);
    if (dados.braila && typeof dados.braila === "object") mesclarBrailaRemoto(dados.braila);
    if (dados.salvos && typeof dados.salvos === "object" && P.mesclarSalvos) {
      P.gravarSalvos(P.mesclarSalvos(P.lerSalvos(), dados.salvos));
    }

    pintarLista();
    const n = Object.keys(novo).length;
    const pt = `${n === 1 ? "Importada 1 marcação" : `Importadas ${n} marcações`}${ignoradas ? ` (${ignoradas === 1 ? "1 ignorada" : `${ignoradas} ignoradas`} por formato inválido)` : ""}.`;
    const en = `Imported ${n} mark${n === 1 ? "" : "s"}${ignoradas ? ` (${ignoradas} skipped, invalid format)` : ""}.`;
    dizer(t(pt, en), "ok");
    if (usuarioAtual) await sincronizar(true);
  });

  // ─── Início ──────────────────────────────────────────────────────────────
  window.addEventListener("storage", e => {
    if (e.key === "mk-progresso" || e.key === "mk-revisoes") pintarLista();
    else if (e.key === "mk-salvos") pintarSalvos();
    else if (e.key === "mk-ultima") pintarRetomar();
    else if (e.key === CHAVE_META) { metaSemanal = lerMeta(); pintarMetaSemanal(P.ler(), P.lerRevisoes()); }
    else if (e.key === CHAVE_CARDS) { memCards = lerMemoriaCards(); atualizarOrigemCards(progressoEfetivo(P.ler())); }
  });
  document.addEventListener("mk-progresso", pintarLista);
  pintarLista();

  if (P.configurado()) {
    iniciarConta();
  } else {
    local.hidden = false;
    setModoLocal(true);
    mostrarConta(null);
    dizer(t("Modo local: sem login.", "Local mode: no sign-in."));
  }
})();
