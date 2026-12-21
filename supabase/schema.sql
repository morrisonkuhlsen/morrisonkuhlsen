-- Área do usuário (protótipo): o progresso nas lições.
--
-- Rodar uma vez no SQL Editor do projeto no Supabase. O site só usa a chave
-- pública (anon); quem garante que cada pessoa vê e muda só o que é dela são
-- as regras de Row Level Security (RLS) abaixo. Sem RLS ligada, a chave
-- pública daria acesso à tabela inteira.
--
-- O que se guarda: o endereço da lição (ex.: /matematica-basica/potencias.html)
-- quando ela foi marcada como concluída e, se o leitor marcar "Já revisei",
-- a data da última revisão. Nada além disso; o e-mail fica só
-- na tabela de usuários do próprio Supabase (auth.users).

create table if not exists public.progresso (
  user_id      uuid        not null default auth.uid()
                           references auth.users (id) on delete cascade,
  pagina       text        not null,
  concluida_em timestamptz not null default now(),
  primary key (user_id, pagina),
  -- Só caminhos do próprio site, curtos: barra no começo, letras minúsculas,
  -- algarismos e - _ . /, sem ".." nem "//". Barra gravação de texto arbitrário.
  constraint pagina_formato check (
    char_length(pagina) between 2 and 200
    and pagina ~ '^/[a-z0-9/_.-]+$'
    and pagina !~ '\.\.'
    and pagina !~ '//'
  ),
  -- Data no futuro não faz sentido (folga de 1 dia para relógio adiantado).
  constraint data_valida check (concluida_em <= now() + interval '1 day')
);

-- Última revisão (botão "Já revisei" do painel). Fica vazia até a primeira
-- revisão; some junto com a linha quando a lição é desmarcada.
-- Em projeto que já existia (19/12/2026), estes dois comandos bastam.
alter table public.progresso add column if not exists revisada_em timestamptz;
alter table public.progresso drop constraint if exists revisada_valida;
alter table public.progresso add constraint revisada_valida
  check (revisada_em is null or revisada_em <= now() + interval '1 day');

alter table public.progresso enable row level security;

-- Visitante sem login (papel anon) não toca na tabela. O Supabase dá, por
-- padrão, todos os privilégios aos dois papéis, inclusive TRUNCATE (que passa
-- por cima da RLS): tira tudo e devolve só as quatro operações de que o site
-- precisa, e só a quem está logado.
revoke all on public.progresso from anon, authenticated;
grant select, insert, update, delete on public.progresso to authenticated;

-- (select auth.uid()) em vez de auth.uid(): o Postgres calcula uma vez por
-- consulta, não uma vez por linha.
drop policy if exists "le o proprio progresso" on public.progresso;
create policy "le o proprio progresso" on public.progresso
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "grava o proprio progresso" on public.progresso;
create policy "grava o proprio progresso" on public.progresso
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "atualiza o proprio progresso" on public.progresso;
create policy "atualiza o proprio progresso" on public.progresso
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "apaga o proprio progresso" on public.progresso;
create policy "apaga o proprio progresso" on public.progresso
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Teto de linhas por pessoa: o site tem menos de 200 lições, então 1.000
-- linhas é folga de sobra e impede alguém de encher o banco com uma conta só.
create or replace function public.progresso_limite()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Conta as outras lições: regravar uma que já existe (upsert) não esbarra no teto.
  if (select count(*) from public.progresso
      where user_id = new.user_id and pagina <> new.pagina) >= 1000 then
    raise exception 'limite de 1000 lições por conta';
  end if;
  return new;
end;
$$;

drop trigger if exists progresso_limite on public.progresso;
create trigger progresso_limite
  before insert on public.progresso
  for each row execute function public.progresso_limite();

revoke all on function public.progresso_limite() from public, anon, authenticated;

-- Apagar a conta (LGPD): o site não tem a chave de administrador, então a
-- própria pessoa logada chama esta função, que apaga só o usuário dela.
-- O "on delete cascade" leva junto o progresso.
-- security definer roda com o dono da função (que pode apagar em auth.users);
-- search_path vazio impede que alguém troque o significado dos nomes.
create or replace function public.apagar_conta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'é preciso estar logado';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.apagar_conta() from public, anon;
grant execute on function public.apagar_conta() to authenticated;

-- Tabelas criadas no futuro pelo postgres (painel e SQL Editor) não nascem
-- dando privilégio nenhum aos papéis do site; o padrão do Supabase dava
-- todos (inclusive TRUNCATE, que passa por cima da RLS). Cada tabela nova
-- recebe só o GRANT que precisar, como a de cima.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;

-- ─── Registro de consentimentos (20/12/2026) ─────────────────────────────
-- Aceite dos Termos de Uso (obrigatório para ter conta) e escolha sobre os
-- e-mails de novidades (opcional). O user_metadata guarda o estado atual,
-- para o site saber na hora; esta tabela guarda o HISTÓRICO, com a hora do
-- servidor, porque a LGPD (art. 8º, § 2º) põe no controlador o ônus de provar
-- o consentimento. Só se acrescentam linhas: ninguém do site altera nem apaga
-- uma linha; elas somem só com a conta (on delete cascade).
-- Em projeto que já existia, rodar só este bloco.
create table if not exists public.consentimentos (
  id        bigint generated always as identity primary key,
  user_id   uuid        not null default auth.uid()
                        references auth.users (id) on delete cascade,
  tipo      text        not null check (tipo in ('termos', 'novidades')),
  valor     boolean     not null,
  -- Versão dos termos aceita (data da "Última atualização"); vazia em "novidades".
  versao    text        check (versao is null or versao ~ '^\d{4}-\d{2}-\d{2}$'),
  -- De onde veio: cadastro, aceite pendente no painel ou Preferências.
  origem    text        not null check (origem in ('cadastro', 'painel', 'preferencias')),
  criado_em timestamptz not null default now()
);

alter table public.consentimentos enable row level security;

revoke all on public.consentimentos from anon, authenticated;
grant select, insert on public.consentimentos to authenticated;

drop policy if exists "le os proprios consentimentos" on public.consentimentos;
create policy "le os proprios consentimentos" on public.consentimentos
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- A hora é sempre a do servidor (o insert não pode mandar criado_em antigo).
-- Usuário logado só registra origens do cliente ('painel', 'preferencias')
-- com combinações válidas; 'cadastro' (gatilho) e 'email' (service_role)
-- ficam bloqueados para authenticated.
drop policy if exists "registra os proprios consentimentos" on public.consentimentos;
create policy "registra os proprios consentimentos" on public.consentimentos
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and origem in ('painel', 'preferencias')
    and (
      (tipo = 'termos' and valor = true and versao is not null)
      or (tipo = 'novidades' and versao is null)
    )
  );

create or replace function public.consentimentos_hora()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.criado_em := now();
  -- Teto contra abuso: 500 registros por conta é muito mais do que alguém
  -- marcando e desmarcando a opção de e-mails.
  if (select count(*) from public.consentimentos where user_id = new.user_id) >= 500 then
    raise exception 'limite de registros de consentimento';
  end if;
  return new;
end;
$$;

drop trigger if exists consentimentos_hora on public.consentimentos;
create trigger consentimentos_hora
  before insert on public.consentimentos
  for each row execute function public.consentimentos_hora();

revoke all on function public.consentimentos_hora() from public, anon, authenticated;

-- No cadastro ainda não há sessão (o e-mail precisa ser confirmado), então o
-- site não consegue gravar a linha. Este gatilho copia do raw_user_meta_data
-- do novo usuário o que o formulário mandou. Um erro aqui nunca impede o
-- cadastro (exception when others): o aceite também fica no user_metadata.
create or replace function public.consentimentos_do_cadastro()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v text := meta #>> '{termos,versao}';
begin
  begin
    if v ~ '^\d{4}-\d{2}-\d{2}$' then
      insert into public.consentimentos (user_id, tipo, valor, versao, origem)
      values (new.id, 'termos', true, v, 'cadastro');
    end if;
    if jsonb_typeof(meta #> '{novidades,ativo}') = 'boolean' then
      insert into public.consentimentos (user_id, tipo, valor, origem)
      values (new.id, 'novidades', (meta #>> '{novidades,ativo}')::boolean, 'cadastro');
    end if;
  exception when others then
    null;
  end;
  return new;
end;
$$;

revoke all on function public.consentimentos_do_cadastro() from public, anon, authenticated;

drop trigger if exists consentimentos_do_cadastro on auth.users;
create trigger consentimentos_do_cadastro
  after insert on auth.users
  for each row execute function public.consentimentos_do_cadastro();

-- ─── Newsletter (20/12/2026) ──────────────────────────────────────────────
-- Usado só por scripts/newsletter.py (GitHub Actions), com a chave secreta.
-- 1) Descadastro pelo link do e-mail volta para a conta com origem "email".
alter table public.consentimentos drop constraint if exists consentimentos_origem_check;
alter table public.consentimentos add constraint consentimentos_origem_check
  check (origem in ('cadastro', 'painel', 'preferencias', 'email'));
grant select, insert on public.consentimentos to service_role;

-- 2) Um registro por post enviado; a chave primária impede envio duplo.
--    Nenhum privilégio para anon/authenticated: só a chave secreta lê e grava.
create table if not exists public.newsletter_envios (
  post         text        primary key,
  idioma       text        not null check (idioma in ('pt', 'en')),
  broadcast_id text,
  enviado_em   timestamptz not null default now()
);
alter table public.newsletter_envios enable row level security;
revoke all on public.newsletter_envios from anon, authenticated;
grant select, insert, update, delete on public.newsletter_envios to service_role;

-- ─── Dados de estudo fora do JWT (21/12/2026) ─────────────────────────────
-- Guarda Brai.la (histórico diário/por hora e tópicos), flashcards (Leitner)
-- e páginas salvas para ler numa linha por usuário, em vez de inflar o
-- user_metadata dentro do token JWT de cada requisição.
-- Em projeto que já existia, rodar só este bloco no SQL Editor.
create table if not exists public.dados_usuario (
  user_id       uuid        primary key default auth.uid()
                            references auth.users (id) on delete cascade,
  braila        jsonb       not null default '{}'::jsonb
                            check (jsonb_typeof(braila) = 'object' and octet_length(braila::text) <= 32768),
  cards         jsonb       not null default '{}'::jsonb
                            check (jsonb_typeof(cards) = 'object' and octet_length(cards::text) <= 32768),
  salvos        jsonb       not null default '{}'::jsonb
                            check (jsonb_typeof(salvos) = 'object' and octet_length(salvos::text) <= 32768),
  atualizado_em timestamptz not null default now()
);

alter table public.dados_usuario enable row level security;

revoke all on public.dados_usuario from anon, authenticated;
grant select, insert, update, delete on public.dados_usuario to authenticated;

drop policy if exists "le os proprios dados_usuario" on public.dados_usuario;
create policy "le os proprios dados_usuario" on public.dados_usuario
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "grava os proprios dados_usuario" on public.dados_usuario;
create policy "grava os proprios dados_usuario" on public.dados_usuario
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "atualiza os proprios dados_usuario" on public.dados_usuario;
create policy "atualiza os proprios dados_usuario" on public.dados_usuario
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "apaga os proprios dados_usuario" on public.dados_usuario;
create policy "apaga os proprios dados_usuario" on public.dados_usuario
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.dados_usuario_hora()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists dados_usuario_hora on public.dados_usuario;
create trigger dados_usuario_hora
  before insert or update on public.dados_usuario
  for each row execute function public.dados_usuario_hora();

revoke all on function public.dados_usuario_hora() from public, anon, authenticated;

-- ─── Endurecimento de segurança (21/12/2026) ──────────────────────────────
-- Em projeto onde as tabelas acima já existem, basta rodar este bloco no SQL Editor:
-- 1) Troca o limite comprimido TOAST por octet_length(::text) <= 32768 em dados_usuario;
-- 2) Impede authenticated de forjar origem='email'/'cadastro' ou combinações
--    inválidas em public.consentimentos;
-- 3) Revoga EXECUTE das funções de gatilho dos papéis públicos.
alter table public.dados_usuario
  drop constraint if exists dados_usuario_braila_check,
  drop constraint if exists dados_usuario_cards_check,
  drop constraint if exists dados_usuario_salvos_check,
  add constraint dados_usuario_braila_check
    check (jsonb_typeof(braila) = 'object' and octet_length(braila::text) <= 32768),
  add constraint dados_usuario_cards_check
    check (jsonb_typeof(cards) = 'object' and octet_length(cards::text) <= 32768),
  add constraint dados_usuario_salvos_check
    check (jsonb_typeof(salvos) = 'object' and octet_length(salvos::text) <= 32768);

drop policy if exists "registra os proprios consentimentos" on public.consentimentos;
create policy "registra os proprios consentimentos" on public.consentimentos
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and origem in ('painel', 'preferencias')
    and (
      (tipo = 'termos' and valor = true and versao is not null)
      or (tipo = 'novidades' and versao is null)
    )
  );

revoke all on function public.progresso_limite() from public, anon, authenticated;
revoke all on function public.consentimentos_hora() from public, anon, authenticated;
revoke all on function public.dados_usuario_hora() from public, anon, authenticated;

-- ─── Monitor de uso do plano Free (21/12/2026) ────────────────────────────
-- Usado só por scripts/monitor-supabase.py (GitHub Actions, chave secreta)
-- para medir % dos 500 MB e evitar pausa por inatividade de 7 dias.
-- Nenhum privilégio para public, anon ou authenticated.
create or replace function public.uso_banco()
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'tabelas', jsonb_build_object(
      'progresso', jsonb_build_object('linhas', (select count(*) from public.progresso), 'bytes', pg_total_relation_size('public.progresso')),
      'dados_usuario', jsonb_build_object('linhas', (select count(*) from public.dados_usuario), 'bytes', pg_total_relation_size('public.dados_usuario')),
      'consentimentos', jsonb_build_object('linhas', (select count(*) from public.consentimentos), 'bytes', pg_total_relation_size('public.consentimentos')),
      'newsletter_envios', jsonb_build_object('linhas', (select count(*) from public.newsletter_envios), 'bytes', pg_total_relation_size('public.newsletter_envios'))
    )
  );
$$;

revoke all on function public.uso_banco() from public, anon, authenticated;
grant execute on function public.uso_banco() to service_role;
