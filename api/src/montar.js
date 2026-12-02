import { criarApp } from './app.js';
import { criarRepositorioCatalogo } from './catalogo/repositorio.js';
import { criarServicoCatalogo } from './catalogo/servico.js';
import { criarClienteTmdb } from './catalogo/tmdb-cliente.js';
import { carregarConfig } from './config.js';
import { criarClientesSupabase } from './supabase.js';

// Monta o app com as dependências reais. Serve ao servidor local (src/server.js)
// e à entrada da Vercel (index.js na raiz da API).
export function montarApp(env) {
  const config = carregarConfig(env);
  const clientes = criarClientesSupabase(config);
  const catalogo = criarServicoCatalogo({
    tmdb: criarClienteTmdb({ token: config.tmdbReadToken }),
    repositorio: criarRepositorioCatalogo(clientes.admin),
    cacheHoras: config.cacheCatalogoHoras,
  });
  return { app: criarApp({ config, clientes, catalogo }), config };
}
