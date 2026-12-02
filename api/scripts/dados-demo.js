// Popula o projeto Supabase com dados de demonstração para a apresentação.
// Idempotente: pode rodar de novo; o que já existe é pulado e nada se duplica.
// Uso: defina DEMO_SENHA no api/.env e rode `npm run dados:demo -w api`.
//
// A chave secreta só é usada para o catálogo (como na API) e para criar as contas.
// Todo o resto é gravado com a sessão de cada usuário, então a RLS e os gatilhos valem como no app.
import { createClient } from '@supabase/supabase-js';
import { criarRepositorioCatalogo } from '../src/catalogo/repositorio.js';
import { criarServicoCatalogo } from '../src/catalogo/servico.js';
import { criarClienteTmdb } from '../src/catalogo/tmdb-cliente.js';
import { carregarConfig } from '../src/config.js';

const config = carregarConfig(process.env);
const SENHA = process.env.DEMO_SENHA ?? '';
if (SENHA.length < 8) {
  console.error('Defina DEMO_SENHA (8 caracteres ou mais) no api/.env antes de rodar.');
  process.exit(1);
}

const SEM_SESSAO = { persistSession: false, autoRefreshToken: false };
const admin = createClient(config.supabaseUrl, config.supabaseSecretKey, { auth: SEM_SESSAO });
const catalogo = criarServicoCatalogo({
  tmdb: criarClienteTmdb({ token: config.tmdbReadToken }),
  repositorio: criarRepositorioCatalogo(admin),
  cacheHoras: config.cacheCatalogoHoras,
});

const contagem = { criados: 0, existentes: 0 };
function registrar(criou, descricao) {
  contagem[criou ? 'criados' : 'existentes'] += 1;
  console.log(`${criou ? '+ criado' : '= já existia'}: ${descricao}`);
}

function semErro({ data, error }) {
  if (error) throw new Error(`${error.code ?? ''} ${error.message}`.trim());
  return data;
}

// Insere e devolve true; se a linha já existe (violação de unicidade), devolve false.
async function inserirSeNovo(consulta) {
  const { error } = await consulta;
  if (!error) return true;
  if (error.code === '23505') return false;
  throw new Error(`${error.code} ${error.message}`);
}

// Data (AAAA-MM-DD, em UTC como o current_date do banco) de `dias` dias atrás.
const diasAtras = (dias) => new Date(Date.now() - dias * 86_400_000).toISOString().slice(0, 10);

async function garantirSerie(tmdbId) {
  const { nome } = await catalogo.obterSerie(tmdbId);
  await catalogo.obterTemporada(tmdbId, 1);
  const { id } = semErro(await admin.from('serie').select('id').eq('tmdb_id', tmdbId).single());
  const temporada = semErro(
    await admin.from('temporada').select('id').eq('serie_id', id).eq('numero', 1).single(),
  );
  const episodios = semErro(
    await admin
      .from('episodio')
      .select('id, numero')
      .eq('temporada_id', temporada.id)
      .order('numero'),
  );
  console.log(`✔ ${nome} (${tmdbId}) no catálogo, temporada 1 com ${episodios.length} episódios`);
  return { id, nome, episodios };
}

async function garantirUsuario({ apelido, email }) {
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const existente = data?.users?.find((u) => u.email === email);
  if (existente) {
    // Mantém a senha alinhada com a DEMO_SENHA atual.
    semErro(await admin.auth.admin.updateUserById(existente.id, { password: SENHA }));
  } else {
    const { error } = await admin.auth.admin.createUser({
      email,
      password: SENHA,
      email_confirm: true,
      user_metadata: { apelido },
    });
    if (error) {
      throw new Error(
        `Não consegui criar ${email} (${error.message}). O apelido "${apelido}" já é de outra conta?`,
      );
    }
  }
  registrar(!existente, `conta @${apelido} <${email}>`);

  const db = createClient(config.supabaseUrl, config.supabasePublishableKey, { auth: SEM_SESSAO });
  const login = semErro(await db.auth.signInWithPassword({ email, password: SENHA }));
  return { id: login.user.id, apelido, db };
}

async function seguir(quem, quemSegue) {
  const criou = await inserirSeNovo(
    quem.db.from('seguidor').insert({ seguidor_id: quem.id, seguido_id: quemSegue.id }),
  );
  registrar(criou, `@${quem.apelido} segue @${quemSegue.apelido}`);
}

// registros: [númeroDoEpisódio, diasAtrás, revisita]
async function assistir(quem, serie, registros) {
  for (const [numero, dias, revisita = false] of registros) {
    const episodio = serie.episodios.find((e) => e.numero === numero);
    if (!episodio) throw new Error(`${serie.nome} não tem o episódio ${numero} na temporada 1`);
    const ja = semErro(
      await quem.db
        .from('diario')
        .select('id')
        .eq('perfil_id', quem.id)
        .eq('episodio_id', episodio.id)
        .eq('revisita', revisita)
        .limit(1),
    );
    if (ja.length === 0) {
      semErro(
        await quem.db.from('diario').insert({
          perfil_id: quem.id,
          episodio_id: episodio.id,
          assistido_em: diasAtras(dias),
          revisita,
        }),
      );
    }
    const rotulo = `${serie.nome} T1E${String(numero).padStart(2, '0')}${revisita ? ' (revisita)' : ''}`;
    registrar(ja.length === 0, `diário de @${quem.apelido}: ${rotulo}`);
  }
}

async function avaliar(quem, serie, { nota, texto = null, contemSpoiler = false }) {
  const existente = semErro(
    await quem.db
      .from('avaliacao')
      .select('id')
      .eq('perfil_id', quem.id)
      .eq('serie_id', serie.id)
      .maybeSingle(),
  );
  const avaliacao =
    existente ??
    semErro(
      await quem.db
        .from('avaliacao')
        .insert({
          perfil_id: quem.id,
          serie_id: serie.id,
          nota,
          texto,
          contem_spoiler: contemSpoiler,
        })
        .select('id')
        .single(),
    );
  registrar(
    !existente,
    `@${quem.apelido} avaliou ${serie.nome} (${nota}${texto ? ', com resenha' : ''})`,
  );
  return avaliacao.id;
}

async function curtir(quem, avaliacaoId, descricao) {
  const criou = await inserirSeNovo(
    quem.db.from('curtida').insert({ perfil_id: quem.id, avaliacao_id: avaliacaoId }),
  );
  registrar(criou, `@${quem.apelido} curtiu ${descricao}`);
}

async function adicionarItens(quem, listaId, series, descricao) {
  for (const [ordem, serie] of series.entries()) {
    const criou = await inserirSeNovo(
      quem.db.from('item_lista').insert({ lista_id: listaId, serie_id: serie.id, ordem }),
    );
    registrar(criou, `${serie.nome} em "${descricao}" de @${quem.apelido}`);
  }
}

async function listaPublica(quem, titulo, series) {
  const existente = semErro(
    await quem.db
      .from('lista')
      .select('id')
      .eq('perfil_id', quem.id)
      .eq('tipo', 'personalizada')
      .eq('titulo', titulo)
      .maybeSingle(),
  );
  const lista =
    existente ??
    semErro(
      await quem.db
        .from('lista')
        .insert({ perfil_id: quem.id, titulo, tipo: 'personalizada', visibilidade: 'publica' })
        .select('id')
        .single(),
    );
  registrar(!existente, `lista pública "${titulo}" de @${quem.apelido}`);
  await adicionarItens(quem, lista.id, series, titulo);
}

async function queroAssistir(quem, serie) {
  const lista = semErro(
    await quem.db
      .from('lista')
      .select('id')
      .eq('perfil_id', quem.id)
      .eq('tipo', 'quero_assistir')
      .single(),
  );
  await adicionarItens(quem, lista.id, [serie], 'Quero assistir');
}

async function principal() {
  console.log('Catálogo');
  const got = await garantirSerie(1399);
  const bb = await garantirSerie(1396);
  const st = await garantirSerie(66732);
  const office = await garantirSerie(2316);

  console.log('\nContas');
  const ana = await garantirUsuario({ apelido: 'ana_series', email: 'demo-ana@example.com' });
  const bruno = await garantirUsuario({ apelido: 'bruno_tv', email: 'demo-bruno@example.com' });
  const carla = await garantirUsuario({
    apelido: 'carla_maratona',
    email: 'demo-carla@example.com',
  });

  console.log('\nSeguidores');
  await seguir(ana, bruno);
  await seguir(ana, carla);
  await seguir(bruno, ana);
  await seguir(carla, ana);
  await seguir(carla, bruno);

  console.log('\nDiário');
  // ana terminou a temporada 1 de Breaking Bad (7 episódios).
  await assistir(ana, bb, [
    [1, 20],
    [2, 19],
    [3, 17],
    [4, 15],
    [5, 14],
    [6, 12],
    [7, 10],
  ]);
  // bruno está no começo de Game of Thrones e reviu o piloto.
  await assistir(bruno, got, [
    [1, 9],
    [2, 8],
    [3, 6],
    [1, 2, true],
  ]);
  // carla maratonou Stranger Things e começou The Office.
  await assistir(carla, st, [
    [1, 5],
    [2, 5],
    [3, 5],
    [4, 4],
    [5, 4],
    [6, 4],
    [7, 3],
    [8, 3],
  ]);
  await assistir(carla, office, [
    [1, 1],
    [2, 1],
  ]);

  console.log('\nAvaliações');
  const resenhaBruno = await avaliar(bruno, got, {
    nota: 3.5,
    texto:
      'Não acredito que mataram o Ned Stark no fim da primeira temporada. Depois disso entendi que ninguém está seguro nessa série.',
    contemSpoiler: true,
  });
  const resenhaCarla = await avaliar(carla, st, {
    nota: 4.5,
    texto:
      'Maratonei a primeira temporada num fim de semana. A trilha sonora e a ambientação dos anos 80 fazem tudo funcionar.',
  });
  const resenhaAna = await avaliar(ana, bb, {
    nota: 5,
    texto:
      'A transformação do Walter White é a melhor construção de personagem que já vi na TV. Cada episódio sobe o nível.',
  });
  // Nota sem texto: conta para o perfil, mas não aparece como resenha.
  await avaliar(ana, office, { nota: 4 });

  console.log('\nCurtidas');
  await curtir(bruno, resenhaAna, 'a resenha de @ana_series');
  await curtir(carla, resenhaAna, 'a resenha de @ana_series');
  await curtir(ana, resenhaCarla, 'a resenha de @carla_maratona');
  await curtir(ana, resenhaBruno, 'a resenha de @bruno_tv');

  console.log('\nListas');
  await listaPublica(ana, 'Para maratonar nas férias', [st, office, got]);
  await queroAssistir(bruno, office);
  await queroAssistir(carla, bb);

  console.log(
    `\nPronto: ${contagem.criados} itens criados, ${contagem.existentes} já existiam.` +
      '\nContas: demo-ana@example.com, demo-bruno@example.com e demo-carla@example.com (senha = DEMO_SENHA).',
  );
}

principal().catch((erro) => {
  console.error(`\nFalhou: ${erro.message}`);
  process.exit(1);
});
