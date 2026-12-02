import { expect, test } from 'vitest';
import { normalizarBuscaPessoas } from '../social/pessoas.js';

test.each([
  ['  @Ana ', 'ana', true],
  ['@@bruno_tv', 'bruno_tv', true],
  ['an', 'an', true],
  ['a', 'a', false],
  ['', '', false],
  ['ana maria', 'ana maria', false],
  ['joão', 'joão', false],
])('normalizarBuscaPessoas(%j) → %j, válido: %s', (texto, termo, valido) => {
  expect(normalizarBuscaPessoas(texto)).toEqual({ termo, valido });
});
