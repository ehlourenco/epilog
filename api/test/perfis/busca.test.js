import request from 'supertest';
import { expect, test } from 'vitest';
import { criarAppDeTeste, criarDbFalso } from '../ajudantes.js';

const buscar = (db, busca, token) => {
  const r = request(criarAppDeTeste({ db }))
    .get('/api/perfis')
    .query(busca === undefined ? {} : { busca });
  return token ? r.set('Authorization', `Bearer ${token}`) : r;
};

test('normaliza o trecho: tira o @, as pontas e as maiúsculas', async () => {
  const db = criarDbFalso({ perfil: { data: [], error: null } });
  const r = await buscar(db, '  @Ana ');
  expect(r.status).toBe(200);
  expect(db.registro).toContainEqual(['perfil', 'ilike', ['apelido', '%ana%']]);
});

test('o _ do trecho é literal, não curinga', async () => {
  const db = criarDbFalso({ perfil: { data: [], error: null } });
  await buscar(db, 'a_a');
  expect(db.registro).toContainEqual(['perfil', 'ilike', ['apelido', '%a\\_a%']]);
});

test.each([['a'], ['ana maria'], ['ãna'], [undefined]])(
  'trecho inválido (%s) → 400',
  async (busca) => {
    const r = await buscar(criarDbFalso(), busca);
    expect(r.status).toBe(400);
    expect(r.body.erro.codigo).toBe('validacao');
  },
);

test('sem resultados não consulta os seguidores', async () => {
  const db = criarDbFalso({ perfil: { data: [], error: null } });
  const r = await buscar(db, 'zzz');
  expect(r.body).toEqual({ resultados: [] });
  expect(db.registro.some(([tabela]) => tabela === 'seguidor')).toBe(false);
});

test('conta seguidores, marca quem eu sigo e quem sou eu; quem começa com o trecho vem antes', async () => {
  const db = criarDbFalso({
    perfil: {
      data: [
        { id: 'p1', apelido: 'carla_maratona' },
        { id: 'p2', apelido: 'mara' },
        { id: 'u1', apelido: 'marao' },
      ],
      error: null,
    },
    seguidor: {
      data: [
        { seguidor_id: 'u1', seguido_id: 'p1' },
        { seguidor_id: 'p2', seguido_id: 'p1' },
        { seguidor_id: 'p1', seguido_id: 'p2' },
      ],
      error: null,
    },
  });
  const r = await buscar(db, 'mara', 'bom');
  expect(r.status).toBe(200);
  expect(r.body.resultados).toEqual([
    { apelido: 'mara', seguidores: 1, euSigo: false, souEu: false },
    { apelido: 'marao', seguidores: 0, euSigo: false, souEu: true },
    { apelido: 'carla_maratona', seguidores: 2, euSigo: true, souEu: false },
  ]);
  expect(db.registro).toContainEqual(['seguidor', 'in', ['seguido_id', ['p1', 'p2', 'u1']]]);
  expect(db.registro).toContainEqual(['perfil', 'limit', [20]]);
});

test('visitante: ninguém é "eu sigo" nem "sou eu"', async () => {
  const db = criarDbFalso({
    perfil: { data: [{ id: 'p1', apelido: 'ana_series' }], error: null },
    seguidor: { data: [{ seguidor_id: 'u1', seguido_id: 'p1' }], error: null },
  });
  const r = await buscar(db, 'ana');
  expect(r.body.resultados).toEqual([
    { apelido: 'ana_series', seguidores: 1, euSigo: false, souEu: false },
  ]);
});
