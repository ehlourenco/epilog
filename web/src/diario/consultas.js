import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/contexto.js';
import { api } from '../lib/api.js';

export function useMeuEstadoTemporada(tmdbId, n, { enabled = true } = {}) {
  const { sessao } = useAuth();
  return useQuery({
    queryKey: ['meu-estado-temporada', tmdbId, n],
    queryFn: () => api(`/me/series/${tmdbId}/temporadas/${n}`),
    enabled: Boolean(sessao) && enabled,
  });
}

export function useDiario() {
  return useInfiniteQuery({
    queryKey: ['diario'],
    queryFn: ({ pageParam }) => api(pageParam ? `/me/diario?antes=${pageParam}` : '/me/diario'),
    initialPageParam: null,
    getNextPageParam: (ultima) => ultima.proximoCursor ?? undefined,
  });
}

export function useProgresso() {
  return useQuery({ queryKey: ['progresso'], queryFn: () => api('/me/progresso') });
}

const CHAVES_DO_DIARIO = ['meu-estado-temporada', 'diario', 'progresso'];

export function opcoesMutacaoDoDiario(queryClient, mutationFn) {
  return {
    mutationFn,
    // Cancela as cargas em andamento antes de gravar: uma 1ª carga ainda sem dados não é cancelada pela
    // invalidação (o TanStack Query a reaproveita) e chegaria com o estado de antes do registro.
    onMutate: () =>
      Promise.all(
        CHAVES_DO_DIARIO.map((chave) => queryClient.cancelQueries({ queryKey: [chave] })),
      ),
    // onSettled (e não onSuccess): se a gravação falhar, a carga cancelada acima também é refeita.
    onSettled: () =>
      Promise.all(
        CHAVES_DO_DIARIO.map((chave) => queryClient.invalidateQueries({ queryKey: [chave] })),
      ),
  };
}

function useMutacaoDoDiario(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation(opcoesMutacaoDoDiario(queryClient, mutationFn));
}

export const useRegistrarVisualizacao = () =>
  useMutacaoDoDiario((dados) => api('/me/diario', { metodo: 'POST', corpo: dados }));

export const useEditarVisualizacao = () =>
  useMutacaoDoDiario(({ id, ...dados }) =>
    api(`/me/diario/${id}`, { metodo: 'PATCH', corpo: dados }),
  );

export const useExcluirVisualizacao = () =>
  useMutacaoDoDiario((id) => api(`/me/diario/${id}`, { metodo: 'DELETE' }));
