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

// Achado da revisão: se o registro falhar, a 1ª carga cancelada no onMutate precisa ser refeita;
// senão a barra de progresso e o "Visto N×" somem até a próxima ação.
test('registro que falha durante a primeira carga ainda recarrega o estado', async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const chave = ['meu-estado-temporada', '1396', '1'];
  let chamadas = 0;
  const observador = new QueryObserver(queryClient, {
    queryKey: chave,
    queryFn: async () => {
      chamadas += 1;
      await new Promise((r) => setTimeout(r, 50));
      return `carga ${chamadas}`;
    },
  });
  const parar = observador.subscribe(() => {});
  const falha = async () => {
    throw new Error('sem conexão');
  };
  await new MutationObserver(queryClient, opcoesMutacaoDoDiario(queryClient, falha))
    .mutate({})
    .catch(() => {});
  await vi.waitFor(() => expect(queryClient.getQueryData(chave)).toBeDefined(), { timeout: 1000 });
  parar();
});
