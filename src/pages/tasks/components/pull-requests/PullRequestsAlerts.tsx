import { AlertTriangle } from "lucide-react";

type Props = {
  tokenConfigurado: boolean | null;
  erroRepo: string | null;
};

export function PullRequestsAlerts({ tokenConfigurado, erroRepo }: Props) {
  return (
    <>
      {tokenConfigurado === false && (
        <div className="mb-5 rounded-admin border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="size-4" />
            GITHUB_TOKEN não configurado
          </p>
          <p className="mt-1 text-xs">
            Defina o token no ambiente do painel para sincronizar as Pull Requests e issues.
          </p>
        </div>
      )}

      {erroRepo && (
        <p className="mb-4 rounded-admin border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          Última falha de sincronização: {erroRepo}
        </p>
      )}
    </>
  );
}
