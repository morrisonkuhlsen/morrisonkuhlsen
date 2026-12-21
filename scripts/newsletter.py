#!/usr/bin/env python3
"""Newsletter automática: um e-mail para os inscritos a cada post novo.

Roda no GitHub Actions, no job "newsletter" de .github/workflows/deploy.yml,
depois de cada deploy (push ou cron que publica post agendado). Só usa a
biblioteca padrão do Python.

Passos:
 1. Lê https://morrisonkuhlsen.com/newsletter/posts.json (gerado pelo Jekyll)
    e escolhe os posts "novos": data >= NEWSLETTER_DESDE, publicados há no
    máximo JANELA_DIAS dias, sem `newsletter: false` no front matter.
 2. Tira os que já foram enviados (tabela newsletter_envios no Supabase).
 3. Sincroniza a lista: quem marcou "Novidades por e-mail" na conta (e tem o
    e-mail confirmado) vira contato no Resend, no segmento do seu idioma.
    Quem desmarcou, apagou a conta ou se descadastrou pelo link do e-mail sai
    da lista; o descadastro pelo e-mail volta para a conta (user_metadata e
    tabela consentimentos, origem "email").
 4. Para cada post novo, espera a página responder 200 e cria um Broadcast
    no Resend para o segmento do idioma do post. O Resend põe o link de
    descadastro de cada pessoa e os cabeçalhos List-Unsubscribe.

Segurança:
 - Sem as duas chaves (SUPABASE_SECRET_KEY e RESEND_API_KEY), sai sem fazer
   nada. Sem NEWSLETTER_ATIVA=true, roda em SIMULAÇÃO: lê tudo, não grava
   nada e não envia nada, só mostra o que faria.
 - O log do Actions é público neste repositório: o script só imprime
   contagens e URLs de posts, nunca e-mails nem ids de usuários.
 - O registro em newsletter_envios (chave primária = URL do post) é gravado
   antes do envio: um post nunca sai duas vezes, mesmo com dois deploys
   seguidos.

Uso local (simulação): SUPABASE_SECRET_KEY=... RESEND_API_KEY=... python3 scripts/newsletter.py
"""
import datetime as dt
import html
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

SITE = "https://morrisonkuhlsen.com"
SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://zrbmeeeownzakfnpegyj.supabase.co").rstrip("/")
SUPABASE_KEY = os.environ.get("SUPABASE_SECRET_KEY", "").strip()
RESEND_KEY = os.environ.get("RESEND_API_KEY", "").strip()
ATIVA = os.environ.get("NEWSLETTER_ATIVA", "").strip().lower() == "true"
# Posts com data anterior a esta nunca disparam envio (a newsletter começou aqui).
DESDE = os.environ.get("NEWSLETTER_DESDE", "2026-12-18")
JANELA_DIAS = 7
REMETENTE = "MorrisonKühlsen <novidades@morrisonkuhlsen.com>"
SEGMENTOS = {"pt": "Novidades (PT)", "en": "News (EN)"}
UA = "morrisonkuhlsen-newsletter/1.0"
BRT = dt.timezone(dt.timedelta(hours=-3))  # o Brasil não tem horário de verão desde 2019


def log(msg):
    print(msg, flush=True)


# ─── HTTP ────────────────────────────────────────────────────────────────
def http(metodo, url, cabecalhos=None, corpo=None, tentativas=4):
    """Devolve (status, json_ou_texto). Repete em 429 e 5xx."""
    dados = None
    cab = {"User-Agent": UA, "Accept": "application/json"}
    cab.update(cabecalhos or {})
    if corpo is not None:
        dados = json.dumps(corpo).encode("utf-8")
        cab["Content-Type"] = "application/json"
    for i in range(tentativas):
        req = urllib.request.Request(url, data=dados, method=metodo, headers=cab)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                bruto = r.read().decode("utf-8")
                status = r.status
        except urllib.error.HTTPError as e:
            bruto = e.read().decode("utf-8", "replace")
            status = e.code
        except urllib.error.URLError as e:
            status, bruto = 0, str(e.reason)
        if status == 429 or status >= 500 or status == 0:
            time.sleep(min(2 ** i, 10))
            continue
        try:
            return status, json.loads(bruto) if bruto else None
        except json.JSONDecodeError:
            return status, bruto
    return status, bruto


class Falha(Exception):
    pass


def ok(status, resp, oque):
    if not 200 <= status < 300:
        # Só o tipo do erro: a mensagem pode repetir o e-mail da pessoa, e o
        # log do Actions é público.
        tipo = ""
        if isinstance(resp, dict):
            tipo = resp.get("name") or resp.get("code") or resp.get("error_code") or resp.get("error") or ""
        raise Falha(f"{oque}: HTTP {status} {str(tipo)[:80]}")
    return resp


def resend(metodo, caminho, corpo=None):
    time.sleep(0.15)  # limite do Resend: 10 requisições por segundo por time
    return http(metodo, "https://api.resend.com" + caminho,
                {"Authorization": f"Bearer {RESEND_KEY}"}, corpo)


def supabase(metodo, caminho, corpo=None, extra=None):
    cab = {"apikey": SUPABASE_KEY}
    # Chave antiga (service_role) é um JWT e vai também no Authorization; a
    # chave nova (sb_secret_...) vai só no apikey.
    if SUPABASE_KEY.startswith("eyJ"):
        cab["Authorization"] = f"Bearer {SUPABASE_KEY}"
    cab.update(extra or {})
    return http(metodo, SUPABASE_URL + caminho, cab, corpo)


# ─── Posts ───────────────────────────────────────────────────────────────
def posts_novos():
    status, posts = http("GET", f"{SITE}/newsletter/posts.json?t={int(time.time())}")
    ok(status, posts, "ler posts.json")
    hoje = dt.datetime.now(BRT).date()
    limite = (hoje - dt.timedelta(days=JANELA_DIAS)).isoformat()
    novos = [p for p in posts
             if p.get("newsletter") and p.get("lang") in SEGMENTOS
             and p["data"] >= DESDE and p["data"] >= limite and p["data"] <= hoje.isoformat()]
    return novos


def ja_enviados(urls):
    validas = [u for u in urls if isinstance(u, str) and u.startswith(SITE + "/")]
    if not validas:
        return set()
    filtro = ",".join('"' + u.replace("\\", "\\\\").replace('"', '\\"') + '"' for u in validas)
    status, linhas = supabase("GET", "/rest/v1/newsletter_envios?select=post&post=in.("
                              + urllib.parse.quote(filtro, safe=',"') + ")")
    ok(status, linhas, "ler newsletter_envios")
    return {l["post"] for l in linhas}


def esperar_no_ar(url, minutos=15):
    """O job roda logo depois do deploy; o CDN do GitHub Pages pode demorar."""
    fim = time.time() + minutos * 60
    while time.time() < fim:
        status, _ = http("GET", f"{url}?t={int(time.time())}", tentativas=1)
        if status == 200:
            return True
        time.sleep(30)
    return False


# ─── Lista de inscritos ──────────────────────────────────────────────────
def usuarios():
    todos, pagina = [], 1
    while True:
        status, r = supabase("GET", f"/auth/v1/admin/users?page={pagina}&per_page=200")
        ok(status, r, "listar usuários do Supabase")
        lote = r.get("users", []) if isinstance(r, dict) else []
        todos.extend(lote)
        if len(lote) < 200:
            return todos
        pagina += 1


def contatos(segmento_id=None):
    todos, depois = [], None
    while True:
        q = {"limit": 100}
        if depois:
            q["after"] = depois
        if segmento_id:
            q["segment_id"] = segmento_id
        status, r = resend("GET", "/contacts?" + urllib.parse.urlencode(q))
        ok(status, r, "listar contatos do Resend")
        lote = r.get("data", [])
        todos.extend(lote)
        if not r.get("has_more") or not lote:
            return todos
        depois = lote[-1]["id"]


def segmentos():
    status, r = resend("GET", "/segments")
    ok(status, r, "listar segmentos do Resend")
    por_nome = {s["name"]: s["id"] for s in r.get("data", [])}
    ids = {}
    for idioma, nome in SEGMENTOS.items():
        if nome in por_nome:
            ids[idioma] = por_nome[nome]
        elif ATIVA:
            status, s = resend("POST", "/segments", {"name": nome})
            ids[idioma] = ok(status, s, "criar segmento")["id"]
            log(f"Segmento criado no Resend: {nome}")
        else:
            ids[idioma] = None
    return ids


def agora_iso():
    return dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z")


def gravar_novidades(u, novidades):
    meta = dict(u.get("user_metadata") or {})
    meta["novidades"] = novidades
    status, r = supabase("PUT", f"/auth/v1/admin/users/{u['id']}", {"user_metadata": meta})
    ok(status, r, "atualizar user_metadata")
    u["user_metadata"] = meta


def sincronizar(seg):
    """Deixa os dois segmentos do Resend iguais às escolhas feitas na conta."""
    conta = {"inscritos": 0, "novos": 0, "trocas": 0, "saidas": 0, "descadastros_email": 0, "reinscritos": 0}
    por_email = {c["email"].lower(): c for c in contatos()}
    membros = {idioma: ({c["email"].lower() for c in contatos(sid)} if sid else set())
               for idioma, sid in seg.items()}
    na_lista = membros["pt"] | membros["en"]
    querem = {}

    for u in usuarios():
        email = (u.get("email") or "").lower()
        meta = u.get("user_metadata")
        if not isinstance(meta, dict):
            continue
        nov = meta.get("novidades")
        if not email or not u.get("email_confirmed_at") or not isinstance(nov, dict) or nov.get("ativo") is not True:
            continue
        idioma = "en" if meta.get("idioma") == "en" else "pt"
        c = por_email.get(email)

        if c and c.get("unsubscribed"):
            sinc = nov.get("sinc_em") if isinstance(nov.get("sinc_em"), str) else ""
            em = nov.get("em") if isinstance(nov.get("em"), str) else ""
            if sinc and em <= sinc:
                # Descadastrou pelo link do e-mail depois da última sincronização:
                # a escolha volta para a conta, com registro do consentimento.
                conta["descadastros_email"] += 1
                if ATIVA:
                    gravar_novidades(u, {"ativo": False, "em": agora_iso(), "origem": "email"})
                    st, r = supabase("POST", "/rest/v1/consentimentos",
                                     {"user_id": u["id"], "tipo": "novidades", "valor": False, "origem": "email"},
                                     {"Prefer": "return=minimal"})
                    ok(st, r, "registrar descadastro")
                continue
            # Marcou de novo na conta depois de se descadastrar: vale a escolha mais nova.
            conta["reinscritos"] += 1
            if ATIVA:
                st, r = resend("PATCH", f"/contacts/{c['id']}", {"unsubscribed": False})
                ok(st, r, "reinscrever contato")

        querem[email] = idioma
        conta["inscritos"] += 1
        if ATIVA:
            if not c:
                st, r = resend("POST", "/contacts", {"email": u["email"], "unsubscribed": False,
                                                    "segments": [{"id": seg[idioma]}]})
                ok(st, r, "criar contato")
                conta["novos"] += 1
            else:
                if email not in membros[idioma]:
                    st, r = resend("POST", f"/contacts/{c['id']}/segments/{seg[idioma]}")
                    ok(st, r, "pôr contato no segmento")
                outro = "pt" if idioma == "en" else "en"
                if email in membros[outro]:
                    st, r = resend("DELETE", f"/contacts/{c['id']}/segments/{seg[outro]}")
                    ok(st, r, "tirar contato do outro segmento")
                    conta["trocas"] += 1
            if not nov.get("sinc_em") or (nov.get("em") or "") > nov["sinc_em"]:
                gravar_novidades(u, {**nov, "sinc_em": agora_iso()})
        elif not c:
            conta["novos"] += 1

    # Quem está na lista e não quer mais (desmarcou, apagou a conta ou não
    # confirmou o e-mail): o contato é apagado do Resend (minimização, LGPD).
    for email in na_lista - set(querem):
        conta["saidas"] += 1
        if ATIVA:
            st, r = resend("DELETE", f"/contacts/{por_email[email]['id']}")
            ok(st, r, "apagar contato")
    for idioma in SEGMENTOS:
        conta[idioma] = sum(1 for i in querem.values() if i == idioma)
    return conta


# ─── E-mail ──────────────────────────────────────────────────────────────
AZUL, TINTA, SUAVE, LINHA, FUNDO = "#2540d8", "#14161c", "#575d6b", "#e2e5ea", "#f5f6f8"
FONTE = "'Source Sans 3', 'Segoe UI', Helvetica, Arial, sans-serif"
MONO = "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace"
TEXTOS = {
    "pt": dict(rotulo="Post novo", botao="Ler o post", lang="pt-BR", conta=f"{SITE}/pt/minha-conta",
               motivo="Você recebe este e-mail porque marcou “Novidades por e-mail” na sua conta do",
               sair="Cancelar a inscrição", gerenciar="ou desmarque em Minha conta → Preferências"),
    "en": dict(rotulo="New post", botao="Read the post", lang="en", conta=f"{SITE}/en/my-account",
               motivo="You get this email because you ticked “News by email” in your account at",
               sair="Unsubscribe", gerenciar="or untick it in My account → Preferences"),
}


def montar_email(p):
    t = TEXTOS[p["lang"]]
    tit, desc, url = html.escape(p["titulo"]), html.escape(p["descricao"] or ""), html.escape(p["url"])
    capa = ""
    if p.get("capa"):
        capa = f'''
      <tr><td style="padding:8px 40px 0;"><a href="{url}"><img src="{html.escape(p["capa"])}" width="480" alt="" style="display:block;width:100%;max-width:480px;height:auto;border:0;border-radius:10px;"></a></td></tr>'''
    corpo = f'''<!DOCTYPE html>
<html lang="{t["lang"]}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>{tit}</title></head>
<body style="margin:0;padding:0;background:{FUNDO};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">{desc}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{FUNDO};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border:1px solid {LINHA};border-radius:16px;">
      <tr><td style="padding:32px 40px 8px;"><a href="{SITE}/" style="text-decoration:none;"><img src="{SITE}/assets/images/email/logo.png" width="180" height="61" alt="MorrisonKühlsen" style="display:block;border:0;font-family:{MONO};font-size:20px;font-weight:700;color:{TINTA};"></a></td></tr>
      <tr><td style="padding:16px 40px 0;font-family:{MONO};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:{AZUL};font-weight:700;">{t["rotulo"]}</td></tr>
      <tr><td style="padding:8px 40px 12px;font-family:{MONO};font-size:24px;line-height:1.25;font-weight:700;color:{TINTA};"><a href="{url}" style="color:{TINTA};text-decoration:none;">{tit}</a></td></tr>{capa}
      <tr><td style="padding:16px 40px 16px;font-family:{FONTE};font-size:16px;line-height:1.6;color:{SUAVE};">{desc}</td></tr>
      <tr><td style="padding:8px 40px 8px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:999px;background:{AZUL};">
          <a href="{url}" style="display:inline-block;padding:14px 30px;border-radius:999px;font-family:{FONTE};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;">{t["botao"]}</a>
        </td></tr></table>
      </td></tr>
      <tr><td style="padding:32px 40px 32px;">
        <div style="border-top:1px solid {LINHA};padding-top:16px;font-family:{FONTE};font-size:12px;line-height:1.6;color:{SUAVE};">
          {t["motivo"]} <a href="{SITE}/" style="color:{SUAVE};">morrisonkuhlsen.com</a>.<br>
          <a href="{{{{{{RESEND_UNSUBSCRIBE_URL}}}}}}" style="color:{SUAVE};">{t["sair"]}</a> {t["gerenciar"]}: <a href="{t["conta"]}" style="color:{SUAVE};">{t["conta"].replace("https://", "")}</a>.
        </div>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
'''
    texto = (f'{t["rotulo"]}: {p["titulo"]}\n\n{p["descricao"] or ""}\n\n{t["botao"]}: {p["url"]}\n\n--\n'
             f'{t["motivo"]} morrisonkuhlsen.com.\n{t["sair"]}: {{{{{{RESEND_UNSUBSCRIBE_URL}}}}}}\n'
             f'{t["gerenciar"]}: {t["conta"]}\n')
    return corpo, texto


def enviar(p, seg):
    corpo, texto = montar_email(p)
    # Reserva o post antes de enviar: se outro deploy já reservou, não envia.
    st, r = supabase("POST", "/rest/v1/newsletter_envios", {"post": p["url"], "idioma": p["lang"]},
                     {"Prefer": "return=minimal"})
    if st == 409:
        log(f"  já reservado por outra execução: {p['url']}")
        return
    ok(st, r, "reservar envio")
    try:
        st, b = resend("POST", "/broadcasts", {
            "segment_id": seg[p["lang"]], "from": REMETENTE, "subject": p["titulo"],
            "name": f"post {p['url']}", "html": corpo, "text": texto, "send": True})
        ok(st, b, "criar broadcast")
    except Falha:
        # Libera o post para a próxima execução tentar de novo.
        supabase("DELETE", "/rest/v1/newsletter_envios?post=eq." + urllib.parse.quote(p["url"], safe=""))
        raise
    supabase("PATCH", "/rest/v1/newsletter_envios?post=eq." + urllib.parse.quote(p["url"], safe=""),
             {"broadcast_id": b.get("id")}, {"Prefer": "return=minimal"})
    log(f"  enviado: {p['url']}")


def main():
    if not SUPABASE_KEY or not RESEND_KEY:
        log("Newsletter desligada: faltam os secrets SUPABASE_SECRET_KEY e/ou RESEND_API_KEY.")
        return 0
    modo = "ENVIO" if ATIVA else "SIMULAÇÃO (defina a variável NEWSLETTER_ATIVA=true para enviar)"
    log(f"Newsletter, modo {modo}.")

    novos = posts_novos()
    enviados = ja_enviados([p["url"] for p in novos])
    pendentes = [p for p in novos if p["url"] not in enviados]
    log(f"Posts dentro da janela: {len(novos)}; já enviados: {len(novos) - len(pendentes)}; a enviar: {len(pendentes)}.")
    if not pendentes and "--sincronizar" not in sys.argv:
        return 0

    seg = segmentos()
    conta = sincronizar(seg)
    log("Lista: " + ", ".join(f"{k} {v}" for k, v in conta.items()) + ".")

    for p in pendentes:
        log(f"Post {p['lang']}: {p['url']}")
        if not esperar_no_ar(p["url"]):
            raise Falha(f"a página não respondeu 200 em 15 minutos: {p['url']}")
        if conta[p["lang"]] == 0:
            # Segmento sem ninguém: não envia nem registra (se alguém se
            # inscrever dentro da janela de 7 dias, ainda recebe o post).
            log(f"  segmento {SEGMENTOS[p['lang']]} vazio: nada a enviar")
            continue
        if ATIVA:
            enviar(p, seg)
        else:
            log(f"  (simulação) enviaria para o segmento {SEGMENTOS[p['lang']]}: {p['titulo']}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Falha as e:
        log(f"ERRO: {e}")
        sys.exit(1)
