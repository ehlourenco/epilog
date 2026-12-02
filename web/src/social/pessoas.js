// Mesma regra da API (GET /perfis?busca=): sem @ no começo, minúsculo, 2 a 20 caracteres [a-z0-9_].
export function normalizarBuscaPessoas(texto) {
  const termo = texto.trim().replace(/^@+/, '').toLowerCase();
  return { termo, valido: /^[a-z0-9_]{2,20}$/.test(termo) };
}
