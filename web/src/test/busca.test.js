import { expect, test } from 'vitest';
import { mensagemSemTitulos, mostrarBoasVindas, termoAposNovaBusca } from '../catalogo/busca.js';

test('a busca que o próprio campo disparou não apaga o espaço digitado depois', () =>
  expect(termoAposNovaBusca('the ', 'the')).toBe('the '));

test('busca vinda de fora (cabeçalho ou Voltar) substitui o campo', () => {
  expect(termoAposNovaBusca('the o', 'the')).toBe('the');
  expect(termoAposNovaBusca('', 'breaking')).toBe('breaking');
  expect(termoAposNovaBusca('breaking', '')).toBe('');
});

test('boas-vindas só para visitante, e só depois de saber se há sessão', () => {
  const base = { carregando: false, sessao: null, q: '', slug: null };
  expect(mostrarBoasVindas(base)).toBe(true);
  expect(mostrarBoasVindas({ ...base, carregando: true })).toBe(false);
  expect(mostrarBoasVindas({ ...base, sessao: { user: {} } })).toBe(false);
  expect(mostrarBoasVindas({ ...base, q: 'dark' })).toBe(false);
  expect(mostrarBoasVindas({ ...base, slug: 'terror' })).toBe(false);
});

test('sem títulos depois da seção do gênero digitado, a mensagem fala só de títulos', () => {
  expect(mensagemSemTitulos('sci-fi', { slug: 'ficcao-cientifica-e-fantasia' })).toBe(
    'Nenhum título com “sci-fi”.',
  );
  expect(mensagemSemTitulos('xyzzy', null)).toBe('Nenhuma série encontrada para “xyzzy”.');
});
