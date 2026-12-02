import { expect, test } from 'vitest';
import { GENEROS, generoDoTermo, generoPorSlug } from '../catalogo/generos.js';

test.each([
  ['  Comédia ', 'comedia'],
  ['COMEDIA', 'comedia'],
  ['terror', 'terror'],
  ['horror', 'terror'],
  ['sci-fi', 'ficcao-cientifica-e-fantasia'],
  ['Ação e aventura', 'acao-e-aventura'],
  ['animação', 'animacao'],
])('"%s" é o gênero %s', (termo, slug) => expect(generoDoTermo(termo)?.slug).toBe(slug));

test.each(['breaking', 'comedia romantica', ''])('"%s" não é gênero', (termo) =>
  expect(generoDoTermo(termo)).toBeNull(),
);

test('slug desconhecido não é gênero', () => expect(generoPorSlug('xyz')).toBeUndefined());

test('os slugs são os mesmos da API, na ordem dos botões', () =>
  expect(GENEROS.map((g) => g.slug)).toEqual([
    'acao-e-aventura',
    'animacao',
    'comedia',
    'crime',
    'documentario',
    'drama',
    'familia',
    'misterio',
    'terror',
    'ficcao-cientifica-e-fantasia',
    'guerra-e-politica',
    'faroeste',
  ]));
