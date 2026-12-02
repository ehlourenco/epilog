# Início e menu: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menu de navegação no topo, Início com boas-vindas / Continue assistindo / Em alta, e descoberta de séries por gênero.

**Architecture:** Duas rotas novas no catálogo da API (`/series/em-alta`, `/series/genero/:slug`) que só repassam o TMDB, sem gravar no banco. O web ganha uma lista de gêneros com sinônimos (função pura testada), duas consultas TanStack e seções novas na `PaginaInicio`; o cabeçalho passa a ter os links da conta.

**Tech Stack:** Express 5 + zod 4 + Vitest/supertest (API); React 19 + React Router 7 + TanStack Query 5 + Tailwind 4 (web).

**Spec:** `docs/2026-12-02-inicio-e-menu-design.md`

## Global Constraints

- O campo `#busca-principal` e o comportamento da busca por título não mudam.
- Textos da interface em português; seções: "Em alta esta semana", "Continue assistindo", "Séries de <gênero em minúsculas>".
- Gêneros (slug → filtro TMDB): `acao-e-aventura` 10759, `animacao` 16, `comedia` 35, `crime` 80, `documentario` 99, `drama` 18, `familia` 10751, `misterio` 9648, `ficcao-cientifica-e-fantasia` 10765, `guerra-e-politica` 10768, `faroeste` 37, `terror` = `with_keywords` 315058.
- Descoberta: `/discover/tv` com `language=pt-BR`, `sort_by=popularity.desc`, `vote_count.gte=200`, `include_adult=false`.
- Em alta: `/trending/tv/week?language=pt-BR`, 12 primeiros resultados.
- Rotas novas com `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.
- Commits sem a linha Co-Authored-By (pedido do Enzo).

## Review Focus

1. TMDB fora do ar com a página inicial aberta: "Em alta" some sem erro e a busca continua usável (Task 5, verificação no navegador com a rota abortada).
2. `/?genero=xyz` (slug inventado): mostra "Gênero não encontrado." sem chamar a API (Task 2, `generoPorSlug` devolve `undefined`).
3. Gênero digitado com acento, maiúsculas e espaços ("  Comédia ", "TERROR", "horror"): reconhecido; "comedia romantica" não (Task 2).
4. Cabeçalho logado em 360 px: sem rolagem horizontal (Task 5, verificação no navegador).
5. `pagina=0` ou `pagina=abc` na rota de gênero: 400 de validação (Task 1).

---

### Task 1: API: em alta e séries por gênero

**Files:**
- Create: `api/src/catalogo/generos.js`
- Modify: `api/src/catalogo/tmdb-cliente.js`, `api/src/catalogo/servico.js`, `api/src/catalogo/rotas.js`
- Test: `api/test/catalogo/tmdb-cliente.test.js`, `api/test/catalogo/servico.test.js`, `api/test/catalogo/rotas.test.js`

**Interfaces:**
- Produces: `GENEROS: Record<slug, { filtro: Record<string,string> }>`; `tmdb.emAlta()`; `tmdb.descobrir(filtro, pagina)`; `catalogo.emAlta() → { resultados: Resultado[] }` (até 12); `catalogo.porGenero(slug, pagina) → { pagina, totalPaginas, resultados }`; `GET /api/series/em-alta`; `GET /api/series/genero/:slug?pagina=N`.

- [ ] **Step 1: Testes que falham.** tmdb-cliente: `emAlta` chama `/3/trending/tv/week` com `language=pt-BR`; `descobrir({ with_genres: '35' }, 2)` chama `/3/discover/tv` com `with_genres=35`, `page=2`, `sort_by=popularity.desc`, `vote_count.gte=200`, `include_adult=false`, `language=pt-BR`. servico: `emAlta` devolve no máximo 12 resultados mapeados; `porGenero('terror', 1)` repassa `{ with_keywords: '315058' }`. rotas: `/series/em-alta` não cai em `/:tmdbId` e manda o `Cache-Control`; `/series/genero/comedia` chama `porGenero('comedia', 1)`; `genero/xyz` → 400; `pagina=0` e `pagina=abc` → 400.
- [ ] **Step 2:** `npm test -w api` falha nos testes novos.
- [ ] **Step 3: Implementar.** Rotas novas antes de `/series/:tmdbId`; slug validado com `z.enum(Object.keys(GENEROS))`; resultado mapeado com `mapearResultadoBusca`.
- [ ] **Step 4:** `npm test -w api` passa.
- [ ] **Step 5:** commit `feat(api): em alta e séries por gênero`.

### Task 2: Web: gêneros e consultas

**Files:**
- Create: `web/src/catalogo/generos.js`, `web/src/test/generos.test.js`
- Modify: `web/src/catalogo/consultas.js`

**Interfaces:**
- Produces: `GENEROS: { slug, nome, sinonimos }[]` (mesmos slugs da Task 1, nesta ordem: Ação e aventura, Animação, Comédia, Crime, Documentário, Drama, Família, Mistério, Terror, Ficção científica e fantasia, Guerra e política, Faroeste); `generoPorSlug(slug) → genero | undefined`; `generoDoTermo(termo) → genero | null`; `useEmAlta()`; `useGenero(slug, { enabled })` (infinita, como `useBusca`).

- [ ] **Step 1: Teste que falha.** `generoDoTermo('  Comédia ')`, `('COMEDIA')` → comedia; `('horror')` → terror; `('sci-fi')` → ficcao-cientifica-e-fantasia; `('breaking')` e `('comedia romantica')` → null; `generoPorSlug('xyz')` → undefined.
- [ ] **Step 2:** `npm test -w web` falha.
- [ ] **Step 3: Implementar.** Normalizar com `normalize('NFD')`, remover diacríticos, minúsculas e `trim`; comparar igualdade com o nome normalizado ou um sinônimo. Sinônimos: terror `horror`; comédia `humor`; ficção `sci-fi`, `ficcao cientifica`, `fantasia`; ação `acao`, `aventura`; animação `anime`; faroeste `western`.
- [ ] **Step 4:** `npm test -w web` passa.
- [ ] **Step 5:** commit `feat(web): gêneros e consultas de em alta`.

### Task 3: Web: menu no topo

**Files:**
- Modify: `web/src/layout/Cabecalho.jsx`, `web/src/layout/MenuConta.jsx`

- [ ] **Step 1:** Com sessão, `<nav aria-label="Principal">` com `NavLink` para Diário (`/me/diario`), Minhas listas (`/me/listas`) e Atividade (`/feed`), estado ativo destacado e `min-h-10`. No celular fica numa linha própria (`order-4 w-full`). `MenuConta` fica só com Perfil e Sair.
- [ ] **Step 2:** `npm run lint` e `npm run build -w web` sem erro.
- [ ] **Step 3:** commit `feat(web): navegação da conta no topo`.

### Task 4: Web: Início com seções e gêneros

**Files:**
- Create: `web/src/diario/CartoesProgresso.jsx` (extraído da `PaginaDiario`)
- Modify: `web/src/catalogo/PaginaInicio.jsx`, `web/src/diario/PaginaDiario.jsx`

**Interfaces:**
- Consumes: `GENEROS`, `generoPorSlug`, `generoDoTermo`, `useEmAlta`, `useGenero` (Task 2); `useProgresso`, `separarProgresso`.

- [ ] **Step 1:** Botões de gênero (links `/?genero=<slug>`, `aria-current` no ativo) abaixo da busca.
- [ ] **Step 2:** Sem `q` nem `genero`: boas-vindas só para visitante (link "Criar conta" → `/entrar?aba=criar`); "Continue assistindo" só para logado e só se houver temporada em andamento (até 4); "Em alta esta semana" com 12 `CartaoSerie`, escondido se carregando com erro.
- [ ] **Step 3:** Com `genero`: título "Séries de <nome>", link "✕ Limpar" para `/`, grade com "Carregar mais", erro com "Tentar de novo"; slug desconhecido → `Vazio` "Gênero não encontrado.".
- [ ] **Step 4:** Com `q` que é gênero: seção "Séries de <nome>" com os 6 primeiros e link "Ver todas" (`/?genero=<slug>`) antes dos resultados por título; se a consulta do gênero falhar, a seção some.
- [ ] **Step 5:** `npm run lint`, `npm test`, `npm run build -w web` passam; commit `feat(web): início com em alta, continue assistindo e gêneros`.

### Task 5: Roteiro, ensaio e publicação

**Files:**
- Modify: `docs/roteiro-apresentacao.md`, `README.md` (se preciso), script de ensaio fora do repo

- [ ] **Step 1:** Roteiro: passos 3, 5, 6 e 7 trocam "no menu" por "no topo"; passo 1 mostra "Em alta" e um clique em **Terror** antes da busca.
- [ ] **Step 2:** Ensaio: navegação pelo topo; confere Em alta (≥ 6 pôsteres), Terror (American Horror Story na lista), "comedia" digitado (seção "Séries de comédia"); cabeçalho logado sem rolagem em 360 px; Início com `/api/series/em-alta` abortada ainda mostra a busca e nenhum erro.
- [ ] **Step 3:** Publicar API e site (`vercel build --prod` + `deploy --prebuilt --prod`), rodar o ensaio no endereço publicado e apagar a conta de teste.
- [ ] **Step 4:** commit `docs: roteiro com menu no topo e gêneros`.
