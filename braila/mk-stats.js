/* Estatísticas de produção (estudo, pausa, ciclos e histórico) no Brai.la.
 *
 * - Rastreia segundos reais em sessão de estudo e em pausa sem alterar o bundle
 *   original do Brai.la (observa #phase, #stop e o tempo decorrido em relógio
 *   real, então continua preciso mesmo com a aba em segundo plano).
 * - Compartilha localStorage["braila.stats.v1"] e localStorage["braila.timer.v1"]
 *   com o painel Minha Conta (/pt/minha-conta e /en/my-account).
 * - Quando há sessão aberta na conta MorrisonKühlsen (window.Progresso), mescla
 *   e sincroniza automaticamente via user_metadata.braila no Supabase Auth.
 */
(() => {
  const CHAVE_TIMER = "braila.timer.v1";
  const CHAVE_STATS = "braila.stats.v1";
  const MAX_DIAS = 30;
  const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;

  const PT = (navigator.language || "").toLowerCase().startsWith("pt");
  const t = (pt, en) => (PT ? pt : en);
  const URL_CONTA = PT ? "/pt/minha-conta" : "/en/my-account";

  const clampInt = (v, lo, hi, fb) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb;
  };

  function chaveDia(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatarDuracao(seg, curto = false) {
    const total = Math.max(0, Math.floor(seg || 0));
    if (total === 0) return curto ? "0m" : "0 min";
    if (total < 60) return `${total}s`;
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    if (h > 0) return m > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${h}h`;
    return curto ? `${m}m` : `${m} min`;
  }

  function formatarDataCurta(iso) {
    const [, m, d] = iso.split("-");
    return PT ? `${d}/${m}` : `${m}/${d}`;
  }

  function sanitizarStats(bruto) {
    const res = { s: 0, b: 0, sc: 0, bc: 0, d: {} };
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return res;
    if (bruto.d && typeof bruto.d === "object" && !Array.isArray(bruto.d)) {
      const chaves = Object.keys(bruto.d).filter(k => DIA_RE.test(k)).sort().slice(-MAX_DIAS);
      for (const k of chaves) {
        const arr = bruto.d[k];
        if (!Array.isArray(arr)) continue;
        const s = clampInt(arr[0], 0, 86400, 0);
        const b = clampInt(arr[1], 0, 86400, 0);
        const c = clampInt(arr[2], 0, 500, 0);
        if (s > 0 || b > 0 || c > 0) res.d[k] = [s, b, c];
      }
    }
    let somaS = 0, somaB = 0, somaC = 0;
    for (const [s, b, c] of Object.values(res.d)) { somaS += s; somaB += b; somaC += c; }
    res.s = Math.max(clampInt(bruto.s, 0, 1e9, 0), somaS);
    res.b = Math.max(clampInt(bruto.b, 0, 1e9, 0), somaB);
    res.sc = Math.max(clampInt(bruto.sc, 0, 1e6, 0), somaC);
    res.bc = clampInt(bruto.bc, 0, 1e6, 0);
    return res;
  }

  function mesclarStats(a, b) {
    const x = sanitizarStats(a);
    const y = sanitizarStats(b);
    const dias = new Set([...Object.keys(x.d), ...Object.keys(y.d)]);
    const ordenados = [...dias].sort().slice(-MAX_DIAS);
    const d = {};
    let somaS = 0, somaB = 0, somaC = 0;
    for (const k of ordenados) {
      const xa = x.d[k] || [0, 0, 0];
      const ya = y.d[k] || [0, 0, 0];
      const s = Math.max(xa[0], ya[0]);
      const br = Math.max(xa[1], ya[1]);
      const c = Math.max(xa[2], ya[2]);
      if (s > 0 || br > 0 || c > 0) {
        d[k] = [s, br, c];
        somaS += s; somaB += br; somaC += c;
      }
    }
    return {
      s: Math.max(x.s, y.s, somaS),
      b: Math.max(x.b, y.b, somaB),
      sc: Math.max(x.sc, y.sc, somaC),
      bc: Math.max(x.bc, y.bc),
      d,
    };
  }

  function lerStatsLocal() {
    try {
      return sanitizarStats(JSON.parse(localStorage.getItem(CHAVE_STATS) || "{}"));
    } catch (e) {
      return sanitizarStats(null);
    }
  }

  function gravarStatsLocal(st) {
    try {
      localStorage.setItem(CHAVE_STATS, JSON.stringify(st));
    } catch (e) {}
  }

  function lerTimerLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(CHAVE_TIMER) || "{}");
      return {
        studyTimeMin: clampInt(raw.studyTimeMin, 1, 60, 30),
        breakTimeMin: clampInt(raw.breakTimeMin, 1, 30, 10),
        cyclesCompleted: clampInt(raw.cyclesCompleted, 0, 9999, 0),
      };
    } catch (e) {
      return { studyTimeMin: 30, breakTimeMin: 10, cyclesCompleted: 0 };
    }
  }

  // ─── Estado ──────────────────────────────────────────────────────────────
  let stats = lerStatsLocal();
  let periodo = "hoje"; // hoje | 7 | 30 | tudo
  let diaSelecionado = chaveDia();
  let usuarioAtual = null;
  let sincronizando = false;
  let ultimoSyncEm = 0;
  let syncTimer = 0;
  let aberto = false;

  // Rastreamento em tempo real do timer do Brai.la
  let ativo = false;
  let emPausa = false;
  let ultimaMarcaMs = 0;
  let segsNaoSalvos = 0;
  let ultimoDiaAtivo = chaveDia();

  // ─── Sincronização com Supabase (user_metadata.braila) ───────────────────
  async function sincronizarRemoto(forcar = false) {
    const P = window.Progresso;
    if (!P || !usuarioAtual) return;
    if (!forcar && Date.now() - ultimoSyncEm < 8000) return;
    clearTimeout(syncTimer);
    sincronizando = true;
    atualizarStatusConta();
    try {
      const c = await P.cliente();
      if (!c) return;
      const tm = lerTimerLocal();
      const payload = {
        studyTimeMin: tm.studyTimeMin,
        breakTimeMin: tm.breakTimeMin,
        cyclesCompleted: tm.cyclesCompleted,
        s: stats.s,
        b: stats.b,
        sc: stats.sc,
        bc: stats.bc,
        d: stats.d,
      };
      await c.auth.updateUser({ data: { braila: payload } });
      ultimoSyncEm = Date.now();
    } catch (e) {
      // Offline ou erro temporário: dados permanecem salvos localmente.
    } finally {
      sincronizando = false;
      atualizarStatusConta();
    }
  }

  function agendarSync(atrasoMs = 2500) {
    if (!usuarioAtual) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => sincronizarRemoto(true), atrasoMs);
  }

  async function inicializarConta() {
    const P = window.Progresso;
    if (!P || !P.configurado || !P.configurado()) {
      atualizarStatusConta();
      return;
    }
    if (!P.temSessao || !P.temSessao()) {
      atualizarStatusConta();
      return;
    }
    try {
      const c = await P.cliente();
      if (!c) return;
      const { data } = await c.auth.getSession();
      const u = data && data.session && data.session.user;
      if (!u) {
        atualizarStatusConta();
        return;
      }
      usuarioAtual = u;
      const remoto = u.user_metadata && u.user_metadata.braila;
      if (remoto && typeof remoto === "object") {
        const mesclado = mesclarStats(stats, remoto);
        const mudouRemoto = JSON.stringify(mesclado) !== JSON.stringify(sanitizarStats(remoto));
        stats = mesclado;
        gravarStatsLocal(stats);
        if (mudouRemoto) agendarSync(1200);
      } else if (stats.s > 0 || stats.b > 0 || stats.sc > 0) {
        agendarSync(1200);
      }
      c.auth.onAuthStateChange((_ev, sess) => {
        usuarioAtual = sess && sess.user ? sess.user : null;
        atualizarStatusConta();
      });
    } catch (e) {}
    atualizarStatusConta();
    renderizarTudo();
  }

  // ─── Acúmulo de tempo (estudo e pausa) ───────────────────────────────────
  function adicionarTempo(tipo, segs, ciclosExtras = 0) {
    if (segs <= 0 && ciclosExtras <= 0) return;
    const hoje = chaveDia();
    if (!stats.d[hoje]) stats.d[hoje] = [0, 0, 0];
    if (tipo === "study") {
      stats.s += segs;
      stats.d[hoje][0] += segs;
    } else if (tipo === "break") {
      stats.b += segs;
      stats.d[hoje][1] += segs;
    }
    if (ciclosExtras > 0) {
      if (tipo === "study") {
        stats.sc += ciclosExtras;
        stats.d[hoje][2] += ciclosExtras;
      } else {
        stats.bc += ciclosExtras;
      }
    }
    // Mantém no máximo 30 dias ativos no mapa diário
    const chaves = Object.keys(stats.d).sort();
    while (chaves.length > MAX_DIAS) {
      delete stats.d[chaves.shift()];
    }
    segsNaoSalvos += segs;
    if (segsNaoSalvos >= 10 || ciclosExtras > 0) {
      gravarStatsLocal(stats);
      segsNaoSalvos = 0;
    }
    renderizarTudo();
  }

  function coletarDelta(forcarGravar = false) {
    if (!ativo || !ultimaMarcaMs) return;
    const agora = Date.now();
    const diff = Math.floor((agora - ultimaMarcaMs) / 1000);
    if (diff > 0) {
      // Limite de sanidade (até 2h caso o computador tenha hibernado com timer aberto)
      const segs = Math.min(diff, 7200);
      ultimaMarcaMs += diff * 1000;
      adicionarTempo(emPausa ? "break" : "study", segs, 0);
      if (segs >= 60) agendarSync(5000);
    }
    if (forcarGravar) {
      gravarStatsLocal(stats);
      segsNaoSalvos = 0;
    }
  }

  function lerRestanteMsDOM() {
    const inst = window.__brailaTimer;
    if (inst && typeof inst.minutes === "number" && typeof inst.seconds === "number") {
      return Math.max(0, (inst.minutes * 60 + inst.seconds) * 1000);
    }
    const mEl = document.getElementById("minutes");
    const sEl = document.getElementById("seconds");
    const m = parseInt(mEl && mEl.textContent, 10);
    const s = parseInt(sEl && sEl.textContent, 10);
    if (!Number.isNaN(m) && !Number.isNaN(s)) return Math.max(0, (m * 60 + s) * 1000);
    const disp = document.querySelector(".time-display");
    const parts = (disp && disp.textContent || "").trim().split(":");
    if (parts.length === 2) {
      const dm = parseInt(parts[0], 10), ds = parseInt(parts[1], 10);
      if (!Number.isNaN(dm) && !Number.isNaN(ds)) return Math.max(0, (dm * 60 + ds) * 1000);
    }
    return 0;
  }

  let restaurandoRun = false;

  function persistirEstadoRun(running, paused, isBreak) {
    const br = window.Progresso && window.Progresso.braila;
    if (!br || restaurandoRun) return;
    if (!running && !paused) {
      br.limparRun();
      return;
    }
    const tm = lerTimerLocal();
    const remMs = lerRestanteMsDOM();
    const agora = Date.now();
    br.gravarRun({
      status: running ? "running" : "paused",
      isBreak: Boolean(isBreak),
      studyTimeMin: tm.studyTimeMin,
      breakTimeMin: tm.breakTimeMin,
      endAt: running ? agora + remMs : 0,
      remMs,
      lastAccountedAt: agora,
    });
  }

  function restaurarSessaoAtiva(deEventoStorage = false) {
    const br = window.Progresso && window.Progresso.braila;
    const inst = window.__brailaTimer;
    if (!br || !inst || typeof inst.restore !== "function") return;
    // Em evento `storage` de outra aba, só lemos sem regravar para nunca gerar eco.
    const res = br.avancarRun(Date.now(), {
      persistir: false,
      creditar: !deEventoStorage && document.visibilityState === "visible",
    });
    stats = mesclarStats(stats, lerStatsLocal());
    if (!res || !res.run) {
      if (ativo || inst.isPaused) {
        restaurandoRun = true;
        try { inst.stop(); } finally { restaurandoRun = false; }
        ativo = false; emPausa = false; ultimaMarcaMs = 0;
      }
      renderizarTudo();
      return;
    }
    const r = res.run;
    const remAtual = lerRestanteMsDOM();
    const remAlvo = r.status === "running" ? Math.max(0, r.endAt - Date.now()) : r.remMs;
    const mesmoEstado =
      (r.status === "running") === ativo &&
      (r.status === "paused") === Boolean(inst.isPaused) &&
      Boolean(r.isBreak) === Boolean(inst.isBreak) &&
      Math.abs(remAtual - remAlvo) < 2500;
    if (deEventoStorage && mesmoEstado) {
      renderizarTudo();
      return;
    }
    const tm = lerTimerLocal();
    restaurandoRun = true;
    try {
      inst.restore({
        status: r.status,
        isBreak: r.isBreak,
        remMs: remAlvo,
        cyclesCompleted: tm.cyclesCompleted,
      });
    } finally {
      restaurandoRun = false;
    }
    ativo = r.status === "running";
    emPausa = Boolean(r.isBreak);
    ultimaMarcaMs = ativo ? Date.now() : 0;
    renderizarTudo();
  }

  function conectarObservadorTimer() {
    const phaseEl = document.getElementById("phase");
    const stopBtn = document.getElementById("stop");
    if (!phaseEl || !stopBtn) return;

    const lerEstadoDOM = () => {
      const paused = !stopBtn.disabled && phaseEl.classList.contains("is-paused");
      const running = !stopBtn.disabled && !paused;
      const isBreak = phaseEl.classList.contains("is-break");
      return { running, paused, isBreak };
    };

    const sincronizarEstado = () => {
      if (restaurandoRun) return;
      const { running, paused, isBreak } = lerEstadoDOM();

      // Primeiro fecha o tempo decorrido na fase anterior
      if (ativo) coletarDelta(true);

      // Detecta troca automática de ciclo (estudo -> pausa ou pausa -> estudo)
      if (ativo && running && isBreak !== emPausa) {
        if (!emPausa && isBreak) {
          // Terminou sessão de estudo -> entrou em pausa
          adicionarTempo("study", 0, 1);
          gravarStatsLocal(stats);
          agendarSync(600);
        } else if (emPausa && !isBreak) {
          // Terminou pausa -> voltou para estudo
          adicionarTempo("break", 0, 1);
          gravarStatsLocal(stats);
          agendarSync(600);
        }
      }

      // Se pausou ou parou, sincroniza o que foi acumulado
      if (ativo && !running) {
        gravarStatsLocal(stats);
        agendarSync(1500);
      }

      ativo = running;
      emPausa = isBreak;
      ultimaMarcaMs = running ? Date.now() : 0;
      persistirEstadoRun(running, paused, isBreak);
    };

    const obs = new MutationObserver(sincronizarEstado);
    obs.observe(phaseEl, { attributes: true, attributeFilter: ["class"] });
    obs.observe(stopBtn, { attributes: true, attributeFilter: ["disabled"] });

    // Restaura sessão em andamento se veio de outra página (ex.: Minha Conta ou lição)
    if (window.__brailaTimer) restaurarSessaoAtiva(false);
    else document.addEventListener("braila:ready", () => restaurarSessaoAtiva(false), { once: true });

    setInterval(() => {
      const hoje = chaveDia();
      if (hoje !== ultimoDiaAtivo) {
        ultimoDiaAtivo = hoje;
        diaSelecionado = hoje;
        renderizarTudo();
      }
      if (ativo && document.visibilityState === "visible") {
        coletarDelta(false);
        if (usuarioAtual && Date.now() - ultimoSyncEm >= 60000) {
          sincronizarRemoto(false);
        }
      }
    }, 1000);

    window.addEventListener("pagehide", () => {
      if (document.visibilityState === "visible") coletarDelta(true);
      const stDom = lerEstadoDOM();
      persistirEstadoRun(stDom.running, stDom.paused, stDom.isBreak);
      if (usuarioAtual && (stats.s > 0 || stats.b > 0)) sincronizarRemoto(true);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        coletarDelta(true);
      } else if (ativo) {
        ultimaMarcaMs = Date.now();
        restaurarSessaoAtiva(true);
      }
    });
  }

  // ─── Cálculos de estatísticas ────────────────────────────────────────────
  function ultimosDias(n) {
    const lista = [];
    const base = new Date();
    base.setHours(12, 0, 0, 0);
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const k = chaveDia(d);
      const v = stats.d[k] || [0, 0, 0];
      lista.push({ dia: k, study: v[0], brk: v[1], cycles: v[2] });
    }
    return lista;
  }

  function resumoPeriodo(p) {
    if (p === "tudo") {
      return { study: stats.s, brk: stats.b, cycles: stats.sc, breaks: stats.bc };
    }
    const n = p === "hoje" ? 1 : p === "7" ? 7 : 30;
    const dias = ultimosDias(n);
    let study = 0, brk = 0, cycles = 0;
    for (const item of dias) {
      study += item.study;
      brk += item.brk;
      cycles += item.cycles;
    }
    return { study, brk, cycles, breaks: null };
  }

  function calcularSequencia() {
    let seq = 0;
    const base = new Date();
    base.setHours(12, 0, 0, 0);
    // Se ainda não estudou hoje, começa checando ontem para não zerar antes da primeira sessão do dia
    const hojeK = chaveDia(base);
    const temHoje = stats.d[hojeK] && (stats.d[hojeK][0] > 0 || stats.d[hojeK][2] > 0);
    let offset = temHoje ? 0 : 1;
    while (offset < 365) {
      const d = new Date(base);
      d.setDate(base.getDate() - offset);
      const v = stats.d[chaveDia(d)];
      if (v && (v[0] > 0 || v[2] > 0)) {
        seq++;
        offset++;
      } else {
        break;
      }
    }
    return seq;
  }

  function calcularDestaques() {
    const entradas = Object.entries(stats.d).filter(([, v]) => v[0] > 0);
    if (!entradas.length) {
      return { media: 0, melhorSeg: 0, melhorDia: null, diasAtivos: 0 };
    }
    let total = 0;
    let melhorSeg = 0;
    let melhorDia = null;
    for (const [dia, [s]] of entradas) {
      total += s;
      if (s > melhorSeg) {
        melhorSeg = s;
        melhorDia = dia;
      }
    }
    return {
      media: Math.round(total / entradas.length),
      melhorSeg,
      melhorDia,
      diasAtivos: entradas.length,
    };
  }

  // ─── Construção da UI (100% DOM seguro, sem innerHTML com dados externos) ─
  function el(tag, cls, texto) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (texto !== undefined) node.textContent = texto;
    return node;
  }

  function iconeBarras() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "mk-hud__ico");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "15");
    svg.setAttribute("height", "15");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("shape-rendering", "crispEdges");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M2 9h3v5H2zm5-4h3v9H7zm5-3h3v12h-3z");
    svg.appendChild(path);
    return svg;
  }

  const ui = {};

  function montarUI() {
    // 1. HUD superior direita (conta + botão Estatísticas)
    const hud = el("div", "mk-hud");
    hud.setAttribute("role", "region");
    hud.setAttribute("aria-label", t("Conta e estatísticas", "Account and statistics"));

    const contaLink = el("a", "mk-hud__pill");
    contaLink.href = URL_CONTA;
    const dot = el("span", "mk-hud__dot");
    dot.setAttribute("aria-hidden", "true");
    const userTxt = el("span", "mk-hud__user", t("Entrar", "Sign in"));
    contaLink.append(dot, userTxt);

    const statsBtn = el("button", "mk-hud__stats-btn");
    statsBtn.type = "button";
    statsBtn.setAttribute("aria-expanded", "false");
    statsBtn.setAttribute("aria-controls", "mk-braila-drawer");
    statsBtn.title = t("Estatísticas de foco (S)", "Focus statistics (S)");
    const badgeHoje = el("span", "mk-hud__badge", "0m");
    statsBtn.append(iconeBarras(), el("span", "", t("Estatísticas", "Stats")), badgeHoje);
    statsBtn.addEventListener("click", () => alternarDrawer());

    hud.append(contaLink, statsBtn);
    document.body.prepend(hud);

    // 2. Faixa compacta abaixo dos ciclos dentro de main.container
    const cyclesEl = document.getElementById("cycles");
    const liveStrip = el("button", "mk-live-strip");
    liveStrip.type = "button";
    liveStrip.title = t("Abrir estatísticas completas (S)", "Open full statistics (S)");
    liveStrip.addEventListener("click", () => alternarDrawer(true));

    const itemEst = el("span", "mk-live-strip__item mk-live-strip__item--study");
    const swEst = el("span", "mk-live-strip__swatch mk-live-strip__swatch--study");
    swEst.setAttribute("aria-hidden", "true");
    const valEstHoje = el("strong", "", "0m");
    itemEst.append(swEst, el("span", "", t("Estudo hoje:", "Study today:")), valEstHoje);

    const itemPau = el("span", "mk-live-strip__item mk-live-strip__item--break");
    const swPau = el("span", "mk-live-strip__swatch mk-live-strip__swatch--break");
    swPau.setAttribute("aria-hidden", "true");
    const valPauHoje = el("strong", "", "0m");
    itemPau.append(swPau, el("span", "", t("Pausa:", "Break:")), valPauHoje);

    liveStrip.append(itemEst, itemPau);
    if (cyclesEl && cyclesEl.parentNode) {
      cyclesEl.after(liveStrip);
    }

    // Atualiza dica de atalhos para incluir S
    const hint = document.querySelector(".shortcuts-hint");
    if (hint) {
      const sep = document.createTextNode(" · ");
      const kbd = el("kbd", "", "S");
      const lbl = document.createTextNode(" " + t("estatísticas", "stats"));
      hint.append(sep, kbd, lbl);
    }

    // 3. Backdrop + Drawer de estatísticas
    const backdrop = el("div", "mk-drawer-backdrop");
    backdrop.hidden = true;
    backdrop.addEventListener("click", () => alternarDrawer(false));

    const drawer = el("aside", "mk-drawer");
    drawer.id = "mk-braila-drawer";
    drawer.hidden = true;
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "false");
    drawer.setAttribute("aria-labelledby", "mk-drawer-title");

    // Cabeçalho
    const head = el("div", "mk-drawer__head");
    const headInfo = el("div");
    const title = el("h2", "mk-drawer__title", t("Estatísticas · Brai.la", "Statistics · Brai.la"));
    title.id = "mk-drawer-title";
    const status = el("div", "mk-drawer__status");
    headInfo.append(title, status);

    const closeBtn = el("button", "mk-drawer__close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", t("Fechar estatísticas", "Close statistics"));
    closeBtn.addEventListener("click", () => alternarDrawer(false));
    head.append(headInfo, closeBtn);

    // Abas de período
    const tabs = el("div", "mk-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", t("Período", "Period"));
    const periodos = [
      ["hoje", t("Hoje", "Today")],
      ["7", t("7 dias", "7 days")],
      ["30", t("30 dias", "30 days")],
      ["tudo", t("Total", "All time")],
    ];
    const tabBtns = [];
    for (const [id, rotulo] of periodos) {
      const b = el("button", "mk-tabs__btn", rotulo);
      b.type = "button";
      b.dataset.periodo = id;
      b.setAttribute("aria-pressed", String(id === periodo));
      b.addEventListener("click", () => {
        periodo = id;
        for (const x of tabBtns) x.setAttribute("aria-pressed", String(x.dataset.periodo === periodo));
        renderizarTudo();
      });
      tabBtns.push(b);
      tabs.appendChild(b);
    }

    // KPIs principais (Estudo + Pausa)
    const kpis = el("div", "mk-kpis");

    const kpiEst = el("div", "mk-kpi mk-kpi--study");
    const kpiEstLbl = el("div", "mk-kpi__label");
    kpiEstLbl.append(el("span", "mk-live-strip__swatch mk-live-strip__swatch--study"), el("span", "", t("Tempo de estudo", "Study time")));
    const kpiEstVal = el("div", "mk-kpi__val", "0m");
    const kpiEstSub = el("div", "mk-kpi__sub", "");
    kpiEst.append(kpiEstLbl, kpiEstVal, kpiEstSub);

    const kpiPau = el("div", "mk-kpi mk-kpi--break");
    const kpiPauLbl = el("div", "mk-kpi__label");
    kpiPauLbl.append(el("span", "mk-live-strip__swatch mk-live-strip__swatch--break"), el("span", "", t("Tempo de pausa", "Break time")));
    const kpiPauVal = el("div", "mk-kpi__val", "0m");
    const kpiPauSub = el("div", "mk-kpi__sub", "");
    kpiPau.append(kpiPauLbl, kpiPauVal, kpiPauSub);

    kpis.append(kpiEst, kpiPau);

    // Proporção estudo x pausa
    const ratioPanel = el("div", "mk-panel");
    const ratioHead = el("div", "mk-panel__head");
    const ratioTitle = el("span", "mk-panel__title", t("Proporção foco × pausa", "Focus × break ratio"));
    const ratioTotal = el("span", "mk-panel__meta", "0m");
    ratioHead.append(ratioTitle, ratioTotal);

    const ratioBar = el("div", "mk-ratio__bar");
    const ratioStudy = el("div", "mk-ratio__study");
    const ratioBreak = el("div", "mk-ratio__break");
    ratioBar.append(ratioStudy, ratioBreak);

    const ratioLegend = el("div", "mk-ratio__legend");
    const ratioStudyTxt = el("span");
    const ratioBreakTxt = el("span");
    ratioLegend.append(ratioStudyTxt, ratioBreakTxt);

    ratioPanel.append(ratioHead, ratioBar, ratioLegend);

    // Gráfico 14 dias
    const chartPanel = el("div", "mk-panel");
    const chartHead = el("div", "mk-panel__head");
    const chartTitle = el("span", "mk-panel__title", t("Últimos 14 dias", "Last 14 days"));
    const chartMeta = el("span", "mk-panel__meta", "");
    chartHead.append(chartTitle, chartMeta);

    const chartBars = el("div", "mk-chart");
    chartBars.setAttribute("role", "img");
    chartBars.setAttribute("aria-label", t("Minutos de estudo e pausa nos últimos 14 dias", "Study and break minutes over the last 14 days"));

    const chartAxis = el("div", "mk-chart__axis");
    const axisStart = el("span", "", "");
    const axisMid = el("span", "", "");
    const axisEnd = el("span", "", t("Hoje", "Today"));
    chartAxis.append(axisStart, axisMid, axisEnd);

    const chartTip = el("div", "mk-chart__tip", "");
    chartPanel.append(chartHead, chartBars, chartAxis, chartTip);

    // Destaques (Sequência, Média/dia, Melhor dia)
    const highlights = el("div", "mk-highlights");

    const hlSeq = el("div", "mk-hl");
    const hlSeqVal = el("div", "mk-hl__v", "0d");
    const hlSeqSub = el("div", "mk-hl__s", t("dias seguidos", "day streak"));
    hlSeq.append(el("div", "mk-hl__k", t("Sequência", "Streak")), hlSeqVal, hlSeqSub);

    const hlMed = el("div", "mk-hl");
    const hlMedVal = el("div", "mk-hl__v", "0m");
    const hlMedSub = el("div", "mk-hl__s", t("por dia ativo", "per active day"));
    hlMed.append(el("div", "mk-hl__k", t("Média/dia", "Daily avg")), hlMedVal, hlMedSub);

    const hlTop = el("div", "mk-hl");
    const hlTopVal = el("div", "mk-hl__v", "—");
    const hlTopSub = el("div", "mk-hl__s", t("sem sessões", "no sessions"));
    hlTop.append(el("div", "mk-hl__k", t("Melhor dia", "Best day")), hlTopVal, hlTopSub);

    highlights.append(hlSeq, hlMed, hlTop);

    // Rodapé
    const foot = el("div", "mk-drawer__foot");
    const contaFoot = el("a", "mk-drawer__link", t("Minha conta ↗", "My account ↗"));
    contaFoot.href = URL_CONTA;

    let confirmandoLimpar = false;
    let limparTimer = 0;
    const clearBtn = el("button", "mk-drawer__clear", t("Zerar histórico", "Clear history"));
    clearBtn.type = "button";
    clearBtn.addEventListener("click", () => {
      if (!confirmandoLimpar) {
        confirmandoLimpar = true;
        clearBtn.classList.add("is-confirm");
        clearBtn.textContent = t("Confirmar?", "Confirm?");
        clearTimeout(limparTimer);
        limparTimer = setTimeout(() => {
          confirmandoLimpar = false;
          clearBtn.classList.remove("is-confirm");
          clearBtn.textContent = t("Zerar histórico", "Clear history");
        }, 4000);
        return;
      }
      confirmandoLimpar = false;
      clearTimeout(limparTimer);
      clearBtn.classList.remove("is-confirm");
      clearBtn.textContent = t("Zerar histórico", "Clear history");
      stats = sanitizarStats(null);
      gravarStatsLocal(stats);
      renderizarTudo();
      if (usuarioAtual) sincronizarRemoto(true);
    });
    foot.append(contaFoot, clearBtn);

    drawer.append(head, tabs, kpis, ratioPanel, chartPanel, highlights, foot);
    document.body.append(backdrop, drawer);

    Object.assign(ui, {
      contaLink, dot, userTxt, statsBtn, badgeHoje,
      valEstHoje, valPauHoje,
      backdrop, drawer, status, closeBtn,
      kpiEstVal, kpiEstSub, kpiPauVal, kpiPauSub,
      ratioTotal, ratioStudy, ratioBreak, ratioStudyTxt, ratioBreakTxt,
      chartMeta, chartBars, axisStart, axisMid, chartTip,
      hlSeqVal, hlMedVal, hlTopVal, hlTopSub,
    });
  }

  function alternarDrawer(forcar) {
    aberto = typeof forcar === "boolean" ? forcar : !aberto;
    ui.statsBtn.setAttribute("aria-expanded", String(aberto));
    if (aberto) {
      coletarDelta(false);
      renderizarTudo();
      ui.backdrop.hidden = false;
      ui.drawer.hidden = false;
      if (window.innerWidth <= 720) document.body.style.overflow = "hidden";
      requestAnimationFrame(() => {
        ui.backdrop.classList.add("is-open");
        ui.drawer.classList.add("is-open");
      });
      ui.closeBtn.focus({ preventScroll: true });
    } else {
      ui.backdrop.classList.remove("is-open");
      ui.drawer.classList.remove("is-open");
      document.body.style.overflow = "";
      setTimeout(() => {
        if (!aberto) {
          ui.backdrop.hidden = true;
          ui.drawer.hidden = true;
        }
      }, 260);
    }
  }

  function atualizarStatusConta() {
    if (!ui.status) return;
    ui.status.textContent = "";
    const d = el("span", "mk-hud__dot" + (usuarioAtual ? " is-on" : ""));
    d.setAttribute("aria-hidden", "true");
    ui.status.appendChild(d);

    if (usuarioAtual) {
      const email = usuarioAtual.email || "";
      const curto = email.includes("@") ? email.split("@")[0] : (email || t("Conta", "Account"));
      ui.dot.classList.add("is-on");
      ui.userTxt.textContent = curto;
      ui.contaLink.title = email ? `${email} — ${t("Abrir Minha Conta", "Open My Account")}` : t("Abrir Minha Conta", "Open My Account");
      const msg = sincronizando
        ? t("Sincronizando…", "Syncing…")
        : `${t("Sincronizado", "Synced")}${email ? " · " + email : ""}`;
      ui.status.appendChild(document.createTextNode(msg));
    } else {
      ui.dot.classList.remove("is-on");
      ui.userTxt.textContent = t("Entrar", "Sign in");
      ui.contaLink.title = t("Entrar para sincronizar estatísticas na nuvem", "Sign in to sync statistics to the cloud");
      ui.status.appendChild(document.createTextNode(t("Salvo localmente · ", "Saved locally · ")));
      const a = el("a", "", t("Entrar para sincronizar", "Sign in to sync"));
      a.href = URL_CONTA;
      ui.status.appendChild(a);
    }
  }

  function renderizarGrafico14Dias() {
    const dias = ultimosDias(14);
    const hoje = chaveDia();
    let maxSeg = 60;
    let ativos = 0;
    for (const item of dias) {
      const tot = item.study + item.brk;
      if (tot > maxSeg) maxSeg = tot;
      if (item.study > 0 || item.brk > 0) ativos++;
    }
    ui.chartMeta.textContent = `${ativos}/14 ${t("dias ativos", "active days")}`;
    ui.axisStart.textContent = formatarDataCurta(dias[0].dia);
    ui.axisMid.textContent = formatarDataCurta(dias[6].dia);

    if (!dias.some(d => d.dia === diaSelecionado)) diaSelecionado = hoje;

    const atualizarTip = item => {
      const rot = item.dia === hoje
        ? `${t("Hoje", "Today")} (${formatarDataCurta(item.dia)})`
        : formatarDataCurta(item.dia);
      if (item.study === 0 && item.brk === 0 && item.cycles === 0) {
        ui.chartTip.textContent = `${rot} · ${t("Sem sessões registradas", "No sessions recorded")}`;
      } else {
        const cTxt = item.cycles === 1
          ? t("1 ciclo", "1 cycle")
          : `${item.cycles} ${t("ciclos", "cycles")}`;
        ui.chartTip.textContent = `${rot} · ${formatarDuracao(item.study, true)} ${t("estudo", "study")} · ${formatarDuracao(item.brk, true)} ${t("pausa", "break")} · ${cTxt}`;
      }
    };

    ui.chartBars.textContent = "";
    for (const item of dias) {
      const col = el("div", "mk-chart__col");
      if (item.dia === hoje) col.classList.add("is-today");
      if (item.dia === diaSelecionado) col.classList.add("is-selected");
      const stack = el("div", "mk-chart__stack");
      const tot = item.study + item.brk;

      if (tot > 0) {
        if (item.brk > 0) {
          const bSeg = el("div", "mk-chart__seg mk-chart__seg--break");
          bSeg.style.height = `${Math.max(4, Math.round((item.brk / maxSeg) * 100))}%`;
          stack.appendChild(bSeg);
        }
        if (item.study > 0) {
          const sSeg = el("div", "mk-chart__seg mk-chart__seg--study");
          sSeg.style.height = `${Math.max(6, Math.round((item.study / maxSeg) * 100))}%`;
          stack.appendChild(sSeg);
        }
      } else {
        stack.appendChild(el("div", "mk-chart__empty"));
      }

      col.appendChild(stack);
      const selecionar = () => {
        diaSelecionado = item.dia;
        for (const c of ui.chartBars.children) c.classList.remove("is-selected");
        col.classList.add("is-selected");
        atualizarTip(item);
      };
      col.addEventListener("mouseenter", selecionar);
      col.addEventListener("click", selecionar);
      ui.chartBars.appendChild(col);

      if (item.dia === diaSelecionado) atualizarTip(item);
    }
  }

  function renderizarTudo() {
    if (!ui.badgeHoje) return;

    // Resumo de hoje na HUD e na faixa abaixo dos ciclos
    const hojeRes = resumoPeriodo("hoje");
    ui.badgeHoje.textContent = formatarDuracao(hojeRes.study, true);
    ui.valEstHoje.textContent = formatarDuracao(hojeRes.study, true);
    ui.valPauHoje.textContent = formatarDuracao(hojeRes.brk, true);

    if (!aberto) return;

    // KPIs do período selecionado
    const r = resumoPeriodo(periodo);
    ui.kpiEstVal.textContent = formatarDuracao(r.study, true);
    const cLabel = r.cycles === 1
      ? t("1 ciclo concluído", "1 completed cycle")
      : `${r.cycles} ${t("ciclos concluídos", "completed cycles")}`;
    ui.kpiEstSub.textContent = ativo && !emPausa && periodo === "hoje"
      ? `${cLabel} · ${t("em foco", "focusing")}`
      : cLabel;

    ui.kpiPauVal.textContent = formatarDuracao(r.brk, true);
    if (r.breaks !== null) {
      ui.kpiPauSub.textContent = r.breaks === 1
        ? t("1 pausa concluída", "1 break finished")
        : `${r.breaks} ${t("pausas concluídas", "breaks finished")}`;
    } else {
      const totSess = r.study + r.brk;
      const pctB = totSess > 0 ? Math.round((r.brk / totSess) * 100) : 0;
      ui.kpiPauSub.textContent = totSess > 0
        ? `${pctB}% ${t("do tempo total", "of total time")}`
        : t("descanso entre ciclos", "rest between cycles");
    }

    // Proporção
    const totalProd = r.study + r.brk;
    ui.ratioTotal.textContent = totalProd > 0
      ? `${formatarDuracao(totalProd, true)} ${t("em sessão", "in session")}`
      : t("Sem sessões", "No sessions");
    const pctStudy = totalProd > 0 ? Math.round((r.study / totalProd) * 100) : 0;
    const pctBreak = totalProd > 0 ? 100 - pctStudy : 0;
    ui.ratioStudy.style.width = `${pctStudy}%`;
    ui.ratioBreak.style.width = `${pctBreak}%`;

    ui.ratioStudyTxt.textContent = "";
    ui.ratioStudyTxt.append(el("span", "mk-live-strip__swatch mk-live-strip__swatch--study"), document.createTextNode(`${pctStudy}% ${t("estudo", "study")}`));
    ui.ratioBreakTxt.textContent = "";
    ui.ratioBreakTxt.append(el("span", "mk-live-strip__swatch mk-live-strip__swatch--break"), document.createTextNode(`${pctBreak}% ${t("pausa", "break")}`));

    // Gráfico 14 dias
    renderizarGrafico14Dias();

    // Destaques
    const seq = calcularSequencia();
    const dest = calcularDestaques();
    ui.hlSeqVal.textContent = `${seq}d`;
    ui.hlMedVal.textContent = formatarDuracao(dest.media, true);
    ui.hlTopVal.textContent = dest.melhorSeg > 0 ? formatarDuracao(dest.melhorSeg, true) : "—";
    ui.hlTopSub.textContent = dest.melhorDia
      ? `${t("em", "on")} ${formatarDataCurta(dest.melhorDia)}`
      : t("sem sessões", "no sessions");
  }

  // Atalhos de teclado: S abre/fecha estatísticas; Esc fecha
  document.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "Escape" && aberto) {
      e.preventDefault();
      alternarDrawer(false);
    } else if ((e.key === "s" || e.key === "S") && tag !== "BUTTON" && tag !== "A") {
      e.preventDefault();
      alternarDrawer();
    }
  });

  // Atualização em tempo real entre abas (ex.: widget do painel Minha Conta ou pílula nas lições)
  window.addEventListener("storage", e => {
    if (e.key === CHAVE_STATS) {
      stats = mesclarStats(stats, lerStatsLocal());
      renderizarTudo();
    } else if (e.key === "braila.run.v1") {
      restaurarSessaoAtiva(true);
    }
  });

  function iniciar() {
    montarUI();
    conectarObservadorTimer();
    atualizarStatusConta();
    renderizarTudo();
    inicializarConta();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
