#!/usr/bin/env python3
"""Gera os modelos de e-mail do Supabase (Authentication → Emails → Templates).

Um arquivo por tipo de e-mail. Cada modelo tem as duas línguas e escolhe pelo
idioma gravado na conta no cadastro (user_metadata.idioma = "pt" | "en");
sem o campo, sai em português. `printf "%v"` evita erro do template do Go
quando o campo não existe.

HTML de e-mail: tabelas e estilos embutidos (os clientes de e-mail ignoram
<style> e CSS moderno), largura máxima de 560 px, botão "à prova de balas".
"""
from pathlib import Path

SE_EN = '{{ if eq (printf "%v" .Data.idioma) "en" }}'
SENAO = '{{ else }}'
FIM = '{{ end }}'

def tr(pt, en):
    return f'{SE_EN}{en}{SENAO}{pt}{FIM}'

AZUL, TINTA, SUAVE, LINHA, FUNDO = '#2540d8', '#14161c', '#575d6b', '#e2e5ea', '#f5f6f8'
FONTE = "'Source Sans 3', 'Segoe UI', Helvetica, Arial, sans-serif"
MONO = "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace"

def pagina(previa, titulo, texto, botao=None, url=None, codigo=None, aviso=None):
    corpo_botao = ''
    if botao:
        corpo_botao = f'''
          <tr><td style="padding:8px 40px 8px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="border-radius:999px;background:{AZUL};">
                <a href="{url}" style="display:inline-block;padding:14px 30px;border-radius:999px;font-family:{FONTE};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;">{botao}</a>
              </td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:20px 40px 0;font-family:{FONTE};font-size:13px;line-height:1.5;color:{SUAVE};">
            {tr("Se o botão não funcionar, copie este endereço no navegador:", "If the button does not work, copy this address into your browser:")}<br>
            <a href="{url}" style="color:{AZUL};word-break:break-all;">{url}</a>
          </td></tr>'''
    if codigo:
        corpo_botao = f'''
          <tr><td style="padding:8px 40px 8px;">
            <div style="display:inline-block;padding:14px 24px;border:1px solid {LINHA};border-radius:12px;background:{FUNDO};font-family:{MONO};font-size:28px;font-weight:700;letter-spacing:6px;color:{TINTA};">{codigo}</div>
          </td></tr>'''
    bloco_aviso = ''
    if aviso:
        bloco_aviso = f'''
          <tr><td style="padding:24px 40px 0;">
            <div style="padding:12px 16px;border-left:4px solid {AZUL};background:#eff6ff;font-family:{FONTE};font-size:14px;line-height:1.5;color:{TINTA};">{aviso}</div>
          </td></tr>'''
    return f'''<!DOCTYPE html>
<html lang="{tr("pt-BR", "en")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>{titulo}</title>
</head>
<body style="margin:0;padding:0;background:{FUNDO};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">{previa}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{FUNDO};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border:1px solid {LINHA};border-radius:16px;">
      <tr><td style="padding:32px 40px 8px;">
        <a href="https://morrisonkuhlsen.com/" style="text-decoration:none;"><img src="https://morrisonkuhlsen.com/assets/images/email/logo.png" width="180" height="61" alt="MorrisonKühlsen" style="display:block;border:0;font-family:{MONO};font-size:20px;font-weight:700;color:{TINTA};"></a>
      </td></tr>
      <tr><td style="padding:16px 40px 0;font-family:{MONO};font-size:24px;line-height:1.25;font-weight:700;color:{TINTA};">{titulo}</td></tr>
      <tr><td style="padding:12px 40px 16px;font-family:{FONTE};font-size:16px;line-height:1.6;color:{SUAVE};">{texto}</td></tr>{corpo_botao}{bloco_aviso}
      <tr><td style="padding:32px 40px 32px;">
        <div style="border-top:1px solid {LINHA};padding-top:16px;font-family:{FONTE};font-size:12px;line-height:1.6;color:{SUAVE};">
          {tr("Você recebeu este e-mail porque alguém usou este endereço na área de conta do", "You got this email because someone used this address in the account area of")} <a href="https://morrisonkuhlsen.com/" style="color:{SUAVE};">morrisonkuhlsen.com</a>. {tr("Se não foi você, é só ignorar: nada muda na sua caixa.", "If it was not you, just ignore it: nothing will change.")}<br>
          {tr("E-mail automático, não responda. Dúvidas:", "Automatic email, do not reply. Questions:")} <a href="https://morrisonkuhlsen.com/{tr("pt/contato", "en/contact")}" style="color:{SUAVE};">{tr("página de contato", "contact page")}</a>.
        </div>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
'''

def link(tipo):
    """Link direto para a página da conta, na língua do leitor, com o código
    do e-mail (token_hash). A página o confere com verifyOtp; funciona em
    qualquer navegador, ao contrário do ?code= do PKCE."""
    pagina_conta = tr("https://morrisonkuhlsen.com/pt/minha-conta", "https://morrisonkuhlsen.com/en/my-account")
    return f'{pagina_conta}?token_hash={{{{ .TokenHash }}}}&amp;type={tipo}'

MESMO_NAVEGADOR = tr("<strong>O link vale uma vez só, por 1 hora.</strong> Se você fizer um pedido novo, use o link do e-mail mais recente.",
                     "<strong>The link works once, for 1 hour.</strong> If you make a new request, use the link in the most recent email.")

modelos = {
  'confirmacao': dict(
    assunto='Confirme seu e-mail · Confirm your email',
    html=pagina(tr("Falta um passo para criar a sua conta.", "One step left to create your account."),
                tr("Confirme seu e-mail", "Confirm your email"),
                tr("Falta só um passo para criar a sua conta no MorrisonKühlsen. Confirme o endereço {{ .Email }} e o seu progresso nas lições passa a acompanhar você em qualquer aparelho.",
                   "Just one step left to create your MorrisonKühlsen account. Confirm the address {{ .Email }} and your lesson progress will follow you on any device."),
                botao=tr("Confirmar e-mail", "Confirm email"), url=link('email'), aviso=MESMO_NAVEGADOR)),
  'link': dict(
    assunto='Seu link de acesso · Your sign-in link',
    html=pagina(tr("Entre na sua conta sem senha.", "Sign in without a password."),
                tr("Seu link de acesso", "Your sign-in link"),
                tr("Use o botão abaixo para entrar na sua conta no MorrisonKühlsen, sem senha.", "Use the button below to sign in to your MorrisonKühlsen account, no password needed."),
                botao=tr("Entrar na conta", "Sign in"), url=link('email'), aviso=MESMO_NAVEGADOR)),
  'recuperacao': dict(
    assunto='Crie uma nova senha · Reset your password',
    html=pagina(tr("Pedido de nova senha.", "Password reset request."),
                tr("Crie uma nova senha", "Reset your password"),
                tr("Recebemos um pedido para criar uma nova senha para {{ .Email }}. Use o botão abaixo para escolher a nova senha.",
                   "We received a request to reset the password for {{ .Email }}. Use the button below to choose a new one."),
                botao=tr("Criar nova senha", "Choose new password"), url=link('recovery'), aviso=MESMO_NAVEGADOR)),
  'troca-email': dict(
    assunto='Confirme a troca de e-mail · Confirm your email change',
    html=pagina(tr("Confirme o novo endereço da sua conta.", "Confirm your account's new address."),
                tr("Confirme a troca de e-mail", "Confirm your email change"),
                tr("Recebemos um pedido para trocar o e-mail da conta de {{ .Email }} para {{ .NewEmail }}. Confirme para concluir a troca.",
                   "We received a request to change the account email from {{ .Email }} to {{ .NewEmail }}. Confirm to finish the change."),
                botao=tr("Confirmar troca", "Confirm change"), url=link('email_change'), aviso=MESMO_NAVEGADOR)),
  'reautenticacao': dict(
    assunto='Seu código de confirmação · Your confirmation code',
    html=pagina(tr("Código para confirmar que é você.", "Code to confirm it is you."),
                tr("Seu código de confirmação", "Your confirmation code"),
                tr("Use o código abaixo para confirmar que é você. Ele vale por pouco tempo; não o passe para ninguém.",
                   "Use the code below to confirm it is you. It is valid for a short time; do not share it with anyone."),
                codigo='{{ .Token }}')),
}

if __name__ == '__main__':
    aqui = Path(__file__).parent
    for nome, m in modelos.items():
        (aqui / f'{nome}.html').write_text(m['html'], encoding='utf-8')
        print(f'{nome}.html  assunto: {m["assunto"]}')
