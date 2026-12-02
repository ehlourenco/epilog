import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

// Mostrada quando uma página quebra ao renderizar, no lugar da tela de erro padrão do React Router.
export function PaginaErro() {
  const erro = useRouteError();
  const naoEncontrada = isRouteErrorResponse(erro) && erro.status === 404;
  return (
    <div role="alert" className="space-y-3 py-16 text-center">
      <h1 className="text-2xl font-bold">
        {naoEncontrada ? 'Página não encontrada' : 'Algo deu errado nesta página'}
      </h1>
      {!naoEncontrada && (
        <p className="text-texto-suave">Tente recarregar. Se continuar, volte ao início.</p>
      )}
      <Link to="/" className="inline-block underline">
        Voltar ao início
      </Link>
    </div>
  );
}
