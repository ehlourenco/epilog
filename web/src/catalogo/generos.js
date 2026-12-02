// Gêneros dos botões do Início. Os slugs são os mesmos de api/src/catalogo/generos.js,
// que guarda o filtro do TMDB de cada um.
export const GENEROS = [
  { slug: 'acao-e-aventura', nome: 'Ação e aventura', sinonimos: ['acao', 'aventura'] },
  { slug: 'animacao', nome: 'Animação', sinonimos: ['anime'] },
  { slug: 'comedia', nome: 'Comédia', sinonimos: ['humor'] },
  { slug: 'crime', nome: 'Crime', sinonimos: [] },
  { slug: 'documentario', nome: 'Documentário', sinonimos: [] },
  { slug: 'drama', nome: 'Drama', sinonimos: [] },
  { slug: 'familia', nome: 'Família', sinonimos: [] },
  { slug: 'misterio', nome: 'Mistério', sinonimos: [] },
  { slug: 'terror', nome: 'Terror', sinonimos: ['horror'] },
  {
    slug: 'ficcao-cientifica-e-fantasia',
    nome: 'Ficção científica e fantasia',
    sinonimos: ['ficcao cientifica', 'sci-fi', 'fantasia'],
  },
  { slug: 'guerra-e-politica', nome: 'Guerra e política', sinonimos: [] },
  { slug: 'faroeste', nome: 'Faroeste', sinonimos: ['western'] },
];

const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const generoPorSlug = (slug) => GENEROS.find((g) => g.slug === slug);

// O termo digitado na busca é um gênero? Só vale o nome inteiro (ou um sinônimo),
// sem acento e sem diferença de maiúsculas: "comedia romantica" continua sendo busca por título.
export function generoDoTermo(termo) {
  const alvo = normalizar(termo);
  if (!alvo) return null;
  return GENEROS.find((g) => [g.nome, ...g.sinonimos].some((n) => normalizar(n) === alvo)) ?? null;
}
