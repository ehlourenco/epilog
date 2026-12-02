import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Erro } from '../componentes/Estados.jsx';
import { plural } from '../lib/textos.js';
import { BotaoSeguir } from './BotaoSeguir.jsx';
import { useBuscaPessoas } from './consultas.js';
import { normalizarBuscaPessoas } from './pessoas.js';

function Resultados({ termo }) {
  const busca = useBuscaPessoas(termo, { enabled: true });
  if (busca.isPending)
    return (
      <p role="status" className="text-sm text-texto-suave">
        Buscando…
      </p>
    );
  if (busca.isError) return <Erro erro={busca.error} aoTentarDeNovo={() => busca.refetch()} />;
  if (busca.data.resultados.length === 0)
    return <p className="text-sm text-texto-suave">Ninguém com “{termo}” no apelido.</p>;
  return (
    <ul className="divide-y divide-borda">
      {busca.data.resultados.map((p) => (
        <li key={p.apelido} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <p className="min-w-0">
            <Link to={`/u/${p.apelido}`} className="font-medium hover:underline">
              @{p.apelido}
            </Link>
            <span className="ml-2 text-sm text-texto-suave">
              {p.seguidores} {plural(p.seguidores, 'seguidor', 'seguidores')}
            </span>
          </p>
          {p.souEu ? (
            <span className="text-sm text-texto-suave">Você</span>
          ) : (
            <BotaoSeguir apelido={p.apelido} euSigo={p.euSigo} souEu={false} />
          )}
        </li>
      ))}
    </ul>
  );
}

export function EncontrarPessoas() {
  const [texto, setTexto] = useState('');
  const [adiado, setAdiado] = useState('');

  // Espera 300 ms sem digitar antes de buscar, como a busca de séries.
  useEffect(() => {
    const t = setTimeout(() => setAdiado(texto), 300);
    return () => clearTimeout(t);
  }, [texto]);

  const { termo, valido } = normalizarBuscaPessoas(adiado);

  return (
    <section className="space-y-3 rounded-lg border border-borda bg-superficie p-4">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="space-y-2">
        <label htmlFor="busca-pessoas" className="block text-lg font-semibold">
          Encontrar pessoas
        </label>
        <input
          id="busca-pessoas"
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Apelido, ex.: ana_series"
          autoComplete="off"
          className="min-h-11 w-full rounded-md border border-borda bg-fundo px-3 placeholder:text-texto-suave"
        />
      </form>
      {termo && !valido && (
        <p className="text-sm text-texto-suave">
          Digite ao menos 2 caracteres do apelido: letras sem acento, números ou _.
        </p>
      )}
      {valido && <Resultados termo={termo} />}
    </section>
  );
}
