import { MutationObserver, QueryClient, QueryObserver } from '@tanstack/react-query';
import { expect, test, vi } from 'vitest';
import { opcoesMutacaoDoDiario } from '../diario/consultas.js';

vi.mock('../lib/api.js', () => ({ api: vi.fn() }));

// Achado do ensaio: logo depois de entrar, a 1ª carga do estado da temporada ainda está em andamento
// quando a pessoa registra o episódio. Sem cancelar essa carga, a invalidação a reaproveita e a tela
// fica com o estado de ANTES do registro ("Visto 1×" não aparece).
test('registrar durante a primeira carga do estado não deixa o estado antigo na tela', async () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const chave = ['meu-estado-temporada', '1396', '1'];
  let chamadas = 0;
  const observador = new QueryObserver(queryClient, {
    queryKey: chave,
    queryFn: async () => {
      chamadas += 1;
      const resposta = chamadas === 1 ? 'antes do registro' : 'depois do registro';
      await new Promise((r) => setTimeout(r, 50));
      return resposta;
    },
  });
  const parar = observador.subscribe(() => {});
  await new MutationObserver(
    queryClient,
    opcoesMutacaoDoDiario(queryClient, async () => ({ id: 1 })),
  ).mutate({});
  await vi.waitFor(() => expect(queryClient.getQueryData(chave)).toBe('depois do registro'), {
    timeout: 1000,
  });
  parar();
});
