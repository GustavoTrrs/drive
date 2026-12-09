import { Component, type ErrorInfo, type ReactNode } from "react";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";
import { ErrorStatePage } from "@/pages/errors/ErrorStatePage";

type ErrorBoundaryProps = {
  children: ReactNode;
  /**
   * `root` renderiza a tela fora do React Router (links viram <a href>).
   * `admin` fica dentro do Router e mantém a navegação interna.
   */
  scope?: "root" | "admin";
};

type ErrorBoundaryState = {
  error: Error | null;
  chunkError: boolean;
};

function isChunkError(message: string) {
  return /dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Failed to fetch/i.test(
    message
  );
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    error: null,
    chunkError: false,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      error,
      chunkError: isChunkError(error?.message ?? ""),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  private reload = () => {
    window.location.reload();
  };

  render() {
    const { children, scope = "admin" } = this.props;
    const { error, chunkError } = this.state;

    if (!error) return children;

    const isRoot = scope === "root";

    return (
      <ErrorStatePage
        icon={TriangleAlert}
        tone="danger"
        eyebrow={chunkError ? "Nova versão disponível" : "Erro na interface"}
        title={
          chunkError
            ? "Uma nova versão do painel foi publicada"
            : "Algo deu errado ao carregar esta tela"
        }
        description={
          chunkError
            ? "O navegador ainda está usando arquivos antigos do painel. Recarregue a página para carregar a versão mais recente."
            : "A tela encontrou um erro inesperado e não pôde ser exibida. Recarregue a página para tentar novamente. Se o problema persistir, envie o código abaixo para o suporte."
        }
        code="CLIENT_RUNTIME_ERROR"
        standalone={isRoot}
        actions={[
          {
            label: "Recarregar página",
            onClick: this.reload,
            icon: RefreshCw,
          },
          isRoot
            ? { label: "Ir para o site", to: "/", icon: Home, variant: "secondary" }
            : {
                label: "Voltar ao dashboard",
                to: "/admin/home",
                icon: Home,
                variant: "secondary",
              },
        ]}
        footnote="Se o problema continuar, avise a equipe de suporte."
      />
    );
  }
}
