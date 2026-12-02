import { Router } from 'express';
import { z } from 'zod';
import { idPositivo as idTmdb, numeroTemporada } from '../util/validacao.js';
import { GENEROS } from './generos.js';

const busca = z.object({
  q: z
    .string({ error: 'Digite o nome de uma série.' })
    .trim()
    .min(1, { error: 'Digite o nome de uma série.' })
    .max(100, { error: 'Busca muito longa (máximo de 100 caracteres).' }),
  pagina: z.coerce.number().int().min(1).max(500).default(1),
});

const porGenero = z.object({
  slug: z.enum(Object.keys(GENEROS), { error: 'Gênero desconhecido.' }),
  pagina: z.coerce.number().int().min(1).max(500).default(1),
});

// Mudam pouco ao longo do dia: a Vercel guarda a resposta por 1 h.
const CACHE_DESCOBERTA = 'public, s-maxage=3600, stale-while-revalidate=86400';

export function criarRotasCatalogo({ catalogo }) {
  const rotas = Router();

  // /series/busca e /series/em-alta precisam vir antes de /series/:tmdbId.
  rotas.get('/series/busca', async (req, res) => {
    const { q, pagina } = busca.parse(req.query);
    res.json(await catalogo.buscar(q, pagina));
  });

  rotas.get('/series/em-alta', async (_req, res) => {
    // O cabeçalho só vai junto da resposta boa: um erro do TMDB não pode ficar 1 h no cache.
    const emAlta = await catalogo.emAlta();
    res.set('Cache-Control', CACHE_DESCOBERTA).json(emAlta);
  });

  rotas.get('/series/genero/:slug', async (req, res) => {
    const { slug, pagina } = porGenero.parse({ ...req.query, slug: req.params.slug });
    const series = await catalogo.porGenero(slug, pagina);
    res.set('Cache-Control', CACHE_DESCOBERTA).json(series);
  });

  rotas.get('/series/:tmdbId', async (req, res) => {
    res.json(await catalogo.obterSerie(idTmdb.parse(req.params.tmdbId)));
  });

  rotas.get('/series/:tmdbId/temporadas/:n', async (req, res) => {
    res.json(await catalogo.obterTemporada(idTmdb.parse(req.params.tmdbId), numeroTemporada.parse(req.params.n)));
  });

  return rotas;
}
