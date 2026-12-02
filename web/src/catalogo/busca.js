// O que o campo de busca deve mostrar quando o ?q= da URL muda.
// A URL guarda o termo sem espaços nas pontas. Se a mudança veio do próprio campo (o debounce),
// o campo fica como está, senão o espaço digitado logo depois de uma palavra sumiria.
// Se veio de fora (busca do cabeçalho, botão Voltar), o campo passa a mostrar o novo termo.
export const termoAposNovaBusca = (termoAtual, q) => (termoAtual.trim() === q ? termoAtual : q);
