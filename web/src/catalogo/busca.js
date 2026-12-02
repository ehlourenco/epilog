// O que o campo de busca deve mostrar quando o ?q= da URL muda.
// A URL guarda o termo sem espaços nas pontas. Se a mudança veio do próprio campo (o debounce),
// o campo fica como está, senão o espaço digitado logo depois de uma palavra sumiria.
// Se veio de fora (busca do cabeçalho, botão Voltar), o campo passa a mostrar o novo termo.
export const termoAposNovaBusca = (termoAtual, q) => (termoAtual.trim() === q ? termoAtual : q);

// Enquanto a sessão carrega (o token pode estar sendo renovado), ninguém é visitante ainda:
// sem isso, quem está logado vê o "Criar conta" piscar a cada recarga da página.
export const mostrarBoasVindas = ({ carregando, sessao, q, slug }) =>
  !carregando && !sessao && !q && !slug;

// Com a seção do gênero digitado na tela, "nenhuma série" contradiria a grade logo acima.
export const mensagemSemTitulos = (q, generoBuscado) =>
  generoBuscado ? `Nenhum título com “${q}”.` : `Nenhuma série encontrada para “${q}”.`;
