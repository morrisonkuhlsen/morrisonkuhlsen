SDK do Supabase (`@supabase/supabase-js` 2.120.1, build UMD `dist/umd/supabase.js`),
copiado do pacote do npm em 19/12/2026. Licença MIT (arquivo LICENSE ao lado).

Fica no próprio site, e não num CDN, para o navegador não depender de um
terceiro a mais e para a política de segurança de conteúdo poder ficar
restrita ao próprio domínio. Para atualizar: `npm pack @supabase/supabase-js`,
copiar `package/dist/umd/supabase.js` com a versão no nome e mudar o caminho
`SDK` em `assets/js/progresso.js`.
