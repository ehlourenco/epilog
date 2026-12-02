import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { expect, test, vi } from 'vitest';
import { opcoesSeguir } from '../social/consultas.js';

vi.mock('../lib/api.js', () => ({ api: vi.fn().mockResolvedValue(null) }));

const FEED = ['resenhas', { soSeguidos: true }];

function clienteComCache() {
  const queryClient = new QueryClient();
  queryClient.setQueryData(FEED, {
    pages: [{ itens: [], proximoCursor: null }],
    pageParams: [null],
  });
  queryClient.setQueryData(['perfil', 'eu'], { apelido: 'eu', seguindo: 0 });
  queryClient.setQueryData(['pessoas', 'ana'], { resultados: [] });
  queryClient.setQueryData(['perfil', 'ana_series'], {
    apelido: 'ana_series',
    euSigo: false,
    seguidores: 2,
  });
  return queryClient;
}

test.each([
  ['seguir', true],
  ['deixar de seguir', false],
])('%s invalida o feed (Atividade) e os perfis em cache', async (_nome, seguir) => {
  const queryClient = clienteComCache();
  await new MutationObserver(queryClient, opcoesSeguir(queryClient, 'ana_series')).mutate(seguir);
  expect(queryClient.getQueryState(FEED).isInvalidated).toBe(true);
  expect(queryClient.getQueryState(['perfil', 'eu']).isInvalidated).toBe(true);
  expect(queryClient.getQueryState(['perfil', 'ana_series']).isInvalidated).toBe(true);
  expect(queryClient.getQueryState(['pessoas', 'ana']).isInvalidated).toBe(true);
});

test('seguir já recarrega o feed fora da tela, para a Atividade não abrir vazia', async () => {
  const queryClient = new QueryClient();
  const buscarFeed = vi.fn().mockResolvedValue({ pages: [], pageParams: [] });
  await queryClient.fetchQuery({ queryKey: FEED, queryFn: buscarFeed });
  await new MutationObserver(queryClient, opcoesSeguir(queryClient, 'ana_series')).mutate(true);
  expect(buscarFeed).toHaveBeenCalledTimes(2);
});
