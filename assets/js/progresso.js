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
  // Páginas salvas para ler/revisar depois ("Salvos para ler").
  const CHAVE_SALVOS = "mk-salvos";
  // Registro de remoções locais e do último conjunto sincronizado, para que
  // desmarcar uma lição num aparelho não a faça voltar de outro.
  const CHAVE_REMOVIDAS = "mk-removidas";
  const CHAVE_SINCRONIZADAS = "mk-sincronizadas";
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

  function lerRemovidas() {
    try {
      const bruto = JSON.parse(localStorage.getItem(CHAVE_REMOVIDAS) || "{}");
      const limpo = {};
      if (bruto && typeof bruto === "object" && !Array.isArray(bruto)) {
        for (const [p, d] of Object.entries(bruto)) if (paginaValida(p) && dataValida(d)) limpo[p] = d;
      }
      return limpo;
    } catch (e) {
      return {};
    }
  }

  function gravarRemovidas(obj) {
    try { localStorage.setItem(CHAVE_REMOVIDAS, JSON.stringify(obj)); } catch (e) {}
  }

  function lerSincronizadas() {
    try {
      const arr = JSON.parse(localStorage.getItem(CHAVE_SINCRONIZADAS) || "[]");
      return new Set(Array.isArray(arr) ? arr.filter(paginaValida) : []);
    } catch (e) {
      return new Set();
    }
  }

  function gravarSincronizadas(setOuArr) {
    try { localStorage.setItem(CHAVE_SINCRONIZADAS, JSON.stringify([...setOuArr])); } catch (e) {}
  }

  // Baixa o progresso da conta, concilia remoções locais/remotas, junta o que
  // só existia aqui e envia as diferenças.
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

    // 1) Aplica remoções feitas localmente enquanto offline.
    const removidas = lerRemovidas();
    const apagarRemoto = [];
    for (const [p, dDel] of Object.entries(removidas)) {
      if (p in remoto) {
        if (Date.parse(remoto[p]) <= Date.parse(dDel)) {
          apagarRemoto.push(p);
          delete remoto[p];
          delete remotoRev[p];
        }
      }
    }
    if (apagarRemoto.length) {
      const { error: eDel } = await c.from("progresso").delete().in("pagina", apagarRemoto);
      if (eDel) throw eDel;
    }
    if (Object.keys(removidas).length) gravarRemovidas({});

    // 2) Se uma página estava sincronizada antes e sumiu do servidor, foi
    //    desmarcada em outro aparelho: remove do local em vez de reenviar.
    const sincronizadasAntes = lerSincronizadas();
    const local = ler();
    for (const p of Object.keys(local)) {
      if (!(p in remoto) && sincronizadasAntes.has(p)) {
        delete local[p];
      }
    }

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
    gravarSincronizadas(Object.keys(juntos));
    gravarRevisoes(revisoes);
    gravar(juntos);
    return { conectado: true, enviados: enviar.length, total: Object.keys(juntos).length };
  }

  // Marca ou desmarca. O navegador é atualizado primeiro; a conta, depois.
  // Se a conta falhar, a exceção sobe e o botão avisa, mas o local fica.
  async function marcar(pagina, feito) {
    if (!paginaValida(pagina)) return;
    const local = ler();
    const removidas = lerRemovidas();
    const sincronizadas = lerSincronizadas();
    if (feito) {
      local[pagina] = local[pagina] || new Date().toISOString();
      if (pagina in removidas) { delete removidas[pagina]; gravarRemovidas(removidas); }
      if (sincronizadas.has(pagina)) { sincronizadas.delete(pagina); gravarSincronizadas(sincronizadas); }
    } else {
      delete local[pagina];
      removidas[pagina] = new Date().toISOString();
      gravarRemovidas(removidas);
      if (sincronizadas.has(pagina)) { sincronizadas.delete(pagina); gravarSincronizadas(sincronizadas); }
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
    // Operação confirmada no servidor: atualiza o estado de sincronização.
    if (feito) {
      sincronizadas.add(pagina);
      gravarSincronizadas(sincronizadas);
    } else if (pagina in removidas) {
      delete removidas[pagina];
      gravarRemovidas(removidas);
    }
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

  // ─── Salvos para ler (favoritos) ─────────────────────────────────────────
  function sanitizarSalvos(bruto) {
    const limpo = {};
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return limpo;
    const entradas = Object.entries(bruto)
      .filter(([u, v]) => paginaValida(u) && v && typeof v === "object" && dataValida(v.em))
      .sort((a, b) => Date.parse(b[1].em) - Date.parse(a[1].em))
      .slice(0, 100);
    for (const [u, v] of entradas) {
      const tit = typeof v.t === "string" && v.t.trim() ? v.t.trim().slice(0, 140) : u;
      limpo[u] = { t: tit, em: new Date(v.em).toISOString() };
    }
    return limpo;
  }

  function lerSalvos() {
    try { return sanitizarSalvos(JSON.parse(localStorage.getItem(CHAVE_SALVOS) || "{}")); }
    catch (e) { return {}; }
  }

  function gravarSalvos(obj) {
    try {
      localStorage.setItem(CHAVE_SALVOS, JSON.stringify(sanitizarSalvos(obj)));
    } catch (e) {
      return false;
    }
    document.dispatchEvent(new CustomEvent("mk-progresso"));
    return true;
  }

  function mesclarSalvos(a, b) {
    const x = sanitizarSalvos(a);
    const y = sanitizarSalvos(b);
    const r = { ...x };
    for (const [u, v] of Object.entries(y)) {
      if (!(u in r) || Date.parse(v.em) > Date.parse(r[u].em)) r[u] = v;
    }
    return sanitizarSalvos(r);
  }

  async function alternarSalvo(pagina, titulo) {
    if (!paginaValida(pagina)) return false;
    const salvos = lerSalvos();
    const salvarAgora = !(pagina in salvos);
    if (salvarAgora) {
      const h1 = document.querySelector("h1");
      const tit = (titulo || (h1 && h1.textContent) || document.title || pagina).trim().split(" | ")[0].slice(0, 140);
      salvos[pagina] = { t: tit, em: new Date().toISOString() };
    } else {
      delete salvos[pagina];
    }
    if (!gravarSalvos(salvos)) throw new Error("local");
    if (temSessao() && configurado()) {
      try { await dados.gravarNuvem({ salvos: lerSalvos() }); } catch (e) {}
    }
    return salvarAgora;
  }

  // ─── Armazenamento em nuvem fora do JWT (tabela public.dados_usuario) ────
  // Guarda braila, cards e salvos numa tabela própria com RLS, mantendo o JWT
  // leve. Se a tabela ainda não tiver sido criada no Supabase, cai de volta
  // para user_metadata automaticamente sem quebrar nada.
  const dados = (() => {
    let tabelaOk = null;
    const limposJwt = new Set();
    const isTabelaAusente = err => Boolean(err && (
      err.code === "42P01"
      || err.code === "PGRST205"
      || /dados_usuario/i.test(String(err.message || ""))
    ));
    const temDadosObj = v => Boolean(v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length > 0);

    async function lerNuvem(uOpt) {
      if (!configurado()) return null;
      const c = await cliente();
      const u = uOpt || (c && (await usuario()));
      if (!c || !u) return null;
      const md = u.user_metadata || {};
      if (tabelaOk !== false) {
        const { data, error } = await c.from("dados_usuario").select("braila, cards, salvos").maybeSingle();
        if (!error) {
          tabelaOk = true;
          const row = data || {};
          return {
            braila: temDadosObj(row.braila) ? row.braila : (temDadosObj(md.braila) ? md.braila : null),
            cards: temDadosObj(row.cards) ? row.cards : (temDadosObj(md.cards) ? md.cards : null),
            salvos: temDadosObj(row.salvos) ? row.salvos : (temDadosObj(md.salvos) ? md.salvos : null),
            legadoJwt: Boolean(md.braila || md.cards || md.salvos),
            origem: "tabela",
          };
        }
        if (isTabelaAusente(error)) tabelaOk = false;
      }
      return {
        braila: temDadosObj(md.braila) ? md.braila : null,
        cards: temDadosObj(md.cards) ? md.cards : null,
        salvos: temDadosObj(md.salvos) ? md.salvos : null,
        legadoJwt: false,
        origem: "metadata",
      };
    }

    async function gravarNuvem(parcial) {
      if (!configurado() || !parcial || typeof parcial !== "object") return false;
      const c = await cliente();
      const u = c && (await usuario());
      if (!c || !u) return false;
      const campos = {};
      for (const k of ["braila", "cards", "salvos"]) {
        if (k in parcial && parcial[k] && typeof parcial[k] === "object") campos[k] = parcial[k];
      }
      if (!Object.keys(campos).length) return true;

      if (tabelaOk !== false) {
        const { error } = await c.from("dados_usuario").upsert({ user_id: u.id, ...campos }, { onConflict: "user_id" });
        if (!error) {
          tabelaOk = true;
          const md = u.user_metadata || {};
          const limpar = {};
          for (const k of ["braila", "cards", "salvos"]) {
            if (md[k] && k in campos && !limposJwt.has(k)) {
              limpar[k] = null;
              limposJwt.add(k);
            }
          }
          if (Object.keys(limpar).length) {
            c.auth.updateUser({ data: limpar }).catch(() => {});
          }
          return true;
        }
        if (isTabelaAusente(error)) tabelaOk = false;
        else throw error;
      }
      const { error: eMeta } = await c.auth.updateUser({ data: campos });
      if (eMeta) throw eMeta;
      return true;
    }

    function _resetEstado() { tabelaOk = null; limposJwt.clear(); }

    return { lerNuvem, gravarNuvem, _resetEstado };
  })();

  // Lê o caminho da versão na outra língua (PT <-> EN) pelo <link hreflang>.
  function paginaAlternativa() {
    const alvo = EN ? "pt-BR" : "en";
    const link = document.querySelector(`link[rel="alternate"][hreflang="${alvo}"]`)
      || (!EN ? null : document.querySelector('link[rel="alternate"][hreflang="pt"]'));
    if (!link) return null;
    try {
      const path = new URL(link.getAttribute("href"), location.origin).pathname;
      return paginaValida(path) && path !== location.pathname ? path : null;
    } catch (e) {
      return null;
    }
  }

  // ─── Botão nas lições (e salvar em posts) ────────────────────────────────
  function ligarBotaoSalvarRail() {
    const bt = document.querySelector("[data-rail-salvar]");
    const pagina = location.pathname;
    if (!bt || !paginaValida(pagina) || bt.dataset.salvoLigado) return;
    bt.dataset.salvoLigado = "1";
    const pintar = () => {
      const ativo = pagina in lerSalvos();
      bt.setAttribute("aria-pressed", String(ativo));
      bt.classList.toggle("is-salvo", ativo);
      const lbl = ativo ? t("Remover dos salvos", "Remove bookmark") : t("Salvar para ler depois", "Save for later");
      bt.title = lbl;
      bt.setAttribute("aria-label", lbl);
    };
    bt.addEventListener("click", async () => {
      bt.disabled = true;
      try { await alternarSalvo(pagina); } catch (e) {}
      bt.disabled = false;
      pintar();
    });
    window.addEventListener("storage", e => { if (e.key === CHAVE_SALVOS) pintar(); });
    document.addEventListener("mk-progresso", pintar);
    pintar();
  }

  function botao() {
    ligarBotaoSalvarRail();
    const main = document.querySelector("main.card") || document.querySelector(".reading > .prose");
    const pagina = location.pathname;
    if (!main || !paginaValida(pagina) || main.querySelector(".mk-progresso")) return;
    const eFormula = pagina.startsWith("/formulas/") || pagina.startsWith("/en/formulas/");
    if (!eFormula) registrarUltima(pagina);
    const alt = paginaAlternativa();

    if (!document.querySelector(`link[href="${CSS}"]`)) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = CSS;
      document.head.appendChild(css);
    }

    const caixa = document.createElement("div");
    caixa.className = "mk-progresso";

    let b = null;
    if (!eFormula) {
      // O rótulo não muda: quem diz se está marcado é o aria-pressed (e o ✓ na tela).
      b = document.createElement("button");
      b.type = "button";
      b.className = "mk-progresso__botao";
      b.innerHTML = `<span class="mk-progresso__caixa" aria-hidden="true"></span><span></span>`;
      b.lastChild.textContent = t("Concluí esta lição", "I finished this lesson");
    }

    const bSalvar = document.createElement("button");
    bSalvar.type = "button";
    bSalvar.className = "mk-progresso__salvar";
    bSalvar.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg><span></span>`;

    const aviso = document.createElement("p");
    aviso.className = "mk-progresso__aviso";
    aviso.setAttribute("role", "status");
    const link = document.createElement("a");
    link.className = "mk-progresso__link";
    link.href = CONTA;
    link.textContent = eFormula ? t("Minha conta", "My account") : t("Meu progresso", "My progress");
    if (b) caixa.append(b, bSalvar, link, aviso);
    else caixa.append(bSalvar, link, aviso);

    const pager = main.querySelector("nav.pager");
    if (pager) pager.before(caixa);
    else main.appendChild(caixa);

    const estaFeita = () => {
      const p = ler();
      return (pagina in p) || Boolean(alt && (alt in p));
    };
    const pintar = () => {
      if (b) b.setAttribute("aria-pressed", String(estaFeita()));
      const salvo = (pagina in lerSalvos()) || Boolean(alt && (alt in lerSalvos()));
      bSalvar.setAttribute("aria-pressed", String(salvo));
      bSalvar.lastChild.textContent = salvo ? t("Salvo", "Saved") : t("Salvar para ler", "Save for later");
    };
    if (b) {
      b.addEventListener("click", async () => {
        const feito = !estaFeita();
        aviso.textContent = "";
        try {
          await marcar(pagina, feito);
          if (!feito && alt && (alt in ler())) await marcar(alt, false);
          aviso.textContent = feito ? t("Lição marcada como concluída.", "Lesson marked as finished.") : t("Marcação retirada.", "Mark removed.");
        } catch (e) {
          aviso.textContent = e && e.message === "local"
            ? t("Não deu para salvar: este navegador não deixa o site guardar dados (navegação privada?).", "Could not save: this browser does not let the site store data (private browsing?).")
            : t("Salvo neste navegador, mas a conta não respondeu. Abra Meu progresso para sincronizar.", "Saved in this browser, but your account did not respond. Open My progress to sync.");
        }
        pintar();
      });
    }
    bSalvar.addEventListener("click", async () => {
      aviso.textContent = "";
      try {
        const s = lerSalvos();
        if (alt && !(pagina in s) && (alt in s)) {
          await alternarSalvo(alt);
          aviso.textContent = t("Removido dos salvos.", "Removed from saved.");
        } else {
          const salvou = await alternarSalvo(pagina);
          aviso.textContent = salvou ? t("Salvo na sua lista de leitura.", "Saved to your reading list.") : t("Removido dos salvos.", "Removed from saved.");
        }
      } catch (e) {
        aviso.textContent = t("Não foi possível salvar neste navegador.", "Could not save in this browser.");
      }
      pintar();
    });
    // Outra aba marcou, desmarcou ou salvou.
    window.addEventListener("storage", e => { if (e.key === CHAVE_LOCAL || e.key === CHAVE_SALVOS) pintar(); });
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
    const CHAVE_TEMA = "braila.theme.v1";
    const CHAVE_META_FOCO = "braila.goal.v1";
    const TEMAS = ["forest", "rain", "aurora", "city"];
    const SONS = {
      wolf: "/braila/assets/wolf-DeRfEwxl.mp3",
      beep: "/braila/assets/beep-BjcmDGxU.mp3",
    };
    const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;
    const MAX_AUSENCIA_MS = 6 * 3600 * 1000;

    function formatarDuracao(seg, curto = true) {
      const total = Math.max(0, Math.floor(seg || 0));
      if (total === 0) return curto ? "0m" : "0 min";
      if (total < 60) return `${total}s`;
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      if (h > 0) return m > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${h}h`;
      return curto ? `${m}m` : `${m} min`;
    }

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

    function sanitizarTopicos(bruto) {
      const out = {};
      if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return out;
      const entradas = Object.entries(bruto)
        .filter(([, v]) => v && typeof v === "object" && typeof v.n === "string" && v.n.trim())
        .map(([k, v]) => {
          const nome = v.n.trim().slice(0, 48);
          const chave = (typeof k === "string" && k.trim() ? k : nome)
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
            .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "topico";
          const s = clampInt(v.s, 0, 1e9, 0);
          const c = clampInt(v.c, 0, 1e6, 0);
          const d = clampInt(v.d, 1, 9999, 1);
          const l = clampInt(v.l, 0, 4102444800, 0);
          const ld = typeof v.ld === "string" && DIA_RE.test(v.ld) ? v.ld : "";
          return [chave, { n: nome, s, c, d, l, ld }];
        })
        .sort((a, b) => (b[1].l - a[1].l) || (b[1].s - a[1].s))
        .slice(0, 40);
      for (const [k, v] of entradas) out[k] = v;
      return out;
    }

    function mesclarTopicos(a, b) {
      const x = sanitizarTopicos(a);
      const y = sanitizarTopicos(b);
      const ks = [...new Set([...Object.keys(x), ...Object.keys(y)])];
      const out = {};
      for (const k of ks) {
        const xv = x[k], yv = y[k];
        if (xv && yv) {
          const maisRec = xv.l >= yv.l ? xv : yv;
          out[k] = {
            n: maisRec.n,
            s: Math.max(xv.s, yv.s),
            c: Math.max(xv.c, yv.c),
            d: Math.max(xv.d, yv.d),
            l: Math.max(xv.l, yv.l),
            ld: xv.ld >= yv.ld ? xv.ld : yv.ld,
          };
        } else {
          out[k] = xv || yv;
        }
      }
      return sanitizarTopicos(out);
    }

    function sanitizarStats(bruto) {
      const res = { s: 0, b: 0, sc: 0, bc: 0, d: {}, h: new Array(24).fill(0), hd: {}, tp: {} };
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
        const somaH = new Array(24).fill(0);
        if (bruto.hd && typeof bruto.hd === "object" && !Array.isArray(bruto.hd)) {
          for (const k of Object.keys(bruto.hd).filter(x => DIA_RE.test(x)).sort().slice(-30)) {
            const mapa = bruto.hd[k];
            if (!mapa || typeof mapa !== "object" || Array.isArray(mapa)) continue;
            const limpoDia = {};
            for (const [hrStr, val] of Object.entries(mapa)) {
              const hr = parseInt(hrStr, 10);
              if (!Number.isInteger(hr) || hr < 0 || hr > 23) continue;
              const seg = clampInt(val, 0, 3600, 0);
              if (seg > 0) {
                limpoDia[String(hr)] = seg;
                somaH[hr] += seg;
              }
            }
            if (Object.keys(limpoDia).length) res.hd[k] = limpoDia;
          }
        }
        for (let hr = 0; hr < 24; hr++) {
          const brutoH = Array.isArray(bruto.h) ? clampInt(bruto.h[hr], 0, 1e9, 0) : 0;
          res.h[hr] = Math.max(brutoH, somaH[hr]);
        }
        res.tp = sanitizarTopicos(bruto.tp);
        let ss = 0, sb = 0, sc = 0;
        for (const [s, b, c] of Object.values(res.d)) { ss += s; sb += b; sc += c; }
        res.s = Math.max(clampInt(bruto.s, 0, 1e9, 0), ss);
        res.b = Math.max(clampInt(bruto.b, 0, 1e9, 0), sb);
        res.sc = Math.max(clampInt(bruto.sc, 0, 1e6, 0), sc);
        res.bc = clampInt(bruto.bc, 0, 1e6, 0);
      }
      return res;
    }

    function mesclarStats(a, b) {
      const x = sanitizarStats(a);
      const y = sanitizarStats(b);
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
      const hks = [...new Set([...Object.keys(x.hd), ...Object.keys(y.hd)])].sort().slice(-30);
      const hd = {};
      const somaH = new Array(24).fill(0);
      for (const k of hks) {
        const xm = x.hd[k] || {};
        const ym = y.hd[k] || {};
        const dia = {};
        for (let hr = 0; hr < 24; hr++) {
          const key = String(hr);
          const v = Math.max(xm[key] || 0, ym[key] || 0);
          if (v > 0) { dia[key] = Math.min(3600, v); somaH[hr] += dia[key]; }
        }
        if (Object.keys(dia).length) hd[k] = dia;
      }
      const h = new Array(24).fill(0);
      for (let hr = 0; hr < 24; hr++) {
        h[hr] = Math.max(x.h[hr] || 0, y.h[hr] || 0, somaH[hr]);
      }
      const tp = mesclarTopicos(x.tp, y.tp);
      return { s: Math.max(x.s, y.s, ss), b: Math.max(x.b, y.b, sb), sc: Math.max(x.sc, y.sc, sc), bc: Math.max(x.bc, y.bc), d, h, hd, tp };
    }

    function lerStats() {
      try { return sanitizarStats(JSON.parse(localStorage.getItem(CHAVE_STATS) || "{}")); }
      catch (e) { return sanitizarStats(null); }
    }

    function lerTema() {
      try {
        const v = localStorage.getItem(CHAVE_TEMA);
        return TEMAS.includes(v) ? v : "forest";
      } catch (e) { return "forest"; }
    }

    function gravarTema(tm) {
      if (!TEMAS.includes(tm)) return;
      try { localStorage.setItem(CHAVE_TEMA, tm); } catch (e) {}
    }

    function lerMetaFoco() {
      try { return clampInt(localStorage.getItem(CHAVE_META_FOCO), 0, 3600, 0); }
      catch (e) { return 0; }
    }

    function gravarMetaFoco(min) {
      const limpo = clampInt(min, 0, 3600, 0);
      try { localStorage.setItem(CHAVE_META_FOCO, String(limpo)); } catch (e) {}
      return limpo;
    }

    // Soma segundos de estudo desde segunda-feira 00:00 da semana atual até hoje.
    function focoSemanaAtual(statsObj, agoraMs = Date.now()) {
      const st = sanitizarStats(statsObj);
      const dt = new Date(agoraMs);
      dt.setHours(12, 0, 0, 0);
      const diaSem = dt.getDay(); // 0=dom, 1=seg..6=sab
      const diasDesdeSeg = diaSem === 0 ? 6 : diaSem - 1;
      let total = 0;
      for (let i = 0; i <= diasDesdeSeg; i++) {
        const x = new Date(dt);
        x.setDate(dt.getDate() - i);
        const row = st.d[chaveDia(x.getTime())];
        if (row) total += row[0];
      }
      return total;
    }

    // Retenção estimada por tópico livre via Ebbinghaus R(t) = e^(-t/S),
    // com S = 7, 21, 45 ou 90 dias conforme dias espaçados estudados (d).
    function calcularRetencaoTopicos(tpObj, agoraMs = Date.now()) {
      const limpo = sanitizarTopicos(tpObj);
      const lista = Object.entries(limpo).map(([chave, tp]) => {
        const S = tp.d >= 6 ? 90 : tp.d >= 4 ? 45 : tp.d >= 2 ? 21 : 7;
        const dtDias = tp.l > 0 ? Math.max(0, (agoraMs / 1000 - tp.l) / 86400) : 0;
        const ret = Math.exp(-dtDias / S);
        return {
          chave,
          nome: tp.n,
          s: tp.s,
          c: tp.c,
          d: tp.d,
          l: tp.l,
          ld: tp.ld,
          S,
          ret,
          retPct: Math.round(ret * 100),
          precisaRevisar: ret < 0.7,
        };
      });
      lista.sort((a, b) => (a.ret - b.ret) || (b.s - a.s));
      return lista;
    }

    function gravarStats(obj) {
      try { localStorage.setItem(CHAVE_STATS, JSON.stringify(sanitizarStats(obj))); } catch (e) {}
    }

    // Distribui um intervalo de estudo [refMs - segs*1000, refMs] nas horas do relógio.
    function creditarHoras(cur, segs, refMs) {
      let restante = Math.max(0, Math.floor(segs));
      let fim = refMs;
      let guard = 0;
      while (restante > 0 && guard < 24) {
        guard++;
        const dt = new Date(fim - 1);
        const hr = dt.getHours();
        const k = chaveDia(dt.getTime());
        const inicioHora = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), hr, 0, 0, 0).getTime();
        const naHora = Math.min(restante, Math.max(1, Math.ceil((fim - inicioHora) / 1000)));
        cur.h[hr] = (cur.h[hr] || 0) + naHora;
        if (!cur.hd[k]) cur.hd[k] = {};
        cur.hd[k][String(hr)] = Math.min(3600, (cur.hd[k][String(hr)] || 0) + naHora);
        fim -= naHora * 1000;
        restante -= naHora;
      }
      const hks = Object.keys(cur.hd).sort();
      while (hks.length > 30) delete cur.hd[hks.shift()];
    }

    function creditarStats(isBreak, segs, ciclo, refMs = Date.now()) {
      if (segs <= 0 && !ciclo) return;
      const cur = lerStats();
      const k = chaveDia(refMs);
      if (!cur.d[k]) cur.d[k] = [0, 0, 0];
      if (segs > 0) {
        if (isBreak) { cur.b += segs; cur.d[k][1] += segs; }
        else {
          cur.s += segs;
          cur.d[k][0] += segs;
          creditarHoras(cur, segs, refMs);
        }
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
        const tm = lerTimer();
        const st = lerStats();
        await dados.gravarNuvem({
          braila: {
            studyTimeMin: tm.studyTimeMin,
            breakTimeMin: tm.breakTimeMin,
            cyclesCompleted: tm.cyclesCompleted,
            s: st.s, b: st.b, sc: st.sc, bc: st.bc, d: st.d, h: st.h, hd: st.hd, tp: st.tp,
            theme: lerTema(),
            goalM: lerMetaFoco(),
          },
        });
      } catch (e) {}
    }

    function tocarAlerta(isBreak) {
      const tm = lerTimer();
      if (tm.muted) return;
      try {
        const a = new Audio(isBreak ? SONS.wolf : SONS.beep);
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

    return { CHAVE_TIMER, CHAVE_STATS, CHAVE_RUN, CHAVE_TEMA, CHAVE_META_FOCO, TEMAS, SONS, lerTimer, gravarTimer, lerTema, gravarTema, lerMetaFoco, gravarMetaFoco, focoSemanaAtual, calcularRetencaoTopicos, sanitizarStats, mesclarStats, lerStats, gravarStats, creditarStats, creditarHoras, formatarDuracao, lerRun, gravarRun, limparRun, avancarRun, montarPilulaSeNecessario };
  })();

  return { EN, t, CONTA, PROVEDORES, TURNSTILE_SITEKEY, configurado, temSessao, cliente, usuario, ler, gravar, unir, lerRevisoes, gravarRevisoes, unirRevisoes, lerRemovidas, gravarRemovidas, gravarSincronizadas, lerSalvos, gravarSalvos, sanitizarSalvos, mesclarSalvos, alternarSalvo, lerUltima, revisar, paginaValida, dataValida, sincronizar, marcar, botao, dados, braila };
})();

const _initProgresso = () => { Progresso.botao(); Progresso.braila.montarPilulaSeNecessario(); };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", _initProgresso);
else _initProgresso();
