#!/usr/bin/env node
/* Suíte de verificação da área do usuário (Minha conta / Progresso / Brai.la).
 * Rodar após `bundle exec jekyll build`:
 *   node scripts/testa-conta.js
 */
"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const RAIZ = path.resolve(__dirname, "..");
const ler = rel => fs.readFileSync(path.join(RAIZ, rel), "utf8");

let total = 0;
let falhas = 0;

async function teste(nome, fn) {
  total += 1;
  try {
    await fn();
    console.log(`  ok  ${nome}`);
  } catch (err) {
    falhas += 1;
    console.error(`  FAIL ${nome}\n      ${err && err.message ? err.message : err}`);
  }
}

async function main() {
  console.log("Verificando área do usuário (Minha conta / Progresso / Brai.la)…\n");

  // 1. Sintaxe JS
  for (const arq of ["assets/js/progresso.js", "assets/js/minha-conta.js", "braila/mk-stats.js", "braila/sw.js"]) {
    await teste(`sintaxe: ${arq}`, () => {
      execFileSync(process.execPath, ["--check", path.join(RAIZ, arq)], { stdio: "pipe" });
    });
  }

  // 2. Testes unitários de progresso.js (validação, tombstones, sync e Brai.la)
  const store = {};
  const resetStore = () => { for (const k of Object.keys(store)) delete store[k]; };
  global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; },
  };
  global.document = {
    documentElement: { lang: "pt" },
    readyState: "complete",
    querySelector: () => null,
    getElementById: () => null,
    addEventListener: () => {},
    dispatchEvent: () => {},
  };
  global.window = global;
  global.addEventListener = () => {};
  global.CustomEvent = function (n) { this.type = n; };
  global.location = { pathname: "/pt/minha-conta", search: "", hash: "" };

  // Mock de window.supabase para testar sincronizar() e dados_usuario sem rede
  const remotoRows = new Map();
  let dadosUsuarioRow = null;
  let tabelaDadosExiste = true;
  let mockUserMeta = {};
  let mockLogado = false;
  global.window.supabase = {
    createClient: () => ({
      auth: {
        getSession: async () => ({
          data: { session: mockLogado ? { user: { id: "u-test", email: "teste@exemplo.com", user_metadata: mockUserMeta } } : null },
        }),
        updateUser: async ({ data }) => {
          mockUserMeta = { ...mockUserMeta, ...data };
          return { data: { user: { id: "u-test", user_metadata: mockUserMeta } }, error: null };
        },
      },
      from: tabela => {
        if (tabela === "dados_usuario") {
          return {
            select: () => ({
              maybeSingle: async () => {
                if (!tabelaDadosExiste) return { data: null, error: { code: "42P01", message: "relation dados_usuario does not exist" } };
                return { data: dadosUsuarioRow, error: null };
              },
            }),
            upsert: async row => {
              if (!tabelaDadosExiste) return { error: { code: "42P01", message: "relation dados_usuario does not exist" } };
              dadosUsuarioRow = { ...(dadosUsuarioRow || {}), ...row };
              return { error: null };
            },
          };
        }
        assert.equal(tabela, "progresso");
        return {
          select: async () => ({ data: [...remotoRows.values()], error: null }),
          upsert: async linhas => {
            const arr = Array.isArray(linhas) ? linhas : [linhas];
            for (const l of arr) {
              remotoRows.set(l.pagina, {
                pagina: l.pagina,
                concluida_em: l.concluida_em,
                revisada_em: l.revisada_em || null,
              });
            }
            return { error: null };
          },
          delete: () => ({
            eq: async (_col, val) => { remotoRows.delete(val); return { error: null }; },
            in: async (_col, vals) => { for (const v of vals) remotoRows.delete(v); return { error: null }; },
          }),
          update: patch => ({
            eq: async (_col, val) => {
              const cur = remotoRows.get(val);
              if (cur) remotoRows.set(val, { ...cur, ...patch });
              return { error: null };
            },
          }),
        };
      },
    }),
  };

  require(path.join(RAIZ, "assets/js/progresso.js"));
  const P = global.window.Progresso;

  await teste("Progresso.paginaValida aceita caminhos válidos e barra inválidos", () => {
    assert.equal(P.paginaValida("/matematica-basica/potencias.html"), true);
    assert.equal(P.paginaValida("/problema-semanal/w01"), true);
    assert.equal(P.paginaValida("sem-barra"), false);
    assert.equal(P.paginaValida("/../etc/passwd"), false);
    assert.equal(P.paginaValida("/dupla//barra"), false);
    assert.equal(P.paginaValida("/Maiuscula"), false);
    assert.equal(P.paginaValida("/" + "a".repeat(205)), false);
  });

  await teste("Progresso.unir (mais antiga) e unirRevisoes (mais recente)", () => {
    const a = { "/calculo/limite.html": "2026-12-10T10:00:00.000Z" };
    const b = { "/calculo/limite.html": "2026-12-05T10:00:00.000Z" };
    assert.equal(P.unir(a, b)["/calculo/limite.html"], "2026-12-05T10:00:00.000Z");
    assert.equal(P.unirRevisoes(a, b)["/calculo/limite.html"], "2026-12-10T10:00:00.000Z");
  });

  await teste("Progresso.marcar registra e limpa tombstones (mk-removidas)", async () => {
    resetStore();
    mockLogado = false;
    await P.marcar("/calculo/limite.html", true);
    assert.ok("/calculo/limite.html" in P.ler());
    await P.marcar("/calculo/limite.html", false);
    assert.ok(!("/calculo/limite.html" in P.ler()));
    assert.ok("/calculo/limite.html" in P.lerRemovidas());
    await P.marcar("/calculo/limite.html", true);
    assert.ok(!("/calculo/limite.html" in P.lerRemovidas()));
  });

  await teste("Progresso.sincronizar propaga remoção offline e não ressuscita remoção remota", async () => {
    resetStore();
    remotoRows.clear();
    mockLogado = true;
    store["mk-sessao"] = "1";

    // Estado inicial sincronizado com 2 lições
    remotoRows.set("/calculo/limite.html", { pagina: "/calculo/limite.html", concluida_em: "2026-12-01T10:00:00.000Z", revisada_em: null });
    remotoRows.set("/calculo/derivada.html", { pagina: "/calculo/derivada.html", concluida_em: "2026-12-02T10:00:00.000Z", revisada_em: null });
    await P.sincronizar();
    assert.equal(Object.keys(P.ler()).length, 2);

    // 1) Outro aparelho removeu /calculo/derivada.html no servidor
    remotoRows.delete("/calculo/derivada.html");
    // 2) Este aparelho concluiu /calculo/integral.html offline (sem sessão temporariamente)
    mockLogado = false;
    await P.marcar("/calculo/integral.html", true);
    // 3) Este aparelho desmarcou /calculo/limite.html offline
    await P.marcar("/calculo/limite.html", false);

    // Volta online e sincroniza
    mockLogado = true;
    await P.sincronizar();

    const localFinal = P.ler();
    assert.ok(!("/calculo/limite.html" in localFinal), "remoção offline deve sumir");
    assert.ok(!remotoRows.has("/calculo/limite.html"), "remoção offline deve apagar no servidor");
    assert.ok(!("/calculo/derivada.html" in localFinal), "remoção remota não deve ressuscitar");
    assert.ok(!remotoRows.has("/calculo/derivada.html"), "remoção remota não deve ser reenviada");
    assert.ok("/calculo/integral.html" in localFinal, "conclusão offline deve ficar");
    assert.ok(remotoRows.has("/calculo/integral.html"), "conclusão offline deve subir para o servidor");
  });

  await teste("Progresso.salvos alterna, sanitiza e mescla corretamente", async () => {
    resetStore();
    mockLogado = false;
    const salvou = await P.alternarSalvo("/calculo/limite.html", "Limites");
    assert.equal(salvou, true);
    assert.equal(P.lerSalvos()["/calculo/limite.html"].t, "Limites");
    const mesclado = P.mesclarSalvos(P.lerSalvos(), {
      "/calculo/derivada.html": { t: "Derivadas", em: "2026-12-20T12:00:00.000Z" },
      "/../invalido": { t: "X", em: "2026-12-20T12:00:00.000Z" },
    });
    assert.ok("/calculo/limite.html" in mesclado);
    assert.ok("/calculo/derivada.html" in mesclado);
    assert.ok(!("/../invalido" in mesclado));
    const removeu = await P.alternarSalvo("/calculo/limite.html");
    assert.equal(removeu, false);
    assert.ok(!("/calculo/limite.html" in P.lerSalvos()));
  });

  await teste("Progresso.dados grava em dados_usuario (fora do JWT) e faz fallback se tabela ausente", async () => {
    resetStore();
    mockLogado = true;
    store["mk-sessao"] = "1";

    // Caso 1: tabela existe + migração de dados legados no JWT (em chamadas separadas)
    tabelaDadosExiste = true;
    dadosUsuarioRow = null;
    mockUserMeta = { braila: { s: 120 }, cards: { r: ["bayes"], d: [] } };
    P.dados._resetEstado();
    const lido1 = await P.dados.lerNuvem();
    assert.equal(lido1.origem, "tabela");
    assert.equal(lido1.braila.s, 120);
    assert.equal(lido1.legadoJwt, true);
    await P.dados.gravarNuvem({ cards: { r: ["bayes"], d: ["ols"] } });
    assert.equal(mockUserMeta.cards, null);
    await P.dados.gravarNuvem({ braila: { s: 300 } });
    assert.equal(dadosUsuarioRow.braila.s, 300);
    assert.equal(mockUserMeta.braila, null);

    // Caso 2: tabela ainda não criada -> fallback transparente para user_metadata
    tabelaDadosExiste = false;
    mockUserMeta = {};
    P.dados._resetEstado();
    await P.dados.gravarNuvem({ cards: { r: ["bayes"], d: [] } });
    assert.deepEqual(mockUserMeta.cards, { r: ["bayes"], d: [] });
    const lido2 = await P.dados.lerNuvem();
    assert.equal(lido2.origem, "metadata");
    assert.deepEqual(lido2.cards, { r: ["bayes"], d: [] });
  });

  await teste("Progresso.braila sanitizarStats, mesclarStats, formatarDuracao e avancarRun", () => {
    resetStore();
    const m = P.braila.mesclarStats(
      { s: 100, b: 20, sc: 1, bc: 0, d: { "2026-12-20": [100, 20, 1], "invalido": [99, 0, 0] } },
      { s: 180, b: 10, sc: 2, bc: 1, d: { "2026-12-20": [80, 30, 1], "2026-12-21": [100, 0, 1] } }
    );
    assert.equal(m.s, 200);
    assert.equal(m.b, 30);
    assert.equal(m.sc, 2);
    assert.equal(m.bc, 1);
    assert.equal("invalido" in m.d, false);
    assert.equal(P.braila.formatarDuracao(0, true), "0m");
    assert.equal(P.braila.formatarDuracao(45, true), "45s");
    assert.equal(P.braila.formatarDuracao(3660, true), "1h 01m");

    // Produção por hora atravessando virada de hora (14:50 -> 15:10 = 10 min em 14h + 10 min em 15h)
    const refMs = new Date(2026, 11, 21, 15, 10, 0, 0).getTime();
    P.braila.creditarStats(false, 1200, false, refMs);
    const stH = P.braila.lerStats();
    assert.equal(stH.h[14], 600);
    assert.equal(stH.h[15], 600);
    assert.equal(stH.hd["2026-12-21"]["14"], 600);
    assert.equal(stH.hd["2026-12-21"]["15"], 600);

    const mh = P.braila.mesclarStats(stH, {
      s: 1200, b: 0, sc: 0, bc: 0,
      d: { "2026-12-21": [1200, 0, 0] },
      h: Object.assign(new Array(24).fill(0), { 14: 900, 19: 1800 }),
      hd: { "2026-12-21": { "14": 900, "19": 1800 } },
    });
    assert.equal(mh.h[14], 900);
    assert.equal(mh.h[15], 600);
    assert.equal(mh.h[19], 1800);

    // Tópicos livres do Brai.la: sanitização e mesclagem entre aparelhos
    const mtp = P.braila.mesclarStats(
      { tp: { anatomia: { n: "Anatomia", s: 1800, c: 1, d: 1, l: 1700000100, ld: "2026-12-20" } } },
      { tp: { anatomia: { n: "Anatomia", s: 3600, c: 2, d: 2, l: 1700090000, ld: "2026-12-21" }, ingles: { n: "Inglês", s: 900, c: 1, d: 1, l: 1700090100, ld: "2026-12-21" } } }
    );
    assert.equal(mtp.tp.anatomia.s, 3600);
    assert.equal(mtp.tp.anatomia.d, 2);
    assert.equal(mtp.tp.ingles.n, "Inglês");

    const agora = Date.now();
    P.braila.gravarRun({
      status: "running",
      isBreak: false,
      studyTimeMin: 1,
      breakTimeMin: 1,
      endAt: agora - 5000,
      remMs: 0,
      lastAccountedAt: agora - 65000,
    });
    const av = P.braila.avancarRun(agora, { persistir: true, creditar: true });
    assert.ok(av && av.trocouFase && av.faseAtualBreak === true);
    assert.equal(P.braila.lerTimer().cyclesCompleted, 1);

    // Retenção Ebbinghaus de tópicos livres, meta semanal e tema
    const refAgora = new Date(2026, 11, 23, 12, 0, 0, 0).getTime(); // Quarta 23/12/2026
    const retLista = P.braila.calcularRetencaoTopicos({
      fresco: { n: "Fresco", s: 1800, c: 1, d: 4, l: Math.floor(refAgora / 1000) - 86400, ld: "2026-12-22" },
      antigo: { n: "Antigo", s: 900, c: 1, d: 1, l: Math.floor(refAgora / 1000) - 7 * 86400, ld: "2026-12-16" },
    }, refAgora);
    assert.equal(retLista[0].chave, "antigo");
    assert.equal(retLista[0].S, 7);
    assert.equal(retLista[0].retPct, Math.round(Math.exp(-1) * 100)); // ~37%
    assert.equal(retLista[0].precisaRevisar, true);
    assert.equal(retLista[1].chave, "fresco");
    assert.equal(retLista[1].S, 45);
    assert.equal(retLista[1].precisaRevisar, false);

    // Soma semanal (seg 21/12 + ter 22/12 + qua 23/12, ignorando dom 20/12 da semana anterior)
    const sem = P.braila.focoSemanaAtual({
      d: {
        "2026-12-20": [5000, 0, 1],
        "2026-12-21": [1800, 0, 1],
        "2026-12-23": [1200, 0, 1],
      },
    }, refAgora);
    assert.equal(sem, 3000);
    P.braila.gravarMetaFoco(300);
    assert.equal(P.braila.lerMetaFoco(), 300);
    P.braila.gravarTema("city");
    assert.equal(P.braila.lerTema(), "city");
  });

  // 3. Verificações no site construído (_site/)
  const jsConta = ler("assets/js/minha-conta.js");
  const jsAttrs = new Set([...jsConta.matchAll(/\[(data-[a-z0-9-]+)/g)].map(m => m[1]));
  const globais = new Set(["data-conta-topo", "data-theme-toggle"]);

  for (const [lang, htmlRel, jsonRel] of [
    ["pt", "_site/pt/minha-conta.html", "_site/assets/data/glossario-pt.json"],
    ["en", "_site/en/my-account.html", "_site/assets/data/glossario-en.json"],
  ]) {
    await teste(`HTML (${lang}): todos os seletores data-* de minha-conta.js existem`, () => {
      const html = ler(htmlRel);
      const faltando = [...jsAttrs].filter(a => !globais.has(a) && !html.includes(a)).sort();
      assert.deepEqual(faltando, []);
    });

    await teste(`HTML (${lang}): JSON de pares PT↔EN, erratas e glossário externo válidos`, () => {
      const html = ler(htmlRel);
      const mp = html.match(/<script[^>]*data-conta-pares[^>]*>([\s\S]*?)<\/script>/);
      assert.ok(mp, "bloco data-conta-pares ausente");
      const pares = JSON.parse(mp[1]);
      assert.ok(pares && typeof pares === "object" && Object.keys(pares).length >= 50);

      const m = html.match(/<script[^>]*data-conta-erratas[^>]*>([\s\S]*?)<\/script>/);
      assert.ok(m, "bloco data-conta-erratas ausente");
      const erratas = JSON.parse(m[1]);
      assert.ok(Array.isArray(erratas) && erratas.length > 0);

      const cards = JSON.parse(ler(jsonRel));
      assert.ok(Array.isArray(cards) && cards.length > 100);
      assert.ok(cards[0].t && cards[0].d && cards[0].s && Array.isArray(cards[0].u));
    });

    await teste(`HTML (${lang}): hash sha256 da CSP confere com o script embutido de tema`, () => {
      const html = ler(htmlRel);
      const mCsp = html.match(/http-equiv="Content-Security-Policy"[^>]*content="([^"]+)"/);
      assert.ok(mCsp, "meta CSP ausente");
      const mHash = mCsp[1].match(/'sha256-([A-Za-z0-9+/=]+)'/);
      assert.ok(mHash, "hash sha256 ausente na CSP");

      // Extrai o primeiro <script> inline no <head> (sem src e sem type="application/...")
      const head = html.slice(0, html.indexOf("</head>"));
      const mScript = head.match(/<script>([\s\S]*?)<\/script>/);
      assert.ok(mScript, "script inline de tema ausente no <head>");
      const calculado = crypto.createHash("sha256").update(mScript[1], "utf8").digest("base64");
      assert.equal(calculado, mHash[1], `CSP hash diverge: esperado ${calculado}, na meta ${mHash[1]}`);
    });
  }

  await teste("Build: pasta scripts/ excluída de _site/", () => {
    assert.equal(fs.existsSync(path.join(RAIZ, "_site/scripts")), false);
  });

  await teste("Build: Brai.la tem Service Worker, CSP, referrer e as 4 artes de tema em _site/", () => {
    for (const rel of [
      "_site/braila/sw.js",
      "_site/braila/assets/night-forest-Ddy2L7k1.webp",
      "_site/braila/assets/rain-night.webp",
      "_site/braila/assets/aurora-night.webp",
      "_site/braila/assets/city-night.webp",
    ]) {
      assert.equal(fs.existsSync(path.join(RAIZ, rel)), true, `faltando ${rel}`);
    }
    const htmlBraila = ler("_site/braila/index.html");
    assert.ok(htmlBraila.includes('http-equiv="Content-Security-Policy"'), "CSP ausente em braila/index.html");
    assert.ok(htmlBraila.includes('name="referrer" content="no-referrer"'), "referrer no-referrer ausente em braila/index.html");
  });

  await teste("Segurança SQL: RLS, REVOKE, search_path, sem USING(true) e sem pg_column_size em schema.sql", () => {
    const sql = ler("supabase/schema.sql").replace(/--[^\n]*/g, "");
    const tabelas = [...sql.matchAll(/create table if not exists\s+([\w.]+)/gi)].map(m => m[1]);
    assert.ok(tabelas.length >= 4, "esperadas >= 4 tabelas em schema.sql");
    for (const tb of tabelas) {
      assert.ok(
        new RegExp(`alter table\\s+${tb.replace(".", "\\.")}\\s+enable row level security`, "i").test(sql),
        `RLS desligado em ${tb}`
      );
      assert.ok(
        new RegExp(`revoke all on\\s+${tb.replace(".", "\\.")}\\s+from\\s+anon,\\s*authenticated`, "i").test(sql),
        `REVOKE ALL ausente em ${tb}`
      );
    }
    const funcs = [...sql.matchAll(/create or replace function\s+([\w.]+)\([^)]*\)([\s\S]*?)as \$\$/gi)];
    assert.ok(funcs.length >= 5, "esperadas >= 5 funções em schema.sql");
    for (const [, nome, cab] of funcs) {
      assert.ok(/set search_path\s*=\s*''/i.test(cab), `search_path não travado em ${nome}`);
      assert.ok(
        new RegExp(`revoke all on function\\s+${nome.replace(".", "\\.")}`, "i").test(sql),
        `REVOKE EXECUTE ausente em ${nome}`
      );
    }
    assert.equal(/using\s*\(\s*true\s*\)|with check\s*\(\s*true\s*\)/i.test(sql), false, "política permissiva USING/WITH CHECK (true) encontrada");
    assert.equal(/create\s+(or replace\s+)?(materialized\s+)?view/i.test(sql), false, "view sem auditoria encontrada");
    assert.equal(/\bpg_column_size\s*\(/i.test(sql), false, "pg_column_size permite bypass via compressão TOAST; usar octet_length(::text)");
    assert.ok(/origem in \('painel', 'preferencias'\)/i.test(sql), "policy de consentimentos deve restringir origem de authenticated");
  });

  await teste("Segurança newsletter.py e monitor-supabase.py: sintaxe válida e validação de tipos", () => {
    execFileSync("python3", ["-m", "py_compile", path.join(RAIZ, "scripts/newsletter.py")], { stdio: "pipe" });
    execFileSync("python3", ["-m", "py_compile", path.join(RAIZ, "scripts/monitor-supabase.py")], { stdio: "pipe" });
    const py = ler("scripts/newsletter.py");
    assert.ok(py.includes("isinstance(meta, dict)") && py.includes("isinstance(nov, dict)"), "validação de tipo de user_metadata ausente em newsletter.py");
  });

  await teste("SEO: títulos únicos na home/blog, x-default consistente, 1 H1 e JSON-LD válido em _site/", () => {
    const homePt = ler("_site/index.html");
    const homeEn = ler("_site/en/index.html");
    const tPt = (homePt.match(/<title>([^<]+)<\/title>/i) || [])[1];
    const tEn = (homeEn.match(/<title>([^<]+)<\/title>/i) || [])[1];
    assert.ok(tPt && tEn && tPt !== tEn, `títulos de home devem ser distintos: ${tPt} vs ${tEn}`);

    const xdPt = (homePt.match(/hreflang="x-default"\s+href="([^"]+)"/i) || [])[1];
    const xdEn = (homeEn.match(/hreflang="x-default"\s+href="([^"]+)"/i) || [])[1];
    assert.ok(xdPt && xdPt === xdEn, `x-default divergente entre PT e EN: ${xdPt} vs ${xdEn}`);

    const sm = ler("_site/sitemap.xml");
    assert.equal(sm.includes("jekyll-site"), false, "stub jekyll-site não deve entrar no sitemap.xml");

    const ga = ler("_site/greek-alphabet.html");
    assert.ok(ga.includes('rel="canonical"') && ga.includes('name="description"') && ga.includes("application/ld+json"));

    const deriv = ler("_site/derivadas/index.html");
    assert.equal((deriv.match(/<h1\b/gi) || []).length, 1, "derivadas/index.html deve ter exatamente 1 <h1>");

    const pot = ler("_site/matematica-basica/potencias.html");
    const mLd = pot.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
    assert.ok(mLd, "potencias.html deve ter JSON-LD");
    const parsed = JSON.parse(mLd[1]);
    assert.ok(parsed["@graph"] && parsed["@graph"][0]["@type"] === "LearningResource");
  });

  console.log(`\nResumo: ${total - falhas}/${total} passaram.`);
  if (falhas > 0) process.exit(1);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
