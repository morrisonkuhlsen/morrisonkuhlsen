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
    const { data, error } = await c.from("progresso").select("pagina, concluida_em");
    if (error) throw error;
    const remoto = {};
    for (const r of data) if (paginaValida(r.pagina)) remoto[r.pagina] = r.concluida_em;
    const local = ler();
    const enviar = Object.entries(local)
      .filter(([p, d]) => !(p in remoto) || Date.parse(d) < Date.parse(remoto[p]))
      .map(([pagina, concluida_em]) => ({ pagina, concluida_em }));
    if (enviar.length) {
      const { error: e2 } = await c.from("progresso").upsert(enviar, { onConflict: "user_id,pagina" });
      if (e2) throw e2;
    }
    gravar(unir(remoto, local));
    return { conectado: true, enviados: enviar.length, total: Object.keys(unir(remoto, local)).length };
  }

  // Marca ou desmarca. O navegador é atualizado primeiro; a conta, depois.
  // Se a conta falhar, a exceção sobe e o botão avisa, mas o local fica.
  async function marcar(pagina, feito) {
    if (!paginaValida(pagina)) return;
    const local = ler();
    if (feito) local[pagina] = local[pagina] || new Date().toISOString();
    else delete local[pagina];
    if (!gravar(local)) throw new Error("local");
    if (!temSessao()) return;
    const c = await cliente();
    if (!c || !(await usuario())) return;
    const r = feito
      ? await c.from("progresso").upsert({ pagina, concluida_em: local[pagina] }, { onConflict: "user_id,pagina" })
      : await c.from("progresso").delete().eq("pagina", pagina);
    if (r.error) throw r.error;
  }

  // ─── Botão nas lições ────────────────────────────────────────────────────
  function botao() {
    const main = document.querySelector("main.card");
    const pagina = location.pathname;
    if (!main || !paginaValida(pagina) || main.querySelector(".mk-progresso")) return;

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

  return { EN, t, CONTA, PROVEDORES, TURNSTILE_SITEKEY, configurado, temSessao, cliente, usuario, ler, gravar, unir, paginaValida, dataValida, sincronizar, marcar, botao };
})();

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => Progresso.botao());
else Progresso.botao();
