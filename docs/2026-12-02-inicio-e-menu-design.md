# Início e menu: desenho curto (02/12/2026)

Aprovado pelo Enzo em 02/12 ("pode fazer"), para entrar antes da apresentação das 19h.

## Por quê

A página inicial é a primeira tela que a turma vê e hoje parece vazia: título, campo de busca e "Busque uma série pelo título". O menu da conta esconde as três páginas mais usadas.

## O que muda

1. **Menu no topo.** Logado, o cabeçalho mostra **Diário · Minhas listas · Atividade** ao lado do logo; o menu `@apelido ▾` fica só com **Perfil** e **Sair**. No celular, os links descem para uma linha própria.
2. **Início (opção B).** Sem busca nem gênero na URL:
   - visitante: boas-vindas curtas ("Seu diário de séries, episódio por episódio") com o botão **Criar conta**;
   - logado: **Continue assistindo**, com até 4 temporadas em andamento (os mesmos cartões do Diário);
   - todos: **Em alta esta semana**, 12 pôsteres do TMDB (`/trending/tv/week`).
3. **Gêneros.**
   - Botões abaixo da busca levam a `/?genero=<slug>`, com as séries mais populares do gênero e "Carregar mais".
   - Digitar o nome de um gênero (com ou sem acento) mostra antes a seção do gênero e depois os títulos.
   - Terror usa a etiqueta "horror" do TMDB (o TMDB não tem esse gênero para séries).
   - Ficam de fora Kids, Notícias, Reality, Novela e Talk show.

## Regras

- O campo `#busca-principal` não muda: o roteiro começa por ele.
- Se o TMDB falhar, "Em alta" e a seção de gênero digitado somem sem erro. Já a página de um gênero escolhido mostra o erro com "Tentar de novo", como a busca.
- As rotas novas da API (`GET /series/em-alta`, `GET /series/genero/:slug?pagina=`) respondem com cache de 1 h na Vercel (`s-maxage`).
- A lista de gêneros (slug → filtro do TMDB) fica na API; o web tem os mesmos slugs com rótulo e sinônimos para reconhecer o que foi digitado.

## Abordagens consideradas

- **A. Só "Em alta":** o mais barato, mas a tela continua sem explicar o app.
- **B. Boas-vindas, Continue assistindo e Em alta (escolhida):** explica o app para quem chega e mostra uso real para quem está logado, reaproveitando `/me/progresso`.
- **C. B mais "Resenhas recentes":** pede outra rota e uma regra de privacidade nova; fica para depois.
- Gêneros: **botões** (escolhido, com o gênero digitado como atalho), em vez de só reconhecer o texto digitado, que ninguém descobriria sozinho.

## Fora

Resenhas recentes da comunidade, filtros combinados (gênero e ano) e gêneros de filmes.
