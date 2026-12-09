import { Clock } from "lucide-react";
import { formatDateTime, formatRelativeTime } from "@/lib/date";
import type { GithubSyncRepo } from "@/services/github.service";

type Props = {
  ultimaSync: Date | null;
  repos: GithubSyncRepo[];
};

export function SyncIndicator({ ultimaSync, repos }: Props) {
  const detalhes = repos
    .filter((item) => item.sincronizadoEm)
    .map((item) => {
      const erro = item.erro ? ` · erro: ${item.erro}` : "";
      return `${item.repo}: ${formatDateTime(item.sincronizadoEm)}${erro}`;
    })
    .join("\n");

  return (
    <span
      title={detalhes || undefined}
      className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-blue-100 bg-white px-3 py-1.5 text-xs font-medium text-brand-950/70 dark:border-admin-border dark:bg-admin-surface dark:text-white/70"
    >
      <Clock className="size-3.5" />
      {ultimaSync
        ? `Sincronizado ${formatRelativeTime(ultimaSync)}`
        : "Nunca sincronizado"}
    </span>
  );
}
