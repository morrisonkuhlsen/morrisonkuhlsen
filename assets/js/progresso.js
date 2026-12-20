/* Progresso nas lições: o protótipo da área do usuário.
 *
 * Funciona em dois modos:
 * - só local: sem SUPABASE_URL e SUPABASE_ANON_KEY, o progresso fica no
 *   localStorage deste navegador (chave mk-progresso). Nenhum dado sai daqui.
 * - com conta: com as duas preenchidas, quem entra na conta em
 *   /pt/minha-conta (ou /en/my-account) tem o progresso guardado também no
 *   Supabase (tabela progresso, ver supabase/schema.sql) e o leva para outros
 *   aparelhos.
 *
 * O SDK do Supabase (220 KB) só é baixado quando há sessão aberta ou na
 * página da conta: o visitante que nunca entrou não paga por ele.
 *
 * Nas lições, Progresso.botao() põe o botão "Concluí esta lição" logo antes
 * da navegação Anterior/Próximo. O licao.js chama este arquivo.
 */
window.Progresso = (() => {
  // ─── Configuração ────────────────────────────────────────────────────────
  // Do painel do Supabase: Settings → API Keys (projeto morrisonkuhlsen, em
  // São Paulo). A publishable key é pública por natureza (vai para o navegador
  // de todo visitante); quem protege os dados são as regras RLS de
  // supabase/schema.sql. NUNCA ponha aqui uma secret key (sb_secret_…) nem a
  // service_role.
  const SUPABASE_URL = "https://zrbmeeeownzakfnpegyj.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_WEhjPVuAWkFtA1yqg0kmLQ_0YiEtaB6";
  // Provedores ligados em Authentication → Providers ("google", "github").
  // O login por link no e-mail vale sempre que o Supabase estiver configurado.
  const PROVEDORES = [];
  // Cloudflare Turnstile (anti-robô) nos formulários de entrar, criar conta,
  // link por e-mail e "esqueci a senha". A site key é pública; a secret key
  // fica só no painel do Supabase (Authentication → Attack Protection). Vazia,
  // o formulário funciona sem o desafio.
  const TURNSTILE_SITEKEY = "0x4AAAAAAG3uvD6Mef0X_gRv";

  const SDK = "/assets/vendor/supabase/supabase-2.120.1.js";
  const CSS = "/assets/css/progresso.css";
  const CHAVE_LOCAL = "mk-progresso";
  // Data da última revisão de cada lição ("Já revisei" no painel).
  const CHAVE_REVISOES = "mk-revisoes";
  // Última lição aberta (para "Retomar leitura" na página da conta).
  const CHAVE_ULTIMA = "mk-ultima";
  const CHAVE_SESSAO = "mk-sessao";
  // O mesmo formato do check pagina_formato em supabase/schema.sql.
  const FORMATO = /^\/[a-z0-9/_.-]+$/;

  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en");
  const t = (pt, en) => (EN ? en : pt);
  const CONTA = EN ? "/en/my-account" : "/pt/minha-conta";

  const paginaValida = p => typeof p === "string" && p.length >= 2 && p.length <= 200 && FORMATO.test(p) && !p.includes("..") && !p.includes("//");
  const dataValida = d => typeof d === "string" && !Number.isNaN(Date.parse(d));

  // ─── Armazenamento local ─────────────────────────────────────────────────
  // { "/matematica-basica/potencias.html": "2026-12-19T12:00:00.000Z", … }
  // Entradas com formato errado (editadas à mão, versão antiga) são ignoradas.
  function ler() {
    try {
      const bruto = JSON.parse(localStorage.getItem(CHAVE_LOCAL) || "{}");
      const limpo = {};
      if (bruto && typeof bruto === "object" && !Array.isArray(bruto)) {
        for (const [p, d] of Object.entries(bruto)) if (paginaValida(p) && dataValida(d)) limpo[p] = d;
      }
      return limpo;
    } catch (e) {
      return {};
    }
  }

  function lerRevisoes() {
    try {
      const bruto = JSON.parse(localStorage.getItem(CHAVE_REVISOES) || "{}");
      const limpo = {};
      if (bruto && typeof bruto === "object" && !Array.isArray(bruto)) {
        for (const [p, d] of Object.entries(bruto)) if (paginaValida(p) && dataValida(d)) limpo[p] = d;
      }
      return limpo;
    } catch (e) {
      return {};
    }
  }

  function gravarRevisoes(revisoes) {
    try {
      localStorage.setItem(CHAVE_REVISOES, JSON.stringify(revisoes));
    } catch (e) {
      return false;
    }
    document.dispatchEvent(new CustomEvent("mk-progresso"));
    return true;
  }

  // Revisões: numa lição que está nas duas listas, fica a data mais recente.
  function unirRevisoes(a, b) {
    const r = { ...a };
    for (const [p, d] of Object.entries(b)) {
      if (!(p in r) || Date.parse(d) > Date.parse(r[p])) r[p] = d;
    }
    return r;
  }

  function gravar(progresso) {
    try {
      localStorage.setItem(CHAVE_LOCAL, JSON.stringify(progresso));
    } catch (e) {
      // Navegação privada ou armazenamento cheio: o botão volta ao estado anterior.
      return false;
    }
    document.dispatchEvent(new CustomEvent("mk-progresso"));
    return true;
  }

  // Junta duas listas; numa lição que está nas duas, fica a data mais antiga
  // (a primeira vez que a pessoa a concluiu).
  function unir(a, b) {
    const r = { ...a };
    for (const [p, d] of Object.entries(b)) {
      if (!(p in r) || Date.parse(d) < Date.parse(r[p])) r[p] = d;
    }
    return r;
  }

  // ─── Supabase ────────────────────────────────────────────────────────────
  const configurado = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
  function temSessao() {
    try {
      return Boolean(localStorage.getItem(CHAVE_SESSAO));
    } catch (e) {
      return false;
    }
  }

  let promessaCliente = null;
  function cliente() {
    if (!configurado()) return Promise.resolve(null);
    if (!promessaCliente) {
      promessaCliente = new Promise((resolve, reject) => {
        if (window.supabase && window.supabase.createClient) return resolve();
        const s = document.createElement("script");
        s.src = SDK;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("sdk"));
        document.head.appendChild(s);
      }).then(() => window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          storageKey: CHAVE_SESSAO,
          // PKCE: o link do e-mail traz um código de uso único, trocado pela
          // sessão neste navegador. Por isso o link precisa ser aberto no
          // mesmo navegador em que o e-mail foi pedido.
          flowType: "pkce",
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }));
      promessaCliente.catch(() => { promessaCliente = null; });
    }
    return promessaCliente;
  }

  // O usuário da sessão guardada. Serve para a interface; quem decide o que
  // ele pode ler e gravar é o servidor, pelas regras RLS.
  async function usuario() {
    const c = await cliente();
    if (!c) return null;
    const { data } = await c.auth.getSession();
    return (data && data.session && data.session.user) || null;
  }

  // Baixa o progresso da conta, junta com o deste navegador e envia o que só
  // existia aqui (ou tinha data mais antiga aqui).
  async function sincronizar() {
    const c = await cliente();
    if (!c || !(await usuario())) return { conectado: false };
    const { data, error } = await c.from("progresso").select("pagina, concluida_em, revisada_em");
    if (error) throw error;
    const remoto = {};
    const remotoRev = {};
    for (const r of data) {
      if (!paginaValida(r.pagina)) continue;
      remoto[r.pagina] = r.concluida_em;
      if (r.revisada_em) remotoRev[r.pagina] = r.revisada_em;
    }
    const local = ler();
    const juntos = unir(remoto, local);
    // Revisão só vale para lição concluída.
    const revisoes = {};
    for (const [p, d] of Object.entries(unirRevisoes(remotoRev, lerRevisoes()))) if (p in juntos) revisoes[p] = d;
    // Envia a linha inteira (conclusão mais antiga, revisão mais recente)
    // de cada lição em que a conta está atrasada em relação a este navegador.
    const enviar = Object.keys(juntos)
      .filter(p => !(p in remoto)
        || Date.parse(juntos[p]) < Date.parse(remoto[p])
        || (revisoes[p] && (!remotoRev[p] || Date.parse(revisoes[p]) > Date.parse(remotoRev[p]))))
      .map(pagina => ({ pagina, concluida_em: juntos[pagina], revisada_em: revisoes[pagina] || null }));
    if (enviar.length) {
      const { error: e2 } = await c.from("progresso").upsert(enviar, { onConflict: "user_id,pagina" });
      if (e2) throw e2;
    }
    gravarRevisoes(revisoes);
    gravar(juntos);
    return { conectado: true, enviados: enviar.length, total: Object.keys(juntos).length };
  }

  // Marca ou desmarca. O navegador é atualizado primeiro; a conta, depois.
  // Se a conta falhar, a exceção sobe e o botão avisa, mas o local fica.
  async function marcar(pagina, feito) {
    if (!paginaValida(pagina)) return;
    const local = ler();
    if (feito) local[pagina] = local[pagina] || new Date().toISOString();
    else delete local[pagina];
    if (!feito) {
      const rev = lerRevisoes();
      if (pagina in rev) { delete rev[pagina]; gravarRevisoes(rev); }
    }
    if (!gravar(local)) throw new Error("local");
    if (!temSessao()) return;
    const c = await cliente();
    if (!c || !(await usuario())) return;
    const r = feito
      ? await c.from("progresso").upsert({ pagina, concluida_em: local[pagina] }, { onConflict: "user_id,pagina" })
      : await c.from("progresso").delete().eq("pagina", pagina);
    if (r.error) throw r.error;
  }

  // "Já revisei": grava agora como data da última revisão. Só para lição
  // concluída; o navegador primeiro, a conta depois (como marcar).
  async function revisar(pagina) {
    if (!paginaValida(pagina) || !(pagina in ler())) return;
    const rev = lerRevisoes();
    rev[pagina] = new Date().toISOString();
    if (!gravarRevisoes(rev)) throw new Error("local");
    if (!temSessao()) return;
    const c = await cliente();
    if (!c || !(await usuario())) return;
    const r = await c.from("progresso").update({ revisada_em: rev[pagina] }).eq("pagina", pagina);
    if (r.error) throw r.error;
  }

  function lerUltima() {
    try {
      const u = JSON.parse(localStorage.getItem(CHAVE_ULTIMA) || "null");
      if (!u || typeof u !== "object" || !paginaValida(u.url)) return null;
      const y = typeof u.y === "number" && u.y >= 0 && u.y <= 1 ? u.y : 0;
      const titulo = typeof u.titulo === "string" ? u.titulo.slice(0, 140) : "";
      return { url: u.url, titulo, y, em: Number(u.em) || 0 };
    } catch (e) {
      return null;
    }
  }

  function registrarUltima(pagina) {
    const h1 = document.querySelector("h1");
    const titulo = ((h1 && h1.textContent) || document.title || "").trim().split(" | ")[0].slice(0, 140);
    const ratio = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(1, Math.round((window.scrollY / max) * 100) / 100));
    };
    const salvar = () => {
      try {
        localStorage.setItem(CHAVE_ULTIMA, JSON.stringify({ url: pagina, titulo, y: ratio(), em: Date.now() }));
      } catch (e) {}
    };
    // Se veio de "Retomar leitura" (?retomar=1), restaura a altura aproximada da leitura.
    const q = new URLSearchParams(location.search);
    if (q.get("retomar") === "1") {
      const prev = lerUltima();
      q.delete("retomar");
      const qs = q.toString();
      history.replaceState(null, "", qs ? `${location.pathname}?${qs}${location.hash}` : `${location.pathname}${location.hash}`);
      if (prev && prev.url === pagina && prev.y > 0.05) {
        requestAnimationFrame(() => {
          const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(prev.y * max), behavior: "instant" });
        });
      }
    }
    salvar();
    let tmr = 0;
    window.addEventListener("scroll", () => {
      clearTimeout(tmr);
      tmr = setTimeout(salvar, 800);
    }, { passive: true });
    window.addEventListener("pagehide", salvar);
  }

  // ─── Botão nas lições ────────────────────────────────────────────────────
  function botao() {
    const main = document.querySelector("main.card") || document.querySelector(".reading > .prose");
    const pagina = location.pathname;
    if (!main || !paginaValida(pagina) || main.querySelector(".mk-progresso")) return;
    registrarUltima(pagina);

    if (!document.querySelector(`link[href="${CSS}"]`)) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = CSS;
      document.head.appendChild(css);
    }

    const caixa = document.createElement("div");
    caixa.className = "mk-progresso";
    // O rótulo não muda: quem diz se está marcado é o aria-pressed (e o ✓ na tela).
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mk-progresso__botao";
    b.innerHTML = `<span class="mk-progresso__caixa" aria-hidden="true"></span><span></span>`;
    b.lastChild.textContent = t("Concluí esta lição", "I finished this lesson");
    const aviso = document.createElement("p");
    aviso.className = "mk-progresso__aviso";
    aviso.setAttribute("role", "status");
    const link = document.createElement("a");
    link.className = "mk-progresso__link";
    link.href = CONTA;
    link.textContent = t("Meu progresso", "My progress");
    caixa.append(b, link, aviso);

    const pager = main.querySelector("nav.pager");
    if (pager) pager.before(caixa);
    else main.appendChild(caixa);

    const pintar = () => b.setAttribute("aria-pressed", String(pagina in ler()));
    b.addEventListener("click", async () => {
      const feito = !(pagina in ler());
      aviso.textContent = "";
      try {
        await marcar(pagina, feito);
        aviso.textContent = feito ? t("Lição marcada como concluída.", "Lesson marked as finished.") : t("Marcação retirada.", "Mark removed.");
      } catch (e) {
        aviso.textContent = e && e.message === "local"
          ? t("Não deu para salvar: este navegador não deixa o site guardar dados (navegação privada?).", "Could not save: this browser does not let the site store data (private browsing?).")
          : t("Salvo neste navegador, mas a conta não respondeu. Abra Meu progresso para sincronizar.", "Saved in this browser, but your account did not respond. Open My progress to sync.");
      }
      pintar();
    });
    // Outra aba marcou ou desmarcou.
    window.addEventListener("storage", e => { if (e.key === CHAVE_LOCAL) pintar(); });
    document.addEventListener("mk-progresso", pintar);
    pintar();
    // Com sessão aberta, traz o que foi marcado em outro aparelho.
    if (temSessao()) sincronizar().catch(() => {});
  }

  // ─── Persistência do timer Brai.la entre páginas (braila.run.v1) ─────────
  // Mantém o cronômetro correndo quando o leitor navega entre /braila/,
  // /pt/minha-conta e as lições, ancorando o fim da fase em timestamp real.
  const braila = (() => {
    const CHAVE_TIMER = "braila.timer.v1";
    const CHAVE_STATS = "braila.stats.v1";
    const CHAVE_RUN = "braila.run.v1";
    const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;
    const MAX_AUSENCIA_MS = 6 * 3600 * 1000;

    const clampInt = (v, lo, hi, fb) => {
      const n = Math.floor(Number(v));
      return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb;
    };

    const chaveDia = (ms = Date.now()) => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    function lerTimer() {
      try {
        const raw = JSON.parse(localStorage.getItem(CHAVE_TIMER) || "{}");
        return {
          studyTimeMin: clampInt(raw.studyTimeMin, 1, 60, 30),
          breakTimeMin: clampInt(raw.breakTimeMin, 1, 30, 10),
          cyclesCompleted: clampInt(raw.cyclesCompleted, 0, 9999, 0),
          muted: Boolean(raw.muted),
          notificationsEnabled: Boolean(raw.notificationsEnabled),
        };
      } catch (e) {
        return { studyTimeMin: 30, breakTimeMin: 10, cyclesCompleted: 0, muted: false, notificationsEnabled: false };
      }
    }

    function gravarTimer(obj) {
      try { localStorage.setItem(CHAVE_TIMER, JSON.stringify(obj)); } catch (e) {}
    }

    function lerStats() {
      const res = { s: 0, b: 0, sc: 0, bc: 0, d: {} };
      try {
        const bruto = JSON.parse(localStorage.getItem(CHAVE_STATS) || "{}");
        if (bruto && typeof bruto === "object" && !Array.isArray(bruto)) {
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
        }
      } catch (e) {}
      return res;
    }

    function creditarStats(isBreak, segs, ciclo, refMs = Date.now()) {
      if (segs <= 0 && !ciclo) return;
      const cur = lerStats();
      const k = chaveDia(refMs);
      if (!cur.d[k]) cur.d[k] = [0, 0, 0];
      if (segs > 0) {
        if (isBreak) { cur.b += segs; cur.d[k][1] += segs; }
        else { cur.s += segs; cur.d[k][0] += segs; }
      }
      if (ciclo) {
        if (isBreak) cur.bc += 1;
        else { cur.sc += 1; cur.d[k][2] += 1; }
      }
      const ks = Object.keys(cur.d).sort();
      while (ks.length > 30) delete cur.d[ks.shift()];
      try { localStorage.setItem(CHAVE_STATS, JSON.stringify(cur)); } catch (e) {}
    }

    function lerRun() {
      try {
        const raw = JSON.parse(localStorage.getItem(CHAVE_RUN) || "null");
        if (!raw || typeof raw !== "object") return null;
        if (raw.status !== "running" && raw.status !== "paused") return null;
        const studyTimeMin = clampInt(raw.studyTimeMin, 1, 60, 30);
        const breakTimeMin = clampInt(raw.breakTimeMin, 1, 30, 10);
        const isBreak = Boolean(raw.isBreak);
        const endAt = Number(raw.endAt) || 0;
        const remMs = clampInt(raw.remMs, 0, 3600000, (isBreak ? breakTimeMin : studyTimeMin) * 60000);
        const lastAccountedAt = Number(raw.lastAccountedAt) || Date.now();
        return { status: raw.status, isBreak, studyTimeMin, breakTimeMin, endAt, remMs, lastAccountedAt };
      } catch (e) {
        return null;
      }
    }

    function gravarRun(obj) {
      try {
        if (!obj) localStorage.removeItem(CHAVE_RUN);
        else localStorage.setItem(CHAVE_RUN, JSON.stringify(obj));
      } catch (e) {}
    }

    function limparRun() { gravarRun(null); }

    // Avança o estado em execução até o instante atual, creditando segundos e
    // ciclos concluídos enquanto o leitor estava fora ou em outra página.
    // Só regrava braila.run.v1 quando há troca de fase, corte >6h ou persistir=true,
    // evitando tempestade de eventos `storage` quando duas abas estão abertas.
    function avancarRun(agora = Date.now(), { persistir = false, creditar = true } = {}) {
      const run = lerRun();
      if (!run) return null;
      if (run.status === "paused") return { run, trocouFase: false, faseAtualBreak: run.isBreak };

      let cursor = Math.min(run.lastAccountedAt || agora, agora);
      if (run.endAt <= 0) {
        run.endAt = agora + run.remMs;
      }

      // Sessão esquecida aberta por mais de 6h: fecha só a fase em curso e encerra.
      if (agora - cursor > MAX_AUSENCIA_MS) {
        const fim = Math.min(run.endAt, cursor + 3600000);
        const segs = Math.max(0, Math.round((fim - cursor) / 1000));
        const fechou = run.endAt <= agora;
        if (creditar) {
          creditarStats(run.isBreak, segs, fechou, fim);
          if (fechou && !run.isBreak) {
            const tm = lerTimer();
            tm.cyclesCompleted += 1;
            gravarTimer(tm);
          }
        }
        limparRun();
        return null;
      }

      let trocouFase = false;
      let guard = 0;
      while (run.endAt <= agora && guard < 16) {
        guard++;
        const segs = Math.max(0, Math.round((run.endAt - cursor) / 1000));
        if (creditar) {
          creditarStats(run.isBreak, segs, true, run.endAt);
          if (!run.isBreak) {
            const tm = lerTimer();
            tm.cyclesCompleted += 1;
            gravarTimer(tm);
          }
        }
        cursor = run.endAt;
        run.isBreak = !run.isBreak;
        run.endAt = cursor + (run.isBreak ? run.breakTimeMin : run.studyTimeMin) * 60000;
        trocouFase = true;
      }

      const deltaSec = Math.floor((agora - cursor) / 1000);
      let creditouParcial = false;
      if (creditar && deltaSec >= (persistir || trocouFase ? 1 : 10)) {
        creditarStats(run.isBreak, deltaSec, false, agora);
        cursor += deltaSec * 1000;
        creditouParcial = true;
      }

      run.lastAccountedAt = cursor;
      run.remMs = Math.max(0, run.endAt - agora);
      if (trocouFase || persistir || creditouParcial) {
        gravarRun(run);
      }
      return { run, trocouFase, faseAtualBreak: run.isBreak };
    }

    async function sincronizarNuvemSeLogado() {
      if (!temSessao() || !configurado()) return;
      try {
        const c = await cliente();
        if (!c) return;
        const tm = lerTimer();
        const st = lerStats();
        await c.auth.updateUser({
          data: {
            braila: {
              studyTimeMin: tm.studyTimeMin,
              breakTimeMin: tm.breakTimeMin,
              cyclesCompleted: tm.cyclesCompleted,
              s: st.s, b: st.b, sc: st.sc, bc: st.bc, d: st.d,
            },
          },
        });
      } catch (e) {}
    }

    function tocarAlerta(isBreak) {
      const tm = lerTimer();
      if (tm.muted) return;
      try {
        const a = new Audio(isBreak ? "/braila/assets/wolf-DeRfEwxl.mp3" : "/braila/assets/beep-BjcmDGxU.mp3");
        a.play().catch(() => {});
      } catch (e) {}
    }

    function fmtMMSS(ms) {
      const tot = Math.max(0, Math.ceil(ms / 1000));
      return `${String(Math.floor(tot / 60)).padStart(2, "0")}:${String(tot % 60).padStart(2, "0")}`;
    }

    // Pílula flutuante discreta em páginas de estudo / blog / início enquanto
    // há uma sessão ativa ou pausada no Brai.la.
    let pill = null;
    let tickId = 0;

    function removerPilula() {
      if (tickId) { clearInterval(tickId); tickId = 0; }
      if (pill) { pill.remove(); pill = null; }
    }

    function atualizarPilula(deStorage = false) {
      const visivel = document.visibilityState === "visible";
      const res = avancarRun(Date.now(), { persistir: false, creditar: !deStorage && visivel });
      if (!res) { removerPilula(); return; }
      const { run, trocouFase, faseAtualBreak } = res;
      if (trocouFase && visivel) {
        tocarAlerta(faseAtualBreak);
        sincronizarNuvemSeLogado();
      }
      if (!pill) {
        if (!document.querySelector(`link[href="${CSS}"]`)) {
          const css = document.createElement("link");
          css.rel = "stylesheet";
          css.href = CSS;
          document.head.appendChild(css);
        }
        pill = document.createElement("div");
        pill.className = "mk-braila-pill";
        pill.setAttribute("role", "region");
        pill.setAttribute("aria-label", t("Timer de foco Brai.la", "Brai.la focus timer"));

        const link = document.createElement("a");
        link.className = "mk-braila-pill__link";
        link.href = "/braila/";
        link.title = t("Abrir Brai.la em tela cheia", "Open full-screen Brai.la");
        const dot = document.createElement("span");
        dot.className = "mk-braila-pill__dot";
        dot.setAttribute("aria-hidden", "true");
        const timeEl = document.createElement("span");
        timeEl.className = "mk-braila-pill__time";
        const faseEl = document.createElement("span");
        faseEl.className = "mk-braila-pill__fase";
        link.append(dot, timeEl, faseEl);

        const btToggle = document.createElement("button");
        btToggle.type = "button";
        btToggle.className = "mk-braila-pill__btn";
        btToggle.addEventListener("click", () => {
          const cur = avancarRun(Date.now(), { persistir: true, creditar: true });
          if (!cur) { removerPilula(); return; }
          const r = cur.run;
          if (r.status === "running") {
            r.status = "paused";
            r.remMs = Math.max(0, r.endAt - Date.now());
            r.endAt = 0;
            r.lastAccountedAt = Date.now();
            gravarRun(r);
            sincronizarNuvemSeLogado();
          } else {
            r.status = "running";
            r.endAt = Date.now() + r.remMs;
            r.lastAccountedAt = Date.now();
            gravarRun(r);
          }
          atualizarPilula(false);
        });

        const btStop = document.createElement("button");
        btStop.type = "button";
        btStop.className = "mk-braila-pill__btn";
        btStop.textContent = "■";
        btStop.setAttribute("aria-label", t("Parar timer", "Stop timer"));
        btStop.title = t("Parar", "Stop");
        btStop.addEventListener("click", () => {
          avancarRun(Date.now(), { persistir: true, creditar: true });
          limparRun();
          sincronizarNuvemSeLogado();
          removerPilula();
        });

        pill.append(link, btToggle, btStop);
        document.body.appendChild(pill);
      }

      const rem = run.status === "running" ? Math.max(0, run.endAt - Date.now()) : run.remMs;
      pill.classList.toggle("is-break", run.isBreak);
      pill.classList.toggle("is-paused", run.status === "paused");
      pill.querySelector(".mk-braila-pill__time").textContent = fmtMMSS(rem);
      pill.querySelector(".mk-braila-pill__fase").textContent = run.status === "paused"
        ? t("Pausado", "Paused")
        : (run.isBreak ? t("Pausa", "Break") : t("Foco", "Focus"));
      const bt = pill.querySelector(".mk-braila-pill__btn");
      bt.textContent = run.status === "running" ? "❚❚" : "▶";
      bt.setAttribute("aria-label", run.status === "running" ? t("Pausar", "Pause") : t("Retomar", "Resume"));
      bt.title = run.status === "running" ? t("Pausar", "Pause") : t("Retomar", "Resume");

      if (run.status === "running" && !tickId) {
        tickId = setInterval(atualizarPilula, 500);
      } else if (run.status !== "running" && tickId) {
        clearInterval(tickId);
        tickId = 0;
      }
    }

    function montarPilulaSeNecessario() {
      // Páginas com o timer completo (/braila/ e /pt/minha-conta) controlam a própria UI.
      if (document.querySelector("[data-braila]") || document.getElementById("timer")) return;
      if (lerRun()) atualizarPilula(false);
      window.addEventListener("storage", e => {
        if (e.key === CHAVE_RUN) {
          if (lerRun()) atualizarPilula(true);
          else removerPilula();
        }
      });
    }

    return { CHAVE_RUN, lerRun, gravarRun, limparRun, avancarRun, montarPilulaSeNecessario };
  })();

  return { EN, t, CONTA, PROVEDORES, TURNSTILE_SITEKEY, configurado, temSessao, cliente, usuario, ler, gravar, unir, lerRevisoes, gravarRevisoes, unirRevisoes, lerUltima, revisar, paginaValida, dataValida, sincronizar, marcar, botao, braila };
})();

const _initProgresso = () => { Progresso.botao(); Progresso.braila.montarPilulaSeNecessario(); };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", _initProgresso);
else _initProgresso();
