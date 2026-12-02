// Atualização otimista do estado da série: marca/desmarca a série numa lista antes da resposta.
export function marcarNaLista(estado, listaId, contem) {
  if (!estado) return estado;
  return {
    ...estado,
    listas: estado.listas.map((l) => (l.id === listaId ? { ...l, contem } : l)),
  };
}
