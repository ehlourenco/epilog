# Encontrar pessoas: desenho e plano (02/12/2026)

Aprovado pelo Enzo em 02/12 ("vamos fazer o plano A"), para entrar antes da apresentação das 19h.

## Por quê

Hoje só dá para chegar ao perfil de alguém (e seguir) pela resenha da pessoa, ou digitando `/u/apelido` no endereço. Quem quer seguir um amigo não tem por onde procurá-lo.

## O que muda

- **Atividade** ganha, acima do feed, o campo **Encontrar pessoas**. Digitando parte do apelido (com ou sem `@`), aparece a lista: `@apelido`, quantos seguidores tem e o botão **Seguir** (ou "Você", no próprio perfil). O apelido leva ao perfil.
- Feed vazio: "Siga perfis para ver as resenhas deles aqui. Procure seus amigos pelo apelido no campo acima."
- Roteiro, passo 6: o perfil da Ana é aberto pela busca na Atividade, não pela resenha.

## Regras

- `GET /api/perfis?busca=<trecho>`: trecho normalizado (sem espaços nas pontas, sem `@` no começo, minúsculo), de 2 a 20 caracteres `[a-z0-9_]`; fora disso, 400 `validacao`.
- Procura o trecho em qualquer parte do apelido (`ilike`, com o `_` escapado para não virar curinga), até 20 perfis, primeiro os que começam com o trecho e depois em ordem alfabética.
- Resposta `{ resultados: [{ apelido, seguidores, euSigo, souEu }] }`. Seguidores e "eu sigo" saem de uma consulta só em `seguidor`. Sem cache na Vercel (depende de quem pergunta).
- Sem migração: `perfil` e `seguidor` já têm leitura pública na RLS.
- Seguir e deixar de seguir também atualizam a lista da busca.

## Abordagens consideradas

- **A. Busca de pessoas na Atividade (escolhida):** acha o amigo por parte do apelido.
- **B. Só o apelido exato:** leva direto ao perfil, sem API nova, mas uma letra errada dá "Perfil não encontrado".
- **C. A + seguidores/seguindo clicáveis e sugestões:** mais completa, não cabe antes da aula.

## Fora

Listas de seguidores e seguindo, sugestões de quem seguir, busca por pessoas no cabeçalho.

## Tarefas

1. **API.** Testes primeiro em `api/test/perfis/busca.test.js`: `@Ana` vira `%ana%`; `a_a` vira `%a\_a%`; `a`, `ana maria` e sem `busca` dão 400; sem resultados não consulta `seguidor`; contagem de seguidores, `euSigo` e `souEu` para o usuário logado; quem começa com o trecho vem antes. Depois `buscaPessoasSchema` em `api/src/perfis/esquemas.js` e a rota em `api/src/perfis/rotas.js`. Commit `feat(api): busca de pessoas pelo apelido`.
2. **Web.** Testes primeiro: `normalizarBuscaPessoas` (`web/src/social/pessoas.js`) e `opcoesSeguir` invalidando `['pessoas']`. Depois `useBuscaPessoas`, `EncontrarPessoas.jsx` (atraso de 300 ms, estados de carregando, erro, vazio e trecho inválido) e a `PaginaFeed`. Commit `feat(web): encontrar pessoas na Atividade`.
3. **Roteiro, ensaio e publicação.** Passo 6 do roteiro; ensaio segue a Ana pela busca; publicar API e site; ensaio completo no endereço publicado; apagar a conta de ensaio. Commit `docs: roteiro com a busca de pessoas`.
