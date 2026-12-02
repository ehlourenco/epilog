import { expect, test } from 'vitest';
import { plural } from '../lib/textos.js';

test.each([
  [0, 'seguidores'],
  [1, 'seguidor'],
  [2, 'seguidores'],
])('plural(%i) de seguidor', (n, esperado) =>
  expect(plural(n, 'seguidor', 'seguidores')).toBe(esperado),
);
