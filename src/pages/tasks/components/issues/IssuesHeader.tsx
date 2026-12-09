import { Loader2, RefreshCw } from "lucide-react";
import type { GithubSyncRepo } from "@/services/github.service";
import { SyncIndicator } from "../SyncIndicator";

type Props = {
  canManage: boolean;
  syncing: boolean;
  onSync: () => void;
  ultimaSync: Date | null;
  repos: GithubSyncRepo[];
};

export function IssuesHeader({
  canManage,
  syncing,
  onSync,
  ultimaSync,
  repos,
}: Props) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          Issues
        </h1>
        <p className="mt-2 max-w-xl text-base leading-7 text-brand-950/80 dark:text-white/90">
          Issues sincronizadas dos repositórios. Cada issue vira automaticamente
          uma tarefa no quadro de Projetos.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SyncIndicator ultimaSync={ultimaSync} repos={repos} />
        {canManage && (
          <button
            type="button"
            onClick={onSync}
            disabled={syncing}
            className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
          >
            {syncing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Sincronizar agora
          </button>
        )}
      </div>
    </div>
  );
}
