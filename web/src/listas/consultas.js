import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';
import { marcarNaLista } from './otimista.js';

export const useMinhasListas = () =>
  useQuery({ queryKey: ['minhas-listas'], queryFn: () => api('/me/listas') });

export const useLista = (id) =>
  useQuery({ queryKey: ['lista', String(id)], queryFn: () => api(`/listas/${id}`) });

export const useListasDoPerfil = (apelido) =>
  useQuery({
    queryKey: ['listas-perfil', apelido],
    queryFn: () => api(`/perfis/${encodeURIComponent(apelido)}/listas`),
  });

// Qualquer mudança em lista pode afetar: Minhas listas, a página da lista, o estado da série e o perfil.
const invalidarListas = (queryClient) =>
  Promise.all(
    ['minhas-listas', 'lista', 'estado-serie', 'listas-perfil'].map((chave) =>
      queryClient.invalidateQueries({ queryKey: [chave] }),
    ),
  );

function useMutacaoDeLista(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => invalidarListas(queryClient) });
}

// Marca/desmarca a série na lista na hora (otimista) e desfaz se o servidor recusar.
function useMarcacaoNaLista(mutationFn, contem) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: async ({ listaId, tmdbId }) => {
      const chave = ['estado-serie', String(tmdbId)];
      await queryClient.cancelQueries({ queryKey: chave });
      const anterior = queryClient.getQueryData(chave);
      queryClient.setQueryData(chave, (estado) => marcarNaLista(estado, listaId, contem));
      return { chave, anterior };
    },
    onError: (_erro, _variaveis, contexto) => {
      if (contexto) queryClient.setQueryData(contexto.chave, contexto.anterior);
    },
    onSettled: () => invalidarListas(queryClient),
  });
}

export const useCriarLista = () =>
  useMutacaoDeLista((dados) => api('/me/listas', { metodo: 'POST', corpo: dados }));
export const useEditarLista = (id) =>
  useMutacaoDeLista((dados) => api(`/listas/${id}`, { metodo: 'PATCH', corpo: dados }));
export const useExcluirLista = (id) =>
  useMutacaoDeLista(() => api(`/listas/${id}`, { metodo: 'DELETE' }));
export const useAdicionarNaLista = () =>
  useMarcacaoNaLista(
    ({ listaId, tmdbId }) =>
      api(`/listas/${listaId}/itens`, { metodo: 'POST', corpo: { tmdbId: Number(tmdbId) } }),
    true,
  );
export const useRemoverDaLista = () =>
  useMarcacaoNaLista(
    ({ listaId, tmdbId }) => api(`/listas/${listaId}/itens/${tmdbId}`, { metodo: 'DELETE' }),
    false,
  );
export const useReordenarLista = (id) =>
  useMutacaoDeLista((tmdbIds) => api(`/listas/${id}/ordem`, { metodo: 'PUT', corpo: { tmdbIds } }));
