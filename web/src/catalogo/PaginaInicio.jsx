import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useAuth } from '../auth/contexto.js';
import { Carregando, Erro, Vazio } from '../componentes/Estados.jsx';
import { CartoesProgresso } from '../diario/CartoesProgresso.jsx';
import { useProgresso } from '../diario/consultas.js';
import { separarProgresso } from '../diario/progresso.js';
import { CartaoSerie } from './CartaoSerie.jsx';
import { mensagemSemTitulos, mostrarBoasVindas, termoAposNovaBusca } from './busca.js';
import { useBusca, useEmAlta, useGenero } from './consultas.js';
import { GENEROS, generoDoTermo, generoPorSlug } from './generos.js';

function GradeSeries({ series }) {
  if (series.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {series.map((serie) => (
        <CartaoSerie key={serie.tmdbId} serie={serie} />
      ))}
    </ul>
  );
}

function CarregarMais({ consulta }) {
  if (!consulta.hasNextPage) return null;
  return (
    <div className="text-center">
      <button
        type="button"
        onClick={() => consulta.fetchNextPage()}
        disabled={consulta.isFetchingNextPage}
        className="min-h-10 rounded-md border border-borda px-5 hover:bg-superficie disabled:opacity-50"
      >
        {consulta.isFetchingNextPage ? 'Carregando…' : 'Carregar mais'}
      </button>
    </div>
  );
}

function TituloSecao({ id, children, acao }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 id={id} className="text-xl font-semibold">
        {children}
      </h2>
      {acao}
    </div>
  );
}

const linkDaSecao =
  'inline-flex min-h-6 items-center text-sm text-texto-suave underline hover:text-texto';
const tituloGenero = (genero) => `Séries de ${genero.nome.toLowerCase()}`;

function BoasVindas() {
  return (
    <section className="space-y-3 rounded-lg border border-borda bg-superficie p-6">
      <p className="text-2xl font-bold sm:text-3xl">Seu diário de séries, episódio por episódio</p>
      <p className="max-w-2xl text-texto-suave">
        Registre cada episódio que assistir, dê notas e escreva resenhas, monte listas e acompanhe o
        que seus amigos estão vendo.
      </p>
      <Link
        to="/entrar?aba=criar"
        className="inline-flex min-h-10 items-center rounded-md bg-destaque px-5 font-semibold text-fundo"
      >
        Criar conta
      </Link>
    </section>
  );
}

function BotoesGenero({ ativo }) {
  return (
    <nav aria-label="Gêneros">
      <ul className="flex flex-wrap gap-2">
        {GENEROS.map((g) => (
          <li key={g.slug}>
            <Link
              to={`/?genero=${g.slug}`}
              aria-current={ativo === g.slug ? 'page' : undefined}
              className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm ${
                ativo === g.slug
                  ? 'border-destaque font-semibold text-destaque'
                  : 'border-borda hover:border-destaque'
              }`}
            >
              {g.nome}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ContinueAssistindo() {
  const progresso = useProgresso();
  if (!progresso.isSuccess) return null;
  const { emAndamento } = separarProgresso(progresso.data);
  if (emAndamento.length === 0) return null;
  return (
    <section aria-labelledby="continue-assistindo" className="space-y-3">
      <TituloSecao
        id="continue-assistindo"
        acao={
          <Link to="/me/diario" className={linkDaSecao}>
            Ver diário
          </Link>
        }
      >
        Continue assistindo
      </TituloSecao>
      <CartoesProgresso linhas={emAndamento.slice(0, 4)} />
    </section>
  );
}

// Se o TMDB falhar, a vitrine some: a busca continua sendo o caminho principal.
function EmAlta() {
  const emAlta = useEmAlta();
  if (emAlta.isError || emAlta.data?.resultados.length === 0) return null;
  return (
    <section aria-labelledby="em-alta" className="space-y-3">
      <TituloSecao id="em-alta">Em alta esta semana</TituloSecao>
      {emAlta.isPending ? <Carregando /> : <GradeSeries series={emAlta.data.resultados} />}
    </section>
  );
}

function SeriesDoGenero({ genero }) {
  const consulta = useGenero(genero.slug);
  const series = consulta.data?.pages.flatMap((p) => p.resultados) ?? [];
  return (
    <section aria-labelledby="titulo-genero" className="space-y-4">
      <TituloSecao
        id="titulo-genero"
        acao={
          <Link to="/" className={linkDaSecao}>
            ✕ Limpar
          </Link>
        }
      >
        {tituloGenero(genero)}
      </TituloSecao>
      {consulta.isPending && <Carregando />}
      {consulta.isError && <Erro erro={consulta.error} aoTentarDeNovo={() => consulta.refetch()} />}
      {consulta.isSuccess && series.length === 0 && (
        <Vazio mensagem="Nenhuma série encontrada nesse gênero." />
      )}
      <GradeSeries series={series} />
      <CarregarMais consulta={consulta} />
    </section>
  );
}

// Quem digita "terror" na busca vê primeiro as séries do gênero; se a consulta falhar, a seção some.
function GeneroDigitado({ genero }) {
  const consulta = useGenero(genero.slug);
  const series = consulta.data?.pages[0].resultados.slice(0, 6) ?? [];
  if (series.length === 0) return null;
  return (
    <section aria-labelledby="genero-digitado" className="space-y-3">
      <TituloSecao
        id="genero-digitado"
        acao={
          <Link to={`/?genero=${genero.slug}`} className={linkDaSecao}>
            Ver todas
          </Link>
        }
      >
        {tituloGenero(genero)}
      </TituloSecao>
      <GradeSeries series={series} />
    </section>
  );
}

export function PaginaInicio() {
  const { sessao, carregando } = useAuth();
  const [params, setParams] = useSearchParams();
  const q = params.get('q')?.trim() ?? '';
  const slug = params.get('genero');
  const [termo, setTermo] = useState(q);
  const [qAnterior, setQAnterior] = useState(q);

  // Mantém o campo em dia quando a busca vem do cabeçalho ou do histórico do navegador
  // (ajuste durante o render, como recomenda o React, em vez de um efeito).
  if (q !== qAnterior) {
    setQAnterior(q);
    setTermo(termoAposNovaBusca(termo, q));
  }

  // Debounce de 300 ms: busca enquanto digita, sem disparar a cada tecla.
  useEffect(() => {
    const limpo = termo.trim();
    if (limpo === q) return undefined;
    const t = setTimeout(() => setParams(limpo ? { q: limpo } : {}, { replace: true }), 300);
    return () => clearTimeout(t);
  }, [termo, q, setParams]);

  function enviar(evento) {
    evento.preventDefault();
    const limpo = termo.trim();
    setParams(limpo ? { q: limpo } : {});
  }

  const busca = useBusca(q);
  const resultados = busca.data?.pages.flatMap((p) => p.resultados) ?? [];
  const genero = slug ? generoPorSlug(slug) : null;
  const generoBuscado = q ? generoDoTermo(q) : null;

  return (
    <section className="space-y-6">
      {mostrarBoasVindas({ carregando, sessao, q, slug }) && <BoasVindas />}
      <h1 className="text-2xl font-bold sm:text-3xl">Encontre uma série</h1>
      <form role="search" onSubmit={enviar}>
        <label htmlFor="busca-principal" className="sr-only">
          Título da série
        </label>
        <input
          id="busca-principal"
          type="search"
          autoFocus
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder="Ex.: Breaking Bad, The Office, Dark…"
          className="min-h-12 w-full rounded-md border border-borda bg-superficie px-4 text-lg placeholder:text-texto-suave"
        />
      </form>
      <BotoesGenero ativo={slug} />

      {slug && !genero && <Vazio mensagem="Gênero não encontrado." />}
      {genero && <SeriesDoGenero genero={genero} />}

      {q && !slug && (
        <>
          {generoBuscado && <GeneroDigitado genero={generoBuscado} />}
          {busca.isPending && <Carregando mensagem="Buscando…" />}
          {busca.isError && <Erro erro={busca.error} aoTentarDeNovo={() => busca.refetch()} />}
          {busca.isSuccess && resultados.length === 0 && (
            <Vazio mensagem={mensagemSemTitulos(q, generoBuscado)} />
          )}
          {generoBuscado && resultados.length > 0 && (
            <TituloSecao id="titulos">{`Títulos com “${q}”`}</TituloSecao>
          )}
          <GradeSeries series={resultados} />
          <CarregarMais consulta={busca} />
        </>
      )}

      {!q && !slug && (
        <>
          {sessao && <ContinueAssistindo />}
          <EmAlta />
        </>
      )}
    </section>
  );
}
