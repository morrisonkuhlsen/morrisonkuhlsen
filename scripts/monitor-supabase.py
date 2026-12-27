#!/usr/bin/env python3
"""Monitor de uso e saúde do Supabase (Plano Free) para GitHub Actions.

Roda todo dia (para reduzir o risco da pausa automática por 7 dias de
inatividade) e pode ser disparado manualmente em Actions -> Monitor Supabase.

Métricas monitoradas contra os limites do plano Free:
 - Tamanho do banco Postgres (limite: 500 MB) — via RPC `public.uso_banco()`
   (ou Management API `database/query` se SUPABASE_ACCESS_TOKEN estiver definido).
 - Usuários ativos nos últimos 30 dias / MAU (limite: 50.000) — via Auth Admin API.
 - Contagem de linhas e tamanho das tabelas principais (`progresso`,
   `dados_usuario`, `consentimentos`, `newsletter_envios`).
 - Opcional (com SUPABASE_ACCESS_TOKEN): Supabase Security Advisor (erros/avisos).

Alertas:
 - Quando o Supabase não responde ou recusa a chave (projeto pausado, chave
   trocada), o job sempre falha, mesmo com FALHAR_EM_ALERTA=false: sem uma
   leitura do banco que deu certo, não há anti-pausa.
 - Quando qualquer métrica atingir ou ultrapassar ALERTA_PCT (padrão: 50%),
   ou quando o Security Advisor apontar erro crítico:
   1. Grava um resumo visual no GitHub Actions Step Summary.
   2. Se RESEND_API_KEY e ALERTA_EMAIL estiverem configurados, envia um e-mail
      de alerta.
   3. Sai com código 1 (fazendo o próprio GitHub enviar e-mail ao dono do repo).

Segurança (repositório público):
 - Nunca imprime e-mails, IDs de usuário, chaves ou tokens nos logs.
 - Só usa a biblioteca padrão do Python (0 dependências externas).
"""
import datetime as dt
import html
import json
import os
import sys
import time
import urllib.error
import urllib.request

PROJECT_REF = os.environ.get("SUPABASE_PROJECT_REF", "zrbmeeeownzakfnpegyj").strip()
SUPABASE_URL = os.environ.get("SUPABASE_URL", f"https://{PROJECT_REF}.supabase.co").rstrip("/")
SUPABASE_KEY = os.environ.get("SUPABASE_SECRET_KEY", "").strip()
ACCESS_TOKEN = os.environ.get("SUPABASE_ACCESS_TOKEN", "").strip()
RESEND_KEY = os.environ.get("RESEND_API_KEY", "").strip()
ALERTA_EMAIL = os.environ.get("ALERTA_EMAIL", "").strip()
REMETENTE = "MorrisonKühlsen <nao-responda@morrisonkuhlsen.com>"
UA = "morrisonkuhlsen-monitor/1.0"

# Limites do plano Free do Supabase
LIMITE_DB_BYTES = 500 * 1024 * 1024  # 500 MB
LIMITE_MAU = 50_000                  # 50.000 MAUs/mês
LIMITE_EGRESS_GB = 5.0               # 5 GB/mês (conferido no painel Usage)

try:
    ALERTA_PCT = float(os.environ.get("ALERTA_PCT", "50"))
except ValueError:
    ALERTA_PCT = 50.0

FALHAR_EM_ALERTA = os.environ.get("FALHAR_EM_ALERTA", "true").strip().lower() != "false"


def log(msg):
    print(msg, flush=True)


def http(metodo, url, cabecalhos=None, corpo=None, tentativas=3):
    dados = None
    cab = {"User-Agent": UA, "Accept": "application/json"}
    cab.update(cabecalhos or {})
    if corpo is not None:
        dados = json.dumps(corpo).encode("utf-8")
        cab["Content-Type"] = "application/json"
    status, bruto = 0, ""
    for i in range(tentativas):
        req = urllib.request.Request(url, data=dados, method=metodo, headers=cab)
        try:
            with urllib.request.urlopen(req, timeout=25) as r:
                bruto = r.read().decode("utf-8")
                status = r.status
        except urllib.error.HTTPError as e:
            bruto = e.read().decode("utf-8", "replace")
            status = e.code
        except OSError as e:  # inclui URLError (DNS, conexão) e tempo esgotado
            status, bruto = 0, str(e)
        if status == 429 or status >= 500 or status == 0:
            time.sleep(min(2 ** i, 8))
            continue
        try:
            return status, json.loads(bruto) if bruto else None
        except json.JSONDecodeError:
            return status, bruto
    return status, bruto


def supabase_req(metodo, caminho, corpo=None):
    cab = {"apikey": SUPABASE_KEY}
    if SUPABASE_KEY.startswith("eyJ"):
        cab["Authorization"] = f"Bearer {SUPABASE_KEY}"
    return http(metodo, SUPABASE_URL + caminho, cab, corpo)


def mgmt_req(metodo, caminho, corpo=None):
    cab = {"Authorization": f"Bearer {ACCESS_TOKEN}"}
    return http(metodo, "https://api.supabase.com" + caminho, cab, corpo)


def barra_pct(pct, largura=16):
    cheios = max(0, min(largura, int(round((pct / 100.0) * largura))))
    return "█" * cheios + "░" * (largura - cheios)


def fmt_mb(n_bytes):
    return f"{n_bytes / (1024 * 1024):.2f} MB"


def verificar_contato():
    """Lê uma linha do banco. Devolve None se deu certo ou o motivo da falha.

    É esta leitura que conta como atividade; o motivo traz só o status HTTP,
    porque o log do Actions é público.
    """
    if SUPABASE_KEY:
        st, r = supabase_req("GET", "/rest/v1/newsletter_envios?select=post&limit=1")
    else:
        st, r = mgmt_req("POST", f"/v1/projects/{PROJECT_REF}/database/query", {"query": "select 1 as ok"})
    if 200 <= st < 300 and isinstance(r, list):
        return None
    if st == 0:
        return "Supabase não respondeu (projeto pausado ou fora do ar?)"
    if st in (401, 403):
        return f"Supabase recusou a chave (HTTP {st})"
    return f"Supabase não devolveu a leitura do banco (HTTP {st})"


def consultar_usuarios():
    """Conta total de contas e MAUs (ativos nos últimos 30 dias) sem logar PII."""
    agora = dt.datetime.now(dt.timezone.utc)
    corte = agora - dt.timedelta(days=30)
    total = 0
    confirmados = 0
    mau_30d = 0
    pagina = 1
    while True:
        st, r = supabase_req("GET", f"/auth/v1/admin/users?page={pagina}&per_page=200")
        if not (200 <= st < 300) or not isinstance(r, dict):
            return None
        lote = r.get("users") or []
        for u in lote:
            total += 1
            if u.get("email_confirmed_at"):
                confirmados += 1
            ult = u.get("last_sign_in_at") or u.get("created_at") or ""
            if isinstance(ult, str) and ult:
                try:
                    t_ult = dt.datetime.fromisoformat(ult.replace("Z", "+00:00"))
                    if t_ult >= corte:
                        mau_30d += 1
                except ValueError:
                    pass
        if len(lote) < 200:
            break
        pagina += 1
    return {"total": total, "confirmados": confirmados, "mau_30d": mau_30d}


def consultar_banco():
    """Obtém tamanho do banco e tabelas via RPC `uso_banco()` ou Management API."""
    # 1) Tenta RPC `public.uso_banco()` (funciona só com SUPABASE_SECRET_KEY)
    if SUPABASE_KEY:
        st, r = supabase_req("POST", "/rest/v1/rpc/uso_banco", {})
        if 200 <= st < 300 and isinstance(r, dict) and "db_bytes" in r:
            return r

    # 2) Fallback via Management API (`SUPABASE_ACCESS_TOKEN`), se configurada
    if ACCESS_TOKEN:
        sql = """
        select jsonb_build_object(
          'db_bytes', pg_database_size(current_database()),
          'tabelas', jsonb_build_object(
            'progresso', jsonb_build_object('linhas', (select count(*) from public.progresso), 'bytes', pg_total_relation_size('public.progresso')),
            'dados_usuario', jsonb_build_object('linhas', (select count(*) from public.dados_usuario), 'bytes', pg_total_relation_size('public.dados_usuario')),
            'consentimentos', jsonb_build_object('linhas', (select count(*) from public.consentimentos), 'bytes', pg_total_relation_size('public.consentimentos')),
            'newsletter_envios', jsonb_build_object('linhas', (select count(*) from public.newsletter_envios), 'bytes', pg_total_relation_size('public.newsletter_envios'))
          )
        ) as resumo;
        """
        st, r = mgmt_req("POST", f"/v1/projects/{PROJECT_REF}/database/query", {"query": sql})
        if 200 <= st < 300 and isinstance(r, list) and r and isinstance(r[0].get("resumo"), dict):
            return r[0]["resumo"]

    return None


def consultar_security_advisor():
    """Opcional: consulta o Security Advisor oficial via Management API."""
    if not ACCESS_TOKEN:
        return None
    st, r = mgmt_req("GET", f"/v1/projects/{PROJECT_REF}/advisors/security")
    if not (200 <= st < 300) or not isinstance(r, dict):
        return None
    lints = r.get("lints") or []
    erros = [l for l in lints if str(l.get("level", "")).upper() == "ERROR"]
    avisos = [l for l in lints if str(l.get("level", "")).upper() == "WARN"]
    return {
        "erros": len(erros),
        "avisos": len(avisos),
        "titulos_erro": [str(l.get("title") or l.get("name") or "erro")[:80] for l in erros[:5]],
    }


def enviar_email_alerta(alertas, linhas_md):
    if not RESEND_KEY or not ALERTA_EMAIL:
        return False
    assunto = f"[MorrisonKühlsen] Alerta Supabase ({len(alertas)} problema(s))"
    itens_html = "".join(f"<li>{html.escape(a)}</li>" for a in alertas)
    detalhes_html = "<br>".join(html.escape(l) for l in linhas_md)
    corpo_html = f"""<!DOCTYPE html>
<html lang="pt-BR"><body style="font-family:system-ui,sans-serif;color:#14161c;line-height:1.5;">
  <h2 style="margin:0 0 12px;">Alerta do Supabase (Plano Free)</h2>
  <p>O monitor automático detectou alertas no projeto <code>{html.escape(PROJECT_REF)}</code>:</p>
  <ul>{itens_html}</ul>
  <p style="font-family:monospace;font-size:13px;background:#f5f6f8;padding:12px;border-radius:8px;">{detalhes_html}</p>
  <p><a href="https://supabase.com/dashboard/org/_/usage">Abrir painel de uso (Usage) no Supabase</a></p>
</body></html>"""
    st, _ = http(
        "POST",
        "https://api.resend.com/emails",
        {"Authorization": f"Bearer {RESEND_KEY}"},
        {
            "from": REMETENTE,
            "to": [ALERTA_EMAIL],
            "subject": assunto,
            "html": corpo_html,
            "text": "Alertas Supabase:\n- " + "\n- ".join(alertas) + "\n\nPainel: https://supabase.com/dashboard/org/_/usage\n",
        },
    )
    return 200 <= st < 300


def escrever_summary(linhas_md):
    caminho = os.environ.get("GITHUB_STEP_SUMMARY", "").strip()
    if not caminho:
        return
    try:
        with open(caminho, "a", encoding="utf-8") as f:
            f.write("\n".join(linhas_md) + "\n")
    except OSError:
        pass


def main():
    if not SUPABASE_KEY and not ACCESS_TOKEN:
        log("Monitor desligado: defina SUPABASE_SECRET_KEY (e opcionalmente SUPABASE_ACCESS_TOKEN).")
        return 0

    # 0. Contato: sem ele, as outras consultas não dizem nada
    falha = verificar_contato()
    if falha:
        painel = f"https://supabase.com/dashboard/project/{PROJECT_REF}"
        log(f"FALHA: {falha}. Painel: {painel}")
        escrever_summary(["## Monitor Supabase · FALHA", "", f"{falha}. [Abrir o painel]({painel})."])
        if enviar_email_alerta([falha], [f"Painel do projeto: {painel}"]):
            log("E-mail de alerta enviado via Resend.")
        return 1
    log("  Contato: leitura do banco OK")

    alertas = []
    resumo_plain = []
    md = [
        f"## Monitor Supabase · Plano Free (alerta em >= {ALERTA_PCT:.0f}%)",
        "",
        "| Indicador | Uso atual | Limite Free | % | Barra |",
        "|---|---:|---:|---:|---|",
    ]

    # 1. Banco de dados (500 MB)
    banco = consultar_banco()
    if banco and isinstance(banco.get("db_bytes"), (int, float)):
        db_bytes = int(banco["db_bytes"])
        pct_db = (100.0 * db_bytes) / LIMITE_DB_BYTES
        linha = f"Banco: {fmt_mb(db_bytes)} / 500.00 MB ({pct_db:.2f}%)"
        log(f"  {linha}")
        resumo_plain.append(linha)
        md.append(f"| Banco de dados | {fmt_mb(db_bytes)} | 500 MB | **{pct_db:.2f}%** | `{barra_pct(pct_db)}` |")
        if pct_db >= ALERTA_PCT:
            alertas.append(f"Banco de dados em {pct_db:.1f}% ({fmt_mb(db_bytes)} de 500 MB)")
    else:
        log("  Banco: rode a função public.uso_banco() de supabase/schema.sql para medir os 500 MB.")
        md.append("| Banco de dados | — *(crie `uso_banco()`)* | 500 MB | — | — |")

    # 2. Usuários / MAU (50.000)
    usr = consultar_usuarios() if SUPABASE_KEY else None
    if usr:
        pct_mau = (100.0 * usr["mau_30d"]) / LIMITE_MAU
        linha = f"MAU (30d): {usr['mau_30d']} / {LIMITE_MAU} ({pct_mau:.3f}%) · total contas: {usr['total']} (confirmadas: {usr['confirmados']})"
        log(f"  {linha}")
        resumo_plain.append(linha)
        md.append(f"| MAU (últimos 30 dias) | {usr['mau_30d']} | 50.000 | **{pct_mau:.3f}%** | `{barra_pct(pct_mau)}` |")
        if pct_mau >= ALERTA_PCT:
            alertas.append(f"MAUs em {pct_mau:.1f}% ({usr['mau_30d']} de 50.000)")
    elif SUPABASE_KEY:
        alertas.append("Não foi possível consultar os usuários (Auth Admin API)")

    # 3. Tabelas (detalhamento)
    if banco and isinstance(banco.get("tabelas"), dict):
        md.extend(["", "### Tabelas", "", "| Tabela | Linhas | Tamanho |", "|---|---:|---:|"])
        for nome, info in banco["tabelas"].items():
            if not isinstance(info, dict):
                continue
            linhas = int(info.get("linhas") or 0)
            b = int(info.get("bytes") or 0)
            log(f"    {nome}: {linhas} linhas ({fmt_mb(b)})")
            md.append(f"| `public.{nome}` | {linhas} | {fmt_mb(b)} |")

    # 4. Security Advisor (opcional, com SUPABASE_ACCESS_TOKEN)
    sec = consultar_security_advisor()
    if sec:
        log(f"  Security Advisor: {sec['erros']} erros, {sec['avisos']} avisos")
        md.extend(["", f"**Security Advisor:** {sec['erros']} erro(s), {sec['avisos']} aviso(s)."])
        if sec["erros"] > 0:
            alertas.append(f"Security Advisor reportou {sec['erros']} erro(s): {', '.join(sec['titulos_erro'])}")

    md.extend([
        "",
        f"> **Egress ({LIMITE_EGRESS_GB:.0f} GB/mês):** conferência visual em [Organization → Usage](https://supabase.com/dashboard/org/_/usage).",
    ])
    escrever_summary(md)

    if alertas:
        log("\nALERTAS DISPARADOS:")
        for a in alertas:
            log(f"  ! {a}")
        if enviar_email_alerta(alertas, resumo_plain):
            log("E-mail de alerta enviado via Resend.")
        if FALHAR_EM_ALERTA:
            return 1
    else:
        log(f"\nOK: banco lido e métricas consultadas abaixo de {ALERTA_PCT:.0f}%.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
