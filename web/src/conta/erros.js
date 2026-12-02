const SEM_CONEXAO = 'Não foi possível falar com o servidor. Verifique sua conexão.';

const MENSAGENS = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  user_already_exists: 'Já existe conta com esse e-mail.',
  email_exists: 'Já existe conta com esse e-mail.',
  weak_password: 'A senha precisa ter pelo menos 6 caracteres.',
  unexpected_failure: 'Não foi possível criar a conta. Verifique o apelido e tente de novo.',
};

// Textos que chegam sem código: os do Supabase Auth e os de falha de rede de cada navegador.
const POR_TEXTO = {
  'Invalid login credentials': MENSAGENS.invalid_credentials,
  'User already registered': MENSAGENS.user_already_exists,
  'Failed to fetch': SEM_CONEXAO,
  'NetworkError when attempting to fetch resource.': SEM_CONEXAO,
  'Load failed': SEM_CONEXAO,
};

// Erro do supabase.auth → mensagem em português para a tela de entrar.
export function traduzirErroAuth(erro) {
  if (erro?.name === 'AuthRetryableFetchError') return SEM_CONEXAO;
  return MENSAGENS[erro?.code] ?? POR_TEXTO[erro?.message] ?? erro?.message ?? 'Algo deu errado.';
}
