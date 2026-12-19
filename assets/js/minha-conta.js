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
  const dizer = msg => { estado.textContent = msg; };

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

    // Painel: porcentagem geral (arredondada para baixo, para só mostrar 100%
    // quando tudo estiver feito) e o anel, que usa pathLength="100".
    const pct = n ? Math.floor((100 * feitas) / n) : 0;
    const pctEl = $("[data-conta-pct]");
    const anel = $("[data-conta-anel]");
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (anel) anel.setAttribute("stroke-dasharray", `${pct} ${100 - pct}`);

    // Um cartão por área: quantas feitas, barra e a próxima lição não feita
    // (na ordem do índice); com tudo feito, o link vira "Revisar" a primeira.
    for (const area of raiz.querySelectorAll("[data-area]")) {
      const daArea = itens.filter(li => li.dataset.pagina.startsWith(area.dataset.area));
      const feitasArea = daArea.filter(li => li.classList.contains("is-feita")).length;
      const tot = daArea.length;
      const p = tot ? Math.floor((100 * feitasArea) / tot) : 0;
      area.querySelector("[data-area-conta]").textContent = P.EN
        ? `${feitasArea} of ${tot} finished`
        : `${feitasArea} de ${tot} ${tot === 1 ? "concluída" : "concluídas"}`;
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

  // ─── Filtro da lista (Todas / Concluídas / A fazer) ──────────────────────
  let filtro = "todas";
  function aplicarFiltro() {
    let visiveis = 0;
    for (const li of itens) {
      const feita = li.classList.contains("is-feita");
      const mostra = filtro === "todas" || (filtro === "feitas" ? feita : !feita);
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
  }
  for (const b of raiz.querySelectorAll("[data-filtro]")) {
    b.addEventListener("click", () => {
      filtro = b.dataset.filtro;
      for (const o of raiz.querySelectorAll("[data-filtro]")) o.setAttribute("aria-pressed", String(o === b));
      aplicarFiltro();
    });
  }

  // ─── Conta ───────────────────────────────────────────────────────────────
  let usuarioAtual = null;

  function mostrarConta(u) {
    usuarioAtual = u;
    if (telaRecuperacao && u) return;
    form.hidden = Boolean(u);
    entrada.hidden = Boolean(u);
    corpo.hidden = !u;
    logado.hidden = !u;
    // O link do topo do site troca "Entrar" por "Minha conta" na hora.
    const topo = document.querySelector("[data-conta-topo] .topbar-conta__rotulo");
    const rotulo = document.querySelector("[data-conta-topo]");
    if (topo && rotulo) topo.textContent = u ? rotulo.dataset.rotuloLogado : t("Entrar", "Sign in");
    acoes.hidden = false;
    (u ? lugarEstado.dentro : lugarEstado.fora).appendChild(estado);
    btApagar.hidden = !u;
    if (!u) novaSenha.hidden = true;
    // O desafio anti-robô só é carregado quando o formulário aparece.
    if (!u) iniciarRobo();
    // O e-mail fica no topo do painel; a linha de estado é para avisos.
    const emailEl = $("[data-conta-email]");
    if (emailEl) emailEl.textContent = u ? u.email : "";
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
          const { data: d, error } = await c.auth.signUp({ email, password: senha, options: { emailRedirectTo: volta, captchaToken, data: { idioma: P.EN ? "en" : "pt" } } });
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
