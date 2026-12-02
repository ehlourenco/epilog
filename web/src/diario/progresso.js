// Separa as temporadas do diário: as que ainda faltam episódios e as já concluídas.
// Sem total conhecido (o catálogo não informou), a temporada fica em andamento.
export function separarProgresso(linhas) {
  const concluida = (p) => p.total > 0 && p.assistidos >= p.total;
  return {
    emAndamento: linhas.filter((p) => !concluida(p)),
    concluidas: linhas.filter(concluida),
  };
}
