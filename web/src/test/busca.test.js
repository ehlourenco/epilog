import { expect, test } from 'vitest';
import { termoAposNovaBusca } from '../catalogo/busca.js';

test('a busca que o próprio campo disparou não apaga o espaço digitado depois', () =>
  expect(termoAposNovaBusca('the ', 'the')).toBe('the '));

test('busca vinda de fora (cabeçalho ou Voltar) substitui o campo', () => {
  expect(termoAposNovaBusca('the o', 'the')).toBe('the');
  expect(termoAposNovaBusca('', 'breaking')).toBe('breaking');
  expect(termoAposNovaBusca('breaking', '')).toBe('');
});
