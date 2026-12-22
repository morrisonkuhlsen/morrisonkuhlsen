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
  // Defesa contra clickjacking em iframe (GitHub Pages não permite X-Frame-Options)
  if (window.self !== window.top) return;
  const CHAVE_TIMER = "braila.timer.v1";
  const CHAVE_STATS = "braila.stats.v1";
  const CHAVE_TOPICO = "braila.topic.v1";
  const CHAVE_TEMA = "braila.theme.v1";
  const CHAVE_META_FOCO = "braila.goal.v1";
  const TEMAS = ["forest", "rain", "aurora", "city"];
  const TEMA_CORES = {
    forest: "#050a1a",
    rain: "#0b111c",
    aurora: "#06111c",
    city: "#061036",
  };
  const TEMA_IMGS = {
    forest: "./assets/night-forest-Ddy2L7k1.webp",
    rain: "./assets/rain-night.webp",
    aurora: "./assets/aurora-night.webp",
    city: "./assets/city-night.webp",
  };
  const temasCarregados = new Set();
  const PRESETS = [
    { study: 25, brk: 5, label: "25/5" },
    { study: 50, brk: 10, label: "50/10" },
    { study: 60, brk: 15, label: "60/15" },
  ];
  const METAS_FOCO_MIN = [0, 120, 300, 480, 600, 900];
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

  // Reutiliza os utilitários centralizados de window.Progresso.braila (carregado antes em /braila/index.html).
  const BR = window.Progresso && window.Progresso.braila;

  function formatarDuracao(seg, curto = false) {
    if (BR && BR.formatarDuracao) return BR.formatarDuracao(seg, curto);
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

  const sanitizarStats = bruto => (BR && BR.sanitizarStats ? BR.sanitizarStats(bruto) : { s: 0, b: 0, sc: 0, bc: 0, d: {} });
  const mesclarStats = (a, b) => (BR && BR.mesclarStats ? BR.mesclarStats(a, b) : sanitizarStats(a));
  const lerStatsLocal = () => (BR && BR.lerStats ? BR.lerStats() : sanitizarStats(null));
  const gravarStatsLocal = st => {
    if (BR && BR.gravarStats) BR.gravarStats(st);
    else { try { localStorage.setItem(CHAVE_STATS, JSON.stringify(st)); } catch (e) {} }
  };
  const lerTimerLocal = () => (BR && BR.lerTimer
    ? BR.lerTimer()
    : { studyTimeMin: 30, breakTimeMin: 10, cyclesCompleted: 0 });

  const slugTopico = nome => String(nome || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);

  function lerTopicoAtivo() {
    try { return (localStorage.getItem(CHAVE_TOPICO) || "").trim().slice(0, 48); }
    catch (e) { return ""; }
  }
  function salvarTopicoAtivo(chave) {
    try {
      if (chave) localStorage.setItem(CHAVE_TOPICO, chave);
      else localStorage.removeItem(CHAVE_TOPICO);
    } catch (e) {}
  }

  function lerTemaLocal() {
    try {
      const v = localStorage.getItem(CHAVE_TEMA);
      return TEMAS.includes(v) ? v : "forest";
    } catch (e) { return "forest"; }
  }
  function salvarTemaLocal(tm) {
    try { localStorage.setItem(CHAVE_TEMA, tm); } catch (e) {}
  }

  function lerMetaFocoLocal() {
    if (BR && BR.lerMetaFoco) return BR.lerMetaFoco();
    try { return clampInt(localStorage.getItem(CHAVE_META_FOCO), 0, 3600, 0); }
    catch (e) { return 0; }
  }
  function salvarMetaFocoLocal(min) {
    const v = clampInt(min, 0, 3600, 0);
    if (BR && BR.gravarMetaFoco) BR.gravarMetaFoco(v);
    else { try { localStorage.setItem(CHAVE_META_FOCO, String(v)); } catch (e) {} }
    return v;
  }

  // ─── Estado ──────────────────────────────────────────────────────────────
  let stats = lerStatsLocal();
  let topicoAtivo = lerTopicoAtivo();
  if (topicoAtivo && (!stats.tp || !stats.tp[topicoAtivo])) topicoAtivo = "";
  let temaAtual = lerTemaLocal();
  let metaFocoMin = lerMetaFocoLocal();
  let modoZen = false;
  let periodo = "hoje"; // hoje | 7 | 30 | tudo
  let diaSelecionado = chaveDia();
  let horaSelecionada = new Date().getHours();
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

  // ─── Sincronização com Supabase (public.dados_usuario via Progresso.dados)
  async function sincronizarRemoto(forcar = false) {
    const P = window.Progresso;
    if (!P || !usuarioAtual) return;
    if (!forcar && Date.now() - ultimoSyncEm < 15000) return;
    clearTimeout(syncTimer);
    sincronizando = true;
    atualizarStatusConta();
    try {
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
        h: stats.h,
        hd: stats.hd,
        tp: stats.tp,
        theme: temaAtual,
        goalM: metaFocoMin,
      };
      if (P.dados && P.dados.gravarNuvem) {
        await P.dados.gravarNuvem({ braila: payload });
      } else {
        const c = await P.cliente();
        if (c) await c.auth.updateUser({ data: { braila: payload } });
      }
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
      const nuvem = (P.dados && P.dados.lerNuvem) ? await P.dados.lerNuvem(u) : null;
      const remoto = (nuvem && nuvem.braila) || (u.user_metadata && u.user_metadata.braila);
      if (remoto && typeof remoto === "object") {
        if (TEMAS.includes(remoto.theme) && remoto.theme !== temaAtual && !localStorage.getItem(CHAVE_TEMA)) {
          aplicarTema(remoto.theme, false);
        }
        if (typeof remoto.goalM === "number" && localStorage.getItem(CHAVE_META_FOCO) === null) {
          metaFocoMin = salvarMetaFocoLocal(remoto.goalM);
        }
        const mesclado = mesclarStats(stats, remoto);
        const mudouRemoto = JSON.stringify(mesclado) !== JSON.stringify(sanitizarStats(remoto))
          || Boolean(nuvem && nuvem.legadoJwt);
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
      if (segs > 0 && BR && BR.creditarHoras) {
        BR.creditarHoras(stats, segs, Date.now());
      } else if (segs > 0) {
        const hr = new Date().getHours();
        if (!Array.isArray(stats.h)) stats.h = new Array(24).fill(0);
        if (!stats.hd) stats.hd = {};
        if (!stats.hd[hoje]) stats.hd[hoje] = {};
        stats.h[hr] = (stats.h[hr] || 0) + segs;
        stats.hd[hoje][String(hr)] = Math.min(3600, (stats.hd[hoje][String(hr)] || 0) + segs);
      }
      // Credita tempo e revisão espaçada no tópico livre ativo (se houver)
      if (topicoAtivo && stats.tp && stats.tp[topicoAtivo]) {
        const tp = stats.tp[topicoAtivo];
        tp.s = (tp.s || 0) + segs;
        if (ciclosExtras > 0) tp.c = (tp.c || 0) + ciclosExtras;
        tp.l = Math.floor(Date.now() / 1000);
        if (tp.ld !== hoje) {
          tp.d = (tp.d || 0) + (tp.ld ? 1 : 0);
          if (!tp.d) tp.d = 1;
          tp.ld = hoje;
        }
      }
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
        // Sincroniza a cada 5 min durante sessão contínua (troca de ciclo, pausa, stop e pagehide já sincronizam na hora)
        if (usuarioAtual && Date.now() - ultimoSyncEm >= 300000) {
          sincronizarRemoto(false);
        }
      }
      if (modoZen) atualizarBarraZen();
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
    const dest = {
      media: Math.round(total / entradas.length),
      melhorSeg,
      melhorDia,
      diasAtivos: entradas.length,
    };
    return dest;
  }

  // Produção de estudo por hora do relógio (00h–23h) no período selecionado.
  function producaoPorHora(p) {
    const horas = new Array(24).fill(0);
    if (p === "tudo") {
      const base = Array.isArray(stats.h) ? stats.h : [];
      for (let hr = 0; hr < 24; hr++) horas[hr] = Math.max(0, Math.floor(Number(base[hr]) || 0));
    } else {
      const n = p === "hoje" ? 1 : p === "7" ? 7 : 30;
      const dias = ultimosDias(n);
      const hd = (stats.hd && typeof stats.hd === "object") ? stats.hd : {};
      for (const item of dias) {
        const mapa = hd[item.dia];
        if (!mapa || typeof mapa !== "object") continue;
        for (let hr = 0; hr < 24; hr++) {
          horas[hr] += Math.max(0, Math.floor(Number(mapa[String(hr)]) || 0));
        }
      }
    }
    let total = 0, picoHr = -1, picoSeg = 0;
    for (let hr = 0; hr < 24; hr++) {
      total += horas[hr];
      if (horas[hr] > picoSeg) {
        picoSeg = horas[hr];
        picoHr = hr;
      }
    }
    return { horas, total, picoHr, picoSeg };
  }

  // 1) Qualidade do foco (100% automático só com o timer, serve para qualquer assunto):
  //    - Espaçamento (14d): entropia normalizada H / ln(7) da distribuição diária
  //    - Equilíbrio foco × pausa: 100% na faixa 15%–30% de pausa
  //    - Ciclos completos: % do tempo de estudo em ciclos finalizados
  function calcularQualidadeFoco(p) {
    const dias14 = ultimosDias(14);
    let tot14 = 0, ativos14 = 0;
    for (const item of dias14) {
      if (item.study > 0) { tot14 += item.study; ativos14 += 1; }
    }
    let espacamento = null;
    if (tot14 > 0) {
      if (ativos14 === 1) {
        espacamento = 15;
      } else {
        let H = 0;
        for (const item of dias14) {
          if (item.study > 0) {
            const prob = item.study / tot14;
            H -= prob * Math.log(prob);
          }
        }
        espacamento = Math.round(100 * Math.min(1, H / Math.log(7)));
      }
    }

    const res = resumoPeriodo(p);
    const totalSess = res.study + res.brk;
    let equilibrio = null;
    let pctPausa = null;
    if (res.study > 0) {
      pctPausa = Math.round((res.brk / totalSess) * 100);
      const frac = res.brk / totalSess;
      if (frac >= 0.15 && frac <= 0.30) equilibrio = 100;
      else if (frac < 0.15) equilibrio = Math.round(40 + (frac / 0.15) * 60);
      else equilibrio = Math.max(20, Math.round(100 - ((frac - 0.30) / 0.40) * 80));
    }

    const tm = lerTimerLocal();
    let ciclosPct = null;
    if (res.study >= 300 || res.cycles > 0) {
      const segsCiclo = res.cycles * tm.studyTimeMin * 60;
      ciclosPct = res.study > 0 ? Math.min(100, Math.round((segsCiclo / res.study) * 100)) : 0;
    }

    let indice = null;
    const pesos = [];
    if (espacamento !== null) pesos.push([espacamento, 0.45]);
    if (equilibrio !== null) pesos.push([equilibrio, 0.30]);
    if (ciclosPct !== null) pesos.push([ciclosPct, 0.25]);
    if (pesos.length) {
      const somaP = pesos.reduce((acc, [, w]) => acc + w, 0);
      indice = Math.round(pesos.reduce((acc, [v, w]) => acc + v * w, 0) / somaP);
    }

    return { indice, espacamento, ativos14, equilibrio, pctPausa, ciclosPct, cycles: res.cycles };
  }

  // 2) Tópicos livres (qualquer matéria) + conteúdo do site (curva de Ebbinghaus R(t) = e^(-t/S)):
  //    - Tópicos livres: S = 7d (1 dia), 21d (2 dias), 45d (3 dias), 90d (4+ dias espaçados)
  //    - Lições do site: S = 21d após concluir, 60d após revisar
  //    - Flashcards do site: caixas Leitner (1, 3, 7, 21, 60 dias)
  function estabilidadeTopicoDias(diasEspacados) {
    if (diasEspacados >= 4) return 90;
    if (diasEspacados === 3) return 45;
    if (diasEspacados === 2) return 21;
    return 7;
  }

  function calcularAbsorcao(p) {
    const P = window.Progresso;
    const prog = (P && P.ler) ? P.ler() : {};
    const rev = (P && P.lerRevisoes) ? P.lerRevisoes() : {};
    const agora = Date.now();
    const agoraSec = Math.floor(agora / 1000);
    const DIA = 864e5;
    const PREFIXO_PROB = "/problema-semanal/";

    // Tópicos livres do Brai.la
    const topicos = [];
    let somaRetTop = 0;
    const tpMap = (stats.tp && typeof stats.tp === "object") ? stats.tp : {};
    for (const [chave, tp] of Object.entries(tpMap)) {
      if (!tp || !tp.n) continue;
      const diasEsp = Math.max(1, Number(tp.d) || 1);
      const S = estabilidadeTopicoDias(diasEsp);
      const tDias = tp.l > 0 ? Math.max(0, (agoraSec - tp.l) / 86400) : 0;
      const R = tp.l > 0 ? Math.exp(-tDias / S) : 1;
      somaRetTop += R;
      topicos.push({
        chave,
        nome: tp.n,
        s: tp.s || 0,
        c: tp.c || 0,
        d: diasEsp,
        l: tp.l || 0,
        S,
        retPct: Math.round(R * 100),
      });
    }
    // Ordena: tópico ativo primeiro, depois menor retenção (mais urgente revisar)
    topicos.sort((a, b) => {
      if (a.chave === topicoAtivo) return -1;
      if (b.chave === topicoAtivo) return 1;
      return a.retPct - b.retPct;
    });

    // Lições e revisões do MorrisonKühlsen
    let nLicoes = 0, somaRetLicoes = 0, frescas = 0;
    for (const [url, iso] of Object.entries(prog)) {
      const msConc = Date.parse(iso);
      if (Number.isNaN(msConc) || url.startsWith(PREFIXO_PROB)) continue;
      const isoRev = rev[url];
      const msRev = isoRev ? Date.parse(isoRev) : NaN;
      const revisada = !Number.isNaN(msRev) && msRev > msConc;
      const ultimo = revisada ? msRev : msConc;
      const diasPassados = Math.max(0, (agora - ultimo) / DIA);
      const S = revisada ? 60 : 21;
      const R = Math.exp(-diasPassados / S);
      nLicoes += 1;
      somaRetLicoes += R;
      if (R >= 0.7) frescas += 1;
    }

    // Flashcards (mk-cards)
    let nCards = 0, somaRetCards = 0;
    try {
      const mc = JSON.parse(localStorage.getItem("mk-cards") || "{}");
      const rArr = Array.isArray(mc.r) ? mc.r : [];
      const dArr = Array.isArray(mc.d) ? mc.d : [];
      const tMap = (mc.t && typeof mc.t === "object") ? mc.t : {};
      const bMap = (mc.b && typeof mc.b === "object") ? mc.b : {};
      const INTERVALOS = [1, 1, 3, 7, 21, 60];
      for (const s of dArr) {
        const ts = Number(tMap[s]) || 0;
        const caixa = Math.min(5, Math.max(1, Number(bMap[s]) || 2));
        const R = ts > 0 ? Math.exp(-Math.max(0, (agoraSec - ts) / 86400) / INTERVALOS[caixa]) : 0.85;
        somaRetCards += R;
        nCards += 1;
      }
      for (let i = 0; i < rArr.length; i++) {
        somaRetCards += 0.25;
        nCards += 1;
      }
    } catch (e) {}

    const retTopicos = topicos.length > 0 ? Math.round((somaRetTop / topicos.length) * 100) : null;
    const retLicoes = nLicoes > 0 ? Math.round((somaRetLicoes / nLicoes) * 100) : null;
    const retCards = nCards > 0 ? Math.round((somaRetCards / nCards) * 100) : null;

    // Retenção combinada (tópicos livres peso 3, lições peso 3, flashcards peso 1)
    const pesoTotal = topicos.length * 3 + nLicoes * 3 + nCards;
    const indice = pesoTotal > 0
      ? Math.round(((somaRetTop * 3 + somaRetLicoes * 3 + somaRetCards) / pesoTotal) * 100)
      : null;

    return {
      indice,
      topicos,
      retTopicos,
      nLicoes,
      frescas,
      retLicoes,
      nCards,
      retCards,
    };
  }

  function ativarOuCriarTopico(nomeBruto) {
    const nome = String(nomeBruto || "").trim().slice(0, 48);
    if (!nome) return;
    const chave = slugTopico(nome);
    if (!chave) return;
    if (!stats.tp || typeof stats.tp !== "object") stats.tp = {};
    if (!stats.tp[chave]) {
      stats.tp[chave] = {
        n: nome,
        s: 0,
        c: 0,
        d: 1,
        l: Math.floor(Date.now() / 1000),
        ld: chaveDia(),
      };
    } else {
      stats.tp[chave].n = nome;
    }
    topicoAtivo = chave;
    salvarTopicoAtivo(chave);
    gravarStatsLocal(stats);
    agendarSync(1000);
    renderizarTudo();
  }

  function alternarTopicoAtivo(chave) {
    topicoAtivo = topicoAtivo === chave ? "" : chave;
    salvarTopicoAtivo(topicoAtivo);
    renderizarTudo();
  }

  function removerTopico(chave) {
    if (!stats.tp || !stats.tp[chave]) return;
    delete stats.tp[chave];
    if (topicoAtivo === chave) {
      topicoAtivo = "";
      salvarTopicoAtivo("");
    }
    gravarStatsLocal(stats);
    agendarSync(1000);
    renderizarTudo();
  }

  // ─── Construção da UI (100% DOM seguro, sem innerHTML com dados externos) ─
  function el(tag, cls, texto) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (texto !== undefined) node.textContent = texto;
    return node;
  }

  function iconeTema() {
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
    path.setAttribute("d", "M7 1h2v3H7zm0 11h2v3H7zM1 7h3v2H1zm11 0h3v2h-3zM5 5h6v6H5z");
    svg.appendChild(path);
    return svg;
  }

  function iconeZen() {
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
    path.setAttribute("d", "M2 2h4v2H4v2H2zm8 0h4v4h-2V4h-2zM2 10h2v2h2v2H2zm10 0h2v4h-4v-2h2z");
    svg.appendChild(path);
    return svg;
  }

  // ─── Motor de backgrounds animados em pixel-art (Chuva e Aurora) ─────────
  const themeEngine = (() => {
    const W = 320, H = 180;
    let canvas = null;
    let ctx = null;
    let rafId = 0;
    let lastDraw = 0;
    let t0 = performance.now();
    const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Gerador determinístico para estrelas, prédios e montanhas consistentes
    const rng = seed => {
      let s = seed >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    // Dados pré-gerados: Chuva Noturna (overlay transparente sobre rain-night.webp)
    const rain = (() => {
      const r = rng(4219);
      // Matriz de Bayer 4×4 para halos pixelados autênticos (sem gradiente borrado)
      const BAYER4 = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
      ];
      // 3 camadas de profundidade (0 = distante/fino, 1 = médio, 2 = próximo/rápido)
      const drops = Array.from({ length: 165 }, (_, i) => {
        const layer = i < 75 ? 0 : i < 135 ? 1 : 2;
        return {
          layer,
          x: r() * (W + 60),
          y: r() * H,
          len: layer === 0 ? 3 + Math.floor(r() * 3) : layer === 1 ? 6 + Math.floor(r() * 5) : 9 + Math.floor(r() * 6),
          spd: layer === 0 ? 1.5 + r() * 0.9 : layer === 1 ? 2.6 + r() * 1.1 : 4.0 + r() * 1.4,
          alpha: layer === 0 ? 0.16 + r() * 0.14 : layer === 1 ? 0.28 + r() * 0.22 : 0.42 + r() * 0.26,
        };
      });
      // Respingos e ondas em poças nas pedras do primeiro plano
      const splashes = Array.from({ length: 28 }, () => {
        const sx = 24 + Math.floor(r() * (W - 48));
        const sy = H - 3 - Math.floor(r() * 36);
        return {
          x: sx,
          y: sy,
          warm: sx < 145 && r() < 0.72,
          age: r(),
          spd: 0.85 + r() * 0.7,
        };
      });
      // Névoa baixa deslizando suavemente pelo beco
      const mist = Array.from({ length: 10 }, () => ({
        x: r() * W,
        y: 118 + Math.floor(r() * 20),
        w: 32 + Math.floor(r() * 44),
        h: 4 + Math.floor(r() * 5),
        spd: 1.8 + r() * 2.4,
        alpha: 0.04 + r() * 0.05,
      }));
      // Janelas e lamparinas medidas diretamente em rain-night.webp (coords normalizadas 0..1)
      const lights = [
        // Esquerda: janela gótica 2º andar
        { u: 0.062, v: 0.413, uw: 0.034, vh: 0.112, glow: 0.048, kind: "win", ph: 0.5, spd: 1.7 },
        // Esquerda: janela do sótão (topo)
        { u: 0.180, v: 0.251, uw: 0.022, vh: 0.068, glow: 0.036, kind: "win", ph: 2.1, spd: 1.4 },
        // Esquerda: bay window superior
        { u: 0.186, v: 0.452, uw: 0.064, vh: 0.112, glow: 0.062, kind: "win", ph: 3.4, spd: 1.9 },
        // Esquerda: bay window térreo (livraria)
        { u: 0.179, v: 0.677, uw: 0.072, vh: 0.145, glow: 0.074, kind: "win", ph: 1.2, spd: 2.2 },
        // Esquerda: janelinha do telhado (dormer)
        { u: 0.274, v: 0.397, uw: 0.018, vh: 0.044, glow: 0.028, kind: "win", ph: 4.8, spd: 1.5 },
        // Lamparina da rua (primeiro plano)
        { u: 0.284, v: 0.532, uw: 0.024, vh: 0.042, glow: 0.072, kind: "lamp", ph: 0.9, spd: 2.8 },
        // Janela da loja ao lado da lamparina
        { u: 0.341, v: 0.714, uw: 0.026, vh: 0.064, glow: 0.042, kind: "win", ph: 5.3, spd: 1.8 },
        // Lamparina distante no beco
        { u: 0.405, v: 0.643, uw: 0.012, vh: 0.022, glow: 0.034, kind: "lamp", ph: 2.9, spd: 2.4 },
        // Direita: janela térrea iluminada perto da ponte
        { u: 0.805, v: 0.720, uw: 0.046, vh: 0.068, glow: 0.056, kind: "win", ph: 4.0, spd: 1.6 },
      ];
      // Reflexos cintilantes nas poças molhadas sob as luzes principais
      const puddles = [
        { u: 0.189, v: 0.913, uw: 0.052, vh: 0.050, ph: 1.1 },
        { u: 0.284, v: 0.875, uw: 0.036, vh: 0.045, ph: 2.6 },
        { u: 0.405, v: 0.825, uw: 0.022, vh: 0.030, ph: 4.2 },
      ];
      return { BAYER4, drops, splashes, mist, lights, puddles };
    })();

    // Mapeia coordenadas normalizadas (u, v) de rain-night.webp (1344×756,
    // background-size: cover; background-position: 50% 100%) para o canvas 320×180.
    function imgCoverTransform() {
      const vw = Math.max(1, window.innerWidth || W);
      const vh = Math.max(1, window.innerHeight || H);
      const imgAsp = 1344 / 756;
      const winAsp = vw / vh;
      let drawW, drawH, offX, offY;
      if (winAsp >= imgAsp) {
        drawW = vw;
        drawH = vw / imgAsp;
        offX = 0;
        offY = vh - drawH;
      } else {
        drawH = vh;
        drawW = vh * imgAsp;
        offX = (vw - drawW) / 2;
        offY = 0;
      }
      return {
        toX: u => ((offX + u * drawW) / vw) * W,
        toY: v => ((offY + v * drawH) / vh) * H,
        toW: uw => ((uw * drawW) / vw) * W,
        toH: vhN => ((vhN * drawH) / vh) * H,
      };
    }

    // Desenha um halo de luz pixelado com pontilhamento Bayer 4×4 (estética 16-bit)
    function drawPixelGlow(cx, cy, rx, ry, intensity, warmCore) {
      const x0 = Math.max(0, Math.floor(cx - rx));
      const x1 = Math.min(W - 1, Math.ceil(cx + rx));
      const y0 = Math.max(0, Math.floor(cy - ry));
      const y1 = Math.min(H - 1, Math.ceil(cy + ry));
      const B = rain.BAYER4;
      for (let py = y0; py <= y1; py++) {
        const dy = (py - cy) / ry;
        const dy2 = dy * dy;
        const brow = B[py & 3];
        for (let px = x0; px <= x1; px++) {
          const dx = (px - cx) / rx;
          const d2 = dx * dx + dy2;
          if (d2 >= 1) continue;
          const falloff = (1 - d2) * (1 - d2) * intensity;
          const thresh = (brow[px & 3] + 0.5) / 16;
          if (falloff * 1.45 < thresh * 0.42) continue;
          if (d2 < 0.18 && warmCore) {
            ctx.fillStyle = `rgba(255, 244, 206, ${Math.min(0.42, falloff * 0.85).toFixed(2)})`;
          } else if (d2 < 0.48) {
            ctx.fillStyle = `rgba(255, 204, 122, ${Math.min(0.28, falloff * 0.62).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(240, 152, 72, ${Math.min(0.16, falloff * 0.42).toFixed(2)})`;
          }
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }

    // Dados pré-gerados: Aurora Boreal (overlay transparente sobre aurora-night.webp)
    const aurora = (() => {
      const r = rng(9081);
      const stars = Array.from({ length: 42 }, () => ({
        u: 0.14 + r() * 0.74,
        v: 0.03 + r() * 0.38,
        phase: r() * 6.28,
        spd: 1.1 + r() * 2.4,
        big: r() < 0.22,
      }));
      const snow = Array.from({ length: 78 }, (_, i) => {
        const near = i >= 48;
        return {
          x: r() * W,
          y: r() * H,
          spd: near ? 0.38 + r() * 0.35 : 0.18 + r() * 0.22,
          drift: r() * 6.28,
          alpha: near ? 0.48 + r() * 0.38 : 0.22 + r() * 0.25,
        };
      });
      // Janelas da cabana e lanterna do píer medidas diretamente em aurora-night.webp
      const lights = [
        { u: 0.198, v: 0.648, uw: 0.015, vh: 0.036, glow: 0.032, kind: "win", ph: 0.7, spd: 1.6 },
        { u: 0.246, v: 0.648, uw: 0.015, vh: 0.036, glow: 0.034, kind: "win", ph: 2.3, spd: 1.9 },
        { u: 0.274, v: 0.553, uw: 0.012, vh: 0.026, glow: 0.028, kind: "win", ph: 4.1, spd: 1.5 },
        { u: 0.301, v: 0.646, uw: 0.015, vh: 0.034, glow: 0.032, kind: "win", ph: 1.4, spd: 2.1 },
        { u: 0.439, v: 0.712, uw: 0.012, vh: 0.022, glow: 0.044, kind: "lamp", ph: 3.0, spd: 2.6 },
      ];
      // Reflexos na água do lago (cabana + lanterna do píer)
      const reflections = [
        { u: 0.270, v: 0.875, uw: 0.088, vh: 0.055, ph: 1.0 },
        { u: 0.439, v: 0.885, uw: 0.018, vh: 0.048, ph: 2.8 },
      ];
      // Fumaça leve subindo da chaminé (u=0.203, v=0.445)
      const smoke = Array.from({ length: 12 }, (_, i) => ({
        age: i / 12,
        drift: (r() - 0.5) * 0.012,
        spd: 0.16 + r() * 0.08,
      }));
      return { stars, snow, lights, reflections, smoke };
    })();

    // Dados pré-gerados: Cidade Noturna (inspirada na arte de referência: árvore com coruja,
    // skyline urbano, lua crescente dourada, poste curvo e gato preto)
    const city = (() => {
      const r = rng(7331);
      const stars = Array.from({ length: 36 }, () => ({
        u: 0.14 + r() * 0.72,
        v: 0.03 + r() * 0.36,
        phase: r() * 6.28,
        spd: 1.0 + r() * 2.2,
        big: r() < 0.28,
      }));
      // Janelas douradas e azuis medidas em city-night.webp
      const windows = [
        { u: 0.226, v: 0.741, uw: 0.018, vh: 0.036, glow: 0.022, cool: false, ph: 0.4, spd: 1.5 },
        { u: 0.293, v: 0.661, uw: 0.014, vh: 0.046, glow: 0.022, cool: false, ph: 2.1, spd: 1.8 },
        { u: 0.335, v: 0.746, uw: 0.014, vh: 0.046, glow: 0.022, cool: false, ph: 3.5, spd: 1.4 },
        { u: 0.412, v: 0.788, uw: 0.010, vh: 0.044, glow: 0.020, cool: false, ph: 1.2, spd: 1.9 },
        { u: 0.467, v: 0.640, uw: 0.024, vh: 0.072, glow: 0.028, cool: false, ph: 4.3, spd: 1.6 },
        { u: 0.470, v: 0.759, uw: 0.016, vh: 0.048, glow: 0.022, cool: false, ph: 2.8, spd: 1.7 },
        { u: 0.536, v: 0.656, uw: 0.016, vh: 0.046, glow: 0.024, cool: false, ph: 0.9, spd: 1.5 },
        { u: 0.571, v: 0.754, uw: 0.010, vh: 0.026, glow: 0.018, cool: true, ph: 3.1, spd: 2.0 },
        { u: 0.640, v: 0.728, uw: 0.010, vh: 0.024, glow: 0.018, cool: false, ph: 5.0, spd: 1.4 },
        { u: 0.826, v: 0.632, uw: 0.010, vh: 0.024, glow: 0.018, cool: false, ph: 1.7, spd: 1.8 },
        { u: 0.872, v: 0.616, uw: 0.022, vh: 0.024, glow: 0.024, cool: false, ph: 4.0, spd: 1.6 },
        { u: 0.923, v: 0.720, uw: 0.016, vh: 0.036, glow: 0.022, cool: false, ph: 2.5, spd: 1.5 },
      ];
      return { stars, windows };
    })();

    function ensureCanvas() {
      if (canvas) return canvas;
      const host = document.querySelector(".pixel-container");
      if (!host) return null;
      canvas = document.createElement("canvas");
      canvas.className = "mk-theme-canvas";
      canvas.width = W;
      canvas.height = H;
      canvas.setAttribute("aria-hidden", "true");
      host.appendChild(canvas);
      ctx = canvas.getContext("2d");
      if (ctx) ctx.imageSmoothingEnabled = false;
      return canvas;
    }

    // Feixe cônico de luz pixelado descendo do poste (com Bayer dithering 4×4)
    function drawLampCone(cx, topY, height, topHalfW, botHalfW, intensity) {
      const y0 = Math.max(0, Math.floor(topY));
      const y1 = Math.min(H - 1, Math.ceil(topY + height));
      const B = rain.BAYER4;
      for (let py = y0; py <= y1; py++) {
        const fracY = (py - topY) / Math.max(1, height);
        const halfW = topHalfW + (botHalfW - topHalfW) * fracY;
        const vertFade = Math.pow(1 - fracY, 1.35);
        const x0 = Math.max(0, Math.floor(cx - halfW));
        const x1 = Math.min(W - 1, Math.ceil(cx + halfW));
        const brow = B[py & 3];
        for (let px = x0; px <= x1; px++) {
          const edge = Math.abs(px - cx) / Math.max(1, halfW);
          if (edge >= 1) continue;
          const horizFade = 1 - edge * edge;
          const val = vertFade * horizFade * intensity;
          const thresh = (brow[px & 3] + 0.5) / 16;
          if (val * 1.55 < thresh * 0.45) continue;
          ctx.fillStyle = fracY < 0.28
            ? `rgba(255, 232, 174, ${Math.min(0.28, val * 0.65).toFixed(2)})`
            : `rgba(245, 185, 113, ${Math.min(0.18, val * 0.48).toFixed(2)})`;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }

    function drawRain(sec, dt) {
      ctx.clearRect(0, 0, W, H);
      const map = imgCoverTransform();

      // Brilho atmosférico bem sutil nas nuvens a cada ~23s (relâmpago distante)
      const cyc = sec % 23;
      if (cyc > 22.35 && cyc < 22.85) {
        const pulse = Math.sin(((cyc - 22.35) / 0.5) * Math.PI);
        ctx.fillStyle = `rgba(176, 198, 255, ${(pulse * 0.055).toFixed(3)})`;
        ctx.fillRect(0, 0, W, Math.round(H * 0.55));
      }

      // Efeitos de iluminação pixelada (Bayer dithering + cintilação de lareira/vela)
      // em todas as janelas e lamparinas de rain-night.webp
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const l of rain.lights) {
        const cx = map.toX(l.u);
        const cy = map.toY(l.v);
        if (cx < -30 || cx > W + 30 || cy < -30 || cy > H + 30) continue;

        // Oscilação orgânica suave (fogo de lareira / filamento quente)
        const wave = 0.55
          + 0.24 * Math.sin(sec * l.spd + l.ph)
          + 0.14 * Math.sin(sec * (l.spd * 2.35) + l.ph * 1.9)
          + 0.07 * Math.sin(sec * (l.spd * 5.1) + l.ph * 0.7);
        const rx = Math.max(4, map.toW(l.uw * 0.72 + l.glow));
        const ry = Math.max(4, map.toH(l.vh * 0.72 + l.glow * 1.25));
        const intensidade = (l.kind === "lamp" ? 0.82 : 0.48) * wave;
        drawPixelGlow(cx, cy, rx, ry, intensidade, l.kind === "lamp" || wave > 0.7);

        if (l.kind === "lamp") {
          // Feixe cônico de luz pixelado descendo do poste sobre a chuva e o chão
          const coneH = Math.max(14, map.toH(l.glow * 4.4));
          const topW = Math.max(2, map.toW(l.uw * 0.7));
          const botW = Math.max(10, map.toW(l.glow * 1.35));
          drawLampCone(cx, cy + map.toH(l.vh * 0.35), coneH, topW, botW, 0.52 * wave);

          // Brilho em cruz pixelada no vidro da lanterna do poste
          const arm = Math.max(3, Math.round(map.toW(l.glow * 0.65) * (0.85 + 0.25 * wave)));
          const xi = Math.round(cx), yi = Math.round(cy);
          ctx.fillStyle = `rgba(255, 248, 220, ${(0.55 * wave).toFixed(2)})`;
          ctx.fillRect(xi - 1, yi - 1, 3, 3);
          for (let d = 2; d <= arm; d++) {
            const a = (1 - d / (arm + 1)) * 0.45 * wave;
            ctx.fillStyle = `rgba(255, 224, 152, ${a.toFixed(2)})`;
            ctx.fillRect(xi - d, yi, 1, 1);
            ctx.fillRect(xi + d, yi, 1, 1);
            ctx.fillRect(xi, yi - Math.round(d * 0.75), 1, 1);
            ctx.fillRect(xi, yi + Math.round(d * 0.75), 1, 1);
          }

          // Partículas douradas de névoa/chuva iluminadas dentro do cone do poste
          for (let m = 0; m < 7; m++) {
            const prog = (sec * (0.35 + (m % 3) * 0.14) + m * 0.37 + l.ph) % 1;
            const my = Math.round(cy + 2 + prog * coneH * 0.85);
            const spread = topW + (botW - topW) * prog;
            const mx = Math.round(cx + Math.sin(sec * 1.4 + m * 2.9) * spread * 0.55);
            const ma = Math.sin(prog * Math.PI) * 0.62 * wave;
            ctx.fillStyle = `rgba(255, 238, 188, ${ma.toFixed(2)})`;
            ctx.fillRect(mx, my, 1, 1);
          }
        }

        // Pontos de brilho pixelados 1×1 cintilando dentro do vidro da janela
        const bw = Math.max(2, map.toW(l.uw));
        const bh = Math.max(2, map.toH(l.vh));
        const sparkCount = l.kind === "lamp" ? 3 : 4;
        for (let k = 0; k < sparkCount; k++) {
          const sWave = Math.sin(sec * (l.spd * 1.8 + k * 0.7) + l.ph + k * 2.1);
          if (sWave < 0.35) continue;
          const ox = Math.sin(l.ph * 3.1 + k * 4.7) * (bw * 0.34);
          const oy = Math.cos(l.ph * 2.3 + k * 3.9) * (bh * 0.34);
          ctx.fillStyle = `rgba(255, 246, 214, ${((sWave - 0.35) * 0.55).toFixed(2)})`;
          ctx.fillRect(Math.round(cx + ox), Math.round(cy + oy), 1, 1);
        }
      }

      // Reflexos dourados pixelados tremulando nas poças molhadas
      for (const pd of rain.puddles) {
        const px = map.toX(pd.u);
        const py = map.toY(pd.v);
        const pw = Math.max(4, map.toW(pd.uw));
        const ph = Math.max(3, map.toH(pd.vh));
        for (let k = 0; k < 6; k++) {
          const shimmer = 0.5 + 0.5 * Math.sin(sec * (2.8 + k * 0.55) + pd.ph + k * 1.7);
          if (shimmer < 0.45) continue;
          const rx = Math.round(px + (Math.sin(k * 7.3 + pd.ph) * 0.45) * pw);
          const ry = Math.round(py + ((k / 6) - 0.5) * ph);
          const rw = 2 + Math.floor(shimmer * 4);
          ctx.fillStyle = `rgba(255, 216, 145, ${((shimmer - 0.45) * 0.48).toFixed(2)})`;
          ctx.fillRect(rx - Math.floor(rw / 2), ry, rw, 1);
        }
      }
      ctx.restore();

      // Névoa baixa correndo devagar pelo beco
      for (const m of rain.mist) {
        if (dt > 0) {
          m.x += m.spd * dt;
          if (m.x > W + 10) m.x = -m.w - 10;
        }
        ctx.fillStyle = `rgba(165, 186, 232, ${m.alpha.toFixed(3)})`;
        ctx.fillRect(Math.round(m.x), m.y, m.w, m.h);
      }

      // Respingos e anéis em pixel-art nas poças das pedras
      for (const sp of rain.splashes) {
        if (dt > 0) sp.age = (sp.age + dt * sp.spd) % 1;
        const rad = Math.floor(sp.age * 5);
        const a = (1 - sp.age) * 0.52;
        ctx.fillStyle = sp.warm
          ? `rgba(255, 214, 145, ${a.toFixed(2)})`
          : `rgba(186, 206, 255, ${a.toFixed(2)})`;
        if (rad === 0) {
          ctx.fillRect(sp.x, sp.y - 1, 1, 2);
        } else {
          ctx.fillRect(sp.x - rad, sp.y, 1, 1);
          ctx.fillRect(sp.x + rad, sp.y, 1, 1);
          if (rad >= 2) {
            ctx.fillRect(sp.x - rad + 1, sp.y - 1, 1, 1);
            ctx.fillRect(sp.x + rad - 1, sp.y - 1, 1, 1);
          }
        }
      }

      // 3 camadas de chuva inclinada em pixel-art
      const lampX = map.toX(0.284), lampY = map.toY(0.532);
      const rightWinX = map.toX(0.805), rightWinY = map.toY(0.720);
      for (const d of rain.drops) {
        if (dt > 0) {
          d.x -= d.spd * 0.34 * (dt * 60);
          d.y += d.spd * (dt * 60);
          if (d.y > H) { d.y = -d.len; d.x = Math.random() * (W + 60); }
          if (d.x < -12) d.x = W + 24;
        }
        const xi = Math.round(d.x), yi = Math.round(d.y);
        const pertoLuz = (Math.abs(xi - lampX) < 42 && Math.abs(yi - lampY) < 45)
          || (Math.abs(xi - rightWinX) < 22 && Math.abs(yi - rightWinY) < 24);
        ctx.fillStyle = pertoLuz
          ? `rgba(255, 226, 178, ${(d.alpha * 0.95).toFixed(2)})`
          : `rgba(196, 216, 255, ${d.alpha.toFixed(2)})`;
        for (let k = 0; k < d.len; k++) {
          ctx.fillRect(xi - Math.floor(k * 0.34), yi + k, 1, 1);
        }
      }
    }

    function drawAurora(sec, dt) {
      ctx.clearRect(0, 0, W, H);
      const map = imgCoverTransform();
      const B = rain.BAYER4;

      // 1) Cortinas vivas de aurora boreal no céu aberto sobre o fiorde (com Bayer dithering)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ax0 = Math.max(0, Math.floor(map.toX(0.18)));
      const ax1 = Math.min(W - 1, Math.ceil(map.toX(0.84)));
      const skyBottom = map.toY(0.50);
      for (let x = ax0; x <= ax1; x += 2) {
        const uNorm = (x - ax0) / Math.max(1, ax1 - ax0);
        // Envoltória suave nas bordas (some atrás dos pinheiros das laterais)
        const envX = Math.sin(uNorm * Math.PI);
        const wave1 = Math.sin(uNorm * 8.2 + sec * 0.48) * 14 + Math.cos(uNorm * 15.0 - sec * 0.32) * 5;
        const topY = Math.round(map.toY(0.10) + wave1);
        const ribbonH = Math.round(map.toH(0.24) + Math.sin(uNorm * 11.0 + sec * 0.72) * 10);
        const shimmer = (0.55 + 0.45 * Math.sin(uNorm * 9.5 + sec * 0.65)) * envX;
        if (shimmer < 0.08) continue;

        for (let k = 0; k < ribbonH; k += 2) {
          const py = topY + k;
          if (py < 0 || py > skyBottom) continue;
          const frac = k / Math.max(1, ribbonH);
          const fade = Math.pow(Math.sin(frac * Math.PI), 1.25) * shimmer * 0.38;
          const thresh = (B[py & 3][x & 3] + 0.5) / 16;
          if (fade * 2.2 < thresh * 0.45) continue;
          if (frac > 0.62) ctx.fillStyle = `rgba(74, 222, 128, ${fade.toFixed(2)})`;
          else if (frac > 0.28) ctx.fillStyle = `rgba(56, 189, 248, ${(fade * 0.88).toFixed(2)})`;
          else ctx.fillStyle = `rgba(167, 139, 250, ${(fade * 0.68).toFixed(2)})`;
          ctx.fillRect(x, py, 2, 2);
        }

        // Segunda faixa mais alta e sutil
        const wave2 = Math.sin(uNorm * 6.0 - sec * 0.38 + 1.8) * 10;
        const top2 = Math.round(map.toY(0.06) + wave2);
        const h2 = Math.round(map.toH(0.14));
        for (let k = 0; k < h2; k += 2) {
          const py = top2 + k;
          if (py < 0 || py > skyBottom) continue;
          const fade2 = Math.sin((k / Math.max(1, h2)) * Math.PI) * envX * 0.16;
          const thresh = (B[py & 3][x & 3] + 0.5) / 16;
          if (fade2 * 2.6 < thresh * 0.45) continue;
          ctx.fillStyle = `rgba(94, 234, 212, ${fade2.toFixed(2)})`;
          ctx.fillRect(x, py, 2, 2);
        }
      }

      // 2) Reflexo verde-ciano suave da aurora ondulando na água do lago
      const lx0 = Math.max(0, Math.floor(map.toX(0.47)));
      const lx1 = Math.min(W - 1, Math.ceil(map.toX(0.74)));
      const ly0 = Math.max(0, Math.floor(map.toY(0.68)));
      const ly1 = Math.min(H - 1, Math.ceil(map.toY(0.89)));
      for (let py = ly0; py <= ly1; py += 3) {
        const fy = (py - ly0) / Math.max(1, ly1 - ly0);
        const wSpan = (lx1 - lx0) * (1 - fy * 0.35);
        const cxL = (lx0 + lx1) / 2 + Math.sin(sec * 1.1 + py * 0.35) * 6;
        const rx0 = Math.round(cxL - wSpan * 0.35);
        const rw = Math.max(4, Math.round(wSpan * (0.25 + 0.25 * Math.sin(sec * 0.9 + py * 0.5))));
        const aL = (1 - fy * 0.6) * (0.07 + 0.05 * Math.sin(sec * 1.4 + py * 0.4));
        ctx.fillStyle = (py % 6 === 0)
          ? `rgba(74, 222, 128, ${aL.toFixed(3)})`
          : `rgba(94, 234, 212, ${aL.toFixed(3)})`;
        ctx.fillRect(rx0, py, rw, 1);
      }

      // 3) Estrelas cintilantes extras no céu polar
      for (const st of aurora.stars) {
        const sx = Math.round(map.toX(st.u));
        const sy = Math.round(map.toY(st.v));
        const lum = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(sec * st.spd + st.phase));
        ctx.fillStyle = `rgba(224, 248, 255, ${lum.toFixed(2)})`;
        ctx.fillRect(sx, sy, 1, 1);
        if (st.big && lum > 0.72) {
          ctx.fillStyle = `rgba(186, 230, 253, ${(lum * 0.38).toFixed(2)})`;
          ctx.fillRect(sx - 1, sy, 1, 1);
          ctx.fillRect(sx + 1, sy, 1, 1);
          ctx.fillRect(sx, sy - 1, 1, 1);
          ctx.fillRect(sx, sy + 1, 1, 1);
        }
      }

      // 4) Iluminação pixelada nas janelas da cabana e na lanterna do píer
      for (const l of aurora.lights) {
        const cx = map.toX(l.u);
        const cy = map.toY(l.v);
        if (cx < -30 || cx > W + 30 || cy < -30 || cy > H + 30) continue;
        const wave = 0.56
          + 0.24 * Math.sin(sec * l.spd + l.ph)
          + 0.14 * Math.sin(sec * (l.spd * 2.2) + l.ph * 1.7)
          + 0.06 * Math.sin(sec * (l.spd * 4.8) + l.ph);
        const rx = Math.max(3, map.toW(l.uw * 0.8 + l.glow));
        const ry = Math.max(3, map.toH(l.vh * 0.8 + l.glow * 1.2));
        drawPixelGlow(cx, cy, rx, ry, (l.kind === "lamp" ? 0.78 : 0.50) * wave, true);

        if (l.kind === "lamp") {
          const coneH = Math.max(10, map.toH(0.11));
          drawLampCone(cx, cy + 2, coneH, 2, Math.max(7, map.toW(0.036)), 0.45 * wave);
          const xi = Math.round(cx), yi = Math.round(cy);
          ctx.fillStyle = `rgba(255, 246, 215, ${(0.55 * wave).toFixed(2)})`;
          ctx.fillRect(xi - 1, yi, 3, 1);
          ctx.fillRect(xi, yi - 1, 1, 3);
        }
      }

      // 5) Reflexos quentes tremulando na água sob a cabana e a lanterna
      for (const rf of aurora.reflections) {
        const rx = map.toX(rf.u);
        const ry = map.toY(rf.v);
        const rw = Math.max(4, map.toW(rf.uw));
        const rh = Math.max(3, map.toH(rf.vh));
        for (let k = 0; k < 5; k++) {
          const sh = 0.5 + 0.5 * Math.sin(sec * (2.4 + k * 0.5) + rf.ph + k * 1.6);
          if (sh < 0.45) continue;
          const px = Math.round(rx + Math.sin(k * 6.1 + rf.ph) * rw * 0.42);
          const py = Math.round(ry + ((k / 5) - 0.5) * rh);
          const segW = 2 + Math.floor(sh * 4);
          ctx.fillStyle = `rgba(255, 214, 142, ${((sh - 0.45) * 0.46).toFixed(2)})`;
          ctx.fillRect(px - Math.floor(segW / 2), py, segW, 1);
        }
      }
      ctx.restore();

      // 6) Fumaça pixelada subindo da chaminé da cabana
      const chX = map.toX(0.203), chY = map.toY(0.445);
      for (const p of aurora.smoke) {
        if (dt > 0) p.age = (p.age + dt * p.spd) % 1;
        const sx = Math.round(chX - p.age * 10 + Math.sin(sec * 1.2 + p.age * 6) * 2.5);
        const sy = Math.round(chY - p.age * 24);
        const sz = p.age < 0.4 ? 2 : 3;
        const a = Math.sin(p.age * Math.PI) * 0.24;
        ctx.fillStyle = `rgba(186, 214, 232, ${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, sz, sz);
      }

      // 7) Neve pixelada caindo suavemente
      for (const fl of aurora.snow) {
        if (dt > 0) {
          fl.y += fl.spd * (dt * 60);
          fl.x += Math.sin(sec * 0.85 + fl.drift) * 0.16 * (dt * 60);
          if (fl.y > H) { fl.y = -2; fl.x = Math.random() * W; }
          if (fl.x < 0) fl.x = W - 1;
          if (fl.x >= W) fl.x = 0;
        }
        ctx.fillStyle = `rgba(224, 247, 255, ${fl.alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(fl.x), Math.round(fl.y), 1, 1);
      }
    }

    function drawCity(sec, _dt) {
      ctx.clearRect(0, 0, W, H);
      const map = imgCoverTransform();
      const B = rain.BAYER4;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1) Halo dourado pixelado (Bayer 4×4) na lua crescente (u=0.799, v=0.172)
      const mx = map.toX(0.799), my = map.toY(0.172);
      const mrx = Math.max(18, map.toW(0.095)), mry = Math.max(18, map.toH(0.165));
      const moonPulse = 0.28 + 0.07 * Math.sin(sec * 0.75);
      drawPixelGlow(mx, my, mrx, mry, moonPulse, false);

      // 2) Estrelas em cruz pixelada cintilando no céu azul-noite
      for (const st of city.stars) {
        const sx = Math.round(map.toX(st.u));
        const sy = Math.round(map.toY(st.v));
        const lum = 0.22 + 0.65 * (0.5 + 0.5 * Math.sin(sec * st.spd + st.phase));
        ctx.fillStyle = `rgba(254, 249, 195, ${lum.toFixed(2)})`;
        ctx.fillRect(sx, sy, 1, 1);
        if (st.big && lum > 0.62) {
          ctx.fillStyle = `rgba(186, 230, 253, ${(lum * 0.45).toFixed(2)})`;
          ctx.fillRect(sx - 1, sy, 1, 1);
          ctx.fillRect(sx + 1, sy, 1, 1);
          ctx.fillRect(sx, sy - 1, 1, 1);
          ctx.fillRect(sx, sy + 1, 1, 1);
        }
      }

      // 3) Iluminação pixelada nas janelas do skyline (douradas e azuis)
      for (const w of city.windows) {
        const cx = map.toX(w.u);
        const cy = map.toY(w.v);
        if (cx < -20 || cx > W + 20 || cy < -20 || cy > H + 20) continue;
        const wave = 0.55
          + 0.25 * Math.sin(sec * w.spd + w.ph)
          + 0.14 * Math.sin(sec * (w.spd * 2.1) + w.ph * 1.6);
        const rx = Math.max(3, map.toW(w.uw * 0.8 + w.glow));
        const ry = Math.max(3, map.toH(w.vh * 0.8 + w.glow * 1.2));
        if (w.cool) {
          const wx0 = Math.max(0, Math.floor(cx - rx)), wx1 = Math.min(W - 1, Math.ceil(cx + rx));
          const wy0 = Math.max(0, Math.floor(cy - ry)), wy1 = Math.min(H - 1, Math.ceil(cy + ry));
          for (let py = wy0; py <= wy1; py++) {
            const dy = (py - cy) / ry;
            const brow = B[py & 3];
            for (let px = wx0; px <= wx1; px++) {
              const dx = (px - cx) / rx;
              const d2 = dx * dx + dy * dy;
              if (d2 >= 1) continue;
              const fall = (1 - d2) * (1 - d2) * 0.46 * wave;
              if (fall * 1.6 < ((brow[px & 3] + 0.5) / 16) * 0.42) continue;
              ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(0.32, fall * 0.7).toFixed(2)})`;
              ctx.fillRect(px, py, 1, 1);
            }
          }
        } else {
          drawPixelGlow(cx, cy, rx, ry, 0.44 * wave, wave > 0.72);
        }
      }

      // 4) Poste curvo na estrada (u=0.695, v=0.608): halo + feixe cônico pixelado + mariposas douradas
      const lx = map.toX(0.695), ly = map.toY(0.608);
      const lampWave = 0.65 + 0.2 * Math.sin(sec * 2.4 + 0.8) + 0.1 * Math.sin(sec * 5.7);
      drawPixelGlow(lx, ly, Math.max(8, map.toW(0.042)), Math.max(8, map.toH(0.068)), 0.72 * lampWave, true);
      const coneH = Math.max(22, map.toH(0.245));
      drawLampCone(lx + map.toW(0.008), ly + 2, coneH, Math.max(3, map.toW(0.012)), Math.max(16, map.toW(0.056)), 0.44 * lampWave);

      // Partículas / mariposas pixeladas orbitando a luz do poste
      for (let m = 0; m < 6; m++) {
        const ang = sec * (1.2 + (m % 3) * 0.45) + m * 1.4;
        const radX = 3 + (m % 3) * 3.5;
        const radY = 2 + (m % 2) * 3;
        const mxP = Math.round(lx + Math.cos(ang) * radX);
        const myP = Math.round(ly + 5 + Math.sin(ang * 1.3) * radY + (m % 3) * 5);
        const aP = 0.45 + 0.4 * Math.sin(sec * 4.2 + m * 2.1);
        ctx.fillStyle = `rgba(254, 240, 138, ${aP.toFixed(2)})`;
        ctx.fillRect(mxP, myP, 1, 1);
      }

      // 5) Brilho suave nos olhos dourados da coruja (u=0.225, v=0.288) e do gato (u=0.903, v=0.825)
      const owlBlink = (sec % 5.6) > 5.42;
      const catBlink = ((sec + 2.4) % 6.8) > 6.62;
      if (!owlBlink) {
        drawPixelGlow(map.toX(0.225), map.toY(0.288), Math.max(4, map.toW(0.018)), Math.max(3, map.toH(0.022)), 0.34, true);
      }
      if (!catBlink) {
        drawPixelGlow(map.toX(0.903), map.toY(0.825), Math.max(5, map.toW(0.024)), Math.max(3, map.toH(0.022)), 0.36, true);
      }
      ctx.restore();

      // Pálpebra escura rápida quando a coruja ou o gato piscam
      if (owlBlink) {
        ctx.fillStyle = "#080b1e";
        const ox = Math.round(map.toX(0.225)), oy = Math.round(map.toY(0.288));
        ctx.fillRect(ox - Math.max(2, Math.round(map.toW(0.012))), oy - 1, Math.max(5, Math.round(map.toW(0.024))), 3);
      }
      if (catBlink) {
        ctx.fillStyle = "#080b1e";
        const cx1 = Math.round(map.toX(0.891)), cx2 = Math.round(map.toX(0.915)), cyG = Math.round(map.toY(0.825));
        ctx.fillRect(cx1 - 2, cyG - 1, 4, 3);
        ctx.fillRect(cx2 - 2, cyG - 1, 4, 3);
      }
    }

    function tick(now) {
      if (temaAtual === "forest") { stop(); return; }
      if (document.visibilityState !== "visible") {
        rafId = requestAnimationFrame(tick);
        return;
      }
      // 24 FPS para estética pixel-art suave e baixo uso de CPU
      const elapsed = now - lastDraw;
      if (elapsed >= 40) {
        const dt = reduceMotion() ? 0 : Math.min(0.1, elapsed / 1000);
        lastDraw = now;
        const sec = (now - t0) / 1000;
        if (ctx) {
          if (temaAtual === "rain") drawRain(sec, dt);
          else if (temaAtual === "aurora") drawAurora(sec, dt);
          else if (temaAtual === "city") drawCity(sec, dt);
        }
      }
      if (!reduceMotion()) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function start() {
      stop();
      if (temaAtual === "forest") return;
      if (!ensureCanvas() || !ctx) return;
      lastDraw = 0;
      const sec = (performance.now() - t0) / 1000;
      if (temaAtual === "rain") drawRain(sec, 0);
      else if (temaAtual === "aurora") drawAurora(sec, 0);
      else if (temaAtual === "city") drawCity(sec, 0);
      if (!reduceMotion()) rafId = requestAnimationFrame(tick);
    }

    function stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    }

    return { start, stop };
  })();

  function nomeTema(tm) {
    if (tm === "rain") return t("Chuva", "Rain");
    if (tm === "aurora") return t("Aurora", "Aurora");
    if (tm === "city") return t("Cidade", "City");
    return t("Floresta", "Forest");
  }

  function precarregarTema(tm) {
    const src = TEMA_IMGS[tm];
    if (!src || temasCarregados.has(tm)) return Promise.resolve();
    return new Promise(resolve => {
      const img = new Image();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        temasCarregados.add(tm);
        resolve();
      };
      img.onload = finish;
      img.onerror = finish;
      setTimeout(finish, 900);
      img.src = src;
    });
  }

  let trocaTemaSeq = 0;

  function aplicarTema(tm, sincronizar = true) {
    const alvo = TEMAS.includes(tm) ? tm : "forest";
    const mudou = alvo !== temaAtual && Boolean(document.documentElement.dataset.brailaTheme);
    temaAtual = alvo;
    salvarTemaLocal(temaAtual);
    if (ui.themeTxt) ui.themeTxt.textContent = nomeTema(temaAtual);
    if (ui.themeBtn) {
      const prox = TEMAS[(TEMAS.indexOf(temaAtual) + 1) % TEMAS.length];
      ui.themeBtn.title = t(`Tema: ${nomeTema(temaAtual)} · próximo: ${nomeTema(prox)} (T)`, `Theme: ${nomeTema(temaAtual)} · next: ${nomeTema(prox)} (T)`);
    }
    if (ui.themeBtns) {
      for (const b of ui.themeBtns) b.setAttribute("aria-pressed", String(b.dataset.tema === temaAtual));
    }

    const seq = ++trocaTemaSeq;
    const aplicarVisual = () => {
      if (seq !== trocaTemaSeq) return;
      const bg = document.querySelector(".pixel-container");
      const metaCor = document.querySelector('meta[name="theme-color"]');
      if (metaCor && TEMA_CORES[alvo]) metaCor.setAttribute("content", TEMA_CORES[alvo]);
      const concluir = () => {
        if (seq !== trocaTemaSeq) return;
        document.documentElement.dataset.brailaTheme = alvo;
        if (alvo === "forest") themeEngine.stop();
        else themeEngine.start();
        if (bg) requestAnimationFrame(() => bg.classList.remove("is-fading"));
        // Pré-carrega o próximo tema em segundo plano para a próxima troca ser instantânea
        const prox = TEMAS[(TEMAS.indexOf(alvo) + 1) % TEMAS.length];
        setTimeout(() => precarregarTema(prox), 1200);
      };
      if (mudou && bg) {
        bg.classList.add("is-fading");
        setTimeout(concluir, 120);
      } else {
        concluir();
      }
    };

    if (mudou) precarregarTema(alvo).then(aplicarVisual);
    else aplicarVisual();

    if (sincronizar) agendarSync(1200);
  }

  function atualizarBarraZen() {
    if (!ui.zenBarFill || !ui.zenBar) return;
    const tm = lerTimerLocal();
    const totalMs = (emPausa ? tm.breakTimeMin : tm.studyTimeMin) * 60000;
    const remMs = lerRestanteMsDOM();
    const frac = totalMs > 0 ? Math.max(0, Math.min(100, ((totalMs - remMs) / totalMs) * 100)) : 0;
    ui.zenBar.classList.toggle("is-break", emPausa);
    ui.zenBarFill.style.width = `${frac.toFixed(1)}%`;
  }

  function alternarZen(forcar) {
    modoZen = typeof forcar === "boolean" ? forcar : !modoZen;
    document.documentElement.dataset.brailaZen = modoZen ? "1" : "0";
    if (modoZen) atualizarBarraZen();
    if (ui.zenBtn) {
      ui.zenBtn.setAttribute("aria-pressed", String(modoZen));
      ui.zenBtn.classList.toggle("is-on", modoZen);
      ui.zenBtn.title = modoZen ? t("Sair do modo Zen (Z)", "Exit Zen mode (Z)") : t("Modo Zen — tela limpa (Z)", "Zen mode — distraction-free (Z)");
    }
  }

  function definirMetaFoco(min) {
    metaFocoMin = salvarMetaFocoLocal(min);
    renderizarTudo();
    agendarSync(800);
  }

  // Localiza os rótulos fixos em inglês do bundle original quando o navegador está em PT
  function localizarInterfaceBase() {
    if (!PT) return;
    document.documentElement.lang = "pt-BR";
    const h2 = document.getElementById("settings-heading");
    if (h2) h2.textContent = "Ajustes do timer";
    const lblStudy = document.querySelector('label[for="study-time"]');
    if (lblStudy) lblStudy.textContent = "Tempo de estudo";
    const lblBreak = document.querySelector('label[for="break-time"]');
    if (lblBreak) lblBreak.textContent = "Tempo de pausa";

    const btnMap = {
      start: ["Iniciar / pausar (Espaço)", "Iniciar timer"],
      stop: ["Parar", "Parar timer"],
      reset: ["Zerar timer e ciclos (R)", "Zerar timer e ciclos"],
      mute: ["Silenciar alarme (M)", "Silenciar som"],
      notify: ["Notificações na área de trabalho", "Ativar notificações"],
    };
    for (const [id, [ttl, aria]] of Object.entries(btnMap)) {
      const b = document.getElementById(id);
      if (!b) continue;
      b.title = ttl;
      b.setAttribute("aria-label", aria);
    }

    const traduzirFase = elLabel => {
      if (!elLabel) return;
      const txt = (elLabel.textContent || "").trim();
      if (txt === "Study Session") elLabel.textContent = "Sessão de estudo";
      else if (txt === "Break Time") elLabel.textContent = "Hora da pausa";
      else if (txt === "Paused") elLabel.textContent = "Pausado";
    };
    const traduzirCiclos = elCyc => {
      if (!elCyc) return;
      const m = (elCyc.textContent || "").match(/Completed cycles:\s*(\d+)/i);
      if (m) elCyc.textContent = `Ciclos concluídos: ${m[1]}`;
    };

    const phaseLbl = document.querySelector("#phase .phase-label");
    const cyclesEl = document.getElementById("cycles");
    traduzirFase(phaseLbl);
    traduzirCiclos(cyclesEl);

    if (phaseLbl) {
      new MutationObserver(() => traduzirFase(phaseLbl))
        .observe(phaseLbl, { childList: true, characterData: true, subtree: true });
    }
    if (cyclesEl) {
      new MutationObserver(() => traduzirCiclos(cyclesEl))
        .observe(cyclesEl, { childList: true, characterData: true, subtree: true });
    }
  }

  function proximoTema() {
    const idx = TEMAS.indexOf(temaAtual);
    aplicarTema(TEMAS[(idx + 1) % TEMAS.length], true);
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
    // 1. HUD superior direita (conta + tema + botão Estatísticas)
    const hud = el("div", "mk-hud");
    hud.setAttribute("role", "region");
    hud.setAttribute("aria-label", t("Conta e estatísticas", "Account and statistics"));

    const contaLink = el("a", "mk-hud__pill");
    contaLink.href = URL_CONTA;
    const dot = el("span", "mk-hud__dot");
    dot.setAttribute("aria-hidden", "true");
    const userTxt = el("span", "mk-hud__user", t("Entrar", "Sign in"));
    contaLink.append(dot, userTxt);

    const themeBtn = el("button", "mk-hud__theme-btn");
    themeBtn.type = "button";
    const themeTxt = el("span", "", nomeTema(temaAtual));
    themeBtn.append(iconeTema(), themeTxt);
    themeBtn.addEventListener("click", proximoTema);

    const zenBtn = el("button", "mk-hud__ico-btn");
    zenBtn.type = "button";
    zenBtn.setAttribute("aria-pressed", "false");
    zenBtn.setAttribute("aria-label", t("Modo Zen", "Zen mode"));
    zenBtn.title = t("Modo Zen — tela limpa (Z)", "Zen mode — distraction-free (Z)");
    zenBtn.appendChild(iconeZen());
    zenBtn.addEventListener("click", () => alternarZen());

    const statsBtn = el("button", "mk-hud__stats-btn");
    statsBtn.type = "button";
    statsBtn.setAttribute("aria-expanded", "false");
    statsBtn.setAttribute("aria-controls", "mk-braila-drawer");
    statsBtn.title = t("Estatísticas de foco (S)", "Focus statistics (S)");
    const badgeHoje = el("span", "mk-hud__badge", "0m");
    statsBtn.append(iconeBarras(), el("span", "", t("Estatísticas", "Stats")), badgeHoje);
    statsBtn.addEventListener("click", () => alternarDrawer());

    hud.append(contaLink, themeBtn, zenBtn, statsBtn);
    document.body.prepend(hud);

    // Barra pixelada de progresso abaixo do relógio (exibida no Modo Zen)
    const timerEl = document.getElementById("timer");
    const zenBar = el("div", "mk-zen-bar");
    zenBar.setAttribute("aria-hidden", "true");
    const zenBarFill = el("span", "mk-zen-bar__fill");
    zenBar.appendChild(zenBarFill);
    if (timerEl) timerEl.after(zenBar);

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
    const topicChip = el("button", "mk-topic-chip");
    topicChip.type = "button";
    topicChip.title = t("Escolher ou criar tópico de estudo", "Pick or create a study topic");
    topicChip.addEventListener("click", () => {
      alternarDrawer(true);
      setTimeout(() => ui.topicInput && ui.topicInput.focus(), 280);
    });

    if (cyclesEl && cyclesEl.parentNode) {
      cyclesEl.after(liveStrip, topicChip);
    }

    // Presets rápidos + seletor de tema dentro do cartão Timer Settings
    const settingsBox = document.querySelector(".settings");
    const themeBtns = [];
    const presetBtns = [];
    const studySlider = document.getElementById("study-time");
    const breakSlider = document.getElementById("break-time");

    const atualizarPresetsAtivos = () => {
      if (!studySlider || !breakSlider) return;
      const sv = Number(studySlider.value);
      const bv = Number(breakSlider.value);
      for (const b of presetBtns) {
        const match = Number(b.dataset.study) === sv && Number(b.dataset.brk) === bv;
        b.setAttribute("aria-pressed", String(match));
      }
    };

    if (settingsBox) {
      // Presets rápidos (25/5, 50/10, 60/15) logo abaixo do título
      const heading = settingsBox.querySelector("h2");
      const presetBar = el("div", "mk-presets");
      presetBar.setAttribute("role", "group");
      presetBar.setAttribute("aria-label", t("Predefinições rápidas", "Quick presets"));
      for (const pr of PRESETS) {
        const b = el("button", "mk-presets__btn", pr.label);
        b.type = "button";
        b.dataset.study = String(pr.study);
        b.dataset.brk = String(pr.brk);
        b.setAttribute("aria-pressed", "false");
        b.title = t(`${pr.study} min estudo · ${pr.brk} min pausa`, `${pr.study} min study · ${pr.brk} min break`);
        b.addEventListener("click", () => {
          if (studySlider) {
            studySlider.value = String(pr.study);
            studySlider.dispatchEvent(new Event("input", { bubbles: true }));
            studySlider.dispatchEvent(new Event("change", { bubbles: true }));
          }
          if (breakSlider) {
            breakSlider.value = String(pr.brk);
            breakSlider.dispatchEvent(new Event("input", { bubbles: true }));
            breakSlider.dispatchEvent(new Event("change", { bubbles: true }));
          }
          atualizarPresetsAtivos();
        });
        presetBtns.push(b);
        presetBar.appendChild(b);
      }
      if (heading) heading.after(presetBar);
      else settingsBox.prepend(presetBar);
      if (studySlider) studySlider.addEventListener("input", atualizarPresetsAtivos);
      if (breakSlider) breakSlider.addEventListener("input", atualizarPresetsAtivos);
      setTimeout(atualizarPresetsAtivos, 0);

      // Seletor de tema
      const grp = el("div", "setting-group mk-theme-picker");
      const hdr = el("div", "setting-header");
      hdr.append(el("label", "", t("Tema", "Theme")), el("span", "setting-value", "T"));
      const row = el("div", "mk-theme-picker__row");
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", t("Tema do fundo animado", "Animated background theme"));
      for (const id of TEMAS) {
        const b = el("button", "mk-theme-picker__btn", nomeTema(id));
        b.type = "button";
        b.dataset.tema = id;
        b.setAttribute("aria-pressed", String(id === temaAtual));
        b.addEventListener("click", () => aplicarTema(id, true));
        themeBtns.push(b);
        row.appendChild(b);
      }
      grp.append(hdr, row);
      settingsBox.appendChild(grp);
    }

    // Atualiza dica de atalhos (localizada em PT + S, T, Z)
    const hint = document.querySelector(".shortcuts-hint");
    if (hint) {
      hint.textContent = "";
      const itensHint = [
        [t("Espaço", "Space"), t("iniciar/pausar", "play/pause")],
        ["R", t("zerar", "reset")],
        ["M", t("alarme", "mute")],
        ["S", t("estatísticas", "stats")],
        ["T", t("tema", "theme")],
        ["Z", "zen"],
      ];
      itensHint.forEach(([k, txt], idx) => {
        if (idx > 0) hint.appendChild(document.createTextNode(" · "));
        hint.append(el("kbd", "", k), document.createTextNode(" " + txt));
      });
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

    // Meta semanal de foco
    if (ui.goalMeta && ui.goalFill) {
      const semSeg = (BR && BR.focoSemanaAtual) ? BR.focoSemanaAtual(stats) : 0;
      if (metaFocoMin > 0) {
        const alvoSeg = metaFocoMin * 60;
        const pct = Math.min(100, Math.round((semSeg / alvoSeg) * 100));
        ui.goalMeta.textContent = `${formatarDuracao(semSeg, true)} / ${metaFocoMin / 60}h (${pct}%)`;
        ui.goalBar.hidden = false;
        ui.goalFill.style.width = `${pct}%`;
      } else {
        ui.goalMeta.textContent = t(`${formatarDuracao(semSeg, true)} esta semana · off`, `${formatarDuracao(semSeg, true)} this week · off`);
        ui.goalBar.hidden = true;
        ui.goalFill.style.width = "0%";
      }
      for (const b of ui.goalBtns) b.setAttribute("aria-pressed", String(Number(b.dataset.min) === metaFocoMin));
    }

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

    // Produção por hora (00h–23h)
    const hoursPanel = el("div", "mk-panel");
    const hoursHead = el("div", "mk-panel__head");
    const hoursTitle = el("span", "mk-panel__title", t("Produção por hora", "Study by hour"));
    const hoursMeta = el("span", "mk-panel__meta", "");
    hoursHead.append(hoursTitle, hoursMeta);

    const hoursBars = el("div", "mk-hours");
    hoursBars.setAttribute("role", "img");
    hoursBars.setAttribute("aria-label", t("Tempo de estudo em cada hora do dia (00h a 23h)", "Study time for each hour of the day (00h to 23h)"));

    const hoursAxis = el("div", "mk-chart__axis");
    hoursAxis.append(el("span", "", "00h"), el("span", "", "06h"), el("span", "", "12h"), el("span", "", "18h"), el("span", "", "23h"));

    const hoursTip = el("div", "mk-chart__tip", "");
    hoursPanel.append(hoursHead, hoursBars, hoursAxis, hoursTip);

    // 1) Qualidade do foco (100% automático só com o timer, para qualquer assunto)
    const qualPanel = el("div", "mk-panel mk-qual");
    const qualHead = el("div", "mk-panel__head");
    const qualTitle = el("span", "mk-panel__title", t("Qualidade do foco", "Focus quality"));
    const qualScore = el("span", "mk-ret__score", "—");
    qualHead.append(qualTitle, qualScore);

    const qualBarWrap = el("div", "mk-ret__bar");
    const qualBarFill = el("div", "mk-ret__fill");
    qualBarWrap.appendChild(qualBarFill);

    const qualGrid = el("div", "mk-qual__grid");
    const mkQualCell = lbl => {
      const box = el("div", "mk-ret__cell");
      const k = el("span", "mk-ret__k", lbl);
      const v = el("strong", "mk-ret__v", "—");
      const s = el("span", "mk-ret__s", "");
      box.append(k, v, s);
      return { box, v, s };
    };
    const qEsp = mkQualCell(t("Espaçamento", "Spacing"));
    const qEq = mkQualCell(t("Foco × pausa", "Focus × break"));
    const qCic = mkQualCell(t("Ciclos", "Cycles"));
    qualGrid.append(qEsp.box, qEq.box, qCic.box);
    qualPanel.append(qualHead, qualBarWrap, qualGrid);

    // 2) Tópicos livres e retenção estimada (Ebbinghaus para qualquer matéria + site)
    const retPanel = el("div", "mk-panel mk-ret");
    const retHead = el("div", "mk-panel__head");
    const retTitle = el("span", "mk-panel__title", t("Tópicos e retenção", "Topics & retention"));
    const retScore = el("span", "mk-ret__score", "—");
    retHead.append(retTitle, retScore);

    const topicForm = el("form", "mk-topics__form");
    const topicInput = el("input", "mk-topics__input");
    topicInput.type = "text";
    topicInput.maxLength = 48;
    topicInput.autocomplete = "off";
    topicInput.placeholder = t("Tópico (ex.: Anatomia, Inglês)…", "Topic (e.g. Biology, Spanish)…");
    topicInput.setAttribute("aria-label", t("Novo tópico de estudo", "New study topic"));
    const topicAdd = el("button", "mk-topics__btn", t("Usar", "Set"));
    topicAdd.type = "submit";
    topicForm.append(topicInput, topicAdd);
    topicForm.addEventListener("submit", e => {
      e.preventDefault();
      if (!topicInput.value.trim()) return;
      ativarOuCriarTopico(topicInput.value);
      topicInput.value = "";
    });

    const topicsList = el("ul", "mk-topics__list");
    const topicsEmpty = el("p", "mk-topics__empty", t(
      "Adicione qualquer matéria para acompanhar tempo e curva de retenção (Ebbinghaus).",
      "Add any subject to track study time and Ebbinghaus retention."
    ));
    const retSite = el("p", "mk-ret__site", "");
    retSite.hidden = true;

    const retNota = el("details", "mk-ret__nota");
    const retSum = el("summary", "", t("Como é calculado?", "How is this calculated?"));
    const retExpl = el("p", "", t(
      "Qualidade do foco combina espaçamento em 14 dias (entropia normalizada), equilíbrio de pausas (faixa 15%–30%) e ciclos completos. A retenção usa Ebbinghaus R(t) = e^(−t/S), com S = 7, 21, 45 ou 90 dias conforme o número de dias espaçados estudados no tópico (e S = 21d/60d nas lições do site). É um guia de revisão, não uma medida direta de memória.",
      "Focus quality combines 14-day spacing (normalized entropy), break balance (15%–30% band), and completed cycles. Retention uses Ebbinghaus R(t) = e^(−t/S), with S = 7, 21, 45 or 90 days by spaced study days per topic (and S = 21d/60d for site lessons). A review guide, not a direct memory score."
    ));
    retNota.append(retSum, retExpl);
    retPanel.append(retHead, topicForm, topicsList, topicsEmpty, retSite, retNota);

    // Meta semanal de foco (horas por semana)
    const goalPanel = el("div", "mk-panel mk-goal");
    const goalHead = el("div", "mk-panel__head");
    const goalTitle = el("span", "mk-panel__title", t("Meta semanal de foco", "Weekly focus goal"));
    const goalMeta = el("span", "mk-panel__meta", t("desligada", "off"));
    goalHead.append(goalTitle, goalMeta);
    const goalBar = el("div", "mk-ret__bar");
    const goalFill = el("div", "mk-ret__fill");
    goalBar.appendChild(goalFill);
    const goalOpts = el("div", "mk-goal__opts");
    goalOpts.setAttribute("role", "group");
    goalOpts.setAttribute("aria-label", t("Definir meta semanal de foco", "Set weekly focus goal"));
    const goalBtns = [];
    for (const min of METAS_FOCO_MIN) {
      const b = el("button", "mk-goal__btn", min === 0 ? t("Off", "Off") : `${min / 60}h`);
      b.type = "button";
      b.dataset.min = String(min);
      b.setAttribute("aria-pressed", String(min === metaFocoMin));
      b.addEventListener("click", () => definirMetaFoco(min));
      goalBtns.push(b);
      goalOpts.appendChild(b);
    }
    goalPanel.append(goalHead, goalBar, goalOpts);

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

    drawer.append(head, tabs, kpis, goalPanel, ratioPanel, chartPanel, hoursPanel, qualPanel, retPanel, highlights, foot);
    document.body.append(backdrop, drawer);

    Object.assign(ui, {
      contaLink, dot, userTxt, themeBtn, themeTxt, themeBtns, zenBtn, zenBar, zenBarFill, statsBtn, badgeHoje,
      valEstHoje, valPauHoje, topicChip,
      backdrop, drawer, status, closeBtn,
      kpiEstVal, kpiEstSub, kpiPauVal, kpiPauSub,
      goalMeta, goalBar, goalFill, goalBtns,
      ratioTotal, ratioStudy, ratioBreak, ratioStudyTxt, ratioBreakTxt,
      chartMeta, chartBars, axisStart, axisMid, chartTip,
      hoursMeta, hoursBars, hoursTip,
      qualScore, qualBarFill,
      qEspV: qEsp.v, qEspS: qEsp.s,
      qEqV: qEq.v, qEqS: qEq.s,
      qCicV: qCic.v, qCicS: qCic.s,
      retScore, topicInput, topicsList, topicsEmpty, retSite,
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

  function renderizarGraficoHoras() {
    const info = producaoPorHora(periodo);
    const agoraHr = new Date().getHours();
    const fmtHr = hr => `${String(hr).padStart(2, "0")}h`;

    ui.hoursMeta.textContent = info.picoHr >= 0
      ? `${t("Pico", "Peak")}: ${fmtHr(info.picoHr)} (${formatarDuracao(info.picoSeg, true)})`
      : t("Sem dados", "No data");

    if (info.picoHr >= 0 && info.horas[horaSelecionada] === 0) {
      horaSelecionada = info.picoHr;
    }

    const atualizarTipHora = hr => {
      const seg = info.horas[hr] || 0;
      const faixa = `${fmtHr(hr)}–${fmtHr((hr + 1) % 24)}`;
      if (seg === 0) {
        ui.hoursTip.textContent = `${faixa} · ${t("Sem estudo nesta hora", "No study in this hour")}`;
      } else {
        const pct = info.total > 0 ? Math.round((seg / info.total) * 100) : 0;
        ui.hoursTip.textContent = `${faixa} · ${formatarDuracao(seg, true)} ${t("de estudo", "study")} (${pct}%)`;
      }
    };

    const maxSeg = Math.max(60, info.picoSeg);
    ui.hoursBars.textContent = "";
    for (let hr = 0; hr < 24; hr++) {
      const seg = info.horas[hr];
      const col = el("div", "mk-hours__col");
      if (hr === agoraHr) col.classList.add("is-now");
      if (hr === info.picoHr && seg > 0) col.classList.add("is-peak");
      if (hr === horaSelecionada) col.classList.add("is-selected");

      if (seg > 0) {
        const bar = el("div", "mk-hours__bar");
        bar.style.height = `${Math.max(8, Math.round((seg / maxSeg) * 100))}%`;
        col.appendChild(bar);
      } else {
        col.appendChild(el("div", "mk-hours__empty"));
      }

      const selecionar = () => {
        horaSelecionada = hr;
        for (const c of ui.hoursBars.children) c.classList.remove("is-selected");
        col.classList.add("is-selected");
        atualizarTipHora(hr);
      };
      col.addEventListener("mouseenter", selecionar);
      col.addEventListener("click", selecionar);
      ui.hoursBars.appendChild(col);
    }
    atualizarTipHora(horaSelecionada);
  }

  function renderizarAbsorcao() {
    // 1) Qualidade do foco (automático só com o timer)
    const q = calcularQualidadeFoco(periodo);
    if (q.indice === null) {
      ui.qualScore.textContent = "—";
      ui.qualBarFill.style.width = "0%";
    } else {
      ui.qualScore.textContent = `${q.indice}%`;
      ui.qualBarFill.style.width = `${Math.min(100, Math.max(0, q.indice))}%`;
    }
    ui.qEspV.textContent = q.espacamento !== null ? `${q.espacamento}%` : "—";
    ui.qEspS.textContent = q.ativos14 > 0
      ? t(`${q.ativos14}/14d`, `${q.ativos14}/14d`)
      : t("sem dados", "no data");
    ui.qEqV.textContent = q.equilibrio !== null ? `${q.equilibrio}%` : "—";
    ui.qEqS.textContent = q.pctPausa !== null
      ? t(`${q.pctPausa}% pausa`, `${q.pctPausa}% break`)
      : t("alvo 15–30%", "target 15–30%");
    ui.qCicV.textContent = q.ciclosPct !== null ? `${q.ciclosPct}%` : "—";
    ui.qCicS.textContent = q.cycles === 1 ? t("1 ciclo", "1 cycle") : `${q.cycles} ${t("ciclos", "cycles")}`;

    // 2) Tópicos livres + resumo do site (Ebbinghaus)
    const a = calcularAbsorcao(periodo);
    ui.retScore.textContent = a.indice !== null ? `${a.indice}%` : "—";

    ui.topicsList.textContent = "";
    ui.topicsEmpty.hidden = a.topicos.length > 0;
    for (const tp of a.topicos) {
      const li = el("li", "mk-topic" + (tp.chave === topicoAtivo ? " is-active" : ""));
      const btSel = el("button", "mk-topic__sel");
      btSel.type = "button";
      btSel.setAttribute("aria-pressed", String(tp.chave === topicoAtivo));
      btSel.title = tp.chave === topicoAtivo
        ? t("Clique para desativar este tópico no timer", "Click to clear active topic")
        : t("Clique para registrar o timer neste tópico", "Click to track timer under this topic");
      btSel.addEventListener("click", () => alternarTopicoAtivo(tp.chave));

      const topRow = el("span", "mk-topic__row");
      topRow.append(
        el("span", "mk-topic__name", tp.nome),
        el("span", "mk-topic__pct", `${tp.retPct}%`)
      );
      const bar = el("span", "mk-topic__bar");
      const fill = el("span", "mk-topic__fill");
      fill.style.width = `${tp.retPct}%`;
      bar.appendChild(fill);
      const meta = el("span", "mk-topic__meta", `${formatarDuracao(tp.s, true)} · ${tp.d}${t("d espaçados", "d spaced")} · S=${tp.S}d`);
      btSel.append(topRow, bar, meta);

      const rm = el("button", "mk-topic__rm", "×");
      rm.type = "button";
      rm.setAttribute("aria-label", t(`Remover tópico ${tp.nome}`, `Remove topic ${tp.nome}`));
      rm.title = t("Remover tópico", "Remove topic");
      rm.addEventListener("click", () => removerTopico(tp.chave));

      li.append(btSel, rm);
      ui.topicsList.appendChild(li);
    }

    if (a.nLicoes > 0 || a.nCards > 0) {
      const partes = [];
      if (a.nLicoes > 0) partes.push(t(`${a.frescas}/${a.nLicoes} lições frescas (${a.retLicoes}%)`, `${a.frescas}/${a.nLicoes} fresh lessons (${a.retLicoes}%)`));
      if (a.nCards > 0) partes.push(t(`flashcards ${a.retCards}%`, `flashcards ${a.retCards}%`));
      ui.retSite.textContent = `MorrisonKühlsen · ${partes.join(" · ")}`;
      ui.retSite.hidden = false;
    } else {
      ui.retSite.hidden = true;
    }
  }

  function renderizarTudo() {
    if (!ui.badgeHoje) return;

    // Resumo de hoje na HUD, na faixa abaixo dos ciclos e no chip de tópico ativo
    const hojeRes = resumoPeriodo("hoje");
    ui.badgeHoje.textContent = formatarDuracao(hojeRes.study, true);
    ui.valEstHoje.textContent = formatarDuracao(hojeRes.study, true);
    ui.valPauHoje.textContent = formatarDuracao(hojeRes.brk, true);
    if (ui.topicChip) {
      const ativoObj = topicoAtivo && stats.tp && stats.tp[topicoAtivo];
      ui.topicChip.classList.toggle("is-on", Boolean(ativoObj));
      ui.topicChip.textContent = ativoObj
        ? `# ${ativoObj.n}`
        : t("+ Tópico de estudo", "+ Study topic");
    }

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

    // Meta semanal de foco
    if (ui.goalMeta && ui.goalFill) {
      const semSeg = (BR && BR.focoSemanaAtual) ? BR.focoSemanaAtual(stats) : 0;
      if (metaFocoMin > 0) {
        const alvoSeg = metaFocoMin * 60;
        const pct = Math.min(100, Math.round((semSeg / alvoSeg) * 100));
        ui.goalMeta.textContent = `${formatarDuracao(semSeg, true)} / ${metaFocoMin / 60}h (${pct}%)`;
        ui.goalBar.hidden = false;
        ui.goalFill.style.width = `${pct}%`;
      } else {
        ui.goalMeta.textContent = t(`${formatarDuracao(semSeg, true)} esta semana · off`, `${formatarDuracao(semSeg, true)} this week · off`);
        ui.goalBar.hidden = true;
        ui.goalFill.style.width = "0%";
      }
      for (const b of ui.goalBtns) b.setAttribute("aria-pressed", String(Number(b.dataset.min) === metaFocoMin));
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

    // Produção por hora (00h–23h)
    renderizarGraficoHoras();

    // Absorção e retenção estimada
    renderizarAbsorcao();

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

  // Atalhos de teclado: S estatísticas; T tema; Z modo zen; Esc fecha
  document.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "Escape") {
      if (aberto) {
        e.preventDefault();
        alternarDrawer(false);
      } else if (modoZen) {
        e.preventDefault();
        alternarZen(false);
      }
    } else if ((e.key === "s" || e.key === "S") && tag !== "BUTTON" && tag !== "A") {
      e.preventDefault();
      alternarDrawer();
    } else if ((e.key === "t" || e.key === "T") && tag !== "BUTTON" && tag !== "A") {
      e.preventDefault();
      proximoTema();
    } else if ((e.key === "z" || e.key === "Z") && tag !== "BUTTON" && tag !== "A") {
      e.preventDefault();
      alternarZen();
    }
  });

  // Atualização em tempo real entre abas (ex.: widget do painel Minha Conta ou pílula nas lições)
  window.addEventListener("storage", e => {
    if (e.key === CHAVE_STATS) {
      stats = mesclarStats(stats, lerStatsLocal());
      renderizarTudo();
    } else if (e.key === CHAVE_META_FOCO) {
      metaFocoMin = lerMetaFocoLocal();
      renderizarTudo();
    } else if (e.key === CHAVE_TEMA) {
      aplicarTema(lerTemaLocal(), false);
    } else if (e.key === "braila.run.v1") {
      restaurarSessaoAtiva(true);
    } else if (e.key === "mk-progresso" || e.key === "mk-revisoes" || e.key === "mk-cards") {
      renderizarTudo();
    }
  });

  function registrarServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const okHost = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!okHost) return;
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
  }

  function iniciar() {
    localizarInterfaceBase();
    montarUI();
    aplicarTema(temaAtual, false);
    conectarObservadorTimer();
    atualizarStatusConta();
    renderizarTudo();
    inicializarConta();
    registrarServiceWorker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
