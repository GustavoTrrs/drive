import { toast } from "sonner";
import { toAppErrorDetails } from "@/lib/appError";
import { useGithubIssueSyncStatus } from "./useGithubIssueSyncStatus";

export function useGithubIssueSync(onSynced: () => void) {
  const sync = useGithubIssueSyncStatus();

  async function sincronizar() {
    try {
      const resultado = await sync.syncNow();
      if (!resultado.tokenConfigurado) {
        toast.error("Configure GITHUB_TOKEN para sincronizar.");
        return;
      }

      const total = resultado.repos.reduce(
        (soma, item) => soma + item.issues,
        0
      );
      const falhas = resultado.repos.filter((item) => item.erro);
      if (falhas.length > 0) {
        toast.warning(
          `${total} issues atualizadas. Falha em: ${falhas
            .map((item) => item.repo)
            .join(", ")}`
        );
      } else {
        toast.success(`${total} issues atualizadas.`);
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
