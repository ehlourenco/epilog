// Gêneros de série que o Início oferece (slug → filtro do /discover/tv do TMDB).
// Terror usa a etiqueta "horror": o TMDB só tem esse gênero para filmes.
// O web tem os mesmos slugs, com rótulos e sinônimos, em web/src/catalogo/generos.js.
export const GENEROS = {
  'acao-e-aventura': { filtro: { with_genres: '10759' } },
  animacao: { filtro: { with_genres: '16' } },
  comedia: { filtro: { with_genres: '35' } },
  crime: { filtro: { with_genres: '80' } },
  documentario: { filtro: { with_genres: '99' } },
  drama: { filtro: { with_genres: '18' } },
  familia: { filtro: { with_genres: '10751' } },
  misterio: { filtro: { with_genres: '9648' } },
  terror: { filtro: { with_keywords: '315058' } },
  'ficcao-cientifica-e-fantasia': { filtro: { with_genres: '10765' } },
  'guerra-e-politica': { filtro: { with_genres: '10768' } },
  faroeste: { filtro: { with_genres: '37' } },
};
