# Roteiro da apresentação: EpiLog (02/12/2026)

Duração alvo: **10 minutos de demonstração**. O roteiro segue os casos de uso, do visitante ao usuário que acompanha amigos, e passa por todos os requisitos, do RF01 ao RF06.

## Véspera (01/12) e manhã do dia

- [ ] **Supabase ativo.** O plano gratuito pausa depois de ~7 dias sem uso. Abra o painel e, se o projeto estiver *Paused*, clique em *Restore*; leva alguns minutos.
- [ ] **Código atualizado:** `git checkout main && git pull`. Se o `package-lock.json` mudou, rode `npm install` também.
- [ ] **Testes:** `npm test`. Todos verdes.
- [ ] **Banco:** `npm run verificar:banco -w api` deve terminar com "Todas as 13 verificações passaram".
- [ ] **Dados de demonstração:** `npm run dados:demo -w api`. Se já rodou antes, termina com "0 itens criados" e não duplica nada.
- [ ] **Cache longo no dia:** a versão publicada já usa `CACHE_CATALOGO_HORAS=720`. Para o plano B local, ponha o mesmo valor no `api/.env`. Depois, abra uma vez as séries do roteiro (`/series/1396`, `/series/66732` e as temporadas 1). Assim elas passam a vir do banco mesmo se o TMDB oscilar.
- [ ] **Rede da sala:** o banco (Supabase) e o catálogo (TMDB) estão na internet. Teste a busca na rede da UDESC. O plano B é o hotspot do celular.
- [ ] **Navegador:**
  - uma janela normal (o apresentador) e uma anônima (o visitante);
  - zoom de 125% para o projetor;
  - abas desnecessárias fechadas.
- [ ] **Conta nova para a apresentação:** use um e-mail que ainda não exista, como `apresentacao-0212@example.com`, e o apelido `turma_otes`. Nos ensaios, use sempre e-mails que comecem com `apresentacao-` e terminem em `@example.com`.
- [ ] **Apague as contas de ensaio** no painel do Supabase: em *Authentication → Users*, procure `apresentacao-` e apague cada uma (*Delete user*). Só devem sobrar as três `demo-*@example.com`, a sua conta pessoal e a da Nivea (`@nivea`, com a resenha de Breaking Bad que entra na demonstração). Apagar a conta apaga tudo o que ela fez: seguir, curtidas, resenhas e listas. Assim as resenhas de ensaio somem do Breaking Bad, os seguidores da Ana voltam ao número de antes e o apelido `turma_otes` fica livre para o dia.

## Subir

Abra **https://epilog-web-three.vercel.app**, sem estar logado. Funciona em qualquer computador com internet. A primeira chamada à API depois de um tempo parada pode levar uns 2 s; abra uma série antes de começar para aquecer.

Se o endereço publicado falhar, rode localmente (plano B):

```
cd epilog
npm run dev
```

e abra **http://localhost:5173**.

Contas prontas (criadas pelo `dados:demo`):

| Conta | O que tem |
|---|---|
| `@ana_series` | resenha de Breaking Bad (5★) e a lista pública "Para maratonar nas férias" |
| `@bruno_tv` | resenha de Game of Thrones com spoiler |
| `@carla_maratona` | resenha de Stranger Things |

A senha das três é a `DEMO_SENHA` do `api/.env`. Não é preciso entrar nelas durante a apresentação.

## A demonstração

### 1. Catálogo (RF01), como visitante
1. A página inicial apresenta o app e mostra os gêneros e as séries **Em alta esta semana**. Clique em **Terror** (aparecem American Horror Story, Black Mirror…) e depois em **✕ Limpar**.
2. Digite `breaking` no campo de busca (os resultados aparecem enquanto você digita) e abra **Breaking Bad**.
3. Mostre o pôster, os gêneros, a sinopse em português e a lista de temporadas.
4. Abra a **Temporada 1**: são 7 episódios, com nome e descrição.

> **Fala:** "Os dados vêm do TMDB e ficam guardados no nosso banco, então a série abre mesmo se o TMDB cair. Os gêneros e o Em alta também vêm de lá. O rodapé tem a atribuição que o TMDB exige."

### 2. Conta (RF02)
1. Ainda sem login, clique em **Registrar** no episódio 1. O app manda para **Entrar**.
2. Escolha a aba **Criar conta**: apelido `turma_otes`, e-mail novo, senha com 6 ou mais caracteres.
3. Depois de criar a conta, o app **volta para a mesma temporada**.

> **Fala:** "O apelido é único: a disponibilidade é conferida quando você sai do campo. Depois do cadastro, a pessoa volta para onde estava."

### 3. Diário e progresso (RF03)
1. Em **Registrar** no E01, a data já vem com o dia de hoje. Confirme em **Registrar**: aparece "Visto 1×".
2. Registre o E01 **de novo**. A caixa **Reassistida** já vem marcada. Agora aparece "Visto 2×", mas o progresso continua em **1 de 7**.
3. Registre o E02: o progresso vai para **2 de 7**.
4. No topo, clique em **Diário**:
   - "Em andamento" mostra a temporada;
   - "Registros" mostra cada visualização, com Editar e Excluir.
5. Clique no logo **EpiLog**: o Início mostra Breaking Bad em **Continue assistindo**, com 2 de 7.

> **Fala:** "O diário é por episódio, e cada visualização tem data. Reassistir cria um registro novo, mas não conta em dobro no progresso. É o exemplo do nosso resumo."

### 4. Nota e resenha (RF04)
1. Volte para **Breaking Bad** e clique em **Avaliar**.
2. Dê **4,5 estrelas**, escreva duas linhas e marque **Contém spoiler**. Clique em **Salvar**.
3. Na série, aparece "Sua nota". Em **Resenhas**, o texto da sua resenha fica atrás de **Mostrar spoiler**. Logo abaixo vêm a resenha da `@nivea`, também com spoiler, e a da `@ana_series`.

> **Fala:** "A nota e a resenha são da série, não do episódio. A data de publicação é do servidor: editar o texto depois não muda a data."

### 5. Listas (RF05)
1. No campo **Buscar séries…** do cabeçalho, busque `stranger` e abra **Stranger Things**. Na página da série, clique em **+ Quero assistir**: o botão vira "✓ Na Quero assistir".
2. No topo, clique em **Minhas listas**. A Quero assistir vem primeiro e não pode ser apagada.
3. Crie a lista **"Favoritas da turma"**, **pública**.
4. Volte para Breaking Bad e, em **Adicionar à lista ▾**, marque "Favoritas da turma". A caixa marca na hora.
5. Faça o mesmo em Stranger Things.
6. Em **Minhas listas**, abra "Favoritas da turma" e troque a ordem das duas séries com **↑/↓**.

### 6. Social: seguir, feed e curtir (RF06)
1. No topo, clique em **Atividade** (o feed). A conta nova ainda não segue ninguém: o feed está vazio e sugere procurar amigos.
2. Em **Encontrar pessoas**, digite `ana`: aparece **@ana_series**, com quantos seguidores ela tem. Clique no apelido.
3. O perfil mostra as resenhas, a lista pública e os seguidores. Clique em **Seguir**: o número sobe em 1.
4. No topo, clique em **Atividade** de novo: a resenha da Ana aparece no feed.
5. Clique no **♡** da resenha: ele vira **♥** e a contagem sobe em 1.

> **Fala:** "Para seguir um amigo, basta procurar pelo apelido, ou só um pedaço dele. O feed mostra só as resenhas de quem você segue. Curtir é idempotente, então clicar duas vezes não quebra nada."

### 7. Privacidade (opcional, ~1 min)
1. Na **janela anônima**, abra `/u/turma_otes`: a resenha e a lista pública aparecem, mas o diário não.
2. Na janela normal, abra **Minhas listas → Quero assistir** (ela é sempre privada) e copie a URL (`/listas/<número>`). Cole na janela anônima: aparece "Lista não encontrada".

> **Fala:** "Quem protege os dados é o próprio banco, com as políticas de Row Level Security do Postgres. A API fala com o banco como o usuário logado, então nem um bug na API mostraria o diário de outra pessoa."

### 8. Fechamento (~1 min)
- **Stack:**
  - React + Vite + Tailwind no navegador;
  - API Express;
  - Supabase (Postgres com RLS) como banco e autenticação;
  - TMDB para o catálogo.
- **Testes:** 205 automatizados (152 na API e 53 no front), mais 13 verificações das regras contra o banco real.
- **Processo:** desenvolvimento por PRs no GitHub, um por requisito.

## Plano B

| Problema | O que fazer |
|---|---|
| Sem internet | Hotspot do celular. Sem rede, nem o banco nem o catálogo respondem. |
| Endereço publicado fora do ar | Rode localmente: `npm run dev` e http://localhost:5173 (seção "Subir"). |
| Busca falha ("catálogo indisponível") | Abra as séries pela URL, que vêm do banco: `/series/1396` (Breaking Bad), `/series/1399` (Game of Thrones), `/series/66732` (Stranger Things), `/series/2316` (The Office). Elas abrem normalmente, vindas do banco. A busca é a única parte que precisa do TMDB ao vivo. |
| Supabase pausado | Painel do Supabase → *Restore* (alguns minutos). Faça isso na véspera. |
| E-mail "já existe conta" no cadastro | Troque o número no e-mail (`apresentacao-0212b@example.com`). |
| Porta 3333 ou 5173 ocupada | Feche o outro terminal que esteja rodando `npm run dev`. |
