import { expect, test } from 'vitest';
import { marcarNaLista } from '../listas/otimista.js';

test('marca só a lista pedida, sem alterar o estado original', () => {
  const estado = {
    avaliacao: null,
    listas: [
      { id: 1, titulo: 'A', contem: false },
      { id: 2, titulo: 'B', contem: true },
    ],
  };
  const novo = marcarNaLista(estado, 1, true);
  expect(novo.listas).toEqual([
    { id: 1, titulo: 'A', contem: true },
    { id: 2, titulo: 'B', contem: true },
  ]);
  expect(novo.avaliacao).toBeNull();
  expect(estado.listas[0].contem).toBe(false);
});

test('estado ainda não carregado fica como está', () =>
  expect(marcarNaLista(undefined, 1, true)).toBeUndefined());
