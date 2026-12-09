import { toast } from "sonner";
import { toAppErrorDetails } from "@/lib/appError";
import { useGithubSyncStatus } from "./useGithubSyncStatus";

/**
 * Combina o status do sync com a ação manual e as mensagens da tela.
 * `onSynced` roda depois de um sync bem sucedido (recarregar lista/página).
 */
export function usePullRequestSync(onSynced: () => void) {
  const sync = useGithubSyncStatus();

  async function sincronizar() {
    try {
      const resultado = await sync.syncNow();
      if (!resultado.tokenConfigurado) {
        toast.error("Configure GITHUB_TOKEN para sincronizar.");
        return;
      }

      const total = resultado.repos.reduce(
        (soma, item) => soma + item.pullRequests,
        0
      );
      const falhas = resultado.repos.filter((item) => item.erro);
      if (falhas.length > 0) {
        toast.warning(
          `${total} PRs atualizadas. Falha em: ${falhas.map((item) => item.repo).join(", ")}`
        );
      } else {
        toast.success(`${total} PRs atualizadas.`);
      }

      onSynced();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível sincronizar.").message
      );
    }
  }

  return { ...sync, sincronizar };
}
