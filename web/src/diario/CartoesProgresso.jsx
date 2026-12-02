import { Link } from 'react-router';
import { Poster } from '../componentes/Poster.jsx';
import { BarraProgresso } from './BarraProgresso.jsx';

const nomeTemporada = (n) => (n === 0 ? 'Especiais' : `Temporada ${n}`);

// Cartões de temporada com a barra de progresso: usados no Diário e no "Continue assistindo" do Início.
export function CartoesProgresso({ linhas }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {linhas.map((p) => (
        <li key={`${p.serieTmdbId}-${p.temporadaNumero}`}>
          <Link
            to={`/series/${p.serieTmdbId}/temporadas/${p.temporadaNumero}`}
            className="flex gap-3 rounded-md border border-borda bg-superficie p-3 hover:border-destaque"
          >
            <Poster url={p.posterUrl} nome={p.serieNome} tamanho="pequeno" />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate font-semibold">{p.serieNome}</p>
              <p className="text-sm text-texto-suave">{nomeTemporada(p.temporadaNumero)}</p>
              <BarraProgresso assistidos={p.assistidos} total={p.total} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
