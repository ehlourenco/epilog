import { expect, test } from 'vitest';
import { separarProgresso } from '../diario/progresso.js';

test('temporada com todos os episódios vistos vai para concluídas', () => {
  const completa = { serieTmdbId: 1, temporadaNumero: 1, assistidos: 7, total: 7 };
  const meio = { serieTmdbId: 2, temporadaNumero: 1, assistidos: 3, total: 10 };
  const semTotal = { serieTmdbId: 3, temporadaNumero: 1, assistidos: 2, total: null };
  const aMais = { serieTmdbId: 4, temporadaNumero: 2, assistidos: 9, total: 8 };
  expect(separarProgresso([completa, meio, semTotal, aMais])).toEqual({
    emAndamento: [meio, semTotal],
    concluidas: [completa, aMais],
  });
});
