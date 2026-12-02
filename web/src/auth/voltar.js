// Só aceita caminhos internos ("/algo"). Barra endereços externos, os truques
// "//host" e "/\host", que o navegador trataria como outro domínio, e caracteres de controle
// (tab, quebra de linha), que o React Router recusa com erro.
export function caminhoSeguro(valor) {
  if (typeof valor !== 'string') return '/';
  if (!valor.startsWith('/') || valor.startsWith('//') || valor.startsWith('/\\')) return '/';
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(valor)) return '/';
  return valor;
}
