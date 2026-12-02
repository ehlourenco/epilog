import { expect, test } from 'vitest';
import { traduzirErroAuth } from '../conta/erros.js';

const SEM_CONEXAO = 'Não foi possível falar com o servidor. Verifique sua conexão.';

test('falha de rede do supabase-js vira mensagem em português', () =>
  expect(
    traduzirErroAuth({ name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0 }),
  ).toBe(SEM_CONEXAO));

test.each(['Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed'])(
  'mensagem de rede do navegador "%s" também',
  (message) => expect(traduzirErroAuth({ message })).toBe(SEM_CONEXAO),
);

test('credenciais erradas continuam com a mensagem própria', () =>
  expect(
    traduzirErroAuth({ code: 'invalid_credentials', message: 'Invalid login credentials' }),
  ).toBe('E-mail ou senha incorretos.'));
