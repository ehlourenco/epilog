import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth/contexto.js';
import { MenuConta } from './MenuConta.jsx';

// Páginas da conta que ficam à vista no topo; o menu do apelido guarda só Perfil e Sair.
const NAVEGACAO = [
  { para: '/me/diario', rotulo: 'Diário' },
  { para: '/me/listas', rotulo: 'Minhas listas' },
  { para: '/feed', rotulo: 'Atividade' },
];

export function Cabecalho() {
  const [termo, setTermo] = useState('');
  const navigate = useNavigate();
  const { sessao } = useAuth();
  const location = useLocation();
  const { pathname } = location;
  const noInicio = pathname === '/';

  function buscar(evento) {
    evento.preventDefault();
    const q = termo.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/');
    setTermo('');
  }

  return (
    <header className="border-b border-borda bg-superficie/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Epi<span className="text-destaque">Log</span>
        </Link>
        {sessao && (
          <nav aria-label="Principal" className="order-3 w-full md:order-none md:w-auto">
            <ul className="flex flex-wrap gap-1">
              {NAVEGACAO.map((item) => (
                <li key={item.para}>
                  <NavLink
                    to={item.para}
                    className={({ isActive }) =>
                      `inline-flex min-h-10 items-center rounded-md px-3 hover:bg-fundo ${
                        isActive ? 'font-semibold text-destaque' : ''
                      }`
                    }
                  >
                    {item.rotulo}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {!noInicio && (
          <form
            role="search"
            onSubmit={buscar}
            className="order-4 w-full sm:order-none sm:w-auto sm:flex-1"
          >
            <label htmlFor="busca-cabecalho" className="sr-only">
              Buscar séries
            </label>
            <input
              id="busca-cabecalho"
              type="search"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar séries…"
              className="min-h-10 w-full rounded-md border border-borda bg-fundo px-3 placeholder:text-texto-suave"
            />
          </form>
        )}
        <nav className="ml-auto" aria-label="Conta">
          {sessao ? (
            <MenuConta />
          ) : (
            <Link
              to={
                pathname === '/entrar'
                  ? '/entrar'
                  : `/entrar?voltar=${encodeURIComponent(pathname + location.search)}`
              }
              className="inline-flex min-h-10 items-center rounded-md px-3 hover:bg-fundo"
            >
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
